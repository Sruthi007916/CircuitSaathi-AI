import { useState, type ReactNode } from 'react';
import {
  Home, BookOpen, CircuitBoard, FlaskConical, ListChecks, Activity,
  Bot, Sigma, ClipboardCheck, TrendingUp, X, Zap,
} from 'lucide-react';
import { PcbBackground } from './Visuals';
import { useNav, type Route } from '../utils/navigation';
import { LedIndicator } from './Visuals';

interface NavItem {
  label: string;
  icon: typeof Home;
  route: Route;
  key: string;
}

const items: NavItem[] = [
  { label: 'Home', icon: Home, route: { page: 'home' }, key: 'home' },
  { label: 'Learn by Subject', icon: BookOpen, route: { page: 'subjects' }, key: 'subjects' },
  { label: 'Components Library', icon: CircuitBoard, route: { page: 'components' }, key: 'components' },
  { label: 'Virtual Circuit Lab', icon: FlaskConical, route: { page: 'lab' }, key: 'lab' },
  { label: 'Experiments', icon: ListChecks, route: { page: 'experiments' }, key: 'experiments' },
  { label: 'Signal Analyzer', icon: Activity, route: { page: 'signals' }, key: 'signals' },
  { label: 'AI ECE Assistant', icon: Bot, route: { page: 'assistant' }, key: 'assistant' },
  { label: 'Formula Book', icon: Sigma, route: { page: 'formulas' }, key: 'formulas' },
  { label: 'Quizzes & Practice', icon: ClipboardCheck, route: { page: 'quizzes' }, key: 'quizzes' },
  { label: 'My Learning Progress', icon: TrendingUp, route: { page: 'progress' }, key: 'progress' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { route, navigate } = useNav();
  const [open, setOpen] = useState(false);

  const activeKey = route.page === 'subject' || route.page === 'chapter' ? 'subjects'
    : route.page === 'component' ? 'components'
    : route.page === 'experiment' ? 'experiments'
    : route.page === 'quiz' ? 'quizzes'
    : route.page;

  const NavList = (
    <nav className="flex flex-col gap-1 p-3">
      {items.map(({ label, icon: Icon, route: r, key }) => (
        <button
          key={key}
          onClick={() => { navigate(r); setOpen(false); }}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
            activeKey === key
              ? 'bg-cyan-500/15 text-cyan-300 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.25)]'
              : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
          }`}
        >
          <Icon size={18} className={activeKey === key ? 'text-cyan-400' : ''} />
          {label}
          {activeKey === key && <LedIndicator color="text-cyan-400" size={6} />}
        </button>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen">
      <PcbBackground />
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-cyan-500/15 bg-midnight-900/85 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2">
          <Zap className="text-cyan-400" size={20} />
          <span className="font-bold text-slate-100">CircuitSaathi <span className="text-cyan-400">AI</span></span>
        </div>
        <button onClick={() => setOpen(!open)} className="rounded-lg border border-cyan-500/30 p-2 text-cyan-300" aria-label="Toggle menu">
          {open ? <X size={20} /> : <ListChecks size={20} />}
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-30 bg-midnight-950/95 pt-16 backdrop-blur-md lg:hidden" onClick={() => setOpen(false)}>
          {NavList}
        </div>
      )}

      <div className="mx-auto flex max-w-[1600px]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-cyan-500/10 bg-midnight-900/60 backdrop-blur-md lg:flex">
          <button onClick={() => navigate({ page: 'home' })} className="flex items-center gap-3 border-b border-cyan-500/10 px-5 py-5 text-left">
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2 shadow-neon-cyan">
              <Zap size={22} className="text-cyan-400" />
            </div>
            <div>
              <div className="font-bold leading-tight text-slate-100">CircuitSaathi <span className="text-cyan-400">AI</span></div>
              <div className="text-[11px] text-slate-500">Virtual ECE Learning World</div>
            </div>
          </button>
          <div className="flex-1 overflow-y-auto">{NavList}</div>
          <div className="border-t border-cyan-500/10 px-5 py-4 font-mono text-[11px] text-slate-500">
            <div className="mb-1 flex items-center gap-2"><LedIndicator color="text-green-400" /> SYSTEM READY</div>
            <div>VLab Engine v1.0 · MNA solver</div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
