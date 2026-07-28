import type { QuizQuestion } from '../../data/questions';

interface CorrectAnswerCardProps {
  question: QuizQuestion;
}

export function CorrectAnswerCard({ question }: CorrectAnswerCardProps) {
  const extraAccepted = (question.acceptedAnswers ?? []).filter(
    (a) => a.toLowerCase() !== question.correctAnswer.toLowerCase(),
  );

  return (
    <div className="card mx-auto w-full max-w-3xl border-4 border-emerald-300">
      <div className="mb-2 text-sm font-bold uppercase tracking-widest text-emerald-600">
        Correct Answer
      </div>
      <div className="mb-3 animate-pop-in text-3xl font-extrabold text-emerald-700">
        {question.correctAnswer}
      </div>
      {extraAccepted.length > 0 ? (
        <div className="mb-3 text-sm font-semibold text-slate-500">
          Also accepted: {extraAccepted.join(', ')}
        </div>
      ) : null}
      <p className="mb-3 text-lg">{question.explanation}</p>
      <div className="chip bg-amber-100 text-amber-800">Worth {question.score} points</div>
    </div>
  );
}
