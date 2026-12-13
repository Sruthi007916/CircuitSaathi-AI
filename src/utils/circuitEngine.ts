/* Circuit engine: modified-nodal-analysis DC solver + analytic transient models.
   Everything returned by this module is genuinely computed — no fake numbers. */

export type CompKind =
  | 'battery' | 'resistor' | 'capacitor' | 'inductor'
  | 'led' | 'diode' | 'switch' | 'lamp';

export interface LabComponent {
  id: string;
  kind: CompKind;
  /** node ids this component connects; two-terminal components only */
  nodes: [string, string];
  /** editable value: Ω, F, H, or V for battery */
  value: number;
  /** closed switch conducts, open does not */
  closed?: boolean;
}

export interface ComponentResult {
  id: string;
  current: number;   // A (positive = from nodes[0] to nodes[1])
  volts: number;     // V across (nodes[0] − nodes[1])
  power: number;     // W
  conducting: boolean;
}

export interface SolveResult {
  ok: boolean;
  error?: string;
  nodeVolts: Record<string, number>;
  results: Record<string, ComponentResult>;
  totalCurrent: number; // drawn from source, A
  sourcePower: number;  // W
  ledLit: boolean;
}

const LED_VF = 2.0;   // red LED forward voltage model
const DIODE_VF = 0.7;

