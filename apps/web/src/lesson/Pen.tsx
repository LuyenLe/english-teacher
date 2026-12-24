// Writing: animated letter model, and a writing area with ruled lines. Drawings stay on the screen and are never stored.
import { useEffect, useRef, useState } from "react";
import { useBundle, useL } from "./context";

export interface Shape { width: number; paths: string[]; cue?: string }
export const BASIC: Record<string, Shape> = {
  down: { width: 0, paths: ["M0 0 L0 100"] },
  across: { width: 80, paths: ["M0 50 L80 50"] },
  circle: { width: 58, paths: ["M52.8 54.4 A29 29 0 1 0 5.2 87.6 A29 29 0 0 0 52.8 54.4"] },
  slant: { width: 50, paths: ["M50 0 L0 100"] },
};
export function useShape(k: string): Shape | null {
  return BASIC[k] ?? useBundle().letterforms?.[k] ?? null;
}
const LINES = [[0, "sky"], [42, "mid"], [100, "base"], [142, "sky"]] as const;
export const Ruled = ({ from, to }: { from: number; to: number }) => (
  <g className="ruled" aria-hidden="true">{LINES.map(([y, c]) => <path key={y} d={`M${from} ${y} H${to}`} className={c} />)}</g>
);
const start = (d: string) => /^M(-?[\d.]+) (-?[\d.]+)/.exec(d)!.slice(1).map(Number);

/** Shows how a letter is written: start dots with stroke numbers, then the strokes draw themselves one by one. */
export function StrokeModel({ shape, name, animate = true, round = 0 }: { shape: Shape; name: string; animate?: boolean; round?: number }) {
  return (
    <svg key={round} className={`strokes${animate ? " run" : ""}`} viewBox={`-26 -14 ${shape.width + 52} 170`} role="img" aria-label={name}>
      <Ruled from={-26} to={shape.width + 26} />
      {shape.paths.map((d, i) => <path key={i} d={d} className="ghost" />)}
      {shape.paths.map((d, i) => <path key={i} d={d} pathLength={1} className="ink" style={{ animationDelay: `${0.4 + i * 1.3}s` }} />)}
      {shape.paths.map((d, i) => {
        const [x, y] = start(d);
        return (
          <g key={i} className="dot"><circle cx={x} cy={y} r={7.5} /><text x={x} y={y + 3.6}>{i + 1}</text></g>
        );
      })}
    </svg>
  );
}

/**
 * Ruled writing area. `guides` are models to trace, from strong to none, so the help fades.
 * The drawing is kept by the browser only while the step is open.
 */
export function Pad({ guides = [], units, height = 150, label, onInk, padRef }: {
  guides?: { shape: Shape; strength: 0 | 1 | 2 }[]; units: number; height?: number; label: string; onInk?: () => void; padRef?: (snapshot: () => string | null) => void;
}) {
  const t = useL();
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrote = useRef(false);
  const [, redraw] = useState(0);
  const last = useRef<{ x: number; y: number } | null>(null);
  const pointer = useRef<number | null>(null); // the finger or pen that is writing; a resting hand is another pointer and draws nothing
  useEffect(() => {
    const c = canvas.current!;
    const fit = () => {
      const r = c.getBoundingClientRect();
      const d = window.devicePixelRatio || 1;
      if (!r.width || (c.width === Math.round(r.width * d) && c.height === Math.round(r.height * d))) return;
      const keep = wrote.current ? c.toDataURL() : null;
      c.width = Math.round(r.width * d);
      c.height = Math.round(r.height * d);
      if (keep) {
        const img = new Image();
        img.onload = () => c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
        img.src = keep;
      }
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  // The braces matter: whatever an effect returns is run as its clean-up.
  useEffect(() => { padRef?.(() => (wrote.current ? (canvas.current?.toDataURL() ?? null) : null)); }, [padRef]);
  const at = (e: React.PointerEvent) => {
    const c = canvas.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };
  const line = (p: { x: number; y: number }) => {
    const g = canvas.current!.getContext("2d");
    if (!g || !last.current) return;
    g.lineWidth = canvas.current!.height / 22;
    g.lineCap = "round";
    g.strokeStyle = "#1d57b5";
    g.beginPath();
    g.moveTo(last.current.x, last.current.y);
    g.lineTo(p.x, p.y);
    g.stroke();
    last.current = p;
  };
  const lift = (e: React.PointerEvent) => { if (e.pointerId === pointer.current) pointer.current = last.current = null; };
  const slot = guides.length ? units / guides.length : units;
  return (
    <div className="pad" style={{ aspectRatio: `${units} / ${height + 20}` }}>
      <svg viewBox={`0 -14 ${units} ${height + 20}`} aria-hidden="true">
        <Ruled from={0} to={units} />
        {guides.map((g, i) => (
          <g key={i} transform={`translate(${i * slot + (slot - g.shape.width) / 2} 0)`}>
            {g.strength > 0 && g.shape.paths.map((d, n) => <path key={n} d={d} className={g.strength === 2 ? "ghost strong" : "ghost"} />)}
            {g.shape.paths.slice(0, 1).map((d, n) => { const [x, y] = start(d); return <circle key={n} cx={x} cy={y} r={5} className="startdot" />; })}
          </g>
        ))}
      </svg>
      <canvas
        ref={canvas} role="img" aria-label={`${label}. ${t("pad")}`}
        onPointerDown={(e) => { if (pointer.current !== null && e.pointerType !== "pen") return; pointer.current = e.pointerId; e.currentTarget.setPointerCapture?.(e.pointerId); last.current = at(e); line({ ...last.current, x: last.current.x + 0.1 }); if (!wrote.current) { wrote.current = true; redraw((n) => n + 1); onInk?.(); } }}
        onPointerMove={(e) => e.pointerId === pointer.current && line(at(e))}
        onPointerUp={lift}
        onPointerCancel={lift}
      />
      {wrote.current && (
        <button type="button" className="ghostbtn clear" onClick={() => { const c = canvas.current!; c.getContext("2d")?.clearRect(0, 0, c.width, c.height); wrote.current = false; redraw((n) => n + 1); }}>{t("clear")}</button>
      )}
    </div>
  );
}

export function LetterPractice({ letter, tries = 3 }: { letter: string; tries?: number }) {
  const t = useL();
  const shape = useShape(letter);
  const [round, setRound] = useState(0);
  if (!shape) return null;
  const strengths = [2, 1, 0] as const;
  return (
    <div className="practice">
      <div className="model">
        <StrokeModel shape={shape} name={letter} round={round} />
        <button type="button" className="ghostbtn" onClick={() => setRound(round + 1)}>{t("watch")}</button>
      </div>
      <Pad units={Math.max(tries * 110, 200)} label={`${t("trace")}: ${letter}`} guides={Array.from({ length: tries }, (_, i) => ({ shape, strength: strengths[Math.min(i, 2)] }))} />
    </div>
  );
}
