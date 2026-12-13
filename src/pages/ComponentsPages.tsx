import { useState, useEffect } from 'react';
import { Search, CircuitBoard, ChevronRight, CheckCircle2, Wrench, ArrowLeft } from 'lucide-react';
import { components, getComponent, componentCategories } from '../data/components';
import { useNav } from '../utils/navigation';
import { markComponent, useProgress } from '../utils/progress';
import { CircuitSymbol, LedIndicator } from '../components/Visuals';

export function ComponentsPage() {
  const { navigate } = useNav();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('All');
  const filtered = components.filter((c) =>
    (cat === 'All' || c.category === cat) &&
    (c.name.toLowerCase().includes(q.toLowerCase()) || c.tagline.toLowerCase().includes(q.toLowerCase()))
  );
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">Component Encyclopedia</h1>
      <p className="mt-1 text-sm text-slate-500">{components.length} components · symbols · specs · working principles · example circuits</p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input className="input-dark pl-9" placeholder="Search components…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {componentCategories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`chip transition-all ${cat === c ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200' : 'border-midnight-500 bg-midnight-800/60 text-slate-400 hover:border-cyan-500/40'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <button key={c.id} onClick={() => { markComponent(c.id, c.name); navigate({ page: 'component', id: c.id }); }} className="glass-card glass-card-hover group p-5 text-left">
            <div className="flex items-center justify-between">
              <div className="rounded-lg border border-cyan-500/20 bg-midnight-950/70 p-2">
                <CircuitSymbol kind={c.symbol} className="h-9 w-16" />
              </div>
              <span className="chip border-midnight-500 bg-midnight-800 text-[10px] text-slate-400">{c.category}</span>
            </div>
            <h3 className="mt-3 font-semibold text-slate-100">{c.name}</h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{c.tagline}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 opacity-0 transition-opacity group-hover:opacity-100">
              Explore <ChevronRight size={12} />
            </span>
          </button>
        ))}
        {filtered.length === 0 && <p className="col-span-full py-10 text-center text-sm text-slate-500">No components match your search.</p>}
      </div>
    </div>
  );
}

export function ComponentDetailPage({ id }: { id: string }) {
  const { navigate, back } = useNav();
  const comp = getComponent(id);
  const prog = useProgress();
  useEffect(() => {
    if (comp) markComponent(comp.id, comp.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  if (!comp) return <p className="text-slate-400">Component not found.</p>;
  const viewed = prog.componentsViewed.includes(comp.id);

  return (
    <article className="mx-auto max-w-5xl">
      <button onClick={back} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-cyan-300">
        <ArrowLeft size={15} /> Component Library
      </button>

      <div className="glass-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="chip border-cyan-500/30 bg-cyan-500/10 text-cyan-300">{comp.category}</span>
              {viewed && <span className="chip border-green-500/30 bg-green-500/10 text-green-400"><CheckCircle2 size={11} /> studied</span>}
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-100 sm:text-3xl">{comp.name}</h1>
            <p className="mt-2 text-slate-400">{comp.tagline}</p>
          </div>
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-cyan-500/25 bg-midnight-950/70 p-5">
            <CircuitSymbol kind={comp.symbol} className="h-16 w-32" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">circuit symbol</span>
          </div>
        </div>

        {comp.pins && (
          <div className="mt-6">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-400"><LedIndicator color="text-amber-400" /> Pin Diagram / Terminals</h2>
            <div className="flex flex-wrap gap-2">
              {comp.pins.map((p) => <span key={p} className="rounded-lg border border-amber-500/25 bg-amber-500/5 px-3 py-1.5 font-mono text-xs text-amber-300">{p}</span>)}
            </div>
          </div>
        )}

        <Block title="Working Principle">
          <div className="space-y-3">
            {comp.working.map((w, i) => <p key={i} className="leading-relaxed text-slate-300">{w}</p>)}
          </div>
        </Block>

        <div className="grid gap-6 lg:grid-cols-2">
          <Block title="Key Specifications">
            <div className="overflow-hidden rounded-xl border border-midnight-500">
              {comp.specs.map((s, i) => (
                <div key={s.name} className={`flex justify-between gap-4 px-4 py-2.5 text-sm ${i % 2 === 0 ? 'bg-midnight-800/60' : 'bg-midnight-900/40'}`}>
                  <span className="text-slate-400">{s.name}</span><span className="text-right font-mono text-xs text-cyan-300">{s.value}</span>
                </div>
              ))}
            </div>
          </Block>
          {comp.types && (
            <Block title="Types & Classifications">
              <div className="flex flex-wrap gap-2">
                {comp.types.map((t) => <span key={t} className="chip border-violet-500/30 bg-violet-500/10 text-violet-300">{t}</span>)}
              </div>
            </Block>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Block title="Advantages">
            <ul className="space-y-2">{comp.pros.map((p) => <li key={p} className="flex gap-2 text-sm text-slate-300"><span className="text-green-400">+</span>{p}</li>)}</ul>
          </Block>
          <Block title="Limitations">
            <ul className="space-y-2">{comp.cons.map((p) => <li key={p} className="flex gap-2 text-sm text-slate-300"><span className="text-rose-400">−</span>{p}</li>)}</ul>
          </Block>
        </div>

        <Block title="Applications">
          <div className="flex flex-wrap gap-2">
            {comp.applications.map((a) => <span key={a} className="rounded-lg bg-midnight-700/60 px-3 py-1.5 text-xs text-slate-300">{a}</span>)}
          </div>
        </Block>

        <div className="grid gap-6 lg:grid-cols-2">
          <Block title="Example Circuit">
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-sm leading-relaxed text-cyan-100/90">{comp.exampleCircuit}</div>
          </Block>
          <Block title="Practical Usage Tips">
            <div className="flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm leading-relaxed text-amber-100/90">
              <Wrench size={16} className="mt-0.5 shrink-0 text-amber-400" />{comp.usage}
            </div>
          </Block>
        </div>

        <Block title="Knowledge Check">
          <div className="space-y-3">
            {comp.knowledgeCheck.map((k) => (
              <details key={k.q} className="group rounded-xl border border-midnight-500 bg-midnight-900/50 p-4">
                <summary className="cursor-pointer text-sm font-medium text-slate-200 transition-colors group-open:text-cyan-300">{k.q}</summary>
                <p className="mt-2 text-sm text-slate-400">{k.a}</p>
              </details>
            ))}
          </div>
        </Block>

        <Block title="Related Components">
          <div className="flex flex-wrap gap-2">
            {comp.related.map((r) => {
              const rc = getComponent(r);
              if (!rc) return null;
              return (
                <button key={r} onClick={() => navigate({ page: 'component', id: r })} className="chip border-cyan-500/30 bg-cyan-500/10 text-cyan-300 transition-colors hover:bg-cyan-500/20">
                  {rc.name}
                </button>
              );
            })}
            <button onClick={() => navigate({ page: 'lab' })} className="chip border-violet-500/30 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20">
              Use it in the Virtual Lab →
            </button>
          </div>
        </Block>
      </div>
    </article>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">{title}</h2>
      {children}
    </section>
  );
}
