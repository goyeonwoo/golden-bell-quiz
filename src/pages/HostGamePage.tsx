import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRealtimeGame } from '../hooks/useRealtimeGame';
import { useCountdown } from '../hooks/useCountdown';
import { getQuestionById } from '../data/questions';
import type { QuizQuestion } from '../data/questions';
import { isStudentOnline, SPECIAL_AWARDS } from '../types/game';
import type { LeaderboardVisibility, StudentRow } from '../types/game';
import { gameService } from '../services/gameService';
import { regradeAnswer } from '../services/scoringService';
import { QuizBoard } from '../components/board/QuizBoard';
import { QuestionDisplay } from '../components/game/QuestionDisplay';
import { AnswerCards } from '../components/game/AnswerCards';
import { CorrectAnswerCard } from '../components/game/CorrectAnswerCard';
import { PickAnimation } from '../components/game/PickAnimation';
import { Leaderboard } from '../components/game/Leaderboard';
import { FinalResults } from '../components/game/FinalResults';
import { GradingPanel } from '../components/host/GradingPanel';
import { StudentRoster } from '../components/host/StudentRoster';
import { ConfirmModal } from '../components/common/Modal';
import { TimerBadge } from '../components/common/TimerBadge';
import { RoundResultSound } from '../components/common/RoundResultSound';
import { playSound, preloadMusic, startMusic, stopMusic, SOUNDS } from '../utils/sound';
import { HOST_AUTH_KEY } from './HostLoginPage';

type DangerAction = 'reset' | 'end' | 'cancel-question' | null;

