import { useEffect, useState } from 'react';

export interface ProgressState {
  chaptersRead: string[];
  componentsViewed: string[];
  experimentsDone: string[];
  quizScores: Record<string, { best: number; total: number; last: number }>;
  recent: { type: string; id: string; title: string; ts: number }[];
  xp: number;
  lastActiveDate: string;
  streak: number;
}

const KEY = 'circuitsaathi-progress-v1';

const empty: ProgressState = {
  chaptersRead: [],
  componentsViewed: [],
  experimentsDone: [],
  quizScores: {},
  recent: [],
  xp: 0,
  lastActiveDate: '',
  streak: 0,
};

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty, ...JSON.parse(raw) };
  } catch { /* corrupted state → start fresh */ }
  return { ...empty };
}

function save(state: ProgressState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent('cs-progress'));
  } catch { /* storage unavailable */ }
}

export function updateProgress(fn: (p: ProgressState) => ProgressState) {
  const next = fn(loadProgress());
  const today = new Date().toISOString().slice(0, 10);
  if (next.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    next.streak = next.lastActiveDate === yesterday ? next.streak + 1 : 1;
    next.lastActiveDate = today;
  }
  save(next);
}

export function markChapter(subjectId: string, chapterId: string, title: string) {
  updateProgress((p) => ({
    ...p,
    chaptersRead: p.chaptersRead.includes(`${subjectId}/${chapterId}`)
      ? p.chaptersRead
      : [...p.chaptersRead, `${subjectId}/${chapterId}`],
    xp: p.xp + 10,
    recent: pushRecent(p, { type: 'chapter', id: `${subjectId}/${chapterId}`, title, ts: Date.now() }),
  }));
}

export function markComponent(id: string, title: string) {
  updateProgress((p) => ({
    ...p,
    componentsViewed: p.componentsViewed.includes(id) ? p.componentsViewed : [...p.componentsViewed, id],
    xp: p.componentsViewed.includes(id) ? p.xp : p.xp + 5,
    recent: pushRecent(p, { type: 'component', id, title, ts: Date.now() }),
  }));
}

export function markExperiment(id: string, title: string) {
  updateProgress((p) => ({
    ...p,
    experimentsDone: p.experimentsDone.includes(id) ? p.experimentsDone : [...p.experimentsDone, id],
    xp: p.experimentsDone.includes(id) ? p.xp : p.xp + 20,
    recent: pushRecent(p, { type: 'experiment', id, title, ts: Date.now() }),
  }));
}

export function recordQuiz(quizId: string, score: number, total: number) {
  updateProgress((p) => {
    const prev = p.quizScores[quizId];
    return {
      ...p,
      quizScores: { ...p.quizScores, [quizId]: { best: Math.max(prev?.best ?? 0, score), total, last: score } },
      xp: p.xp + score * 5,
    };
  });
}

function pushRecent(p: ProgressState, item: { type: string; id: string; title: string; ts: number }) {
  return [item, ...p.recent.filter((r) => r.id !== item.id)].slice(0, 6);
}

export function resetProgress() {
  save({ ...empty });
}

export function levelFromXp(xp: number) {
  const level = Math.floor(xp / 100) + 1;
  const into = xp % 100;
  return { level, into, pct: into, next: 100 };
}

export function useProgress(): ProgressState {
  const [state, setState] = useState(loadProgress);
  useEffect(() => {
    const fn = () => setState(loadProgress());
    window.addEventListener('cs-progress', fn);
    return () => window.removeEventListener('cs-progress', fn);
  }, []);
  return state;
}
