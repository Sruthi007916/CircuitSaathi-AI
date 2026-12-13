import { useState } from 'react';
import { ClipboardCheck, CheckCircle2, XCircle, RotateCcw, Layers, Flame, ArrowLeft, ChevronRight } from 'lucide-react';
import { quizSets, flashcards } from '../data/quiz';
import { experiments } from '../data/experiments';
import { useNav } from '../utils/navigation';
import { recordQuiz, useProgress } from '../utils/progress';

export function QuizzesPage() {
  const { navigate } = useNav();
  const prog = useProgress();
  const [flip, setFlip] = useState<Record<string, boolean>>({});
  const [dailyDone, setDailyDone] = useState<Record<string, boolean>>({});

  // daily challenge: deterministic pick based on date
  const dayIndex = Math.floor(Date.now() / 86400000);
  const dailyQ = quizSets[dayIndex % quizSets.length].questions[dayIndex % 5];
  const dailyKey = `daily-${dayIndex}`;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">Quizzes & Practice</h1>
      <p className="mt-1 text-sm text-slate-500">Instant feedback with full explanations · scores saved to your progress</p>

      {/* DAILY CHALLENGE */}
      <div className="glass-card mt-6 border-amber-500/25 bg-gradient-to-r from-amber-500/10 to-transparent p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5"><Flame size={20} className="text-amber-400" /></div>
            <div>
              <div className="font-semibold text-slate-100">Daily Challenge</div>
              <p className="text-xs text-slate-500">A fresh question every day. Answer to keep your streak alive.</p>
            </div>
          </div>
        </div>
        <div className="mt-4 rounded-xl border border-midnight-500 bg-midnight-950/60 p-4">
          <p className="text-sm font-medium text-slate-200">{dailyQ.question}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {dailyQ.options.map((o, i) => {
              if (dailyDone[dailyKey]) {
                const correct = i === dailyQ.correctIndex;
                return (
                  <div key={i} className={`rounded-lg border px-3 py-2 text-xs ${correct ? 'border-green-500/50 bg-green-500/10 text-green-300' : 'border-midnight-600 bg-midnight-800/50 text-slate-500'}`}>
                    {correct && <CheckCircle2 size={12} className="mr-1 inline" />}{o}
                  </div>
                );
              }
              return (
                <button key={i} onClick={() => setDailyDone((d) => ({ ...d, [dailyKey]: true }))} className="rounded-lg border border-midnight-500 bg-midnight-800/60 px-3 py-2 text-left text-xs text-slate-300 transition-all hover:border-cyan-400/50 hover:bg-cyan-500/10">
                  {o}
                </button>
              );
            })}
          </div>
          {dailyDone[dailyKey] && <p className="mt-3 text-xs leading-relaxed text-slate-400">{dailyQ.explanation}</p>}
        </div>
      </div>

      {/* QUIZ SETS */}
      <h2 className="section-title mb-4 mt-8">Quiz Sets</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {quizSets.map((qs) => {
          const score = prog.quizScores[qs.id];
          return (
            <button key={qs.id} onClick={() => navigate({ page: 'quiz', id: qs.id })} className="glass-card glass-card-hover group p-5 text-left">
              <div className="flex items-center justify-between">
                <ClipboardCheck size={22} className="text-cyan-400" />
                {score && <span className="chip border-green-500/30 bg-green-500/10 text-[10px] text-green-400">Best {score.best}/{score.total}</span>}
              </div>
              <h3 className="mt-3 font-semibold text-slate-100">{qs.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{qs.description}</p>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">{qs.questions.length} questions</span>
                <span className="flex items-center gap-1 font-semibold text-cyan-400">Start <ChevronRight size={12} /></span>
              </div>
            </button>
          );
        })}
      </div>

      {/* FLASHCARDS */}
      <h2 className="section-title mb-4 mt-8">Flashcards</h2>
      <p className="-mt-3 mb-4 text-xs text-slate-500">Tap a card to flip it. {flashcards.length} cards covering all major subjects.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {flashcards.map((f) => (
          <button
            key={f.id}
            onClick={() => setFlip((s) => ({ ...s, [f.id]: !s[f.id] }))}
            className={`glass-card min-h-[120px] p-4 text-left transition-all duration-300 hover:border-cyan-400/40 ${flip[f.id] ? 'border-violet-400/50 bg-violet-500/10' : ''}`}
          >
            <span className="chip border-midnight-500 bg-midnight-800 text-[9px] uppercase tracking-wider text-slate-500">{f.tag}</span>
            {flip[f.id]
              ? <p className="mt-2.5 text-xs leading-relaxed text-violet-200">{f.back}</p>
              : <p className="mt-2.5 text-sm font-semibold text-slate-100">{f.front}</p>}
            <p className="mt-2 text-[10px] text-slate-600">{flip[f.id] ? 'tap to hide' : 'tap to reveal'}</p>
          </button>
        ))}
      </div>

      {/* VIVA PREP */}
      <h2 className="section-title mb-4 mt-8">Viva Preparation</h2>
      <div className="grid gap-3 lg:grid-cols-2">
        {experiments.flatMap((e) => e.vivaQuestions.map((v, i) => (
          <details key={`${e.id}-${i}`} className="group rounded-xl border border-midnight-500 bg-midnight-900/50 p-4">
            <summary className="cursor-pointer text-sm font-medium text-slate-200 transition-colors group-open:text-cyan-300">
              <span className="mr-2 font-mono text-[10px] text-slate-500">EXP-{String(e.number).padStart(2, '0')}</span>{v.q}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{v.a}</p>
          </details>
        )))}
      </div>
    </div>
  );
}

