import { useState } from 'react';
import { BookOpen, ChevronRight, Target, Lightbulb, AlertTriangle, StickyNote, Search, FlaskConical, ArrowLeft } from 'lucide-react';
import { subjects, getSubject } from '../data/subjects';
import { useNav } from '../utils/navigation';
import { useProgress, markChapter } from '../utils/progress';
import { LedIndicator } from '../components/Visuals';

const levelColor = {
  beginner: 'text-green-400 border-green-500/30 bg-green-500/10',
  intermediate: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  advanced: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
} as const;

export function SubjectsPage() {
  const { navigate } = useNav();
  const [q, setQ] = useState('');
  const filtered = subjects.filter((s) =>
    s.title.toLowerCase().includes(q.toLowerCase()) || s.description.toLowerCase().includes(q.toLowerCase())
  );
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">Learn by Subject</h1>
      <p className="mt-1 text-sm text-slate-500">{subjects.length} subjects · structured chapters · formulas · solved problems · quizzes</p>
      <div className="relative mt-5 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input className="input-dark pl-9" placeholder="Search subjects…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((s, i) => (
          <button key={s.id} onClick={() => navigate({ page: 'subject', id: s.id })} className="glass-card glass-card-hover group p-5 text-left">
            <div className="flex items-start justify-between">
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-2.5"><BookOpen size={20} className="text-cyan-400" /></div>
              <span className="font-mono text-[10px] text-slate-600">SB-{String(i + 1).padStart(2, '0')}</span>
            </div>
            <h3 className="mt-3 font-semibold leading-snug text-slate-100">{s.title}</h3>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{s.description}</p>
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="text-slate-500">{s.chapters.length} chapters</span>
              <span className="flex items-center gap-1 font-semibold text-cyan-400">Open <ChevronRight size={13} /></span>
            </div>
          </button>
        ))}
        {filtered.length === 0 && <p className="col-span-full py-10 text-center text-sm text-slate-500">No subjects match “{q}”.</p>}
      </div>
    </div>
  );
}

