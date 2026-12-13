import { createContext, useContext, useState, type ReactNode } from 'react';

export type Route =
  | { page: 'home' }
  | { page: 'subjects' }
  | { page: 'subject'; id: string }
  | { page: 'chapter'; subject: string; chapter: string }
  | { page: 'components' }
  | { page: 'component'; id: string }
  | { page: 'lab' }
  | { page: 'experiments' }
  | { page: 'experiment'; id: string }
  | { page: 'signals' }
  | { page: 'assistant' }
  | { page: 'formulas' }
  | { page: 'quizzes' }
  | { page: 'quiz'; id: string }
  | { page: 'progress' };

interface NavContext {
  route: Route;
  navigate: (r: Route) => void;
  back: () => void;
}

const Ctx = createContext<NavContext>({ route: { page: 'home' }, navigate: () => {}, back: () => {} });

export function NavProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Route[]>([{ page: 'home' }]);
  const navigate = (r: Route) => {
    setStack((s) => [...s, r]);
    window.scrollTo({ top: 0 });
  };
  const back = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  return <Ctx.Provider value={{ route: stack[stack.length - 1], navigate, back }}>{children}</Ctx.Provider>;
}

export const useNav = () => useContext(Ctx);
