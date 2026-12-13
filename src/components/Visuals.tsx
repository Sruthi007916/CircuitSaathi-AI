import { useEffect, useRef, useState } from 'react';

/* ── Animated background: PCB tracks + grid + glow spots ─────────────── */
export function PcbBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-midnight-950" aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full opacity-[0.16]" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1440 900">
        <defs>
          <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0v48" fill="none" stroke="#0e1a30" strokeWidth="1" />
          </pattern>
          <linearGradient id="traceGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="50%" stopColor="#22d3ee" stopOpacity="1" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#grid)" />
        {/* PCB traces */}
        <g fill="none" stroke="#15304d" strokeWidth="2" strokeLinecap="round">
          <path d="M-20 120 H300 l40 40 V400 l50 50 H700" />
          <path d="M-20 220 H180 l60 60 v220 l40 40 H620" />
          <path d="M1460 100 H1150 l-40 40 v300 l-60 60 H760" />
          <path d="M1460 260 H1280 l-50 50 v240" />
          <path d="M200 920 V700 l60 -60 h340 l40 -40 V460" />
          <path d="M1100 920 V760 l-50 -50 H820 l-40 -40 V560" />
          <path d="M700 -20 V180 l30 30 h220" />
        </g>
        {/* pads */}
        <g fill="#15304d">
          {[[300, 120], [340, 400], [700, 490], [180, 220], [620, 540], [1150, 100], [760, 500], [200, 700], [820, 710], [950, 210]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5" />
          ))}
        </g>
        {/* flowing signal pulses */}
        <g fill="none" stroke="url(#traceGrad)" strokeWidth="2.5" strokeLinecap="round">
          <path d="M-20 120 H300 l40 40 V400 l50 50 H700" strokeDasharray="60 600" className="animate-trace-flow" style={{ animationDuration: '6s' }} />
          <path d="M1460 100 H1150 l-40 40 v300 l-60 60 H760" strokeDasharray="60 600" className="animate-trace-flow" style={{ animationDuration: '8s', animationDelay: '2s' }} />
          <path d="M200 920 V700 l60 -60 h340 l40 -40 V460" strokeDasharray="60 600" className="animate-trace-flow" style={{ animationDuration: '7s', animationDelay: '1s' }} />
        </g>
      </svg>
      {/* glow orbs */}
      <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl animate-pulse-soft" />
      <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl animate-pulse-soft" style={{ animationDelay: '1.5s' }} />
      <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-blue-500/[0.07] blur-3xl" />
    </div>
  );
}

/* ── Blinking LED indicator ────────────────────────────────────────────── */
export function LedIndicator({ color = 'text-cyan-400', delay = 0, size = 8 }: { color?: string; delay?: number; size?: number }) {
  return (
    <span
      className={`inline-block rounded-full animate-led-blink ${color}`}
      style={{ width: size, height: size, animationDelay: `${delay}s`, boxShadow: '0 0 8px currentColor' }}
    />
  );
}

