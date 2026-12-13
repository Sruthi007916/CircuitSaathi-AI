export interface SubjectChapter {
  id: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  summary: string;
  explanation: string[];
  formulas: { expr: string; meaning: string; symbols: string }[];
  applications: string[];
  realWorld: string;
  solvedProblem: { question: string; steps: string[]; answer: string };
  commonMistakes: string[];
  quickNotes: string[];
  relatedComponents: string[];
}

export interface Subject {
  id: string;
  title: string;
  short: string;
  icon: string;
  color: 'cyan' | 'violet' | 'orange' | 'blue' | 'green' | 'amber' | 'red';
  description: string;
  objectives: string[];
  chapters: SubjectChapter[];
}

export interface Formula {
  id: string;
  category: string;
  expr: string;
  name: string;
  meaning: string;
  symbols: { symbol: string; unit: string; desc: string }[];
  whenToUse: string;
  example: { problem: string; solution: string; answer: string };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuizSet {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: 'cyan' | 'violet' | 'orange' | 'green' | 'amber' | 'red' | 'blue';
  questions: QuizQuestion[];
}

export interface AssistantAnswer {
  keywords: string[];
  question: string;
  answer: string[];
  related: string[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  tag: string;
}

export interface Experiment {
  id: string;
  number: number;
  title: string;
  objective: string;
  components: string[];
  connections: string[];
  expectedOutput: string;
  theory: string;
  observations: string;
  result: string;
  vivaQuestions: { q: string; a: string }[];
  template?: {
    source: string;
    hint: string;
  };
}
