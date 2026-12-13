import { Layout } from './components/Layout';
import { NavProvider, useNav } from './utils/navigation';
import { HomePage } from './pages/HomePage';
import { SubjectsPage, SubjectPage, ChapterPage } from './pages/SubjectsPages';
import { ComponentsPage, ComponentDetailPage } from './pages/ComponentsPages';
import { LabPage } from './pages/LabPage';
import { SignalAnalyzerPage } from './pages/SignalAnalyzerPage';
import { AssistantPage } from './pages/AssistantPage';
import { FormulasPage } from './pages/FormulasPage';
import { QuizzesPage, QuizPage, ExperimentsPage, ExperimentDetailPage } from './pages/PracticePages';
import { ProgressPage } from './pages/ProgressPage';

function Router() {
  const { route } = useNav();
  switch (route.page) {
    case 'home': return <HomePage />;
    case 'subjects': return <SubjectsPage />;
    case 'subject': return <SubjectPage id={route.id} />;
    case 'chapter': return <ChapterPage subjectId={route.subject} chapterId={route.chapter} />;
    case 'components': return <ComponentsPage />;
    case 'component': return <ComponentDetailPage id={route.id} />;
    case 'lab': return <LabPage />;
    case 'experiments': return <ExperimentsPage />;
    case 'experiment': return <ExperimentDetailPage id={route.id} />;
    case 'signals': return <SignalAnalyzerPage />;
    case 'assistant': return <AssistantPage />;
    case 'formulas': return <FormulasPage />;
    case 'quizzes': return <QuizzesPage />;
    case 'quiz': return <QuizPage id={route.id} />;
    case 'progress': return <ProgressPage />;
    default: return <HomePage />;
  }
}

export default function App() {
  return (
    <NavProvider>
      <Layout>
        <Router />
      </Layout>
    </NavProvider>
  );
}
