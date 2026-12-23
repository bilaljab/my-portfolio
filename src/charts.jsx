import { useId, useState } from "react";
import data from "./data.json";

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const int = (n) => n.toLocaleString("en-US");

/* Pointer and arrow keys pick one column. The plot acts as a slider, so a
   screen reader announces the same sentence that sighted readers see. */
function usePick(count, describe, label) {
  const [i, setI] = useState(null);
  const at = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setI(clamp(Math.floor(((e.clientX - box.left) / box.width) * count), 0, count - 1));
  };
  const onKeyDown = (e) => {
    const from = i ?? -1;
    const to = { ArrowRight: from + 1, ArrowUp: from + 1, ArrowLeft: from - 1, ArrowDown: from - 1, Home: 0, End: count - 1 }[e.key];
    if (e.key === "Escape") setI(null);
    if (to === undefined) return;
    e.preventDefault();
    setI(clamp(to, 0, count - 1));
  };
  return [i, {
    role: "slider", tabIndex: 0, "aria-label": label,
    "aria-valuemin": 1, "aria-valuemax": count, "aria-valuenow": (i ?? 0) + 1, "aria-valuetext": describe(i),
    onPointerMove: at, onPointerDown: at, onKeyDown,
    onPointerLeave: (e) => { if (e.pointerType === "mouse") setI(null); },
    onBlur: () => setI(null),
  }];
}

/* Each printed band is one axis step, so the paper itself is the gridline. */
function Plot({ max, step, tick, children, axis, className = "" }) {
  const ticks = Array.from({ length: Math.floor(max / step) }, (_, k) => (k + 1) * step);
  return (
    <div className={`chart ${className}`}>
      <div className="ticks" aria-hidden="true">
        {ticks.map((t) => <span key={t} style={{ bottom: `${(t / max) * 100}%` }}>{tick(t)}</span>)}
      </div>
      <div className="plot" style={{ "--step": `${(step / max) * 100}%` }}>{children}</div>
      {axis}
    </div>
  );
}

