import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { SessionData } from '../../types/lms';

interface QuizPanelProps {
  session: SessionData;
  onSubmitQuiz: (answers: Record<string, number>, score: number) => void;
  onResetQuiz: () => void;
}

export default function QuizPanel({
  session,
  onSubmitQuiz,
  onResetQuiz,
}: QuizPanelProps) {
  const { quiz } = session;
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    quiz.answers
  );
  const [errorMsg, setErrorMsg] = useState('');

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = quiz.questions.length;

  const handleChoose = (questionId: string, optionIndex: number) => {
    if (quiz.submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answeredCount < totalQuestions) {
      setErrorMsg(
        `Jawab seluruh ${totalQuestions} pertanyaan terlebih dahulu (${answeredCount}/${totalQuestions} terjawab).`
      );
      return;
    }

    let correct = 0;
    for (const q of quiz.questions) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const score = Math.round((correct / totalQuestions) * 100);
    setErrorMsg('');
    onSubmitQuiz(selectedAnswers, score);
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setErrorMsg('');
    onResetQuiz();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            {quiz.title}
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Latihan pemahaman mandiri Sesi {session.sessionNumber} ·{' '}
            <span className="tabular-nums">{totalQuestions} soal pilihan ganda</span>
          </p>
        </div>

        {quiz.submitted && quiz.score !== null && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="block text-xs text-slate-500">Skor Tes Formatif</span>
              <span className="font-display text-xl font-bold text-[#0B4EA2] tabular-nums">
                {quiz.score}/100
              </span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Kuis</span>
            </button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {quiz.questions.map((q, qIdx) => {
          const chosen = selectedAnswers[q.id];
          const isCorrect = quiz.submitted && chosen === q.correctIndex;

          return (
            <div
              key={q.id}
              className="p-5 rounded-xl border border-slate-200 bg-white space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm sm:text-[15px] font-medium text-slate-900 leading-relaxed">
                  <span className="font-mono text-xs font-semibold text-[#0B4EA2] mr-2 tabular-nums">
                    {String(qIdx + 1).padStart(2, '0')}.
                  </span>
                  {q.question}
                </p>

                {quiz.submitted && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                      isCorrect ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Benar</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Kurang Tepat</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const selected = chosen === optIdx;
                  const isAnswerKey = q.correctIndex === optIdx;

                  let optionStyle =
                    'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';
                  if (quiz.submitted) {
                    if (isAnswerKey) {
                      optionStyle =
                        'border-emerald-300 bg-emerald-50/70 text-emerald-950 font-medium';
                    } else if (selected && !isAnswerKey) {
                      optionStyle = 'border-red-300 bg-red-50/70 text-red-900';
                    } else {
                      optionStyle = 'border-slate-200 bg-white text-slate-500';
                    }
                  } else if (selected) {
                    optionStyle =
                      'border-[#0B4EA2] bg-[#0B4EA2]/6 text-slate-900 font-medium';
                  }

                  return (
                    <label
                      key={optIdx}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm transition-colors ${
                        quiz.submitted ? 'cursor-default' : 'cursor-pointer'
                      } ${optionStyle}`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={selected}
                        disabled={quiz.submitted}
                        onChange={() => handleChoose(q.id, optIdx)}
                        className="w-4 h-4 accent-[#0B4EA2]"
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>

              {quiz.submitted && (
                <p className="text-xs text-slate-600 pt-2 border-t border-slate-100 leading-relaxed">
                  <span className="font-semibold text-slate-700">Pembahasan:</span>{' '}
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}

        {errorMsg && (
          <p role="alert" className="text-sm text-red-600 font-medium">
            {errorMsg}
          </p>
        )}

        {!quiz.submitted && (
          <div className="flex items-center justify-between gap-4 pt-1">
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Terjawab: {answeredCount}/{totalQuestions} soal
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0B4EA2] hover:bg-[#093E82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Periksa &amp; Kirim Jawaban
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
