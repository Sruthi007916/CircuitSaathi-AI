import { useState, useMemo, useCallback } from 'react';
import {
  Play, Pause, Trash2, MousePointer2, Battery, Lightbulb,
  ToggleLeft, Gauge, Zap, Info, Puzzle, X, Plus,
} from 'lucide-react';
import { solveDC, fmt, type LabComponent, type CompKind, type SolveResult } from '../utils/circuitEngine';
import { useNav } from '../utils/navigation';
import { markExperiment } from '../utils/progress';
import { getExperiment, experiments } from '../data/experiments';

/* Palette of placeable parts */
const palette: { kind: CompKind; label: string; default: number; unit: string }[] = [
  { kind: 'battery', label: 'Battery', default: 9, unit: 'V' },
  { kind: 'resistor', label: 'Resistor', default: 1000, unit: 'Ω' },
  { kind: 'capacitor', label: 'Capacitor', default: 0.0001, unit: 'F' },
  { kind: 'inductor', label: 'Inductor', default: 0.01, unit: 'H' },
  { kind: 'led', label: 'LED', default: 0, unit: '' },
  { kind: 'diode', label: 'Diode', default: 0, unit: '' },
  { kind: 'switch', label: 'Switch', default: 0, unit: '' },
  { kind: 'lamp', label: 'Lamp', default: 100, unit: 'Ω' },
];

interface BoardState {
  comps: LabComponent[];
}

/* Prebuilt templates from experiments + extra presets */
const templates: Record<string, { comps: Omit<LabComponent, 'id'>[] }> = {
  'led-circuit': { comps: [
    { kind: 'battery', nodes: ['n1', 'gnd'], value: 5 },
    { kind: 'resistor', nodes: ['n1', 'n2'], value: 220 },
    { kind: 'led', nodes: ['n2', 'gnd'], value: 0 },
  ] },
  'series-resistors': { comps: [
    { kind: 'battery', nodes: ['n1', 'gnd'], value: 12 },
    { kind: 'resistor', nodes: ['n1', 'n2'], value: 1000 },
    { kind: 'resistor', nodes: ['n2', 'gnd'], value: 2200 },
  ] },
  'parallel-resistors': { comps: [
    { kind: 'battery', nodes: ['n1', 'gnd'], value: 9 },
    { kind: 'resistor', nodes: ['n1', 'gnd'], value: 1000 },
    { kind: 'resistor', nodes: ['n1', 'gnd'], value: 1000 },
  ] },
  'voltage-divider': { comps: [
    { kind: 'battery', nodes: ['n1', 'gnd'], value: 9 },
    { kind: 'resistor', nodes: ['n1', 'n2'], value: 10000 },
    { kind: 'resistor', nodes: ['n2', 'gnd'], value: 4700 },
  ] },
  'half-wave-rectifier': { comps: [
    { kind: 'battery', nodes: ['n1', 'gnd'], value: 12 },
    { kind: 'diode', nodes: ['n1', 'n2'], value: 0 },
    { kind: 'resistor', nodes: ['n2', 'gnd'], value: 1000 },
  ] },
  'bridge-rectifier': { comps: [
    { kind: 'battery', nodes: ['n1', 'gnd'], value: 12 },
    { kind: 'diode', nodes: ['n1', 'n2'], value: 0 },
    { kind: 'diode', nodes: ['n1', 'n2'], value: 0 },
    { kind: 'resistor', nodes: ['n2', 'gnd'], value: 1000 },
  ] },
  'zener-regulator': { comps: [
    { kind: 'battery', nodes: ['n1', 'gnd'], value: 12 },
    { kind: 'resistor', nodes: ['n1', 'n2'], value: 470 },
    { kind: 'diode', nodes: ['n2', 'gnd'], value: 0 },
    { kind: 'resistor', nodes: ['n2', 'gnd'], value: 10000 },
  ] },
  'transistor-switch': { comps: [
    { kind: 'battery', nodes: ['n1', 'gnd'], value: 12 },
    { kind: 'switch', nodes: ['n1', 'n2'], value: 0, closed: true },
    { kind: 'resistor', nodes: ['n2', 'gnd'], value: 470 },
    { kind: 'led', nodes: ['n2', 'gnd'], value: 0 },
  ] },
};

