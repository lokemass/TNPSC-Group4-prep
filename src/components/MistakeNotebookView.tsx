import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Play,
  Check,
  X,
} from 'lucide-react';
import type { LanguageMode, MistakeEntry, SubjectCode } from '../utils/examEngine';
import type { AppSection } from './StudentDashboardView';

interface MistakeNotebookViewProps {
  lang: LanguageMode;
  mistakes: MistakeEntry[];
  onRetryMistakesQuiz: (
    title: string,
    subject: string,
    questionIds: string[],
    responses: Record<string, number | null>,
    timeSpentSeconds: number
  ) => Promise<void>;
  onNavigate: (section: AppSection, lessonId?: string) => void;
}

export const MistakeNotebookView: React.FC<MistakeNotebookViewProps> = ({
  lang,
  mistakes,
  onRetryMistakesQuiz,
  onNavigate,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<SubjectCode | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'RESOLVED'>('ALL');
  const [retryMode, setRetryMode] = useState(false);
  const [retryResponses, setRetryResponses] = useState<Record<string, number | null>>({});
  const [retrySubmitted, setRetrySubmitted] = useState(false);

  const t = (ta: string, en: string) => {
    if (lang === 'ta') return ta;
    if (lang === 'en') return en;
    return `${ta} · ${en}`;
  };

  const filteredMistakes = mistakes.filter((m) => {
    if (subjectFilter !== 'ALL' && m.subject !== subjectFilter) return false;
    if (statusFilter === 'ACTIVE' && m.resolved) return false;
    if (statusFilter === 'RESOLVED' && !m.resolved) return false;
    return true;
  });

  const activeCount = mistakes.filter((m) => !m.resolved).length;
  const resolvedCount = mistakes.filter((m) => m.resolved).length;

  const handleSubmitRetryQuiz = async () => {
    setRetrySubmitted(true);
    await onRetryMistakesQuiz(
      'Mistake Notebook Custom Recovery Quiz',
      subjectFilter,
      filteredMistakes.map((m) => m.questionId),
      retryResponses,
      filteredMistakes.length * 30
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Mistake Analytics Summary */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400 font-semibold">
              <AlertTriangle className="w-4 h-4" />
              <span>Automatic Mistake Capture & Remediation Engine</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-tamil">
              {t('தானியங்கி தவறுக் குறிப்பேடு (Mistake Notebook)', 'Automatic Mistake Notebook')}
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Every question answered incorrectly in any quiz or practice test is automatically saved here with its mistake frequency, date, and recommended syllabus lesson.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setRetryMode((v) => !v);
                setRetryResponses({});
                setRetrySubmitted(false);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              <span>
                {retryMode ? 'Exit Custom Mistake Quiz' : 'Start Custom Quiz From Mistakes'}
              </span>
            </button>
          </div>
        </div>

        {/* Summary Counters & Filters */}
        <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 text-xs font-mono-tabular">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Total Logged Mistakes: </span>
              <strong className="text-slate-900 dark:text-white">{mistakes.length}</strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Active (Needs Review): </span>
              <strong className="text-amber-700 dark:text-amber-400">{activeCount}</strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Mastered on Retry: </span>
              <strong className="text-emerald-700 dark:text-emerald-400">{resolvedCount}</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter mistakes by Subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as SubjectCode | 'ALL')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            >
              <option value="ALL">All Subjects</option>
              <option value="TAMIL">General Tamil</option>
              <option value="GS">General Studies</option>
              <option value="APTITUDE">Aptitude</option>
            </select>

            <select
              aria-label="Filter mistakes by Resolution Status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'RESOLVED')
              }
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Mistakes Only</option>
              <option value="RESOLVED">Resolved Only</option>
            </select>
          </div>
        </div>
      </section>

      {/* Custom Retry Quiz Mode vs Review Cards Mode */}
      {filteredMistakes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            No Mistakes Matching Current Filter
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Take a Daily Practice Quiz or OMR Mock Exam—any question you miss will automatically be captured here with targeted lesson recommendations.
          </p>
        </div>
      ) : retryMode ? (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Custom Mistake Recovery Quiz ({filteredMistakes.length} Questions)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Answering a question correctly here marks it as Resolved in your Mistake Notebook!
              </p>
            </div>
            {!retrySubmitted && (
              <button
                type="button"
                onClick={handleSubmitRetryQuiz}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
              >
                Submit Recovery Quiz
              </button>
            )}
          </div>

          <div className="space-y-4">
            {filteredMistakes.map((m, idx) => {
              const sel = retryResponses[m.questionId];
              return (
                <div
                  key={m.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <p className="text-xs text-slate-500">
                    Retry Q{idx + 1} · {m.subject} · {m.topic} (Previous mistakes: {m.mistakeCount}x)
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white font-tamil">
                    {t(m.questionTa, m.questionEn)}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[0, 1, 2, 3].map((optIdx) => {
                      const isSelected = sel === optIdx;
                      const isCorrect = m.correctOptionIndex === optIdx;
                      let style =
                        'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200';
                      if (retrySubmitted) {
                        if (isCorrect) {
                          style =
                            'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                        } else if (isSelected) {
                          style =
                            'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                        }
                      } else if (isSelected) {
                        style =
                          'border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-950 dark:text-blue-200 font-semibold';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={retrySubmitted}
                          onClick={() =>
                            setRetryResponses((prev) => ({
                              ...prev,
                              [m.questionId]: optIdx,
                            }))
                          }
                          className={`text-left rounded-lg border px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 ${style}`}
                        >
                          <span className="font-tamil">
                            ({String.fromCharCode(65 + optIdx)}) {m.optionsTa[optIdx]} /{' '}
                            {m.optionsEn[optIdx]}
                          </span>
                          {retrySubmitted && isCorrect && (
                            <Check className="w-4 h-4 text-emerald-600" />
                          )}
                          {retrySubmitted && isSelected && !isCorrect && (
                            <X className="w-4 h-4 text-red-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          {filteredMistakes.map((m) => (
            <article
              key={m.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-blue-900 dark:text-blue-400">
                    {m.subject}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-tamil">{m.unitTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-tamil">Topic: {m.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span>Logged: {m.lastMistakeDate.slice(0, 10)}</span>
                </div>

                <div className="flex items-center gap-3 font-mono-tabular">
                  <span className="text-amber-700 dark:text-amber-400 font-semibold">
                    Repeated Mistakes: {m.mistakeCount}x
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      m.resolved
                        ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                        : 'text-red-700 dark:text-red-400 font-semibold'
                    }
                  >
                    {m.resolved ? 'Resolved on Retry' : 'Needs Review'}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-base font-semibold text-slate-900 dark:text-white font-tamil">
                  {m.questionTa}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{m.questionEn}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/60 dark:bg-red-950/30 p-3">
                  <p className="font-bold text-red-800 dark:text-red-300">
                    Your Selected Wrong Option ({String.fromCharCode(65 + m.selectedOptionIndex)}):
                  </p>
                  <p className="mt-1 font-tamil text-slate-800 dark:text-slate-200">
                    {m.optionsTa[m.selectedOptionIndex]} · {m.optionsEn[m.selectedOptionIndex]}
                  </p>
                </div>

                <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 p-3">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300">
                    Verified Correct Answer ({String.fromCharCode(65 + m.correctOptionIndex)}):
                  </p>
                  <p className="mt-1 font-tamil text-slate-800 dark:text-slate-200">
                    {m.optionsTa[m.correctOptionIndex]} · {m.optionsEn[m.correctOptionIndex]}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3.5 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Concept Explanation & Recommended Lesson:
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('lesson', m.recommendedLessonId)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Study Recommended Lesson</span>
                  </button>
                </div>
                <p className="text-slate-800 dark:text-slate-200 font-tamil">
                  {m.explanationTa}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{m.explanationEn}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