export function HostGamePage() {
  const navigate = useNavigate();
  const { session, students, usage, answers, loading, refetchAll } = useRealtimeGame();

  const [danger, setDanger] = useState<DangerAction>(null);
  const [pendingChoice, setPendingChoice] = useState<QuizQuestion | null>(null);
  const [kickTarget, setKickTarget] = useState<StudentRow | null>(null);
  const [answerSeconds, setAnswerSeconds] = useState(30);
  const [chooseSeconds, setChooseSeconds] = useState(15);
  const [previewAnswers, setPreviewAnswers] = useState(false);
  const [busy, setBusy] = useState(false);
  const [, setTick] = useState(0);
  const closingRef = useRef(false);

  // Guard: host must be logged in.
  useEffect(() => {
    if (sessionStorage.getItem(HOST_AUTH_KEY) !== '1') navigate('/host', { replace: true });
  }, [navigate]);

  // Self-heal DB rows on first load.
  useEffect(() => {
    void gameService.ensureSetup().then(() => refetchAll());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh online chips every 10s.
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 10_000);
    return () => clearInterval(t);
  }, []);

  const phase = session?.current_phase ?? 'waiting';

  // Background music: quietly loops while the students are answering, and
  // fades out as soon as the answers close. Host screen only - the students'
  // phones stay silent.
  useEffect(() => {
    if (phase === 'answering') startMusic();
    else stopMusic();
  }, [phase]);

  // Never leave music playing if the host screen is closed.
  useEffect(() => () => stopMusic(0.2), []);

  const currentQuestion = getQuestionById(session?.selected_question_id);
  const selectedStudent = students.find((s) => s.id === session?.selected_student_id);
  const currentAnswers = useMemo(
    () => answers.filter((a) => a.question_id === session?.selected_question_id),
    [answers, session?.selected_question_id],
  );

  const nowMs = Date.now();
  const presentStudents = students.filter((s) => s.is_present);
  const onlineStudents = presentStudents.filter((s) => isStudentOnline(s, nowMs));
  const remainingToPick = presentStudents.filter((s) => !s.has_selected_question);
  // Random pick happens ONLY among students who are online right now.
  const eligible = remainingToPick.filter((s) => isStudentOnline(s, nowMs));
  const totalRounds = presentStudents.length;
  const usedCount = usage.filter((u) => u.is_used).length;
  const allPicked = remainingToPick.length === 0 && presentStudents.length > 0;

  const answerSecondsLeft = useCountdown(phase === 'answering' ? session?.answer_deadline : null);
  const chooseSecondsLeft = useCountdown(
    phase === 'choosing-question' ? session?.choose_deadline : null,
  );

  // Default answer time follows the chosen question.
  useEffect(() => {
    if (currentQuestion) {
      setAnswerSeconds(currentQuestion.answerTimeSeconds ?? session?.answer_time_seconds ?? 30);
    }
    setPreviewAnswers(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestion?.id]);

  // Auto-close answering when time is up OR everyone online submitted.
  useEffect(() => {
    if (!session || phase !== 'answering') {
      closingRef.current = false;
      return;
    }
    const submittedIds = new Set(currentAnswers.map((a) => a.student_id));
    const allDone =
      onlineStudents.length > 0 && onlineStudents.every((s) => submittedIds.has(s.id));
    const timeUp = answerSecondsLeft !== null && answerSecondsLeft <= 0;
    if ((allDone || timeUp) && !closingRef.current) {
      closingRef.current = true;
      void gameService.closeAnswers();
    }
  }, [session, phase, currentAnswers, onlineStudents, answerSecondsLeft]);

  const run = (fn: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    void fn()
      .catch((e) => {
        const message =
          e && typeof e === 'object' && 'message' in e
            ? String((e as { message: unknown }).message)
            : 'Something went wrong.';
        alert(message);
      })
      .finally(() => setBusy(false));
  };

  const confirmDanger = () => {
    const action = danger;
    setDanger(null);
    if (action === 'reset') run(() => gameService.resetGame());
    if (action === 'end') run(() => gameService.endGame());
    if (action === 'cancel-question' && currentQuestion) {
      run(() => gameService.cancelQuestion(currentQuestion.id, chooseSeconds));
    }
  };

  if (loading || !session) {
    return (
      <main className="flex min-h-screen items-center justify-center font-bold text-slate-400">
        Loading host screen...
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-4">
      <RoundResultSound active={phase === 'round-result'} />
      {/* ============ top bar ============ */}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white px-4 py-3 shadow">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🔔</span>
          <div>
            <div className="text-lg font-extrabold leading-tight">Golden Bell — Host</div>
            <div className="text-xs font-semibold text-slate-500">
              Round {session.current_round} / {totalRounds} · Phase:{' '}
              <b className="text-amber-600">{phase}</b>
              {session.status === 'paused' ? <b className="ml-1 text-rose-600">· PAUSED</b> : null}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {session.status === 'paused' ? (
            <button className="btn-success btn-sm" onClick={() => run(() => gameService.resumeGame())}>
              ▶ Resume
            </button>
          ) : (
            <button
              className="btn-secondary btn-sm"
              disabled={session.status !== 'active'}
              onClick={() => run(() => gameService.pauseGame())}
            >
              ⏸ Pause Game
            </button>
          )}
          <button
            className="btn-danger btn-sm"
            disabled={phase === 'finished'}
            onClick={() => setDanger('end')}
          >
            End Game
          </button>
          <button className="btn-danger btn-sm" onClick={() => setDanger('reset')}>
            Reset Game
          </button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* ============ main column ============ */}
        <div className="space-y-4">
          {phase === 'waiting' ? (
            <div className="card text-center">
              <div className="text-5xl">🚪</div>
              <h2 className="mt-2 text-2xl font-extrabold">Waiting room</h2>
              <p className="mt-1 text-lg font-semibold text-slate-600">
                {onlineStudents.length} / {presentStudents.length} students joined. You can start
                even if some are missing.
              </p>
              <button
                className="btn-primary mt-4 text-xl"
                onClick={() => {
                  // epic fanfare - must be started from a click, or the
                  // browser will block it
                  playSound(SOUNDS.gameStart, 0.9);
                  // get the music ready now, so the first question
                  // does not wait for it to download
                  preloadMusic();
                  run(() => gameService.startGame());
                }}
              >
                🚀 Start Game
              </button>
            </div>
          ) : null}

          {phase === 'board' ? (
            <div className="card">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">Quiz Board</h2>
                <div className="flex gap-2">
                  {allPicked ? (
                    <button className="btn-primary" onClick={() => run(() => gameService.endGame())}>
                      🏆 Show Final Results
                    </button>
                  ) : (
                    <button
                      className="btn-primary"
                      disabled={eligible.length === 0}
                      onClick={() =>
                        run(() => gameService.pickStudent(eligible, session.current_round + 1))
                      }
                    >
                      🎲 Pick a Student
                    </button>
                  )}
                </div>
              </div>
              <QuizBoard usage={usage} interactive={false} compact />
              <p className="mt-2 text-sm font-semibold text-slate-500">
                {remainingToPick.length} student{remainingToPick.length === 1 ? '' : 's'} waiting for
                their turn ({eligible.length} online now) · {25 - usedCount} questions left
              </p>
              {remainingToPick.length > 0 && eligible.length === 0 ? (
                <p className="mt-1 text-sm font-bold text-rose-600">
                  ⚠ None of the waiting students are online right now. Wait for them to reconnect,
                  or mark them absent.
                </p>
              ) : null}
            </div>
          ) : null}

          {phase === 'picking-student' && selectedStudent ? (
            <div className="card">
              <PickAnimation
                candidateNames={presentStudents
                  .filter((s) => !s.has_selected_question || s.id === selectedStudent.id)
                  .map((s) => s.name)}
                finalName={selectedStudent.name}
              />
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  className="btn-primary"
                  onClick={() => run(() => gameService.startChoosing(chooseSeconds))}
                >
                  ✅ Let {selectedStudent.name.split(' ')[0]} choose a question
                </button>
                <button
                  className="btn-secondary"
                  disabled={eligible.length === 0}
                  onClick={() =>
                    run(() =>
                      gameService.pickAgain(selectedStudent.id, eligible, session.current_round),
                    )
                  }
                >
                  🔁 Pick Again
                </button>
              </div>
              <p className="mt-2 text-center text-xs font-semibold text-slate-400">
                Choosing time: {chooseSeconds}s (change in the side panel)
              </p>
            </div>
          ) : null}

          {phase === 'choosing-question' && selectedStudent ? (
            <div className="card">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">
                  {selectedStudent.name} is choosing a question
                </h2>
                <TimerBadge seconds={chooseSecondsLeft} label="Choose in" />
              </div>
              <p className="mb-3 text-sm font-semibold text-slate-500">
                If time runs out (or the student is stuck), tap any cell to{' '}
                <b>choose for the student</b>.
              </p>
              <QuizBoard usage={usage} interactive onSelect={(q) => setPendingChoice(q)} compact />
              <div className="mt-3">
                <button
                  className="btn-secondary btn-sm"
                  disabled={eligible.length === 0}
                  onClick={() =>
                    run(() =>
                      gameService.pickAgain(selectedStudent.id, eligible, session.current_round),
                    )
                  }
                >
                  🔁 Pick a different student
                </button>
              </div>
            </div>
          ) : null}

          {phase === 'showing-question' && currentQuestion ? (
            <div className="space-y-4">
              <QuestionDisplay
                question={currentQuestion}
                mode="ready"
                value=""
                onChange={() => undefined}
                onSubmit={() => undefined}
                submitted={false}
                secondsLeft={null}
                note={
                  selectedStudent ? `Chosen by ${selectedStudent.name}.` : undefined
                }
              />
              <div className="card">
                <div className="mb-2 text-sm font-bold text-slate-500">
                  Host only — correct answer:{' '}
                  <b className="text-emerald-700">{currentQuestion.correctAnswer}</b>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 font-bold">
                    Answer time:
                    <input
                      type="number"
                      min={5}
                      max={300}
                      value={answerSeconds}
                      onChange={(e) => setAnswerSeconds(Number(e.target.value) || 30)}
                      className="w-20 rounded-xl border-2 border-slate-300 px-2 py-1 text-center font-extrabold"
                    />
                    s
                  </label>
                  <button
                    className="btn-primary"
                    onClick={() => run(() => gameService.openAnswering(answerSeconds))}
                  >
                    ▶ Open Answering
                  </button>
                  <button className="btn-danger btn-sm" onClick={() => setDanger('cancel-question')}>
                    Cancel Question
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {phase === 'answering' && currentQuestion ? (
            <div className="card">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">Students are answering…</h2>
                <TimerBadge seconds={answerSecondsLeft} />
              </div>
              <div className="mb-4 text-center">
                <div className="text-5xl font-extrabold text-amber-600">
                  {currentAnswers.length} / {presentStudents.length}
                </div>
                <div className="font-bold text-slate-500">students submitted</div>
              </div>
              <div className="mb-4 flex flex-wrap gap-1">
                {presentStudents.map((s) => {
                  const done = currentAnswers.some((a) => a.student_id === s.id);
                  return (
                    <span
                      key={s.id}
                      className={`chip ${done ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}
                    >
                      {done ? '✓' : '…'} {s.name.split(' ')[0]}
                    </span>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn-primary" onClick={() => run(() => gameService.closeAnswers())}>
                  🔒 Close Answers
                </button>
                <button
                  className="btn-secondary btn-sm"
                  onClick={() => setPreviewAnswers((v) => !v)}
                >
                  {previewAnswers ? 'Hide preview' : '👁 Preview answers (host only)'}
                </button>
              </div>
              {previewAnswers ? (
                <div className="mt-4">
                  <AnswerCards students={students} answers={currentAnswers} showVerdict={false} />
                </div>
              ) : null}
            </div>
          ) : null}

          {phase === 'answers-closed' && currentQuestion ? (
            <div className="card text-center">
              <div className="text-4xl">🔒</div>
              <h2 className="mt-2 text-2xl font-extrabold">Answers are closed</h2>
              <p className="mt-1 font-semibold text-slate-500">
                {currentAnswers.length} answers received.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  className="btn-primary"
                  onClick={() => run(() => gameService.revealAnswers())}
                >
                  👀 Reveal Student Answers
                </button>
              </div>
            </div>
          ) : null}

          {phase === 'revealing-answers' && currentQuestion ? (
            <div className="card">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">All Answers</h2>
                <button
                  className="btn-primary"
                  onClick={() => run(() => gameService.revealCorrectAnswer())}
                >
                  ✅ Reveal Correct Answer
                </button>
              </div>
              <AnswerCards students={students} answers={currentAnswers} showVerdict={false} />
            </div>
          ) : null}

          {phase === 'revealing-correct-answer' && currentQuestion ? (
            <div className="space-y-4">
              <CorrectAnswerCard question={currentQuestion} />
              <div className="text-center">
                <button className="btn-primary" onClick={() => run(() => gameService.startGrading())}>
                  ✏️ Start Grading
                </button>
              </div>
            </div>
          ) : null}

          {phase === 'grading' && currentQuestion ? (
            <GradingPanel
              key={currentQuestion.id}
              question={currentQuestion}
              students={students}
              answers={currentAnswers}
              onAwarded={() => run(() => gameService.showRoundResult())}
            />
          ) : null}

          {phase === 'round-result' && currentQuestion ? (
            <div className="card">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">Round {session.current_round} result</h2>
                <div className="flex gap-2">
                  <button
                    className="btn-secondary btn-sm"
                    onClick={() => run(() => gameService.startGrading())}
                  >
                    ✏️ Edit grading
                  </button>
                  {allPicked ? (
                    <button className="btn-primary" onClick={() => run(() => gameService.endGame())}>
                      🏆 Show Final Results
                    </button>
                  ) : (
                    <button className="btn-primary" onClick={() => run(() => gameService.nextRound())}>
                      ⏭ Next Round
                    </button>
                  )}
                </div>
              </div>
              <p className="mb-3 font-bold text-slate-600">
                ✅ {currentAnswers.filter((a) => a.is_correct === true).length} student
                {currentAnswers.filter((a) => a.is_correct === true).length === 1 ? '' : 's'} got it
                right (+{currentQuestion.score} pts each).
              </p>
              <AnswerCards students={students} answers={currentAnswers} showVerdict />
              <div className="mt-3 space-y-1">
                {currentAnswers.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-500">
                      {students.find((s) => s.id === a.student_id)?.name}
                    </span>
                    <button
                      className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-200"
                      onClick={() =>
                        run(() => regradeAnswer(a.id, !(a.is_correct === true), currentQuestion.score))
                      }
                    >
                      Flip to {a.is_correct === true ? '✗ wrong' : '✓ correct'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {phase === 'finished' ? (
            <div className="space-y-4">
              <div className="card">
                <h2 className="mb-2 text-xl font-extrabold">🏅 Special Awards</h2>
                <p className="mb-3 text-sm font-semibold text-slate-500">
                  Pick a student for each award. It appears on everyone's final screen.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {SPECIAL_AWARDS.map((award) => {
                    const holder = students.find((s) => s.award === award);
                    return (
                      <label key={award} className="block">
                        <span className="text-sm font-bold text-slate-600">{award}</span>
                        <select
                          className="mt-1 w-full rounded-xl border-2 border-slate-300 px-2 py-2 font-semibold"
                          value={holder?.id ?? ''}
                          onChange={(e) => {
                            const newId = e.target.value ? Number(e.target.value) : null;
                            run(async () => {
                              if (holder && holder.id !== newId) {
                                await gameService.setAward(holder.id, null);
                              }
                              if (newId) await gameService.setAward(newId, award);
                            });
                          }}
                        >
                          <option value="">— nobody yet —</option>
                          {students
                            .filter((s) => s.is_present)
                            .map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                        </select>
                      </label>
                    );
                  })}
                </div>
              </div>
              <FinalResults students={students} answers={answers} />
            </div>
          ) : null}
        </div>

        {/* ============ side panel ============ */}
        <aside className="space-y-4">
          <div className="card">
            <h3 className="mb-2 text-lg font-extrabold">📊 Status</h3>
            <dl className="space-y-1 text-sm font-semibold text-slate-600">
              <div className="flex justify-between">
                <dt>Phase</dt>
                <dd className="font-extrabold text-amber-600">{phase}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Round</dt>
                <dd>
                  {session.current_round} / {totalRounds}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Selected student</dt>
                <dd className="max-w-[160px] truncate">{selectedStudent?.name ?? '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Selected question</dt>
                <dd>
                  {currentQuestion
                    ? `${currentQuestion.categoryLabel} ${currentQuestion.score}`
                    : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Students left</dt>
                <dd>
                  {remainingToPick.length} ({eligible.length} online)
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Questions left</dt>
                <dd>{25 - usedCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Submitted</dt>
                <dd>
                  {currentAnswers.length} / {presentStudents.length}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Online</dt>
                <dd>
                  {onlineStudents.length} / {presentStudents.length}
                </dd>
              </div>
            </dl>
            <div className="mt-3 border-t border-slate-100 pt-3">
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Choose time
                <span>
                  <input
                    type="number"
                    min={5}
                    max={120}
                    value={chooseSeconds}
                    onChange={(e) => setChooseSeconds(Number(e.target.value) || 15)}
                    className="w-16 rounded-lg border-2 border-slate-300 px-1 py-0.5 text-center"
                  />{' '}
                  s
                </span>
              </label>
            </div>
          </div>

          <div className="card">
            <h3 className="mb-2 text-lg font-extrabold">🏆 Leaderboard</h3>
            <div className="mb-2 flex gap-1">
              {(
                [
                  ['hidden', 'Hide'],
                  ['top3', 'Top 3'],
                  ['full', 'Full'],
                ] as [LeaderboardVisibility, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  className={`flex-1 rounded-xl px-2 py-1 text-xs font-bold ${
                    session.leaderboard_visibility === value
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                  onClick={() => run(() => gameService.setLeaderboardVisibility(value))}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mb-2 text-[11px] font-semibold text-slate-400">
              This controls what STUDENTS see. You always see the top 3 below.
            </p>
            <Leaderboard students={students} visibility="top3" title="Top 3" />
          </div>

          <div className="card">
            <h3 className="mb-2 text-lg font-extrabold">🎓 Students</h3>
            <StudentRoster
              students={students}
              onTogglePresent={(s) => run(() => gameService.setStudentPresent(s.id, !s.is_present))}
              onKick={(s) => setKickTarget(s)}
              onBonus={(s, delta) => run(() => gameService.adjustBonus(s.id, delta))}
            />
          </div>
        </aside>
      </div>

      {/* ============ modals ============ */}
      <ConfirmModal
        open={danger === 'reset'}
        title="Reset the whole game?"
        message="All scores, answers and used questions will be deleted. This cannot be undone."
        confirmLabel="Yes, reset everything"
        danger
        onConfirm={confirmDanger}
        onCancel={() => setDanger(null)}
      />
      <ConfirmModal
        open={danger === 'end'}
        title="End the game now?"
        message="The final results will be shown to all students."
        confirmLabel="End Game"
        danger
        onConfirm={confirmDanger}
        onCancel={() => setDanger(null)}
      />
      <ConfirmModal
        open={danger === 'cancel-question'}
        title="Cancel this question?"
        message="The question goes back to the board and the student chooses again."
        confirmLabel="Cancel Question"
        danger
        onConfirm={confirmDanger}
        onCancel={() => setDanger(null)}
      />
      <ConfirmModal
        open={kickTarget !== null}
        title={`Release ${kickTarget?.name ?? ''}?`}
        message="Their device will be disconnected so they can join again (use this for stuck connections)."
        confirmLabel="Release name"
        danger
        onConfirm={() => {
          const target = kickTarget;
          setKickTarget(null);
          if (target) run(() => gameService.forceDisconnect(target.id));
        }}
        onCancel={() => setKickTarget(null)}
      />
      <ConfirmModal
        open={pendingChoice !== null}
        title={
          pendingChoice ? `${pendingChoice.categoryLabel} – ${pendingChoice.score} Points` : ''
        }
        message={`Choose this question for ${selectedStudent?.name ?? 'the student'}?`}
        confirmLabel="Choose"
        onConfirm={() => {
          const choice = pendingChoice;
          setPendingChoice(null);
          if (choice && session) {
            run(() =>
              gameService.chooseQuestion(
                choice.id,
                session.selected_student_id,
                session.current_round,
              ),
            );
          }
        }}
        onCancel={() => setPendingChoice(null)}
      />
    </main>
  );
}