export function QuizPage({ id }: { id: string }) {
  const { navigate, back } = useNav();
  const qs = quizSets.find((q) => q.id === id);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!qs) return <p className="text-slate-400">Quiz not found.</p>;
  const score = qs.questions.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="mx-auto max-w-3xl">
      <button onClick={back} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-cyan-300">
        <ArrowLeft size={15} /> Quizzes & Practice
      </button>
      <h1 className="text-2xl font-bold text-slate-100">{qs.title}</h1>
      <p className="mt-1 text-sm text-slate-500">{qs.description}</p>

      <div className="mt-6 space-y-5">
        {qs.questions.map((q, qi) => (
          <div key={q.id} className="glass-card p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium leading-relaxed text-slate-100">{qi + 1}. {q.question}</p>
              <span className={`chip shrink-0 text-[10px] ${q.difficulty === 'easy' ? 'border-green-500/30 bg-green-500/10 text-green-400' : q.difficulty === 'medium' ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' : 'border-rose-500/30 bg-rose-500/10 text-rose-400'}`}>{q.difficulty}</span>
            </div>
            <div className="mt-3 grid gap-2">
              {q.options.map((o, i) => {
                const chosen = answers[q.id] === i;
                const isCorrect = i === q.correctIndex;
                let cls = 'border-midnight-500 bg-midnight-800/60 text-slate-300 hover:border-cyan-500/50';
                if (submitted) {
                  if (isCorrect) cls = 'border-green-500/60 bg-green-500/10 text-green-300';
                  else if (chosen) cls = 'border-rose-500/60 bg-rose-500/10 text-rose-300';
                  else cls = 'border-midnight-600 bg-midnight-900/40 text-slate-500';
                } else if (chosen) cls = 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200';
                return (
                  <button
                    key={i}
                    disabled={submitted}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition-all ${cls}`}
                  >
                    {o}
                    {submitted && isCorrect && <CheckCircle2 size={15} className="text-green-400" />}
                    {submitted && chosen && !isCorrect && <XCircle size={15} className="text-rose-400" />}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="mt-3 rounded-lg bg-midnight-950/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-400">
                <span className="font-semibold text-cyan-400">Why: </span>{q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>

      {!submitted ? (
        <button
          onClick={() => { setSubmitted(true); recordQuiz(qs.id, score, qs.questions.length); }}
          disabled={Object.keys(answers).length < qs.questions.length}
          className="btn-primary mt-6 w-full"
        >
          Submit Answers ({Object.keys(answers).length}/{qs.questions.length})
        </button>
      ) : (
        <div className="glass-card mt-6 border-cyan-500/30 p-6 text-center">
          <div className="text-4xl font-extrabold text-cyan-300">{score}/{qs.questions.length}</div>
          <p className="mt-2 text-sm text-slate-400">
            {score === qs.questions.length ? 'Perfect score! Outstanding.' : score >= qs.questions.length / 2 ? 'Good work — review the explanations above and try again.' : 'Keep learning — revisit the subject chapters and retry.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button className="btn-ghost" onClick={() => { setAnswers({}); setSubmitted(false); }}><RotateCcw size={15} /> Retry</button>
            <button className="btn-primary" onClick={() => navigate({ page: 'quizzes' })}>More Practice</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ExperimentsPage() {
  const { navigate } = useNav();
  const prog = useProgress();
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">Experiments</h1>
      <p className="mt-1 text-sm text-slate-500">{experiments.length} guided experiments · objective · theory · connections · viva questions</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {experiments.map((e) => {
          const done = prog.experimentsDone.includes(e.id);
          return (
            <button key={e.id} onClick={() => navigate({ page: 'experiment', id: e.id })} className="glass-card glass-card-hover group p-5 text-left">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-600">EXPERIMENT {String(e.number).padStart(2, '0')}</span>
                {done && <CheckCircle2 size={16} className="text-green-400" />}
              </div>
              <h3 className="mt-2 font-semibold text-slate-100">{e.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{e.objective}</p>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
                <Layers size={11} /> {e.components.length} components
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ExperimentDetailPage({ id }: { id: string }) {
  const { navigate, back } = useNav();
  const exp = experiments.find((e) => e.id === id);
  if (!exp) return <p className="text-slate-400">Experiment not found.</p>;
  return (
    <article className="mx-auto max-w-3xl">
      <button onClick={back} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-cyan-300">
        <ArrowLeft size={15} /> All experiments
      </button>
      <div className="glass-card p-6 sm:p-8">
        <span className="font-mono text-xs text-cyan-500">EXPERIMENT {String(exp.number).padStart(2, '0')}</span>
        <h1 className="mt-2 text-2xl font-bold text-slate-100 sm:text-3xl">{exp.title}</h1>
        <p className="mt-2 text-slate-400">{exp.objective}</p>

        <ExpSection title="Required Components">
          <div className="flex flex-wrap gap-2">{exp.components.map((c) => <span key={c} className="rounded-lg bg-midnight-700/60 px-3 py-1.5 text-xs text-slate-300">{c}</span>)}</div>
        </ExpSection>

        <ExpSection title="Connection Procedure">
          <ol className="space-y-2">
            {exp.connections.map((c, i) => (
              <li key={i} className="flex gap-3 text-sm text-slate-300">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 font-mono text-[10px] text-cyan-300">{i + 1}</span>{c}
              </li>
            ))}
          </ol>
        </ExpSection>

        <ExpSection title="Theory">
          <p className="leading-relaxed text-slate-300">{exp.theory}</p>
        </ExpSection>

        <ExpSection title="Expected Output">
          <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-4 text-sm leading-relaxed text-cyan-100/90">{exp.expectedOutput}</div>
        </ExpSection>

        <div className="grid gap-5 sm:grid-cols-2">
          <ExpSection title="Observations"><p className="text-sm leading-relaxed text-slate-300">{exp.observations}</p></ExpSection>
          <ExpSection title="Result"><p className="text-sm leading-relaxed text-slate-300">{exp.result}</p></ExpSection>
        </div>

        <ExpSection title="Viva Questions">
          <div className="space-y-3">
            {exp.vivaQuestions.map((v, i) => (
              <details key={i} className="group rounded-xl border border-midnight-500 bg-midnight-900/50 p-4">
                <summary className="cursor-pointer text-sm font-medium text-slate-200 group-open:text-cyan-300">{v.q}</summary>
                <p className="mt-2 text-sm text-slate-400">{v.a}</p>
              </details>
            ))}
          </div>
        </ExpSection>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-midnight-500/50 pt-6">
          <button className="btn-primary" onClick={() => navigate({ page: 'lab' })}>Open Virtual Lab</button>
          <button className="btn-ghost" onClick={back}>Back to Experiments</button>
        </div>
      </div>
    </article>
  );
}

function ExpSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">{title}</h2>
      {children}
    </section>
  );
}
