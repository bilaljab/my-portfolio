/* Every scene lays the same kind of squares out in one 47.4 by 31 box, so the
   chart keeps its size and place while the squares move from one to the next.
   A square is { x, y, s: size, on: filled or outlined, col: which group }. */
import { nyc, retail, games } from "./data.json";

export const W = 47.4, H = 31;
const int = (n) => n.toLocaleString("en-US");

/* Fill one group from the bottom up, `across` squares per row. */
function block(out, col, x0, across, count, isOn, s = 1) {
  for (let k = 0; k < count; k++) {
    out.push({ x: x0 + (k % across) * s, y: H - (Math.floor(k / across) + 1) * s, s, on: isOn(k), col });
  }
}

const columns = (n, across, gap) => Array.from({ length: n }, (_, i) => ({ x: i * (across + gap), w: across }));

const years = nyc.map((y) => {
  const total = Math.round(y.total / 5);
  return { ...y, total5: total, blank5: Math.round(y.blank / 5) };
});

function funding(view) {
  const squares = [];
  if (view === "all") {
    const total = years.reduce((n, y) => n + y.total5, 0), blank = years.reduce((n, y) => n + y.blank5, 0);
    block(squares, 0, 0.1, 40, total, (k) => k < blank, 1.18);
    return { squares, groups: [] };
  }
  const groups = columns(years.length, 3, 0.7);
  years.forEach((y, i) => {
    block(squares, i, groups[i].x, 3, y.total5, (k) => k < y.blank5);
    Object.assign(groups[i], {
      label: `’${String(y.year).slice(2)}`,
      text: `In ${y.year}, $${y.blank.toFixed(0)}M of $${y.total.toFixed(0)}M had no program name. That’s ${Math.round((y.blank / y.total) * 100)}%.`,
    });
  });
  return { squares, groups };
}

function customers(p) {
  const squares = [];
  const groups = [{ x: 0, w: 22, label: "Customers" }, { x: 25.4, w: 22, label: "Revenue before returns" }];
  block(squares, 0, 0, 20, 500, (k) => k < p * 5, 1.1);
  block(squares, 1, 25.4, 20, 500, (k) => k < Math.round(retail[p] * 5), 1.1);
  return { squares, groups };
}

function scores(kind) {
  const squares = [];
  const groups = columns(games.length, 4, 2.2);
  games.forEach((g, i) => {
    block(squares, i, groups[i].x, 4, Math.round(g[kind] / 0.02), () => i >= 6);
    Object.assign(groups[i], {
      label: ["<5", "5", "6", "7", "7.5", "8", "8.5", "9+"][i],
      text: `Score ${g.band.toLowerCase()}: ${g[kind].toFixed(2)}M copies ${kind === "mean" ? "on average" : "for the typical game"}, from ${int(g.n)} releases.`,
    });
  });
  return { squares, groups };
}

function warehouse() {
  const squares = [];
  const s = 4.6;
  const kinds = [
    [15, 0, 3, "Row counts", "15 checks compare row counts, so every table has as many rows as its source."],
    [8, 1, 2, "Keys", "8 checks look for duplicate, missing and orphan keys. There are none."],
    [3, 1, 2, "Sales totals", "3 checks compare sales, quantities and orders. All match the source."],
    [7, 2, 2, "History", "7 checks confirm that a changed customer or product keeps its earlier versions."],
  ];
  let x = 0;
  const groups = kinds.map(([passed, info, across, label, text], i) => {
    const g = { x, w: across * s, label, text };
    block(squares, i, x, across, passed + info, (k) => k < passed, s);
    x += across * s + 1.73;
    return g;
  });
  return { squares, groups };
}

export const PROJECTS = {
  nyc: {
    tab: "NYC funding", from: "From my analysis of 97,000 public records", start: "year", scene: funding, plot: "Funding by year",
    options: [["year", "By year"], ["all", "All together"]],
    say: () => "82% of New York City Council’s discretionary funding has no program name on record",
    on: "No program name", off: "Program named", unit: "One square is about $5M. Pick a year.",
  },
  warehouse: {
    tab: "Warehouse", from: "From my final project at Data Pill", start: null, scene: warehouse, plot: "Checks by type",
    say: () => "My sales warehouse passed all 33 checks, and its totals match the source",
    on: "Passed", off: "Information only", unit: "One square is one check. Pick a type.",
  },
  retail: {
    tab: "Online shop", from: "From my analysis of 541,909 invoice lines", start: 10, scene: customers,
    say: (p) => `The top ${p}% of an online shop’s customers bring in ${Math.round(retail[p])}% of its revenue`,
    on: "Biggest spenders", off: "Everyone else", unit: "One square is 0.2%",
  },
  games: {
    tab: "Video games", from: "From my analysis of 18,859 game releases", start: "mean", scene: scores, plot: "Copies sold by critic score",
    options: [["mean", "Average"], ["median", "Median"]],
    say: (kind) => kind === "mean"
      ? "Games scoring 8.5 or higher average 1.64M copies. The rest average 0.56M."
      : "The typical game scoring 8.5 or higher sold 0.72M copies. Below that, 0.26M.",
    on: "Score 8.5 or higher", off: "Below 8.5", unit: "One square is about 20,000 copies. Pick a score.",
  },
};
