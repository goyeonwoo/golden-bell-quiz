import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useRealtimeGame } from '../hooks/useRealtimeGame';
import { useStudentSession } from '../hooks/useStudentSession';
import { isStudentOnline } from '../types/game';
import type { StudentRow } from '../types/game';
import { ConfirmModal } from '../components/common/Modal';

export function JoinPage() {
  const navigate = useNavigate();
  const { students, loading } = useRealtimeGame();
  const { me, join, leave } = useStudentSession();
  const [candidate, setCandidate] = useState<StudentRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  const myRow = me ? students.find((s) => s.id === me.studentId) : undefined;
  const nowMs = Date.now();

  const confirmJoin = async () => {
    if (!candidate) return;
    setJoining(true);
    setError(null);
    try {
      await join(candidate.id);
      navigate('/game');
    } catch (e) {
      if (e instanceof Error && e.message === 'name-taken') {
        setError(
          `"${candidate.name}" is already playing on another device. If this is really you, ask the teacher to release your name.`,
        );
      } else {
        setError('Could not join. Please check your internet and try again.');
      }
    } finally {
      setJoining(false);
      setCandidate(null);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-8">
      <Link to="/" className="text-sm font-bold text-slate-400 hover:text-slate-600">
        ← Back
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-amber-600">Find your name 👋</h1>
      <p className="mt-1 font-semibold text-slate-600">
        Tap your name, then press Join Game.
      </p>

      {myRow ? (
        <div className="card mt-4 flex flex-wrap items-center justify-between gap-3 border-2 border-emerald-300">
          <div>
            <div className="text-sm font-bold text-emerald-600">Welcome back!</div>
            <div className="text-xl font-extrabold">{myRow.name}</div>
            <div className="text-sm font-semibold text-slate-500">
              Class {myRow.class_name} · {myRow.score} points
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-success" onClick={() => navigate('/game')}>
              Continue
            </button>
            <button className="btn-secondary" onClick={() => void leave()}>
              Not me
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4 rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 font-bold text-rose-700">
          ⚠ {error}
        </div>
      ) : null}

      {loading ? (
        <p className="mt-8 text-center font-bold text-slate-400">Loading the class list...</p>
      ) : (
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {students.map((s) => {
            const takenByOther = isStudentOnline(s, nowMs) && s.id !== me?.studentId;
            return (
              <button
                key={s.id}
                type="button"
                disabled={takenByOther || joining}
                onClick={() => setCandidate(s)}
                className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition ${
                  takenByOther
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-60'
                    : 'border-slate-300 bg-white hover:border-amber-400 hover:bg-amber-50'
                }`}
              >
                <div>
                  <div className="font-extrabold">{s.name}</div>
                  <div className="text-xs font-semibold text-slate-400">Class {s.class_name}</div>
                </div>
                {takenByOther ? (
                  <span className="chip bg-slate-200 text-slate-500">In use</span>
                ) : (
                  <span aria-hidden className="text-xl text-amber-400">
                    →
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={candidate !== null}
        title="Is this you?"
        message={
          candidate ? (
            <span>
              <b>{candidate.name}</b> · Class {candidate.class_name}
            </span>
          ) : null
        }
        confirmLabel="Join Game"
        cancelLabel="Cancel"
        onConfirm={() => void confirmJoin()}
        onCancel={() => setCandidate(null)}
      />
    </main>
  );
}
