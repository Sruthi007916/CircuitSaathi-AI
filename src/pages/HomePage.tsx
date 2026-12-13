import { BookOpen, CircuitBoard, FlaskConical, Activity, ArrowRight, Bot, Sigma, ClipboardCheck, TrendingUp, Flame, Zap, ChevronRight } from 'lucide-react';
import { HeroScope, FloatingComponent, LedIndicator } from '../components/Visuals';
import { useNav } from '../utils/navigation';
import { useProgress, levelFromXp } from '../utils/progress';
import { subjects, totalChapters } from '../data/subjects';
import { components } from '../data/components';
import { experiments } from '../data/experiments';

const moduleCards = [
  { icon: BookOpen, title: 'Learn by Subject', desc: '19 ECE subjects with chapters, formulas and solved problems.', route: { page: 'subjects' } as const, color: 'text-cyan-400' },
  { icon: CircuitBoard, title: 'Components Library', desc: `${components.length} components with symbols, specs and usage.`, route: { page: 'components' } as const, color: 'text-violet-400' },
  { icon: FlaskConical, title: 'Virtual Circuit Lab', desc: 'Build circuits, wire them, and get real solved measurements.', route: { page: 'lab' } as const, color: 'text-green-400' },
  { icon: Activity, title: 'Signal Analyzer', desc: 'Interactive oscilloscope: sine, square, triangle, sawtooth, pulse.', route: { page: 'signals' } as const, color: 'text-orange-400' },
  { icon: Bot, title: 'AI ECE Assistant', desc: 'Ask questions, get built-in ECE explanations instantly.', route: { page: 'assistant' } as const, color: 'text-cyan-400' },
  { icon: Sigma, title: 'Formula Book', desc: 'Searchable formulas with symbols, usage and solved examples.', route: { page: 'formulas' } as const, color: 'text-blue-400' },
  { icon: ClipboardCheck, title: 'Quizzes & Practice', desc: 'Quizzes, flashcards, viva prep and daily challenges.', route: { page: 'quizzes' } as const, color: 'text-amber-400' },
  { icon: TrendingUp, title: 'My Learning Progress', desc: 'XP, streaks, scores and recently explored topics.', route: { page: 'progress' } as const, color: 'text-rose-400' },
];

