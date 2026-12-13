import { useState } from 'react';
import { Sigma, Search, Calculator } from 'lucide-react';
import { formulas, formulaCategories } from '../data/formulas';

export function FormulasPage() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const filtered = formulas.filter((f) =>
    (cat === 'All' || f.category === cat) &&
    (f.name.toLowerCase().includes(q.toLowerCase()) || f.expr.toLowerCase().includes(q.toLowerCase()) || f.meaning.toLowerCase().includes(q.toLowerCase()))
  );
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">ECE Formula Book</h1>
      <p className="mt-1 text-sm text-slate-500">{formulas.length} formulas · meaning · symbols & units · when to use · solved example</p>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative max-w-sm flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input className="input-dark pl-9" placeholder="Search formulas, e.g. RMS, impedance, gain…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {formulaCategories.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`chip transition-all ${cat === c ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200' : 'border-midnight-500 bg-midnight-800/60 text-slate-400 hover:border-cyan-500/40'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {filtered.map((f) => (
          <div key={f.id} className="glass-card glass-card-hover p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="chip border-blue-500/30 bg-blue-500/10 text-[10px] text-blue-300">{f.category}</span>
              <Sigma size={14} className="text-cyan-500/60" />
            </div>
            <div className="mt-3 rounded-xl border border-cyan-500/25 bg-midnight-950/80 px-4 py-3 text-center">
              <span className="font-mono text-sm text-cyan-300">{f.expr}</span>
            </div>
            <h3 className="mt-3 font-semibold text-slate-100">{f.name}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{f.meaning}</p>

            <div className="mt-3 overflow-hidden rounded-lg border border-midnight-500">
              <div className="grid grid-cols-3 gap-px bg-midnight-600 font-mono text-[10px]">
                <div className="bg-midnight-800 px-2 py-1.5 font-bold text-slate-500">SYMBOL</div>
                <div className="bg-midnight-800 px-2 py-1.5 font-bold text-slate-500">UNIT</div>
                <div className="bg-midnight-800 px-2 py-1.5 font-bold text-slate-500">MEANING</div>
              </div>
              {f.symbols.map((s, i) => (
                <div key={i} className="grid grid-cols-3 gap-px bg-midnight-700 text-[11px]">
                  <div className="bg-midnight-900/70 px-2 py-1.5 font-mono font-bold text-cyan-300">{s.symbol}</div>
                  <div className="bg-midnight-900/70 px-2 py-1.5 font-mono text-violet-300">{s.unit}</div>
                  <div className="bg-midnight-900/70 px-2 py-1.5 text-slate-400">{s.desc}</div>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-lg border border-amber-500/25 bg-amber-500/5 px-3 py-2 text-xs text-amber-200/90">
              <span className="font-semibold">When to use: </span>{f.whenToUse}
            </div>

            <details className="group mt-3 rounded-xl border border-green-500/25 bg-green-500/5 p-3">
              <summary className="flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-300">
                <Calculator size={13} /> Solved Example
              </summary>
              <p className="mt-2 text-xs text-slate-300">{f.example.problem}</p>
              <p className="mt-1.5 font-mono text-xs text-cyan-300">{f.example.solution}</p>
              <p className="mt-1.5 text-xs font-semibold text-green-300">{f.example.answer}</p>
            </details>
          </div>
        ))}
        {filtered.length === 0 && <p className="col-span-full py-10 text-center text-sm text-slate-500">No formulas match your search.</p>}
      </div>
    </div>
  );
}