function Numbers({ head, rows }) {
  return (
    <details className="numbers">
      <summary>Show the numbers</summary>
      <div className="scroll" tabIndex={0} role="region" aria-label="Chart data">
        <table>
          <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map(([first, ...rest]) => (
              <tr key={first}><th scope="row">{first}</th>{rest.map((c, k) => <td key={k}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/* ── New York City: one square is $5M ─────────────────────────────── */
const SQUARE = 5, NYC_MAX = 500;

function squares(from, to, across, x0, height) {
  let d = "";
  for (let k = from; k < to; k++) {
    const x = x0 + (k % across) + 0.07;
    const y = height - 1 - Math.floor(k / across) + 0.07;
    d += `M${x.toFixed(2)} ${y.toFixed(2)}h.86v.86h-.86z`;
  }
  return d;
}

function MoneyGrid({ across, gap, picked, className }) {
  const width = data.nyc.length * (across + gap) - gap;
  const height = NYC_MAX / SQUARE / across;
  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {data.nyc.map((y, i) => {
        const x0 = i * (across + gap);
        const total = Math.round(y.total / SQUARE);
        const named = total - Math.round(y.blank / SQUARE);
        return (
          <g key={y.year} className={picked !== null && picked !== i ? "dim" : undefined}>
            <path className="named" d={squares(0, named, across, x0, height)} />
            <path className="blank" style={{ animationDelay: `${500 + i * 70}ms` }} d={squares(named, total, across, x0, height)} />
          </g>
        );
      })}
    </svg>
  );
}

const nycText = (i) => {
  if (i === null) return "2009 to 2021: $4.10B of $4.99B has no program name.";
  const y = data.nyc[i];
  return `${y.year}: $${y.blank.toFixed(0)}M of $${y.total.toFixed(0)}M has no program name (${Math.round((y.blank / y.total) * 100)}%).`;
};

export function FundingChart() {
  const [i, bind] = usePick(data.nyc.length, nycText, "Funding by fiscal year");
  return (
    <>
      <p className="readout">{nycText(i)}</p>
      <ul className="legend">
        <li><i className="key blank" />No program name</li>
        <li><i className="key named" />Program named</li>
        <li>One square is about $5M</li>
      </ul>
      <Plot max={NYC_MAX} step={100} tick={(t) => `$${t}M`} className="funding" axis={
        <div className="axis years" aria-hidden="true">
          {data.nyc.map((y) => <span key={y.year}><b>20</b>{String(y.year).slice(2)}</span>)}
        </div>
      }>
        <div className="hit" {...bind}>
          <MoneyGrid across={5} gap={1.5} picked={i} className="wide" />
          <MoneyGrid across={3} gap={1} picked={i} className="narrow" />
        </div>
      </Plot>
      <Numbers head={["Fiscal year", "Total ($M)", "No program name ($M)", "Share"]}
        rows={data.nyc.map((y) => [y.year, y.total.toFixed(1), y.blank.toFixed(1), `${Math.round((y.blank / y.total) * 100)}%`])} />
    </>
  );
}

/* ── Retail: how concentrated is revenue? ─────────────────────────── */
const CUSTOMERS = 4338;

export function RevenueCurve() {
  const id = useId();
  const [p, setP] = useState(10);
  const share = data.retail[p];
  const points = data.retail.map((y, x) => `${x} ${100 - y}`);
  const people = int(Math.round((CUSTOMERS * p) / 100));
  return (
    <>
      <p className="readout">The top {p}% of customers ({people} people) bring in {Math.round(share)}% of revenue.</p>
      <Plot max={100} step={20} tick={(t) => `${t}%`} axis={
        <div className="control">
          <div className="axis percent" aria-hidden="true">{[0, 25, 50, 75, 100].map((t) => <span key={t} style={{ left: `${t}%` }}>{t}%</span>)}</div>
          <input id={id} type="range" min="0" max="100" value={p} onChange={(e) => setP(Math.max(1, +e.target.value))}
            aria-valuetext={`Top ${p}% of customers, ${Math.round(share)}% of revenue`} />
          <label htmlFor={id}>Drag to include more customers, biggest spenders first</label>
        </div>
      }>
        <svg className="curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="guide" d={`M0 ${100 - share}H${p}V100`} />
          <path className="line" d={`M${points.join("L")}`} />
        </svg>
        <span className="dot" style={{ left: `${p}%`, bottom: `${share}%` }} />
      </Plot>
      <Numbers head={["Top customers", "Share of revenue"]}
        rows={[1, 5, 10, 20, 30, 40, 50, 75, 100].map((x) => [`${x}%`, `${data.retail[x]}%`])} />
    </>
  );
}

/* ── Plain columns, shared by games and layoffs ───────────────────── */
function Columns({ rows, max, step, tick, describe, label, axis }) {
  const [i, bind] = usePick(rows.length, describe, label);
  return (
    <>
      <p className="readout">{describe(i)}</p>
      <Plot max={max} step={step} tick={tick} axis={axis}>
        <div className="hit columns" {...bind}>
          {rows.map((r, k) => (
            <span key={r.key} className={`slot${i !== null && i !== k ? " dim" : ""}`}>
              <span className={r.mark ? "bar mark" : "bar"} style={{ height: `${(r.value / max) * 100}%` }} />
            </span>
          ))}
        </div>
      </Plot>
    </>
  );
}

export function ScoreChart() {
  const [kind, setKind] = useState("mean");
  const describe = (i) => {
    if (i === null) return kind === "mean"
      ? "Scores of 8.5 and up average 1.64M copies. Everything below averages 0.56M."
      : "The typical game scoring 8.5 and up sold 0.72M copies. Below that, 0.26M.";
    const g = data.games[i];
    return `Score ${g.band.toLowerCase()}: ${g[kind].toFixed(2)}M copies ${kind === "mean" ? "on average" : "for the typical game"}, from ${int(g.n)} releases.`;
  };
  return (
    <>
      <fieldset className="toggle">
        <legend className="sr">Sales measure</legend>
        {[["mean", "Average"], ["median", "Median"]].map(([v, text]) => (
          <label key={v}>
            <input type="radio" name="measure" value={v} checked={kind === v} onChange={() => setKind(v)} />
            <span>{text}</span>
          </label>
        ))}
      </fieldset>
      <Columns label="Copies sold by critic score" max={2.5} step={0.5} tick={(t) => `${t}M`} describe={describe}
        rows={data.games.map((g, k) => ({ key: g.band, value: g[kind], mark: k >= 6 }))}
        axis={<div className="axis" aria-hidden="true">{["<5", "5", "6", "7", "7.5", "8", "8.5", "9+"].map((t) => <span key={t}>{t}</span>)}</div>} />
      <p className="axis-title">Critic score</p>
      <Numbers head={["Critic score", "Average (M copies)", "Median (M copies)", "Releases"]}
        rows={data.games.map((g) => [g.band, g.mean.toFixed(2), g.median.toFixed(2), int(g.n)])} />
    </>
  );
}

const monthName = (m) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export function LayoffsChart() {
  const describe = (i) => i === null
    ? "2023 up to March 6: 125,677 people. All of 2022: 160,661."
    : `${monthName(data.layoffs[i].month)}: ${int(data.layoffs[i].n)} people laid off.`;
  return (
    <>
      <Columns label="People laid off by month" max={100000} step={20000} tick={(t) => `${t / 1000}K`} describe={describe}
        rows={data.layoffs.map((m) => ({ key: m.month, value: m.n, mark: m.month.startsWith("2023") }))}
        axis={
          <div className="axis spans" aria-hidden="true">
            {[["2020", 10], ["2021", 12], ["2022", 12], ["2023", 3]].map(([y, n]) => <span key={y} style={{ flexGrow: n }}>{y}</span>)}
          </div>
        } />
      <Numbers head={["Month", "People laid off"]} rows={data.layoffs.map((m) => [monthName(m.month), int(m.n)])} />
    </>
  );
}
