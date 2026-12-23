import { useEffect, useId, useRef, useState } from "react";
import { GAP, createEngine } from "./engine.js";
import { H, PROJECTS, W } from "./scenes.js";

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const r2 = (n) => +n.toFixed(2);

/* The same squares as an SVG. This is what the server renders, what shows
   without JavaScript, and what stays when the visitor prefers less motion.
   Five rows of one group make a brick, and bricks drop in one after another. */
export function Squares({ scene, picked = null, drop = false }) {
  const bricks = new Map();
  for (const q of scene.squares) {
    const row = Math.floor((H - q.y - q.s + 0.01) / 5);
    const key = `${q.col}-${row}`;
    if (!bricks.has(key)) bricks.set(key, { key, col: q.col, row, on: "", off: "" });
    const w = r2(q.s * (1 - GAP)), pad = (q.s * GAP) / 2, inset = q.on ? 0 : 0.06, a = r2(w - inset * 2);
    bricks.get(key)[q.on ? "on" : "off"] += `M${r2(q.x + pad + inset)} ${r2(q.y + pad + inset)}h${a}v${a}h-${a}z`;
  }
  return (
    <svg className={drop ? "squares drop" : "squares"} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {[...bricks.values()].map((b) => (
        <g key={b.key} className={picked !== null && picked !== b.col ? "dim" : undefined}
          style={drop ? { animationDelay: `${b.col * 45 + b.row * 110}ms` } : undefined}>
          {b.on && <path className="on" d={b.on} />}
          {b.off && <path className="off" d={b.off} />}
        </g>
      ))}
    </svg>
  );
}

export function Hero({ children }) {
  const [project, setProject] = useState("nyc");
  const p = PROJECTS[project];
  const id = useId();
  const canvas = useRef(null), engine = useRef(null), pointer = useRef(null), before = useRef(null);
  const [values, setValues] = useState(() => Object.fromEntries(Object.entries(PROJECTS).map(([k, v]) => [k, v.start])));
  const [pick, setPick] = useState({ project, i: null });
  const [live, setLive] = useState(false);
  const value = values[project];
  const i = pick.project === project ? pick.i : null;
  const scene = p.scene(value);
  const canPick = scene.groups.length > 0 && scene.groups[0].text;

  /* The canvas is ready from the start but stays hidden behind the SVG until
     the visitor does something. With reduced motion there is no canvas at all. */
  const start = () => { if (engine.current) setLive(true); };
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    engine.current = createEngine(canvas.current);
    return () => { engine.current.destroy(); engine.current = null; };
  }, []);

  const shown = useRef("nyc-year");
  useEffect(() => {
    const now = typeof value === "number" ? project : `${project}-${value}`;
    engine.current?.show(PROJECTS[project].scene(value).squares, shown.current !== now);
    shown.current = now;
  }, [project, value]);
  useEffect(() => { engine.current?.pick(i); }, [i]);
  useEffect(() => {
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const again = () => engine.current?.recolor();
    scheme.addEventListener("change", again);
    return () => scheme.removeEventListener("change", again);
  }, []);

  const set = (v) => { start(); setPick({ project, i: null }); setValues({ ...values, [project]: v }); };

  function onPointer(e) {
    start();
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left, y = e.clientY - box.top, was = pointer.current;
    pointer.current = { x, y };
    if (was) engine.current?.knock(x, y, x - was.x, y - was.y);
    else if (e.type === "pointerdown") engine.current?.knock(x, y, 0, -14);
    if (!canPick) return;
    const at = (x / box.width) * W;
    const near = scene.groups.reduce((best, g, k) => {
      const d = Math.abs(at - g.x - g.w / 2) - g.w / 2;
      return d < best.d ? { d, k } : best;
    }, { d: Infinity, k: 0 });
    if (near.k !== i) setPick({ project, i: near.k });
  }
  function onKeyDown(e) {
    const from = i ?? -1, end = scene.groups.length - 1;
    if (e.key === "Escape") return setPick({ project, i: null });
    const to = { ArrowRight: from + 1, ArrowUp: from + 1, ArrowLeft: from - 1, ArrowDown: from - 1, Home: 0, End: end }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    start();
    setPick({ project, i: clamp(to, 0, end) });
  }

  return (
    <section className={`hero ${project}`}>
      {children}
      <fieldset className="tabs">
        <legend className="sr">Pick a project</legend>
        {Object.entries(PROJECTS).map(([k, v]) => (
          <label key={k} className={k}>
            <input type="radio" name={`${id}-project`} value={k} checked={project === k} onChange={() => { start(); setProject(k); }} />
            <span>{v.tab}</span>
          </label>
        ))}
      </fieldset>
      <div className="stage">
        <h2 className="say" aria-live="polite">{i === null ? p.say(value) : scene.groups[i].text}</h2>
        <p className="from">{p.from}</p>
        <div className={live ? "plot live" : "plot"}
          {...(canPick && {
            role: "slider", tabIndex: 0, "aria-label": p.plot, "aria-valuemin": 1, "aria-valuemax": scene.groups.length,
            "aria-valuenow": (i ?? 0) + 1, "aria-valuetext": i === null ? "None picked" : scene.groups[i].label, onKeyDown,
          })}
          onPointerMove={onPointer} onPointerDown={(e) => { before.current = i; onPointer(e); }}
          onPointerUp={(e) => { // a second tap on the same group goes back to the main finding
            if (e.pointerType === "mouse") return;
            pointer.current = null;
            if (i !== null && before.current === i) setPick({ project, i: null });
          }}
          onPointerCancel={() => { pointer.current = null; setPick({ project, i: null }); }} // it was a scroll
          onPointerLeave={(e) => { pointer.current = null; if (e.pointerType === "mouse") setPick({ project, i: null }); }}
          onBlur={() => setPick({ project, i: null })}>
          {!live && <Squares scene={scene} picked={i} drop={project === "nyc" && value === "year"} />}
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        <div className="axis" aria-hidden="true">
          {scene.groups.map((g) => <span key={g.label} style={{ left: `${(g.x / W) * 100}%`, width: `${(g.w / W) * 100}%` }}>{g.label}</span>)}
        </div>
        <div className="under">
          <ul className="legend">
            <li><i className="key" />{p.on}</li>
            <li><i className="key off" />{p.off}</li>
            <li>{p.unit}</li>
          </ul>
          {p.options && (
            <fieldset className="toggle">
              <legend className="sr">Arrange the squares</legend>
              {p.options.map(([v, text]) => (
                <label key={v}><input type="radio" name={`${id}-view`} value={v} checked={value === v} onChange={() => set(v)} /><span>{text}</span></label>
              ))}
            </fieldset>
          )}
          {project === "retail" && (
            <label className="drag">
              <span>Drag to add customers</span>
              <input type="range" min="1" max="100" value={value} onChange={(e) => set(+e.target.value)} aria-valuetext={`Top ${value}%`} />
            </label>
          )}
          <a className="see" href={`#p-${project}`}>See the project</a>
        </div>
      </div>
    </section>
  );
}
