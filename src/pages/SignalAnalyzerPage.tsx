import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Activity } from 'lucide-react';
import { waveValue, signalStats, fmt, type WaveKind } from '../utils/circuitEngine';
import { useReducedMotion } from '../components/Visuals';

const waves: { kind: WaveKind; label: string }[] = [
  { kind: 'sine', label: 'Sine' },
  { kind: 'square', label: 'Square' },
  { kind: 'triangle', label: 'Triangle' },
  { kind: 'sawtooth', label: 'Sawtooth' },
  { kind: 'pulse', label: 'Pulse' },
];

const W = 900;
const H = 340;

export function SignalAnalyzerPage() {
  const reduced = useReducedMotion();
  const [kind, setKind] = useState<WaveKind>('sine');
  const [amp, setAmp] = useState(3);
  const [freq, setFreq] = useState(50); // Hz (display cycles across screen)
  const [phaseDeg, setPhaseDeg] = useState(0);
  const [offset, setOffset] = useState(0);
  const [timeDiv, setTimeDiv] = useState(1); // time scale multiplier
  const [running, setRunning] = useState(true);
  const [duty, setDuty] = useState(0.5);
  const tRef = useRef(0);
  const [, tick] = useState(0);

  useEffect(() => {
    if (!running || reduced) return;
    let raf = 0;
    const loop = () => { tRef.current += 0.016 * timeDiv; tick((n) => n + 1); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, timeDiv, reduced]);

  const reset = () => { tRef.current = 0; tick((n) => n + 1); };

  const stats = useMemo(() => signalStats(kind, amp, offset, duty), [kind, amp, offset, duty]);

  const traces = useMemo(() => {
    const points = 360;
    const mk = (phaseShift: number) =>
      Array.from({ length: points + 1 }, (_, i) => {
        const x = (i / points) * W;
        const cycle = (i / points) * (freq / 10) * 3 + tRef.current * (freq / 10) * 0.3 + phaseShift;
        const y = H / 2 - (waveValue(kind, cycle + phaseDeg / 360, duty) * amp + offset) * (H / 10);
        return `${x},${y}`;
      }).join(' ');
    return { ch1: mk(0), ch2: mk(Math.PI / 4) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, amp, freq, phaseDeg, offset, duty, tRef.current]);

  const phaseDiff = (phaseDeg * Math.PI) / 180;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">Signal Analyzer</h1>
          <p className="mt-1 text-sm text-slate-500">A live two-channel oscilloscope — adjust the controls and watch the waveform respond instantly.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setRunning(!running)} className={`${running ? 'btn-ghost' : 'btn-primary'} !px-4 !py-2 text-sm`}>
            {running ? <><Pause size={15} /> Pause</> : <><Play size={15} /> Start</>}
          </button>
          <button onClick={reset} className="btn-ghost !px-4 !py-2 text-sm"><RotateCcw size={15} /> Reset</button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_300px]">
        {/* SCOPE */}
        <div className="glass-card overflow-hidden !p-0">
          <div className="flex items-center justify-between border-b border-cyan-500/15 px-4 py-2.5">
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="flex items-center gap-1.5 text-cyan-300"><span className="h-2 w-2 rounded-full bg-cyan-400" /> CH1</span>
              <span className="flex items-center gap-1.5 text-violet-300"><span className="h-2 w-2 rounded-full bg-violet-400" /> CH2 (45° shift)</span>
            </div>
            <span className="font-mono text-[11px] text-slate-500">{(timeDiv * 5).toFixed(1)} ms/div · {(amp * 2).toFixed(1)} V/div</span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-72 w-full bg-midnight-950 sm:h-96" role="img" aria-label="Oscilloscope display">
            <g stroke="#0d2338" strokeWidth="1">
              {Array.from({ length: 19 }, (_, i) => <line key={`v${i}`} x1={(i * W) / 18} y1={0} x2={(i * W) / 18} y2={H} />)}
              {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1={0} y1={(i * H) / 8} x2={W} y2={(i * H) / 8} />)}
            </g>
            <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="#1e3a5f" strokeWidth="1" strokeDasharray="4 4" />
            <polyline points={traces.ch2} fill="none" stroke="#8b5cf6" strokeWidth="1.6" opacity="0.6" />
            <polyline points={traces.ch1} fill="none" stroke="#22d3ee" strokeWidth="2.2" style={{ filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.7))' }} />
          </svg>
          <div className="grid grid-cols-2 gap-px border-t border-cyan-500/15 bg-midnight-800 sm:grid-cols-3 lg:grid-cols-6">
            <Readout label="Peak" value={fmt(stats.peak, 'V', 3)} />
            <Readout label="Peak-to-Peak" value={fmt(stats.vpp, 'V', 3)} />
            <Readout label="RMS" value={fmt(stats.rms, 'V', 3)} />
            <Readout label="Period T" value={`${(1000 / freq).toFixed(2)} ms`} />
            <Readout label="Frequency" value={`${freq.toFixed(1)} Hz`} />
            <Readout label="Phase Δ (CH1→CH2)" value={`${((phaseDiff * 180) / Math.PI).toFixed(0)}°`} />
          </div>
        </div>

        {/* CONTROLS */}
        <div className="space-y-4">
          <div className="glass-card p-4">
            <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400"><Activity size={13} className="text-cyan-400" /> Waveform</h2>
            <div className="grid grid-cols-2 gap-2">
              {waves.map((w) => (
                <button key={w.kind} onClick={() => setKind(w.kind)} className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${kind === w.kind ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-300 shadow-neon-cyan' : 'border-midnight-500 bg-midnight-800/60 text-slate-400 hover:border-cyan-500/40'}`}>
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card space-y-4 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Controls</h2>
            <Slider label="Amplitude" value={amp} min={0.5} max={4.5} step={0.1} unit=" V" onChange={setAmp} />
            <Slider label="Frequency" value={freq} min={5} max={200} step={1} unit=" Hz" onChange={setFreq} />
            <Slider label="Phase" value={phaseDeg} min={0} max={360} step={5} unit="°" onChange={setPhaseDeg} />
            <Slider label="DC Offset" value={offset} min={-2} max={2} step={0.1} unit=" V" onChange={setOffset} />
            <Slider label="Time Scale" value={timeDiv} min={0.2} max={3} step={0.1} unit="×" onChange={setTimeDiv} />
            {kind === 'pulse' && <Slider label="Duty Cycle" value={duty} min={0.1} max={0.9} step={0.05} unit="" onChange={setDuty} />}
          </div>

          <div className="glass-card p-4">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Beginner Notes</h2>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-400">
              <li><span className="font-semibold text-cyan-400">Peak</span> is the highest point; <span className="font-semibold text-cyan-400">peak-to-peak</span> is the total swing.</li>
              <li><span className="font-semibold text-cyan-400">RMS</span> is the equivalent DC value delivering the same power — a sine gives V_peak/√2.</li>
              <li><span className="font-semibold text-cyan-400">Period</span> = 1/frequency: the time for one full cycle.</li>
              <li>A <span className="font-semibold text-cyan-400">square wave</span> has the highest RMS for the same peak (all energy, no gaps); a triangle/sawtooth spreads energy into gentler harmonics.</li>
              <li>Raising the <span className="font-semibold text-cyan-400">DC offset</span> lifts the whole waveform without changing its shape.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-midnight-900/80 px-3 py-2.5">
      <div className="text-[9px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-0.5 font-mono text-sm font-bold text-cyan-300">{value}</div>
    </div>
  );
}

function Slider({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono font-semibold text-cyan-300">{value.toFixed(step < 0.1 ? 2 : step < 1 ? 1 : 0)}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" aria-label={label} />
    </div>
  );
}