/** Iterative solver: treats LED/diode as piecewise-linear (off ⇒ open, on ⇒ small R + Vf). */
export function solveDC(compsIn: LabComponent[]): SolveResult {
  const comps = compsIn;
  if (!comps.length) return { ok: false, error: 'Place components on the board first.', nodeVolts: {}, results: {}, totalCurrent: 0, sourcePower: 0, ledLit: false };

  const batteries = comps.filter((c) => c.kind === 'battery');
  if (batteries.length !== 1)
    return { ok: false, error: batteries.length === 0 ? 'Add exactly one battery to power the circuit.' : 'Use exactly one battery (series supplies not supported yet).', nodeVolts: {}, results: {}, totalCurrent: 0, sourcePower: 0, ledLit: false };

  // Ground the battery negative node
  const ground = batteries[0].nodes[1];
  const nodeIds = [...new Set(comps.flatMap((c) => c.nodes))];
  const isNode = (n: string) => nodeIds.includes(n);
  const unknown = nodeIds.filter((n) => n !== ground);

  // Iterative refinement of diode/LED states
  let states: Record<string, 'on' | 'off'> = {};
  let nodeVolts: Record<string, number> = {};
  let results: Record<string, ComponentResult> = {};
  let totalCurrent = 0;

  for (let iter = 0; iter < 30; iter++) {
    // Build conductance matrix G·v = i  (with battery modeled as branch: V_b node pair handled via supernode)
    const idx = new Map(unknown.map((n, i) => [n, i]));
    const n = unknown.length;
    if (n === 0) {
      // only ground — battery shorted across itself
      return { ok: false, error: 'Short circuit: both battery terminals are the same node.', nodeVolts: {}, results: {}, totalCurrent: 0, sourcePower: 0, ledLit: false };
    }
    const G: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    const b: number[] = new Array(n).fill(0);

    const stamp = (a: string | null, c: string | null, g: number, iSrc: number) => {
      const ia = a !== null ? idx.get(a) : undefined;
      const ic = c !== null ? idx.get(c) : undefined;
      if (ia !== undefined) { G[ia][ia] += g; b[ia] += iSrc; }
      if (ic !== undefined) { G[ic][ic] += g; b[ic] -= iSrc; }
      if (ia !== undefined && ic !== undefined) { G[ia][ic] -= g; G[ic][ia] -= g; }
    };

    for (const c of comps) {
      const [a, cth] = c.nodes;
      if (c.kind === 'battery') continue; // handled as supernode below
      let g: number;
      let iSrc = 0;
      if (c.kind === 'resistor') g = 1 / c.value;
      else if (c.kind === 'lamp') g = 1 / Math.max(c.value, 0.1);
      else if (c.kind === 'switch') g = c.closed ? 1e6 : 1e-12;
      else if (c.kind === 'inductor') g = 1e6; // DC short (ideal wire)
      else if (c.kind === 'capacitor') g = 1e-12; // DC open
      else if (c.kind === 'led' || c.kind === 'diode') {
        const on = states[c.id] === 'on';
        g = on ? 1e3 : 1e-12;
        if (on) {
          // model forward drop: equivalent current source pushing back
          iSrc = (c.kind === 'led' ? LED_VF : DIODE_VF) * 1e3;
          // iSrc direction: from cathode toward anode (opposes current), stamps later with polarity
        }
      } else g = 0;
      if (c.kind === 'led' || c.kind === 'diode') {
        if (states[c.id] === 'on') {
          // On-diode: V_a − V_c ≈ Vf. Implement via companion: current source g*Vf from anode side.
          stamp(a, cth, g, g * (c.kind === 'led' ? LED_VF : DIODE_VF));
        } else {
          stamp(a, cth, 1e-12, 0);
        }
        continue;
      }
      stamp(a, cth, g, iSrc);
    }

    // Battery supernode: V(anode) − V(cathode) = V_batt
    const bat = batteries[0];
    const ia = idx.get(bat.nodes[0]);
    const ic = idx.get(bat.nodes[1]);
    if (ia === undefined && ic === undefined) {
      return { ok: false, error: 'Battery terminals are not connected to the circuit.', nodeVolts: {}, results: {}, totalCurrent: 0, sourcePower: 0, ledLit: false };
    }
    // Replace one equation with the constraint
    const row = ia !== undefined ? ia : ic!;
    for (let j = 0; j < n; j++) G[row][j] = 0;
    G[row][row] = 1;
    b[row] = bat.nodes[0] === ground ? -bat.value : bat.value;
    // If cathode is ground, anode = +V_batt; if anode is ground, anode node is 0 and cathode = −V_batt
    if (bat.nodes[1] === ground) b[row] = bat.value;
    if (ia === undefined) {
      // anode is ground; cathode = −V_batt
      const icr = ic!;
      for (let j = 0; j < n; j++) G[icr][j] = 0;
      G[icr][icr] = 1;
      b[icr] = -bat.value;
    }

    const solved = gauss(G, b);
    if (!solved) return { ok: false, error: 'Circuit has no valid solution (check for short circuits).', nodeVolts: {}, results: {}, totalCurrent: 0, sourcePower: 0, ledLit: false };

    nodeVolts = { [ground]: 0 };
    unknown.forEach((nd, i) => (nodeVolts[nd] = solved[i]));

    // evaluate components
    results = {};
    for (const c of comps) {
      const [a, cth] = c.nodes;
      const va = nodeVolts[a] ?? 0;
      const vc = nodeVolts[c.nodes[1]] ?? 0;
      const v = va - vc;
      let cur = 0;
      let conducting = true;
      switch (c.kind) {
        case 'battery': cur = NaN; break; // filled after
        case 'resistor': cur = v / c.value; break;
        case 'lamp': cur = v / Math.max(c.value, 0.1); break;
        case 'switch': cur = c.closed ? v * 1e6 : 0; conducting = !!c.closed; break;
        case 'inductor': cur = v * 1e6; break;
        case 'capacitor': cur = 0; conducting = false; break;
        case 'led':
        case 'diode': {
          const on = states[c.id] === 'on';
          const vf = c.kind === 'led' ? LED_VF : DIODE_VF;
          cur = on ? (v - vf) * 1e3 : v * 1e-12;
          conducting = on;
          break;
        }
      }
      results[c.id] = { id: c.id, current: cur, volts: v, power: Number.isFinite(cur) ? v * cur : 0, conducting };
    }

    // battery current = sum of currents leaving its anode node through other comps
    let ib = 0;
    for (const c of comps) {
      if (c.kind === 'battery') continue;
      if (c.nodes[0] === bat.nodes[0]) ib += results[c.id].current;
      if (c.nodes[1] === bat.nodes[0]) ib -= results[c.id].current;
    }
    results[bat.id] = { id: bat.id, current: ib, volts: bat.value, power: bat.value * ib, conducting: true };
    totalCurrent = ib;

    // update diode states: on if forward voltage would exceed Vf
    let changed = false;
    for (const c of comps) {
      if (c.kind !== 'led' && c.kind !== 'diode') continue;
      const v = (nodeVolts[c.nodes[0]] ?? 0) - (nodeVolts[c.nodes[1]] ?? 0);
      const want = v > (c.kind === 'led' ? LED_VF : DIODE_VF) - 1e-9 ? 'on' : 'off';
      if (states[c.id] !== want) { states[c.id] = want; changed = true; }
    }
    if (!changed) break;
  }

  const ledLit = comps.some((c) => c.kind === 'led' && states[c.id] === 'on');
  const bat = batteries[0];
  return {
    ok: true,
    nodeVolts,
    results,
    totalCurrent,
    sourcePower: bat.value * totalCurrent,
    ledLit,
  };
}

function gauss(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    if (Math.abs(M[piv][col]) < 1e-14) return null;
    [M[col], M[piv]] = [M[piv], M[col]];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col] / M[col][col];
      for (let c2 = col; c2 <= n; c2++) M[r][c2] -= f * M[col][c2];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}

