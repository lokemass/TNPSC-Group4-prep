import React, { useState, useMemo } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Filter,
  Search,
  ShieldCheck,
  Sparkles,
  Check,
  X,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import type { LanguageMode, QuestionItem, SubjectCode } from '../utils/examEngine';
import type { AppSection } from './StudentDashboardView';
import { TenLineExplanationCard } from './TenLineExplanationCard';
import type { OptionKey } from '../utils/tenLineExplanation';

interface McqAndPyqPracticeViewProps {
  mode: 'practice' | 'pyq';
  lang: LanguageMode;
  questions: QuestionItem[];
  bookmarkedQuestionIds: string[];
  onToggleBookmark: (targetType: 'lesson' | 'question', targetId: string) => void;
  onSubmitQuiz: (
    title: string,
    subject: string,
    questionIds: string[],
    responses: Record<string, number | null>,
    timeSpentSeconds: number
  ) => Promise<void>;
  onNavigate: (section: AppSection, lessonId?: string) => void;
}

export const McqAndPyqPracticeView: React.FC<McqAndPyqPracticeViewProps> = ({
  mode,
  lang,
  questions,
  bookmarkedQuestionIds,
  onToggleBookmark,
  onSubmitQuiz,
  onNavigate,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<SubjectCode | 'ALL'>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | 'easy' | 'medium' | 'hard'>('ALL');
  const [yearFilter, setYearFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [instantFeedbackMode, setInstantFeedbackMode] = useState<boolean>(true);
  const [responses, setResponses] = useState<Record<string, number | null>>({});
  const [submitted, setSubmitted] = useState(false);

  const t = (ta: string, en: string) => {
    if (lang === 'ta') return ta;
    if (lang === 'en') return en;
    return `${ta} · ${en}`;
  };

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      // Strictly separate Verified PYQs from Practice/AI questions when in 'pyq' tab
      if (mode === 'pyq' && (q.sourceType !== 'PYQ_VERIFIED' || !q.verifiedByAdmin)) {
        return false;
      }
      if (subjectFilter !== 'ALL' && q.subject !== subjectFilter) {
        return false;
      }
      if (difficultyFilter !== 'ALL' && q.difficulty !== difficultyFilter) {
        return false;
      }
      if (yearFilter !== 'ALL' && String(q.examYear || '') !== yearFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const s = searchQuery.toLowerCase();
        const matches =
          q.questionTa.toLowerCase().includes(s) ||
          q.questionEn.toLowerCase().includes(s) ||
          q.topic.toLowerCase().includes(s) ||
          q.unitTitle.toLowerCase().includes(s);
        if (!matches) return false;
      }
      return true;
    });
  }, [questions, mode, subjectFilter, difficultyFilter, yearFilter, searchQuery]);

  const answeredCount = Object.keys(responses).filter(
    (id) => responses[id] !== null && responses[id] !== undefined
  ).length;

  const correctCount = filteredQuestions.filter(
    (q) => responses[q.id] === q.correctOptionIndex
  ).length;

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setResponses((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleFinishSession = async () => {
    setSubmitted(true);
    await onSubmitQuiz(
      mode === 'pyq'
        ? `Verified PYQ Paper (${subjectFilter})`
        : `Topic Practice Quiz (${subjectFilter})`,
      subjectFilter,
      filteredQuestions.map((q) => q.id),
      responses,
      answeredCount * 35
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {mode === 'pyq' ? (
                <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  Official Verified Previous-Year Questions Only (Admin Verified)
                </span>
              ) : (
                <span className="font-semibold text-blue-900 dark:text-blue-400 flex items-center gap-1">
                  <Sparkles className="w-4 h-4" />
                  Complete MCQ Practice Engine · Auto-Syncs with Mistake Notebook
                </span>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-tamil">
              {mode === 'pyq'
                ? t('முந்தைய ஆண்டு வினாத்தாள்கள் (Verified PYQ Bank)', 'Verified Previous-Year Question Bank')
                : t('பல்வகை வினாப் பயிற்சி மையம் (MCQ Practice Engine)', 'Interactive MCQ Practice Engine')}
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {mode === 'pyq'
                ? 'Only admin-verified official TNPSC questions appear in this archive. AI-generated practice items are kept strictly separate.'
                : 'Practise by subject, difficulty, or topic. Every wrong response is automatically logged in your Mistake Notebook.'}
            </p>
          </div>

          {/* Mode Toggle & Submit */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setInstantFeedbackMode((v) => !v)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Mode: {instantFeedbackMode ? 'Instant Explanation ON' : 'Exam Mode (Reveal on Submit)'}
            </button>
            <button
              type="button"
              onClick={handleFinishSession}
              disabled={submitted || answeredCount === 0}
              className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 transition-colors"
            >
              {submitted ? 'Session Saved to Mistake Notebook' : `Save & Submit (${answeredCount}/${filteredQuestions.length})`}
            </button>
            {(submitted || answeredCount > 0) && (
              <button
                type="button"
                onClick={() => {
                  setResponses({});
                  setSubmitted(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic, keyword, Article..."
              aria-label="Search questions"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <select
            aria-label="Filter by Subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as SubjectCode | 'ALL')}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">All Subjects ({questions.length})</option>
            <option value="TAMIL">General Tamil (பொதுத்தமிழ்)</option>
            <option value="GS">General Studies (பொது அறிவு)</option>
            <option value="APTITUDE">Aptitude & Mental Ability (திறனறிவு)</option>
          </select>

          <select
            aria-label="Filter by Difficulty"
            value={difficultyFilter}
            onChange={(e) =>
              setDifficultyFilter(e.target.value as 'ALL' | 'easy' | 'medium' | 'hard')
            }
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">All Difficulties (Easy / Medium / Hard)</option>
            <option value="easy">Easy (Beginner Level)</option>
            <option value="medium">Medium (Standard TNPSC)</option>
            <option value="hard">Hard (Rank Decider)</option>
          </select>

          <select
            aria-label="Filter by Exam Year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
          >
            <option value="ALL">All Years (2018 – 2022 & Sample)</option>
            <option value="2022">TNPSC Group 4 – 2022</option>
            <option value="2019">TNPSC Group 4 – 2019</option>
            <option value="2018">TNPSC Group 4 – 2018</option>
          </select>
        </div>

        {/* Live Session Score Bar */}
        {answeredCount > 0 && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4 font-mono-tabular">
              <span>Answered: {answeredCount} / {filteredQuestions.length}</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                Correct: {correctCount}
              </span>
              <span className="text-amber-700 dark:text-amber-400 font-semibold">
                Incorrect: {answeredCount - correctCount}
              </span>
              <span className="font-bold text-blue-900 dark:text-blue-400">
                Score: {(correctCount * 1.5).toFixed(1)} / {(filteredQuestions.length * 1.5).toFixed(1)} Marks
              </span>
            </div>
            <span className="text-slate-500 dark:text-slate-400">
              Click "Save & Submit" to record this attempt and sync wrong answers to your Mistake Notebook.
            </span>
          </div>
        )}
      </section>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((q, index) => {
          const selected = responses[q.id];
          const hasAnswered = selected !== undefined && selected !== null;
          const showReveal = submitted || (instantFeedbackMode && hasAnswered);
          const isBookmarked = bookmarkedQuestionIds.includes(q.id);

          return (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                    Q{index + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-blue-900 dark:text-blue-400">
                    {q.subject}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-tamil">{q.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase">{q.difficulty}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {q.sourceType === 'PYQ_VERIFIED'
                      ? `Verified Official PYQ (${q.examYear}) — ${q.sourceName}`
                      : q.sourceType === 'PRACTICE_AI'
                      ? `AI-Generated Practice Question — ${q.sourceName}`
                      : `Official Textbook Sample — ${q.sourceName}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark('question', q.id)}
                    aria-label={`Bookmark question ${index + 1}`}
                    className={`p-1.5 rounded-lg border transition-colors ${
                      isBookmarked
                        ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {(lang === 'bilingual' || lang === 'ta') && (
                  <p className="text-base font-semibold text-slate-900 dark:text-white font-tamil">
                    {q.questionTa}
                  </p>
                )}
                {(lang === 'bilingual' || lang === 'en') && (
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {q.questionEn}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((optIdx) => {
                  const isSelected = selected === optIdx;
                  const isCorrect = q.correctOptionIndex === optIdx;
                  let optionStyle =
                    'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800';

                  if (showReveal) {
                    if (isCorrect) {
                      optionStyle =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                    } else if (isSelected && !isCorrect) {
                      optionStyle =
                        'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                    }
                  } else if (isSelected) {
                    optionStyle =
                      'border-blue-800 bg-blue-50 dark:bg-blue-950/50 text-blue-950 dark:text-blue-200 font-semibold';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`text-left rounded-lg border px-4 py-3 text-xs transition-colors flex items-center justify-between gap-2 ${optionStyle}`}
                    >
                      <span className="font-tamil">
                        ({String.fromCharCode(65 + optIdx)}){' '}
                        {lang === 'ta'
                          ? q.optionsTa[optIdx]
                          : lang === 'en'
                          ? q.optionsEn[optIdx]
                          : q.optionsTa[optIdx] === q.optionsEn[optIdx]
                          ? q.optionsTa[optIdx]
                          : `${q.optionsTa[optIdx]} / ${q.optionsEn[optIdx]}`}
                      </span>
                      {showReveal && isCorrect && (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {showReveal && isSelected && !isCorrect && (
                        <X className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {showReveal && (() => {
                const keys: OptionKey[] = ['A', 'B', 'C', 'D'];
                const getOpt = (idx: number) =>
                  lang === 'ta'
                    ? q.optionsTa[idx]
                    : lang === 'en'
                    ? q.optionsEn[idx]
                    : q.optionsTa[idx] === q.optionsEn[idx]
                    ? q.optionsTa[idx]
                    : `${q.optionsTa[idx]} / ${q.optionsEn[idx]}`;
                const correctKey = keys[q.correctOptionIndex] || 'A';
                const selectedKey =
                  typeof selected === 'number' && selected >= 0 && selected < 4
                    ? keys[selected]
                    : undefined;

                return (
                  <TenLineExplanationCard
                    subject={q.subject}
                    topic={q.topic}
                    question={lang === 'ta' ? q.questionTa : q.questionEn}
                    options={{
                      A: getOpt(0),
                      B: getOpt(1),
                      C: getOpt(2),
                      D: getOpt(3),
                    }}
                    correctAnswer={correctKey}
                    selectedAnswer={selectedKey}
                    explanation={q.explanationEn}
                    explanationTa={
                      lang === 'bilingual' || lang === 'ta' ? q.explanationTa : undefined
                    }
                    isSelectedCorrect={selected === q.correctOptionIndex}
                    rightAction={
                      <button
                        type="button"
                        onClick={() => onNavigate('lesson', q.recommendedLessonId)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-900 dark:text-blue-400 hover:underline"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Review Recommended Lesson</span>
                      </button>
                    }
                  />
                );
              })()}
            </article>
          );
        })}
      </div>
    </div>
  );
};
