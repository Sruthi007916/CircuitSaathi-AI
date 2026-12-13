import { Trophy, Flame, Zap, RotateCcw, BookOpen, CircuitBoard, FlaskConical, ClipboardCheck, Trash2 } from 'lucide-react';
import { useProgress, resetProgress, levelFromXp } from '../utils/progress';
import { subjects, totalChapters } from '../data/subjects';
import { components } from '../data/components';
import { useNav } from '../utils/navigation';

export function ProgressPage() {
  const prog = useProgress();
  const { navigate } = useNav();
  const lvl = levelFromXp(prog.xp);
  const chapterPct = Math.round((prog.chaptersRead.length / totalChapters) * 100);
  const compPct = Math.round((prog.componentsViewed.length / components.length) * 100);
  const quizEntries = Object.entries(prog.quizScores);
  const avgScore = quizEntries.length
    ? Math.round((quizEntries.reduce((n, [, s]) => n + s.best, 0) / quizEntries.reduce((n, [, s]) => n + s.total, 0)) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">My Learning Progress</h1>
      <p className="mt-1 text-sm text-slate-500">Saved automatically on this device.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Trophy} label="Level" value={`Lv ${lvl.level}`} sub={`${prog.xp} XP total`} color="text-violet-300" />
        <StatCard icon={Flame} label="Streak" value={`${prog.streak} day${prog.streak === 1 ? '' : 's'}`} sub="consecutive active days" color="text-amber-300" />
        <StatCard icon={BookOpen} label="Chapters Read" value={`${prog.chaptersRead.length}/${totalChapters}`} sub={`${chapterPct}% of the library`} color="text-cyan-300" />
        <StatCard icon={ClipboardCheck} label="Quiz Average" value={`${avgScore}%`} sub={`${quizEntries.length} quizzes attempted`} color="text-green-300" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="glass-card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-400"><Zap size={14} className="text-cyan-400" /> XP to Next Level</h2>
          <div className="flex items-end justify-between">
            <span className="font-mono text-3xl font-extrabold text-cyan-300">{lvl.into}<span className="text-base text-slate-500">/100</span></span>
            <span className="text-xs text-slate-500">{100 - lvl.into} XP to Level {lvl.level + 1}</span>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-midnight-600">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 transition-all duration-700" style={{ width: `${Math.max(lvl.pct, 2)}%` }} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Earn XP: +10 per chapter · +5 per component · +20 per experiment · +5 per correct quiz answer.</p>
        </div>

        <div className="glass-card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-400"><CircuitBoard size={14} className="text-violet-400" /> Coverage</h2>
          <Bar label="Subject chapters" pct={chapterPct} color="from-cyan-500 to-blue-500" />
          <Bar label="Components explored" pct={compPct} color="from-violet-500 to-fuchsia-500" />
          <Bar label="Experiments completed" pct={Math.round((prog.experimentsDone.length / 10) * 100)} color="from-green-500 to-emerald-500" />
        </div>
      </div>

      {/* SUBJECT-wise */}
      <div className="glass-card mt-5 p-5">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-400">Subject-wise Completion</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => {
            const done = s.chapters.filter((c) => prog.chaptersRead.includes(`${s.id}/${c.id}`)).length;
            const pct = Math.round((done / s.chapters.length) * 100);
            return (
              <button key={s.id} onClick={() => navigate({ page: 'subject', id: s.id })} className="rounded-lg bg-midnight-900/60 p-3 text-left transition-colors hover:bg-midnight-700/60">
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate text-slate-300">{s.short}</span>
                  <span className="ml-2 font-mono text-slate-500">{done}/{s.chapters.length}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-midnight-600">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500" style={{ width: `${pct}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiz scores */}
      {quizEntries.length > 0 && (
        <div className="glass-card mt-5 p-5">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-400">Quiz Scores</h2>
          <div className="space-y-2">
            {quizEntries.map(([id, s]) => (
              <div key={id} className="flex items-center justify-between rounded-lg bg-midnight-900/60 px-4 py-2.5 text-sm">
                <span className="text-slate-300">{id.replace('quiz-', '').replace(/-/g, ' ')}</span>
                <span className="font-mono text-xs text-cyan-300">best {s.best}/{s.total} · last {s.last}/{s.total}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent */}
      {prog.recent.length > 0 && (
        <div className="glass-card mt-5 p-5">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-400">Recently Explored</h2>
          <div className="space-y-2">
            {prog.recent.map((r) => (
              <div key={r.id} className="flex items-center gap-3 rounded-lg bg-midnight-900/60 px-4 py-2.5 text-sm">
                {r.type === 'component' ? <CircuitBoard size={14} className="text-violet-400" /> : r.type === 'experiment' ? <FlaskConical size={14} className="text-green-400" /> : <BookOpen size={14} className="text-cyan-400" />}
                <span className="flex-1 truncate text-slate-300">{r.title}</span>
                <span className="font-mono text-[10px] text-slate-600">{new Date(r.ts).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => { if (window.confirm('Reset all learning progress? This cannot be undone.')) resetProgress(); }}
        className="mt-6 inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/20"
      >
        <Trash2 size={13} /> Reset all progress
      </button>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, color }: { icon: typeof Trophy; label: string; value: string; sub: string; color: string }) {
  return (
    <div className="glass-card glass-card-hover p-5">
      <Icon size={20} className={color} />
      <div className={`mt-3 text-2xl font-extrabold ${color}`}>{value}</div>
      <div className="text-xs font-medium text-slate-400">{label}</div>
      <div className="mt-0.5 text-[11px] text-slate-600">{sub}</div>
    </div>
  );
}

function Bar({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div className="mb-3">
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-slate-400">{label}</span><span className="font-mono text-slate-500">{pct}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-midnight-600">
        <div className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-700`} style={{ width: `${Math.max(pct, 1)}%` }} />
      </div>
    </div>
  );
}