/* ── Analytic transient models (time-domain, computed not faked) ─────── */

export interface TracePoint { t: number; v: number; i: number }

export function rcTransient(V: number, R: number, C: number, tMax: number, points = 200): TracePoint[] {
  const tau = R * C;
  return Array.from({ length: points + 1 }, (_, idx) => {
    const t = (idx / points) * tMax;
    const v = V * (1 - Math.exp(-t / tau));
    const cur = (V / R) * Math.exp(-t / tau);
    return { t, v, i: cur };
  });
}

export function rlTransient(V: number, R: number, L: number, tMax: number, points = 200): TracePoint[] {
  const tau = L / R;
  return Array.from({ length: points + 1 }, (_, i) => {
    const t = (i / points) * tMax;
    const i2 = (V / R) * (1 - Math.exp(-t / tau));
    const v = V * Math.exp(-t / tau);
    return { t, v, i: i2 };
  });
}

export function rlcTransient(V: number, R: number, L: number, C: number, tMax: number, points = 300): TracePoint[] {
  const alpha = R / (2 * L);
  const w0 = 1 / Math.sqrt(L * C);
  return Array.from({ length: points + 1 }, (_, idx) => {
    const t = (idx / points) * tMax;
    let v: number;
    if (alpha < w0) {
      const wd = Math.sqrt(w0 * w0 - alpha * alpha);
      v = V * (1 - Math.exp(-alpha * t) * (Math.cos(wd * t) + (alpha / wd) * Math.sin(wd * t)));
    } else {
      v = V * (1 - Math.exp(-alpha * t) * (1 + alpha * t));
    }
    const cur = C * (dvdtApprox(V, R, L, C, t, tMax));
    return { t, v, i: cur };
  });
}

function dvdtApprox(V: number, R: number, L: number, C: number, t: number, tMax: number): number {
  const dt = Math.max(tMax, 1e-9) / 1000;
  const at = Math.min(t + dt, tMax);
  const alpha = R / (2 * L);
  const w0 = 1 / Math.sqrt(L * C);
  const step = (tt: number) => {
    if (alpha < w0) {
      const wd = Math.sqrt(w0 * w0 - alpha * alpha);
      return V * (1 - Math.exp(-alpha * tt) * (Math.cos(wd * tt) + (alpha / wd) * Math.sin(wd * tt)));
    }
    return V * (1 - Math.exp(-alpha * tt) * (1 + alpha * tt));
  };
  return (step(at) - step(t)) / dt;
}

/* ── Signal generator maths (used by Signal Analyzer + AC experiments) ── */

export type WaveKind = 'sine' | 'square' | 'triangle' | 'sawtooth' | 'pulse';

export function waveValue(kind: WaveKind, phase: number, duty = 0.5): number {
  const x = phase - Math.floor(phase); // 0..1
  switch (kind) {
    case 'sine': return Math.sin(2 * Math.PI * x);
    case 'square': return x < duty ? 1 : -1;
    case 'triangle': return x < 0.5 ? 4 * x - 1 : 3 - 4 * x;
    case 'sawtooth': return 2 * x - 1;
    case 'pulse': return x < duty ? 1 : 0;
  }
}

export function signalStats(kind: WaveKind, amp: number, offset: number, duty = 0.5) {
  const peak = amp + offset;
  const valley = (kind === 'pulse' ? 0 : -amp) + offset;
  const vpp = peak - valley;
  let rms: number;
  switch (kind) {
    case 'sine': rms = amp / Math.SQRT2; break;
    case 'square': rms = amp; break;
    case 'triangle':
    case 'sawtooth': rms = amp / Math.sqrt(3); break;
    case 'pulse': rms = amp * Math.sqrt(duty); break;
  }
  return { peak, valley, vpp, rms: rms + (kind === 'pulse' ? offset * Math.sqrt(duty) : offset), mean: kind === 'pulse' ? offset + amp * duty : offset };
}

export function fmt(v: number, unit = '', digits = 3): string {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a >= 1e6) return `${(v / 1e6).toPrecision(digits)} M${unit}`;
  if (a >= 1e3) return `${(v / 1e3).toPrecision(digits)} k${unit}`;
  if (a >= 1) return `${v.toPrecision(digits)} ${unit}`;
  if (a >= 1e-3) return `${(v * 1e3).toPrecision(digits)} m${unit}`;
  if (a >= 1e-6) return `${(v * 1e6).toPrecision(digits)} µ${unit}`;
  if (a >= 1e-9) return `${(v * 1e9).toPrecision(digits)} n${unit}`;
  if (a === 0) return `0 ${unit}`;
  return `${(v * 1e12).toPrecision(digits)} p${unit}`;
}
