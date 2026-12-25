import StudentHome from '../pages/workspace/ui/StudentHome';
import StudentGrades from '../pages/workspace/ui/StudentGrades';

export default function App() {
  const screen = new URLSearchParams(window.location.search).get('screen');
  return screen === 'grades' ? <StudentGrades /> : <StudentHome />;
}
