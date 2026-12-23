"""Rebuild src/data.json, the numbers behind every chart on the site.

Clone the project repos from github.com/bilaljab side by side, then run:
    python scripts/build_data.py path/to/folder-with-the-repos
The assertions at the bottom fail if the data stops supporting the site's copy.
"""
import json
import sys
from pathlib import Path

import pandas as pd

root = Path(sys.argv[1])
out = Path(__file__).resolve().parent.parent / "src" / "data.json"

# NYC: use the raw file, where a missing program name is still blank.
nyc = pd.read_csv(
    root / "NYC-Funding-Strategic-Audit/Data/City_Council_Discretionary_Funding_20260216.csv",
    usecols=["Fiscal Year", "Amount ($)", "Program Name", "Purpose of Funds"], low_memory=False)
nyc["amt"] = pd.to_numeric(
    nyc["Amount ($)"].astype(str).str.replace(r"[$,\s]", "", regex=True), errors="coerce")
nyc["blank"] = nyc["amt"].where(nyc["Program Name"].isna(), 0)
by_year = nyc.groupby("Fiscal Year")[["amt", "blank"]].sum() / 1e6

# Retail: cumulative share of revenue held by the top x% of customers.
rfm = pd.read_csv(root / "online-retail-analytics/data/rfm_segments.csv")
spend = rfm["Monetary"].sort_values(ascending=False).to_numpy()
cum = spend.cumsum() / spend.sum() * 100
curve = [0.0] + [round(float(cum[max(1, round(len(cum) * p / 100)) - 1]), 1) for p in range(1, 101)]
seg = rfm.groupby("Segment")["Monetary"].agg(["count", "sum"])

# Games: total_sales is copies sold, in millions.
games = pd.read_csv(root / "Game-Market-Intelligence-Pipeline/Data/vgchartz-2024_cleaned.csv")
# 2019 and 2020 are too sparse to compare, so the report and this chart leave them out.
scored = games[~(games["year"] > 2018)].dropna(subset=["critic_score"])
edges = [0, 5, 6, 7, 7.5, 8, 8.5, 9, 10.01]
names = ["Under 5", "5 to 5.9", "6 to 6.9", "7 to 7.4", "7.5 to 7.9", "8 to 8.4", "8.5 to 8.9", "9 to 10"]
bands = scored.groupby(pd.cut(scored["critic_score"], edges, right=False, labels=names),
                       observed=False)["total_sales"].agg(["mean", "median", "count"])
high = scored["critic_score"] >= 8.5

# Layoffs: same steps as data_cleaning.sql. The CSV in the EDA repo stops at
# 1,000 rows, so start from the full raw file instead.
lay = pd.read_csv(root / "Layoffs-Data-Cleaning-with-MySQL/layoffs.csv", na_values=["NULL", ""])
raw_rows = len(lay)
for c in lay.select_dtypes("object"):
    lay[c] = lay[c].str.strip()
lay = lay.drop_duplicates().dropna(subset=["total_laid_off", "percentage_laid_off"], how="all")
lay["date"] = pd.to_datetime(lay["date"], format="%m/%d/%Y")
monthly = lay.set_index("date")["total_laid_off"].resample("MS").sum()
annual = lay.groupby(lay["date"].dt.year)["total_laid_off"].sum()

data = {
    "nyc": [{"year": int(y), "total": round(r.amt, 1), "blank": round(r.blank, 1)}
            for y, r in by_year.iterrows()],
    "retail": curve,
    "games": [{"band": b, "mean": round(r["mean"], 2), "median": round(r["median"], 2), "n": int(r["count"])}
              for b, r in bands.iterrows()],
    "layoffs": [{"month": d.strftime("%Y-%m"), "n": int(v)} for d, v in monthly.items()],
}

# Every headline figure on the page.
near = lambda a, b, tol: abs(a - b) <= tol
assert near(by_year.amt.sum(), 4990, 5) and near(by_year.blank.sum(), 4100, 5)
assert near(by_year.blank.sum() / by_year.amt.sum(), 0.82, 0.005)
assert len(nyc) == 97002 and near(nyc["Program Name"].isna().mean(), 0.70, 0.005)
described = nyc.loc[nyc["Purpose of Funds"].notna(), "blank"].sum() / nyc["blank"].sum()
assert near(described, 0.65, 0.005)
assert len(rfm) == 4338 and near(spend.sum() / 1e6, 8.91, 0.01)
assert seg["count"].to_dict() == {"VIP": 1319, "At Risk": 1066, "Lost": 1084, "Loyal": 610, "New Customer": 259}
assert near(seg.loc["VIP", "sum"] / spend.sum(), 0.73, 0.005) and near(curve[10], 61, 0.5)
assert near((rfm["Frequency"] == 1).mean(), 0.34, 0.005)
assert len(scored) == 4123 and int(high.sum()) == 690
assert near(scored[high].total_sales.mean(), 1.64, 0.01) and near(scored[~high].total_sales.mean(), 0.56, 0.01)
assert near(scored.critic_score.corr(scored.total_sales), 0.28, 0.005)
assert len(games[~(games["year"] > 2018)]) == 18859
recency = rfm.groupby("Segment")["Recency"].agg(["min", "max"])
assert recency.loc["At Risk"].tolist() == [52, 142] and recency.loc["Lost", "min"] == 143
assert near(seg.loc[["At Risk", "Lost"], "sum"].sum() / 1e6, 1.81, 0.01)
assert raw_rows == 2361 and len(lay) == 1995 and int(annual[2022]) == 160661 and int(annual[2023]) == 125677

out.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"wrote {out} ({out.stat().st_size} bytes)")