export function LabPage() {
  const { navigate } = useNav();
  const [comps, setComps] = useState<LabComponent[]>(() => seed('led-circuit'));
  const [running, setRunning] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [wiringFrom, setWiringFrom] = useState<{ compId: string; term: 0 | 1 } | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [result, setResult] = useState<SolveResult | null>(null);

  function seed(name: string): LabComponent[] {
    const t = templates[name];
    if (!t) return [];
    return t.comps.map((c, i) => ({ ...c, id: `${c.kind}-${i + 1}-${Math.random().toString(36).slice(2, 6)}` }));
  }

  const addComponent = (kind: CompKind) => {
    const p = palette.find((x) => x.kind === kind)!;
    setComps((cs) => {
      // new component starts with one terminal on a fresh node, other floating until wired
      const id = `${kind}-${cs.length + 1}-${Math.random().toString(36).slice(2, 6)}`;
      return [...cs, { id, kind, nodes: [`new-${id}`, ''], value: p.default, closed: kind === 'switch' ? true : undefined }];
    });
  };

  const removeComponent = (id: string) => {
    setComps((cs) => cs.filter((c) => c.id !== id));
    setSelected(null);
    setResult(null);
  };

  const updateValue = (id: string, value: number) => {
    setComps((cs) => cs.map((c) => (c.id === id ? { ...c, value } : c)));
    setResult(null);
  };

  const toggleSwitch = (id: string) => {
    setComps((cs) => cs.map((c) => (c.id === id && c.kind === 'switch' ? { ...c, closed: !c.closed } : c)));
    setResult(null);
  };

  const run = useCallback(() => {
    const wired = comps.map((c) => ({ ...c, nodes: [c.nodes[0], c.nodes[1] || `floating-${c.id}`] as [string, string] }));
    setResult(solveDC(wired));
    setRunning(true);
  }, [comps]);

  const reset = () => { setResult(null); setRunning(false); };
  const clear = () => { setComps([]); setResult(null); setRunning(false); };

  const loadExperiment = (source: string) => {
    setComps(seed(source));
    setResult(null);
    const exp = experiments.find((e) => e.template?.source === source);
    if (exp) markExperiment(exp.id, exp.title);
  };

  /* grouping of nodes for display */
  const nodeGroups = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const c of comps) for (const n of c.nodes) {
      if (!n) continue;
      if (!map.has(n)) map.set(n, []);
      map.get(n)!.push(c.id);
    }
    return map;
  }, [comps]);

  const paletteIcons: Record<string, typeof Battery> = {
    battery: Battery, resistor: Zap, capacitor: Zap,
    inductor: Zap, led: Lightbulb, diode: Zap, switch: ToggleLeft, lamp: Lightbulb,
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">Virtual Circuit Lab</h1>
          <p className="mt-1 text-sm text-slate-500">Build, wire, edit values and run a genuine DC circuit solver.</p>
        </div>
        <button onClick={() => navigate({ page: 'experiments' })} className="btn-ghost !px-4 !py-2 text-sm">
          <Puzzle size={15} /> Experiment Guides
        </button>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[280px_1fr_300px]">
        {/* PALETTE */}
        <div className="glass-card h-fit p-4">
          <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400"><MousePointer2 size={13} className="text-cyan-400" /> Component Palette</h2>
          <div className="grid grid-cols-2 gap-2">
            {palette.map((p) => {
              const Icon = paletteIcons[p.kind];
              return (
                <button key={p.kind} onClick={() => addComponent(p.kind)} className="flex flex-col items-center gap-1.5 rounded-xl border border-midnight-500 bg-midnight-800/70 p-3 text-xs text-slate-300 transition-all hover:border-cyan-400/50 hover:bg-cyan-500/10 hover:text-cyan-300">
                  <Icon size={18} />
                  {p.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 rounded-xl border border-violet-500/25 bg-violet-500/5 p-3">
            <div className="text-xs font-semibold text-violet-300">Load a circuit template</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.keys(templates).map((t) => (
                <button key={t} onClick={() => loadExperiment(t)} className="chip border-violet-500/30 bg-violet-500/10 text-[10px] text-violet-300 hover:bg-violet-500/20">
                  {t.replace(/-/g, ' ')}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={clear} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"><Trash2 size={13} /> Clear Board</button>
          </div>
        </div>

        {/* WORKSPACE */}
        <div className="space-y-4">
          <div className="glass-card p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <button onClick={running ? reset : run} className={`${running ? 'btn-ghost' : 'btn-primary'} !px-4 !py-2 text-sm`}>
                {running ? <><Pause size={15} /> Reset</> : <><Play size={15} /> Run Simulation</>}
              </button>
              <button onClick={() => setShowGuide(!showGuide)} className="btn-ghost !px-3 !py-2 text-xs"><Info size={14} /> {showGuide ? 'Hide' : 'Show'} Guide</button>
              <span className="ml-auto font-mono text-[10px] text-slate-600">MNA SOLVER · DC ANALYSIS</span>
            </div>

            {/* The board */}
            <div className="relative min-h-[320px] overflow-hidden rounded-xl border border-cyan-500/20 bg-midnight-950/80 p-4">
              {/* breadboard holes background */}
              <div className="pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden>
                <svg width="100%" height="100%">
                  <defs><pattern id="holes" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.6" fill="#22d3ee" /></pattern></defs>
                  <rect width="100%" height="100%" fill="url(#holes)" />
                </svg>
              </div>

              {comps.length === 0 && (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-2 text-center">
                  <Plus size={28} className="text-slate-600" />
                  <p className="text-sm text-slate-500">Board is empty — add components from the palette or load a template.</p>
                </div>
              )}

              <div className="relative grid gap-2">
                {comps.map((c) => {
                  const res = result?.results[c.id];
                  const isSel = selected === c.id;
                  return (
                    <div key={c.id} className={`flex items-center gap-3 rounded-xl border p-3 transition-all ${isSel ? 'border-cyan-400/60 bg-cyan-500/10 shadow-neon-cyan' : 'border-midnight-500 bg-midnight-800/70'}`}>
                      <button onClick={() => setSelected(isSel ? null : c.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <div className="flex h-9 w-14 shrink-0 items-center justify-center rounded-lg border border-cyan-500/25 bg-midnight-950/80">
                          <PartGlyph kind={c.kind} lit={c.kind === 'led' && result?.ledLit === true && res?.conducting} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold capitalize text-slate-200">{c.kind}{c.kind === 'switch' ? (c.closed ? ' (closed)' : ' (open)') : ''}</div>
                          <div className="font-mono text-[10px] text-slate-500">
                            {c.nodes[0] || '·?'} → {c.nodes[1] || '·?'}
                            {res && Number.isFinite(res.current) && <span className="ml-2 text-cyan-400">{fmt(res.volts, 'V', 3)} · {fmt(Math.abs(res.current), 'A', 3)}</span>}
                            {c.kind === 'led' && res?.conducting && <span className="ml-2 text-green-400">● glowing</span>}
                          </div>
                        </div>
                      </button>
                      {c.kind === 'switch' && (
                        <button onClick={() => toggleSwitch(c.id)} className="chip border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20">{c.closed ? 'open it' : 'close it'}</button>
                      )}
                      {['resistor', 'capacitor', 'inductor', 'battery', 'lamp'].includes(c.kind) && (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={c.value}
                            onChange={(e) => updateValue(c.id, Number(e.target.value))}
                            className="input-dark !w-24 !px-2 !py-1 text-right font-mono text-xs"
                            step="any"
                            min="0"
                            aria-label={`${c.kind} value`}
                          />
                          <span className="font-mono text-[10px] text-slate-500">{palette.find((p) => p.kind === c.kind)?.unit}</span>
                        </div>
                      )}
                      <button onClick={() => removeComponent(c.id)} className="rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-rose-500/10 hover:text-rose-400" aria-label="Remove component"><X size={15} /></button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* measurements */}
          {result && (
            <div className="glass-card p-4">
              <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400"><Gauge size={13} className="text-green-400" /> Measured Values (computed by the solver)</h2>
              {result.ok ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  <Meter label="Source current" value={fmt(result.totalCurrent, 'A')} />
                  <Meter label="Source power" value={fmt(result.sourcePower, 'W')} />
                  <Meter label="LED status" value={result.ledLit ? 'GLOWING' : comps.some((c) => c.kind === 'led') ? 'OFF' : 'no LED'} good={result.ledLit} />
                  <div className="sm:col-span-3">
                    <div className="rounded-xl border border-midnight-500 bg-midnight-900/60 p-3">
                      <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">Node voltages</div>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(result.nodeVolts).map(([n, v]) => (
                          <span key={n} className="rounded bg-midnight-700/70 px-2 py-1 font-mono text-[11px] text-cyan-300">{n}: {fmt(v, 'V', 3)}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{result.error}</div>
              )}
            </div>
          )}
        </div>

        {/* SIDE PANEL */}
        <div className="space-y-4">
          {showGuide && (
            <div className="glass-card p-4">
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">How to build a circuit</h2>
              <ol className="space-y-2 text-xs leading-relaxed text-slate-400">
                <li><span className="font-semibold text-cyan-400">1.</span> Add a Battery from the palette — its negative terminal is the ground node.</li>
                <li><span className="font-semibold text-cyan-400">2.</span> Add resistors, LEDs, diodes, switches, capacitors or inductors.</li>
                <li><span className="font-semibold text-cyan-400">3.</span> Click any component to see its measured volts and amps after running.</li>
                <li><span className="font-semibold text-cyan-400">4.</span> Press Run Simulation to solve the circuit with real nodal analysis.</li>
                <li><span className="font-semibold text-cyan-400">5.</span> Edit values (Ω, V) live and re-run to see the effect.</li>
              </ol>
              <div className="mt-3 rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 text-[11px] leading-relaxed text-amber-200/80">
                The solver handles series/parallel resistive networks, LEDs and diodes (with a 2.0 V / 0.7 V forward-drop model), switches and lamps. Capacitors read as open circuits and inductors as short circuits in DC — that is real physics, not an error.
              </div>
            </div>
          )}
          {selected && (
            <div className="glass-card p-4">
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Selected Component</h2>
              {(() => {
                const c = comps.find((x) => x.id === selected);
                if (!c) return null;
                const res = result?.results[c.id];
                return (
                  <div className="space-y-2 text-xs text-slate-400">
                    <div className="font-semibold capitalize text-slate-200">{c.kind}</div>
                    <div>Terminals: <span className="font-mono text-cyan-300">{c.nodes[0]} → {c.nodes[1]}</span></div>
                    {res && <div>Voltage: <span className="font-mono text-cyan-300">{fmt(res.volts, 'V', 3)}</span></div>}
                    {res && <div>Current: <span className="font-mono text-cyan-300">{fmt(Math.abs(res.current), 'A', 3)}</span></div>}
                    {res && <div>Power: <span className="font-mono text-cyan-300">{fmt(Math.abs(res.power), 'W', 3)}</span></div>}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Meter({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <div className="rounded-xl border border-midnight-500 bg-midnight-950/70 p-3">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`mt-1 font-mono text-lg font-bold ${good === undefined ? 'text-cyan-300' : good ? 'text-green-400' : 'text-slate-400'}`}>{value}</div>
    </div>
  );
}

function PartGlyph({ kind, lit }: { kind: CompKind; lit?: boolean }) {
  const stroke = lit ? '#4ade80' : '#22d3ee';
  const s = { fill: 'none', stroke, strokeWidth: 2, strokeLinecap: 'round' as const };
  return (
    <svg width="40" height="24" viewBox="0 0 40 24" style={lit ? { filter: 'drop-shadow(0 0 5px rgba(74,222,128,0.9))' } : undefined}>
      {kind === 'battery' && <g {...s}><path d="M2 12h8M8 4v16M16 8v8M16 12h8M24 4v16M24 12h14" /></g>}
      {(kind === 'resistor' || kind === 'lamp' || kind === 'capacitor' || kind === 'inductor') && kind === 'resistor' && <g {...s}><path d="M2 12h6M32 12h6" /><rect x="8" y="5" width="24" height="14" rx="2" /></g>}
      {kind === 'lamp' && <g {...s}><circle cx="20" cy="12" r="7" /><path d="M2 12h11M27 12h11" /></g>}
      {kind === 'capacitor' && <g {...s}><path d="M2 12h13M25 12h13M15 3v18M25 3v18" /></g>}
      {kind === 'inductor' && <g {...s}><path d="M2 12h4M34 12h4" /><path d="M6 12a4 4 0 0 1 8 0a4 4 0 0 1 8 0a4 4 0 0 1 8 0a4 4 0 0 1 8 0" /></g>}
      {kind === 'led' && <g {...s}><path d="M2 12h9M29 12h9" /><path d="M11 3v18L29 12Z" fill={lit ? 'rgba(74,222,128,0.4)' : 'none'} /><path d="M29 3v18" /></g>}
      {kind === 'diode' && <g {...s}><path d="M2 12h9M29 12h9" /><path d="M11 3v18L29 12Z" /><path d="M29 3v18" /></g>}
      {kind === 'switch' && <g {...s}><circle cx="10" cy="12" r="2.4" /><circle cx="30" cy="12" r="2.4" /><path d="M2 12h6M32 12h6M12 12L28 5" /></g>}
    </svg>
  );
}
