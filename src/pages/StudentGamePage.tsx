import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRealtimeGame } from '../hooks/useRealtimeGame';
import { useStudentSession } from '../hooks/useStudentSession';
import { useCountdown } from '../hooks/useCountdown';
import { getQuestionById } from '../data/questions';
import type { QuizQuestion } from '../data/questions';
import { isStudentOnline } from '../types/game';
import { QuizBoard } from '../components/board/QuizBoard';
import { QuestionDisplay } from '../components/game/QuestionDisplay';
import { AnswerCards } from '../components/game/AnswerCards';
import { CorrectAnswerCard } from '../components/game/CorrectAnswerCard';
import { PickAnimation } from '../components/game/PickAnimation';
import { Leaderboard } from '../components/game/Leaderboard';
import { FinalResults } from '../components/game/FinalResults';
import { ConfirmModal } from '../components/common/Modal';
import { Confetti } from '../components/common/Confetti';
import { TimerBadge } from '../components/common/TimerBadge';
import { RoundResultSound } from '../components/common/RoundResultSound';
import { submitAnswer } from '../services/answerService';
import { gameService } from '../services/gameService';

export function StudentGamePage() {
  const navigate = useNavigate();
  const { session, students, usage, answers, loading, refetchAll } = useRealtimeGame();
  const { me, kicked, leave } = useStudentSession();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [pendingChoice, setPendingChoice] = useState<QuizQuestion | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [, setTick] = useState(0);

  // Not joined (or kicked / game was reset)? Go back to name selection.
  useEffect(() => {
    if (!me) navigate('/join', { replace: true });
  }, [me, navigate]);
  useEffect(() => {
    if (kicked) navigate('/join', { replace: true });
  }, [kicked, navigate]);

  // Re-render every 10s so online counters stay fresh.
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 10_000);
    return () => clearInterval(t);
  }, []);

  // Warn before accidentally leaving during an active game.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (session?.status === 'active') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [session?.status]);

  const myRow = useMemo(
    () => (me ? students.find((s) => s.id === me.studentId) : undefined),
    [students, me],
  );

  // The teacher reset the game (or released my name): my connection
  // token was cleared in the database -> go back to name selection.
  useEffect(() => {
    if (me && myRow && myRow.connection_token === null) {
      void leave();
    }
  }, [me, myRow?.connection_token]); // eslint-disable-line react-hooks/exhaustive-deps
  const phase = session?.current_phase ?? 'waiting';
  const selectedStudent = students.find((s) => s.id === session?.selected_student_id);
  const currentQuestion = getQuestionById(session?.selected_question_id);
  const currentAnswers = useMemo(
    () => answers.filter((a) => a.question_id === session?.selected_question_id),
    [answers, session?.selected_question_id],
  );
  const myAnswer = me ? currentAnswers.find((a) => a.student_id === me.studentId) : undefined;
  const submitted = Boolean(myAnswer);
  const iAmSelected = Boolean(me && session?.selected_student_id === me.studentId);

  const answerSecondsLeft = useCountdown(phase === 'answering' ? session?.answer_deadline : null);
  const chooseSecondsLeft = useCountdown(
    phase === 'choosing-question' ? session?.choose_deadline : null,
  );

  const nowMs = Date.now();
  const onlineCount = students.filter((s) => s.is_present && isStudentOnline(s, nowMs)).length;
  const presentStudents = students.filter((s) => s.is_present);
  const waitingCount = presentStudents.filter((s) => !s.has_selected_question).length;
  const totalRounds = presentStudents.length;

  const draftKey = currentQuestion?.id ?? 'none';
  const draft = drafts[draftKey] ?? '';
  const setDraft = (value: string) => setDrafts((d) => ({ ...d, [draftKey]: value }));

  const doSubmit = async () => {
    if (!me || !currentQuestion || submitting || draft.trim().length === 0) return;
    setSubmitting(true);
    try {
      await submitAnswer(currentQuestion.id, me.studentId, draft.trim());
    } catch (e) {
      // 'already-submitted' just means our first submit went through.
      if (!(e instanceof Error && e.message === 'already-submitted')) {
        alert('Could not submit. Please check your internet and try again.');
      }
    } finally {
      setSubmitting(false);
      void refetchAll();
    }
  };

  const confirmChoice = async () => {
    if (!pendingChoice || !me || !session) return;
    const choice = pendingChoice;
    setPendingChoice(null);
    try {
      await gameService.chooseQuestion(choice.id, me.studentId, session.current_round);
    } catch {
      alert('That question is not available. Please choose another one.');
      void refetchAll();
    }
  };

  if (loading || !session || !myRow || !me) {
    return (
      <main className="flex min-h-screen items-center justify-center font-bold text-slate-400">
        Loading the game...
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-4">
      <RoundResultSound active={phase === 'round-result'} />
      {/* top bar */}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-lg font-extrabold leading-tight">{myRow.name}</div>
          <div className="text-xs font-semibold text-slate-500">
            Class {myRow.class_name} · 🟢 {onlineCount} online
          </div>
        </div>
        <div className="flex items-center gap-2">
          {session.current_round > 0 && phase !== 'finished' ? (
            <span className="chip bg-slate-100 text-slate-600">
              Round {session.current_round} / {totalRounds}
            </span>
          ) : null}
          <span className="chip bg-amber-100 text-amber-800">⭐ {myRow.score} pts</span>
        </div>
      </header>

      {/* paused overlay */}
      {session.status === 'paused' && phase !== 'finished' ? (
        <div className="card border-4 border-amber-300 text-center">
          <div className="text-5xl">⏸️</div>
          <h2 className="mt-2 text-2xl font-extrabold">Game paused</h2>
          <p className="mt-1 font-semibold text-slate-500">Please wait for the teacher.</p>
        </div>
      ) : (
        <>
          {phase === 'waiting' ? (
            <div className="card text-center">
              <div className="animate-soft-bounce text-6xl">🔔</div>
              <h2 className="mt-3 text-2xl font-extrabold">You are in!</h2>
              <p className="mt-2 text-lg font-semibold text-slate-600">
                {onlineCount} student{onlineCount === 1 ? '' : 's'} joined so far.
              </p>
              <p className="mt-4 font-bold text-amber-600">
                Waiting for the teacher to start the game...
              </p>
            </div>
          ) : null}

          {phase === 'board' ? (
            <div>
              <div className="mb-3 text-center font-bold text-slate-600">
                {waitingCount} student{waitingCount === 1 ? '' : 's'} are waiting for their turn.
              </div>
              <QuizBoard usage={usage} interactive={false} />
            </div>
          ) : null}

          {phase === 'picking-student' && selectedStudent ? (
            <PickAnimation
              candidateNames={presentStudents
                .filter((s) => !s.has_selected_question || s.id === selectedStudent.id)
                .map((s) => s.name)}
              finalName={selectedStudent.name}
              className="py-8"
            />
          ) : null}

          {phase === 'choosing-question' && selectedStudent ? (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                {iAmSelected ? (
                  <div className="animate-pop-in text-xl font-extrabold text-amber-700">
                    🎉 You have been selected! Choose a category and score.
                  </div>
                ) : (
                  <div className="text-lg font-bold text-slate-600">
                    {selectedStudent.name} is choosing a question...
                  </div>
                )}
                <TimerBadge seconds={chooseSecondsLeft} label="Choose in" />
              </div>
              <QuizBoard
                usage={usage}
                interactive={iAmSelected}
                onSelect={(q) => setPendingChoice(q)}
              />
            </div>
          ) : null}

          {(phase === 'showing-question' || phase === 'answering' || phase === 'answers-closed') &&
          currentQuestion ? (
            <QuestionDisplay
              question={currentQuestion}
              mode={
                phase === 'showing-question'
                  ? 'ready'
                  : phase === 'answers-closed' ||
                      (answerSecondsLeft !== null && answerSecondsLeft <= 0)
                    ? 'closed'
                    : 'answering'
              }
              value={submitted ? (myAnswer?.answer_text ?? draft) : draft}
              onChange={setDraft}
              onSubmit={() => void doSubmit()}
              submitted={submitted}
              secondsLeft={answerSecondsLeft}
              note={
                selectedStudent ? `This question was chosen by ${selectedStudent.name}.` : undefined
              }
            />
          ) : null}

          {phase === 'revealing-answers' && currentQuestion ? (
            <div>
              <h2 className="mb-3 text-center text-2xl font-extrabold">👀 All Answers</h2>
              <AnswerCards
                students={students}
                answers={currentAnswers}
                showVerdict={false}
                myStudentId={me.studentId}
              />
            </div>
          ) : null}

          {(phase === 'revealing-correct-answer' || phase === 'grading') && currentQuestion ? (
            <div className="space-y-4">
              <CorrectAnswerCard question={currentQuestion} />
              {phase === 'grading' ? (
                <p className="text-center font-bold text-slate-500">
                  ✏️ The teacher is checking the answers...
                </p>
              ) : (
                <AnswerCards
                  students={students}
                  answers={currentAnswers}
                  showVerdict={false}
                  myStudentId={me.studentId}
                />
              )}
            </div>
          ) : null}

          {phase === 'round-result' && currentQuestion ? (
            <div className="space-y-4">
              {myAnswer?.is_correct === true ? (
                <div className="card border-4 border-emerald-300 text-center">
                  <Confetti count={50} />
                  <div className="text-5xl">🎉</div>
                  <h2 className="mt-2 text-2xl font-extrabold text-emerald-700">Correct Answer!</h2>
                  <p className="mt-1 text-xl font-bold">
                    You earned {myAnswer.awarded_points} points!
                  </p>
                </div>
              ) : myAnswer ? (
                <div className="card border-4 border-slate-200 text-center">
                  <div className="text-5xl">💪</div>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-700">Not quite!</h2>
                  <p className="mt-1 text-lg font-semibold text-slate-500">
                    The correct answer was <b>{currentQuestion.correctAnswer}</b>. Next time!
                  </p>
                </div>
              ) : (
                <div className="card border-4 border-slate-200 text-center">
                  <div className="text-5xl">🍀</div>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-700">No answer this time</h2>
                  <p className="mt-1 text-lg font-semibold text-slate-500">
                    The correct answer was <b>{currentQuestion.correctAnswer}</b>. Good luck next
                    round!
                  </p>
                </div>
              )}

              <div className="text-center font-bold text-slate-600">
                ✅ {currentAnswers.filter((a) => a.is_correct === true).length} student
                {currentAnswers.filter((a) => a.is_correct === true).length === 1 ? '' : 's'} got the
                correct answer. · Your total: <b>{myRow.score} pts</b>
              </div>

              <div className="card">
                <Leaderboard
                  students={students}
                  visibility={session.leaderboard_visibility}
                  myStudentId={me.studentId}
                />
              </div>
            </div>
          ) : null}

          {phase === 'finished' ? (
            <FinalResults students={students} answers={answers} myStudentId={me.studentId} />
          ) : null}
        </>
      )}

      {/* question choose confirmation */}
      <ConfirmModal
        open={pendingChoice !== null}
        title={
          pendingChoice ? `${pendingChoice.categoryLabel} – ${pendingChoice.score} Points` : ''
        }
        message="Do you want to choose this question?"
        confirmLabel="Choose"
        cancelLabel="Cancel"
        onConfirm={() => void confirmChoice()}
        onCancel={() => setPendingChoice(null)}
      />
    </main>
  );
}
