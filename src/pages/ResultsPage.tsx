import { Link } from 'react-router-dom';
import { useRealtimeGame } from '../hooks/useRealtimeGame';
import { useStudentSession } from '../hooks/useStudentSession';
import { FinalResults } from '../components/game/FinalResults';

export function ResultsPage() {
  const { session, students, answers, loading } = useRealtimeGame();
  const { me } = useStudentSession();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center font-bold text-slate-400">
        Loading results...
      </main>
    );
  }

  if (!session || session.current_phase !== 'finished') {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="text-5xl">⏳</div>
        <h1 className="mt-3 text-2xl font-extrabold">The game is not finished yet</h1>
        <p className="mt-2 font-semibold text-slate-500">
          Final results will appear here when the teacher ends the game.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Go to start page
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8">
      <FinalResults students={students} answers={answers} myStudentId={me?.studentId} />
    </main>
  );
}