export function SubjectPage({ id }: { id: string }) {
  const { navigate, back } = useNav();
  const subject = getSubject(id);
  const prog = useProgress();
  if (!subject) return <p className="text-slate-400">Subject not found.</p>;
  const doneCount = subject.chapters.filter((c) => prog.chaptersRead.includes(`${id}/${c.id}`)).length;
  const pct = Math.round((doneCount / subject.chapters.length) * 100);

  return (
    <div>
      <button onClick={back} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-cyan-300">
        <ArrowLeft size={15} /> All subjects
      </button>
      <div className="glass-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">{subject.title}</h1>
            <p className="mt-2 leading-relaxed text-slate-400">{subject.description}</p>
          </div>
          <div className="rounded-2xl border border-cyan-500/25 bg-midnight-950/60 px-5 py-4 text-center">
            <div className="text-2xl font-extrabold text-cyan-300">{pct}%</div>
            <div className="text-[11px] text-slate-500">{doneCount}/{subject.chapters.length} chapters</div>
          </div>
        </div>
        <div className="mt-6">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-300"><Target size={15} className="text-cyan-400" /> Learning Objectives</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {subject.objectives.map((o) => (
              <li key={o} className="flex items-start gap-2 text-sm text-slate-400"><LedIndicator color="text-cyan-400" size={6} /> {o}</li>
            ))}
          </ul>
        </div>
      </div>

      <h2 className="section-title mb-4 mt-8">Chapters</h2>
      <div className="space-y-3">
        {subject.chapters.map((c) => {
          const key = `${id}/${c.id}`;
          const done = prog.chaptersRead.includes(key);
          return (
            <button
              key={c.id}
              onClick={() => { markChapter(id, c.id, c.title); navigate({ page: 'chapter', subject: id, chapter: c.id }); }}
              className="glass-card glass-card-hover group flex w-full items-center gap-4 p-5 text-left"
            >
              <div className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border sm:flex ${done ? 'border-green-500/40 bg-green-500/10 text-green-400' : 'border-cyan-500/25 bg-cyan-500/10 text-cyan-400'}`}>
                {done ? '✓' : <BookOpen size={17} />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-100">{c.title}</h3>
                  <span className={`chip ${levelColor[c.level]}`}>{c.level}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">{c.summary}</p>
              </div>
              <ChevronRight size={18} className="shrink-0 text-slate-600 transition-transform group-hover:translate-x-1 group-hover:text-cyan-400" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ChapterPage({ subjectId, chapterId }: { subjectId: string; chapterId: string }) {
  const { navigate, back } = useNav();
  const subject = getSubject(subjectId);
  const chapter = subject?.chapters.find((c) => c.id === chapterId);
  if (!subject || !chapter) return <p className="text-slate-400">Chapter not found.</p>;

  return (
    <article className="mx-auto max-w-4xl">
      <button onClick={back} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-cyan-300">
        <ArrowLeft size={15} /> {subject.short}
      </button>
      <div className="glass-card p-6 sm:p-8">
        <span className={`chip ${levelColor[chapter.level]}`}>{chapter.level}</span>
        <h1 className="mt-3 text-2xl font-bold text-slate-100 sm:text-3xl">{chapter.title}</h1>
        <p className="mt-2 text-slate-400">{chapter.summary}</p>

        <Section icon={BookOpen} title="Explanation">
          <div className="space-y-3">
            {chapter.explanation.map((p, i) => <p key={i} className="leading-relaxed text-slate-300">{p}</p>)}
          </div>
        </Section>

        {chapter.formulas.length > 0 && (
          <Section icon={SigmaIcon} title="Important Formulas">
            <div className="grid gap-3 sm:grid-cols-2">
              {chapter.formulas.map((f) => (
                <div key={f.expr} className="rounded-xl border border-cyan-500/20 bg-midnight-950/60 p-4">
                  <div className="font-mono text-sm text-cyan-300">{f.expr}</div>
                  <div className="mt-1.5 text-xs text-slate-400">{f.meaning}</div>
                  <div className="mt-1 text-[11px] text-slate-500">{f.symbols}</div>
                </div>
              ))}
            </div>
          </Section>
        )}

        <Section icon={FlaskConical} title="Applications">
          <ul className="grid gap-2 sm:grid-cols-2">
            {chapter.applications.map((a) => <li key={a} className="rounded-lg bg-midnight-700/50 px-3 py-2 text-sm text-slate-300">{a}</li>)}
          </ul>
        </Section>

        <Section icon={Lightbulb} title="Real-World Example">
          <p className="leading-relaxed text-slate-300">{chapter.realWorld}</p>
        </Section>

        <Section icon={SigmaIcon} title="Solved Problem">
          <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4">
            <p className="font-medium text-slate-200">{chapter.solvedProblem.question}</p>
            <ol className="mt-3 space-y-2">
              {chapter.solvedProblem.steps.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-300">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/20 font-mono text-[10px] text-violet-300">{i + 1}</span>
                  <span className="font-mono text-[13px]">{s}</span>
                </li>
              ))}
            </ol>
            <div className="mt-3 rounded-lg bg-green-500/10 px-4 py-2.5 text-sm font-semibold text-green-300">Answer: {chapter.solvedProblem.answer}</div>
          </div>
        </Section>

        <div className="grid gap-5 sm:grid-cols-2">
          <Section icon={AlertTriangle} title="Common Mistakes">
            <ul className="space-y-2">
              {chapter.commonMistakes.map((m) => <li key={m} className="flex gap-2 text-sm text-slate-400"><span className="text-rose-400">•</span>{m}</li>)}
            </ul>
          </Section>
          <Section icon={StickyNote} title="Quick Revision Notes">
            <ul className="space-y-2">
              {chapter.quickNotes.map((m) => <li key={m} className="flex gap-2 text-sm text-slate-400"><span className="text-amber-400">•</span>{m}</li>)}
            </ul>
          </Section>
        </div>

        {chapter.relatedComponents.length > 0 && (
          <Section icon={BookOpen} title="Related Components & Next Steps">
            <div className="flex flex-wrap gap-2">
              {chapter.relatedComponents.map((rc) => (
                <button key={rc} onClick={() => navigate({ page: 'component', id: rc })} className="chip border-cyan-500/30 bg-cyan-500/10 text-cyan-300 transition-colors hover:bg-cyan-500/20">
                  {rc.replace(/-/g, ' ')}
                </button>
              ))}
              <button onClick={() => navigate({ page: 'lab' })} className="chip border-violet-500/30 bg-violet-500/10 text-violet-300 transition-colors hover:bg-violet-500/20">
                Try it in the Virtual Lab →
              </button>
            </div>
          </Section>
        )}

        <div className="mt-8 flex flex-wrap gap-3 border-t border-midnight-500/50 pt-6">
          <button className="btn-primary" onClick={() => navigate({ page: 'quizzes' })}>Practice Quiz</button>
          <button className="btn-ghost" onClick={() => navigate({ page: 'formulas' })}>Formula Book</button>
          <button className="btn-ghost" onClick={back}>Back to {subject.short}</button>
        </div>
      </div>
    </article>
  );
}

import { Sigma as SigmaIcon } from 'lucide-react';

function Section({ icon: Icon, title, children }: { icon: typeof BookOpen; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-400">
        <Icon size={15} className="text-cyan-400" /> {title}
      </h2>
      {children}
    </section>
  );
}