/* ── Oscilloscope-style animated waveform (hero) ──────────────────────── */
export function HeroScope() {
  const [t, setT] = useState(0);
  const raf = useRef<number>(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const loop = (ts: number) => {
      setT(ts / 1000);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [reduced]);

  const W = 900;
  const H = 300;
  const phase = reduced ? 0 : t;
  const sine = Array.from({ length: 181 }, (_, i) => {
    const x = (i / 180) * W;
    const y = H / 2 - Math.sin((i / 180) * Math.PI * 6 + phase * 3) * 60;
    return `${x},${y}`;
  }).join(' ');
  const square = Array.from({ length: 181 }, (_, i) => {
    const x = (i / 180) * W;
    const s = Math.sin((i / 180) * Math.PI * 6 + phase * 3);
    const y = H / 2 - (s > 0 ? 40 : -40);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-midnight-950/90 shadow-neon-cyan">
      <div className="flex items-center justify-between border-b border-cyan-500/15 px-4 py-2">
        <div className="flex items-center gap-2">
          <LedIndicator color="text-green-400" />
          <span className="font-mono text-xs text-cyan-300/80">CH1: SIN 2.4 kHz &nbsp; CH2: SQ 2.4 kHz</span>
        </div>
        <span className="font-mono text-xs text-slate-500">5 ms/div &nbsp; 20 mV/div</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-56 w-full sm:h-64">
        {/* grid */}
        <g stroke="#0d2338" strokeWidth="1">
          {Array.from({ length: 19 }, (_, i) => <line key={`v${i}`} x1={(i * W) / 18} y1={0} x2={(i * W) / 18} y2={H} />)}
          {Array.from({ length: 7 }, (_, i) => <line key={`h${i}`} x1={0} y1={(i * H) / 6} x2={W} y2={(i * H) / 6} />)}
        </g>
        <polyline points={square} fill="none" stroke="#8b5cf6" strokeWidth="1.6" opacity="0.55" />
        <polyline points={sine} fill="none" stroke="#22d3ee" strokeWidth="2.4" style={{ filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.8))' }} />
        {/* scan line */}
        {!reduced && (
          <line x1="0" y1="0" x2="0" y2={H} stroke="#67e8f9" strokeWidth="1.5" opacity="0.6">
            <animate attributeName="x1" values={`0;${W}`} dur="6s" repeatCount="indefinite" />
            <animate attributeName="x2" values={`0;${W}`} dur="6s" repeatCount="indefinite" />
          </line>
        )}
      </svg>
    </div>
  );
}

/* ── Reduced motion hook ──────────────────────────────────────────────── */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const fn = () => setReduced(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return reduced;
}

/* ── Component illustration cards (floating hero icons) ──────────────── */
export function FloatingComponent({ kind, className = '', delay = 0 }: { kind: 'resistor' | 'capacitor' | 'inductor' | 'diode' | 'transistor'; className?: string; delay?: number }) {
  return (
    <div className={`pointer-events-none absolute opacity-30 animate-drift ${className}`} style={{ animationDelay: `${delay}s` }} aria-hidden="true">
      <svg width="90" height="46" viewBox="0 0 90 46" fill="none" stroke="currentColor" strokeWidth="2.4" className="text-cyan-400/70">
        {kind === 'resistor' && (
          <>
            <path d="M2 23h14M74 23h14" />
            <rect x="16" y="13" width="58" height="20" rx="3" />
          </>
        )}
        {kind === 'capacitor' && (
          <>
            <path d="M2 23h32M56 23h32" />
            <path d="M34 6v34M56 6v34" />
          </>
        )}
        {kind === 'inductor' && (
          <>
            <path d="M2 23h10" />
            <path d="M12 23a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0" />
            <path d="M76 23h12" />
          </>
        )}
        {kind === 'diode' && (
          <>
            <path d="M2 23h24M64 23h24" />
            <path d="M26 8v30L64 23Z" />
            <path d="M64 8v30" />
          </>
        )}
        {kind === 'transistor' && (
          <>
            <circle cx="45" cy="23" r="20" />
            <path d="M30 23h8M38 15v16M38 17l14-7M38 29l14 7" />
            <path d="M52 10v-6M52 36v6" />
          </>
        )}
      </svg>
    </div>
  );
}

/* ── Static circuit symbol renderer for component pages ───────────────── */
export function CircuitSymbol({ kind, className = '' }: { kind: string; className?: string }) {
  const common = 'fill-none stroke-cyan-300';
  const sw = { strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 120 60" className={`${className} ${common}`} {...{ strokeWidth: sw.strokeWidth }}>
      {kind === 'resistor' && (
        <g {...sw}><path d="M5 30h20M95 30h20" /><rect x="25" y="20" width="70" height="20" rx="3" /></g>
      )}
      {kind === 'capacitor' && (
        <g {...sw}><path d="M5 30h40M75 30h40" /><path d="M45 8v44M75 8v44" /></g>
      )}
      {kind === 'inductor' && (
        <g {...sw}><path d="M5 30h12" />
          <path d="M17 30a9 9 0 0 1 18 0a9 9 0 0 1 18 0a9 9 0 0 1 18 0a9 9 0 0 1 18 0" />
          <path d="M89 30h26" /></g>
      )}
      {kind === 'diode' && (
        <g {...sw}><path d="M5 30h25M90 30h25" /><path d="M30 12v36L90 30Z" /><path d="M90 12v36" /></g>
      )}
      {kind === 'zener' && (
        <g {...sw}><path d="M5 30h25M90 30h25" /><path d="M30 12v36L90 30Z" /><path d="M90 12v36" /><path d="M90 12l8-8M90 48l8 8" /></g>
      )}
      {kind === 'led' && (
        <g {...sw}><path d="M5 30h25M90 30h25" /><path d="M30 12v36L90 30Z" /><path d="M90 12v36" /><path d="M60 10l10-8M74 12l10-8" stroke="#fbbf24" /></g>
      )}
      {kind === 'npn' && (
        <g {...sw}><circle cx="60" cy="30" r="24" /><path d="M8 30h20" /><path d="M28 20v20" /><path d="M28 22l20-10M28 38l20 10" /><path d="M48 12V2M48 48v10" /><path d="M44 6h8" /></g>
      )}
      {kind === 'mosfet' && (
        <g {...sw}><circle cx="60" cy="30" r="24" /><path d="M8 30h14" /><path d="M22 18h8M22 30h8M22 42h8" /><path d="M30 18v24M42 18v24" /><path d="M42 30h20M62 30V12v0M62 30v18" /><path d="M58 12h8M58 48h8" /></g>
      )}
      {kind === 'jfet' && (
        <g {...sw}><circle cx="60" cy="30" r="24" /><path d="M8 30h18" /><path d="M26 18v24" /><path d="M40 18v24" /><path d="M26 24h18M26 36h18" /><path d="M40 24h16v-12M40 36h16v12" /></g>
      )}
      {kind === 'scr' && (
        <g {...sw}><path d="M5 30h25M90 30h25" /><path d="M30 12v36L90 30Z" /><path d="M90 12v36" /><path d="M50 22l-8-10" /><path d="M46 30h-20" /></g>
      )}
      {kind === 'triac' && (
        <g {...sw}><path d="M5 30h25M90 30h25" /><path d="M30 12v36L90 30Z" /><path d="M90 12v36L30 30Z" opacity="0.6" /><path d="M52 20l-8-10" /></g>
      )}
      {kind === 'diac' && (
        <g {...sw}><path d="M5 30h25M90 30h25" /><path d="M30 12v36L90 30Z" /><path d="M90 12v36L30 30Z" opacity="0.6" /></g>
      )}
      {kind === 'opamp' && (
        <g {...sw}><path d="M8 20h28M8 40h28" /><path d="M36 8 96 30 36 52Z" /><path d="M96 30h16" /><path d="M20 20h14M20 40h14" strokeWidth="1.6" /><circle cx="44" cy="20" r="1.6" fill="#22d3ee" /><circle cx="44" cy="40" r="1.6" fill="#22d3ee" /></g>
      )}
      {kind === 'ic555' && (
        <g {...sw}><rect x="28" y="6" width="64" height="48" rx="4" /><path d="M4 16h24M4 28h24M4 40h24M4 52h24" strokeWidth="1.6" /><path d="M116 16h-24M116 28h-24M116 40h-24M116 52h-24" strokeWidth="1.6" /><text x="60" y="35" textAnchor="middle" fill="#22d3ee" stroke="none" fontSize="14" fontFamily="monospace">555</text></g>
      )}
      {kind === 'regulator' && (
        <g {...sw}><rect x="30" y="14" width="60" height="32" rx="4" /><path d="M5 30h25M90 30h25" /><text x="60" y="35" textAnchor="middle" fill="#22d3ee" stroke="none" fontSize="11" fontFamily="monospace">78XX</text></g>
      )}
      {kind === 'gates' && (
        <g {...sw}><path d="M20 14h30a16 16 0 0 1 0 32H20Z" /><path d="M4 30h16M66 30h22" /><circle cx="66" cy="30" r="4" fill="#060b18" /></g>
      )}
      {kind === 'ff' && (
        <g {...sw}><rect x="24" y="10" width="72" height="40" rx="4" /><path d="M4 22h20M4 38h20M96 22h20M96 38h20" strokeWidth="1.6" /><text x="60" y="35" textAnchor="middle" fill="#22d3ee" stroke="none" fontSize="12" fontFamily="monospace">D Q</text></g>
      )}
      {kind === 'mux' && (
        <g {...sw}><path d="M40 6 96 30 40 54Z" /><path d="M4 16h36M4 30h36M4 44h36M96 30h20" strokeWidth="1.6" /></g>
      )}
      {kind === 'counter' && (
        <g {...sw}><rect x="20" y="10" width="80" height="40" rx="4" /><text x="60" y="35" textAnchor="middle" fill="#22d3ee" stroke="none" fontSize="11" fontFamily="monospace">CTR 4b</text><path d="M4 30h16" strokeWidth="1.6" /></g>
      )}
      {kind === 'shift' && (
        <g {...sw}><rect x="20" y="10" width="80" height="40" rx="4" /><text x="60" y="35" textAnchor="middle" fill="#22d3ee" stroke="none" fontSize="10" fontFamily="monospace">SIPO 8b</text><path d="M4 30h16" strokeWidth="1.6" /></g>
      )}
      {kind === 'sensor' && (
        <g {...sw}><circle cx="60" cy="26" r="14" /><path d="M60 40v12M60 52h-14M60 52h14" /><path d="M60 20v12M54 26h12" stroke="#fbbf24" /></g>
      )}
      {kind === 'relay' && (
        <g {...sw}><rect x="24" y="18" width="40" height="24" rx="3" /><path d="M30 18v24M42 18v24M54 18v24" strokeWidth="1.4" /><path d="M64 30h20" /><path d="M84 30l8-8" /></g>
      )}
      {kind === 'switch' && (
        <g {...sw}><path d="M5 30h20M95 30h20" /><circle cx="25" cy="30" r="3" fill="#22d3ee" /><circle cx="95" cy="30" r="3" fill="#22d3ee" /><path d="M28 30 88 16" /></g>
      )}
      {kind === 'battery' && (
        <g {...sw}><path d="M5 30h30" /><path d="M35 14v32M50 22v16" /><path d="M50 30h20M65 14v32" strokeWidth="4" /><path d="M65 30h50" /></g>
      )}
      {kind === 'oscillator' && (
        <g {...sw}><rect x="30" y="18" width="30" height="24" rx="3" /><path d="M14 30h16M60 30h12" /><path d="M84 18q8 12 0 24 8-12 0-24" /></g>
      )}
      {kind === 'mcu' && (
        <g {...sw}><rect x="30" y="14" width="60" height="32" rx="4" /><path d="M42 14V6M54 14V6M66 14V6M78 14V6M42 54v-8M54 54v-8M66 54v-8M78 54v-8" strokeWidth="1.4" /><path d="M4 30h26M90 30h26" strokeWidth="1.4" /><text x="60" y="35" textAnchor="middle" fill="#22d3ee" stroke="none" fontSize="11" fontFamily="monospace">MCU</text></g>
      )}
      {kind === 'antenna' && (
        <g {...sw}><path d="M60 54V16" /><path d="M30 16h60" /><path d="M60 8v8" /><circle cx="60" cy="56" r="2.4" fill="#22d3ee" /><path d="M74 8a20 20 0 0 1 0 16M46 8a20 20 0 0 0 0 16" stroke="#8b5cf6" strokeWidth="1.6" /></g>
      )}
      {kind === 'transformer' && (
        <g {...sw}><path d="M5 30h12M103 30h12" /><path d="M17 30a8 8 0 0 1 16 0a8 8 0 0 1 16 0" /><path d="M71 30a8 8 0 0 1 16 0a8 8 0 0 1 16 0" /><path d="M52 14v32" strokeWidth="1.6" /></g>
      )}
      {kind === 'potentiometer' && (
        <g {...sw}><path d="M5 30h20M95 30h20" /><rect x="25" y="20" width="70" height="20" rx="3" /><path d="M60 6v10" /><path d="M52 8l8 8 8-8" fill="#22d3ee" strokeWidth="1.4" /></g>
      )}
    </svg>
  );
}