export function HomePage() {
  const { navigate } = useNav();
  const prog = useProgress();
  const lvl = levelFromXp(prog.xp);
  const pct = Math.round((prog.chaptersRead.length / totalChapters) * 100);

  return (
    <div className="space-y-10">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-500/20 bg-midnight-900/50 p-6 sm:p-10">
        <FloatingComponent kind="resistor" className="left-[6%] top-10 hidden lg:block" delay={0} />
        <FloatingComponent kind="capacitor" className="right-[8%] top-16 hidden lg:block" delay={1.2} />
        <FloatingComponent kind="inductor" className="left-[12%] bottom-14 hidden lg:block" delay={2.1} />
        <FloatingComponent kind="diode" className="right-[14%] bottom-10 hidden lg:block" delay={0.6} />
        <FloatingComponent kind="transistor" className="left-1/2 bottom-6 hidden lg:block" delay={1.7} />

        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-cyan-300">
            <LedIndicator color="text-cyan-400" delay={0.5} />
            CIRCUITSAATHI AI — VIRTUAL ECE LEARNING WORLD
          </div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-50 sm:text-5xl">
            Welcome to Your <span className="neon-text">Virtual Electronics Lab</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Understand concepts, explore components, build circuits and experiment with signals — all in one place.
          </p>
          <p className="mt-2 font-mono text-xs tracking-[0.25em] text-cyan-500/70 sm:text-sm">
            LEARN ELECTRONICS · BUILD CIRCUITS · EXPLORE THE WORLD OF SIGNALS
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button className="btn-primary" onClick={() => navigate({ page: 'subjects' })}>
              <BookOpen size={18} /> Start Learning
            </button>
            <button className="btn-ghost" onClick={() => navigate({ page: 'components' })}>
              <CircuitBoard size={18} /> Explore Components
            </button>
            <button className="btn-secondary" onClick={() => navigate({ page: 'lab' })}>
              <FlaskConical size={18} /> Open Virtual Lab
            </button>
          </div>
        </div>

        <div className="relative mt-10">
          <HeroScope />
        </div>
      </section>

      {/* PROGRESS + STREAK */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="glass-card glass-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-300">Learning Progress</span>
            <Zap size={16} className="text-cyan-400" />
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-3xl font-extrabold text-cyan-300">{pct}%</span>
            <span className="pb-1 text-xs text-slate-500">{prog.chaptersRead.length}/{totalChapters} chapters read</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-midnight-600">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-700" style={{ width: `${Math.max(pct, 2)}%` }} />
          </div>
        </div>
        <div className="glass-card glass-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-300">Level & XP</span>
            <Flame size={16} className="text-orange-400" />
          </div>
          <div className="mt-3 flex items-end gap-3">
            <span className="text-3xl font-extrabold text-violet-300">Lv {lvl.level}</span>
            <span className="pb-1 text-xs text-slate-500">{prog.xp} XP · {100 - lvl.into} XP to next level</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-midnight-600">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-700" style={{ width: `${Math.max(lvl.pct, 2)}%` }} />
          </div>
        </div>
        <div className="glass-card glass-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-300">Daily Streak</span>
            <Flame size={16} className="text-amber-400" />
          </div>
          <div className="mt-3 flex items-end gap-3">
            <span className="text-3xl font-extrabold text-amber-300">{prog.streak}</span>
            <span className="pb-1 text-xs text-slate-500">day{prog.streak === 1 ? '' : 's'} in a row — keep it alive!</span>
          </div>
          <div className="mt-3 flex gap-1.5">
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} className={`h-2 flex-1 rounded-full ${i < Math.min(prog.streak, 7) ? 'bg-amber-400' : 'bg-midnight-600'}`} />
            ))}
          </div>
        </div>
      </section>

      {/* MODULE GRID */}
      <section>
        <h2 className="section-title mb-1">Explore the Lab</h2>
        <p className="mb-5 text-sm text-slate-500">Every module of your virtual electronics world.</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {moduleCards.map(({ icon: Icon, title, desc, route, color }) => (
            <button key={title} onClick={() => navigate(route)} className="glass-card glass-card-hover group p-5 text-left">
              <Icon size={26} className={`${color} mb-3 transition-transform duration-300 group-hover:scale-110`} />
              <div className="font-semibold text-slate-100">{title}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 opacity-0 transition-opacity group-hover:opacity-100">
                Open <ArrowRight size={12} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* LEARNING PATHS */}
      <section>
        <h2 className="section-title mb-1">Featured Learning Paths</h2>
        <p className="mb-5 text-sm text-slate-500">Guided journeys from your first resistor to communication systems.</p>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: 'Foundations', icon: Zap, desc: 'Basic Electrical → Circuit Analysis → Devices & Circuits', ids: ['basic-electrical', 'circuit-analysis', 'edc'], grad: 'from-cyan-500/20' },
            { title: 'Analog Mastery', icon: Activity, desc: 'Analog Electronics → Linear ICs → Signals & Systems', ids: ['analog', 'lic', 'signals'], grad: 'from-violet-500/20' },
            { title: 'Digital & Systems', icon: CircuitBoard, desc: 'Digital Electronics → Microprocessors → Embedded → IoT', ids: ['digital', 'microprocessors', 'embedded', 'iot'], grad: 'from-green-500/20' },
          ].map((p) => (
            <div key={p.title} className={`glass-card glass-card-hover bg-gradient-to-br ${p.grad} to-transparent p-5`}>
              <p.icon size={22} className="mb-3 text-cyan-300" />
              <div className="font-semibold text-slate-100">{p.title}</div>
              <p className="mt-1 text-xs text-slate-400">{p.desc}</p>
              <div className="mt-4 space-y-1.5">
                {p.ids.map((id, i) => {
                  const s = subjects.find((x) => x.id === id);
                  if (!s) return null;
                  const done = s.chapters.every((c) => prog.chaptersRead.includes(`${id}/${c.id}`));
                  return (
                    <button key={id} onClick={() => navigate({ page: 'subject', id })} className="flex w-full items-center justify-between rounded-lg bg-midnight-900/60 px-3 py-2 text-xs text-slate-300 transition-colors hover:bg-midnight-700/60">
                      <span className="flex items-center gap-2"><span className="font-mono text-[10px] text-slate-500">{String(i + 1).padStart(2, '0')}</span>{s.short}</span>
                      {done ? <span className="text-green-400">✓</span> : <ChevronRight size={12} className="text-slate-600" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RECENT */}
      {prog.recent.length > 0 && (
        <section>
          <h2 className="section-title mb-1">Recently Explored</h2>
          <p className="mb-5 text-sm text-slate-500">Pick up where you left off.</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {prog.recent.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  if (r.type === 'chapter') { const [s, c] = r.id.split('/'); navigate({ page: 'chapter', subject: s, chapter: c }); }
                  else if (r.type === 'component') navigate({ page: 'component', id: r.id });
                  else navigate({ page: 'experiment', id: r.id });
                }}
                className="glass-card glass-card-hover flex items-center gap-3 p-4 text-left"
              >
                <div className="rounded-lg bg-cyan-500/10 p-2"><BookOpen size={16} className="text-cyan-400" /></div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-slate-200">{r.title}</div>
                  <div className="text-[11px] uppercase tracking-wide text-slate-500">{r.type}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* EXPERIMENT TEASER */}
      <section className="glass-card bg-gradient-to-r from-cyan-500/10 via-transparent to-violet-500/10 p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="section-title">Ready for hands-on practice?</h2>
            <p className="mt-1 text-sm text-slate-400">{experiments.length} guided experiments with objectives, theory, viva questions — and a real circuit solver in the Virtual Lab.</p>
          </div>
          <div className="flex gap-3">
            <button className="btn-ghost" onClick={() => navigate({ page: 'experiments' })}>Browse Experiments</button>
            <button className="btn-primary" onClick={() => navigate({ page: 'lab' })}>
              <FlaskConical size={18} /> Open Lab
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
