import React, { useState, useMemo, useEffect } from 'react';
import {
  Bookmark,
  CheckCircle2,
  XCircle,
  RotateCcw,
  BookOpen,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import type {
  LanguageMode,
  QuestionItem,
  MistakeEntry,
  SubjectCode,
} from '../utils/examEngine';
import type { MainTab } from './ZeroToProRoadmapView';
import { TenLineExplanationCard } from './TenLineExplanationCard';
import type { OptionKey } from '../utils/tenLineExplanation';

export type PracticeSubMode = 'topic' | 'pyq' | 'mistakes';

interface SimplePracticeViewProps {
  initialSubMode: PracticeSubMode;
  lang: LanguageMode;
  questions: QuestionItem[];
  mistakes: MistakeEntry[];
  bookmarkedQuestionIds: string[];
  onToggleBookmark: (targetType: 'lesson' | 'question', targetId: string) => Promise<void>;
  onSubmitQuiz: (
    title: string,
    subject: string,
    questionIds: string[],
    responses: Record<string, number | null>,
    timeSpentSeconds?: number
  ) => Promise<void>;
  onOpenLesson: (lessonId: string) => void;
  onNavigateTab: (tab: MainTab) => void;
}

export const SimplePracticeView: React.FC<SimplePracticeViewProps> = ({
  initialSubMode,
  lang,
  questions,
  mistakes,
  bookmarkedQuestionIds,
  onToggleBookmark,
  onSubmitQuiz,
  onOpenLesson,
  onNavigateTab,
}) => {
  const [subMode, setSubMode] = useState<PracticeSubMode>(initialSubMode);
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectCode>('ALL');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, number | null>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [sessionCompleted, setSessionCompleted] = useState(false);

  useEffect(() => {
    setSubMode(initialSubMode);
    setCurrentIdx(0);
    setResponses({});
    setRevealedIds({});
    setSessionCompleted(false);
  }, [initialSubMode]);

  const unresolvedMistakes = useMemo(
    () => mistakes.filter((m) => !m.resolved),
    [mistakes]
  );

  const activeQuestions = useMemo(() => {
    let base: QuestionItem[] = [];
    if (subMode === 'pyq') {
      base = questions.filter((q) => q.sourceType === 'PYQ_VERIFIED');
    } else if (subMode === 'mistakes') {
      const mistakeIds = new Set(unresolvedMistakes.map((m) => m.questionId));
      base = questions.filter((q) => mistakeIds.has(q.id));
    } else {
      base = questions;
    }

    if (subjectFilter !== 'ALL') {
      base = base.filter((q) => q.subject === subjectFilter);
    }

    return base.slice(0, 15);
  }, [subMode, subjectFilter, questions, unresolvedMistakes]);

  const currentQuestion = activeQuestions[currentIdx];

  const handleSwitchMode = (next: PracticeSubMode) => {
    setSubMode(next);
    setCurrentIdx(0);
    setResponses({});
    setRevealedIds({});
    setSessionCompleted(false);
  };

  const handleSelectOption = (questionId: string, optIdx: number) => {
    if (revealedIds[questionId]) return;
    setResponses((prev) => ({ ...prev, [questionId]: optIdx }));
    setRevealedIds((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleFinishSession = async () => {
    if (activeQuestions.length === 0) return;
    const title =
      subMode === 'pyq'
        ? 'Verified Official PYQ Practice'
        : subMode === 'mistakes'
        ? 'Mistake Notebook Recovery Drill'
        : `Topic Practice (${subjectFilter})`;
    await onSubmitQuiz(
      title,
      subjectFilter === 'ALL' ? 'MIXED' : subjectFilter,
      activeQuestions.map((q) => q.id),
      responses,
      Math.max(60, Object.keys(responses).length * 25)
    );
    setSessionCompleted(true);
  };

  const correctCount = activeQuestions.filter(
    (q) => responses[q.id] === q.correctOptionIndex
  ).length;
  const answeredCount = Object.keys(responses).length;

  return (
    <div className="space-y-6">
      {/* Header & Simple 3-Mode Segmented Control */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {lang === 'ta' ? 'பயிற்சி & தவறு திருத்தம்' : 'Focused Practice'}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              One question at a time with instant Tamil & English explanations.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Practice mode selector"
            className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 self-start sm:self-auto"
          >
            {(
              [
                { id: 'topic', label: 'Topic Practice' },
                { id: 'pyq', label: 'Official PYQs' },
                { id: 'mistakes', label: `My Mistakes (${unresolvedMistakes.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={subMode === tab.id}
                onClick={() => handleSwitchMode(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  subMode === tab.id
                    ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Subject Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: 'All Subjects' },
                { id: 'TAMIL', label: 'General Tamil' },
                { id: 'GS', label: 'General Studies' },
                { id: 'APTITUDE', label: 'Aptitude' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setSubjectFilter(f.id);
                  setCurrentIdx(0);
                  setResponses({});
                  setRevealedIds({});
                  setSessionCompleted(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  subjectFilter === f.id
                    ? 'bg-blue-900 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 font-mono-tabular">
            {activeQuestions.length} questions in set
          </span>
        </div>
      </section>

      {/* Empty State for Cleared Mistakes */}
      {activeQuestions.length === 0 ? (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {subMode === 'mistakes'
                ? 'Zero Unresolved Mistakes'
                : 'No questions match this filter'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {subMode === 'mistakes'
                ? 'Great work! You have mastered every mistake captured so far.'
                : 'Try switching to All Subjects to continue practicing.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleSwitchMode('topic')}
              className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Practice All Topics
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('learn')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Back to Roadmap
            </button>
          </div>
        </section>
      ) : sessionCompleted ? (
        /* Clean Practice Summary Screen */
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Practice Set Saved
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Session Summary
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Answered</span>
              <p className="mt-1 text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white">
                {answeredCount} / {activeQuestions.length}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Correct</span>
              <p className="mt-1 text-2xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                {correctCount}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Accuracy</span>
              <p className="mt-1 text-2xl font-bold font-mono-tabular text-blue-900 dark:text-blue-400">
                {Math.round((correctCount / Math.max(1, answeredCount)) * 100)}%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setCurrentIdx(0);
                setResponses({});
                setRevealedIds({});
                setSessionCompleted(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Practice Again</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('learn')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Continue Roadmap
            </button>
          </div>
        </section>
      ) : (
        /* Single-Question Calm Focus Card */
        currentQuestion && (
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
            {/* Quiet Unboxed Question Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                  Question {currentIdx + 1} of {activeQuestions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.subject}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentQuestion.sourceType === 'PYQ_VERIFIED'
                    ? `Verified PYQ (${currentQuestion.examYear || 'Official'})`
                    : currentQuestion.sourceType === 'PRACTICE_AI'
                    ? 'AI-Generated Practice'
                    : currentQuestion.sourceName}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onToggleBookmark('question', currentQuestion.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-900 dark:hover:text-blue-400"
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    bookmarkedQuestionIds.includes(currentQuestion.id)
                      ? 'fill-blue-900 text-blue-900 dark:fill-blue-400 dark:text-blue-400'
                      : ''
                  }`}
                />
                <span>
                  {bookmarkedQuestionIds.includes(currentQuestion.id) ? 'Saved' : 'Save'}
                </span>
              </button>
            </div>

            {/* Question Stem */}
            <div className="space-y-2 max-w-3xl">
              {(lang === 'bilingual' || lang === 'ta') && (
                <p className="text-lg font-bold text-slate-900 dark:text-white font-tamil leading-relaxed">
                  {currentQuestion.questionTa}
                </p>
              )}
              {(lang === 'bilingual' || lang === 'en') && (
                <p
                  className={`${
                    lang === 'en'
                      ? 'text-lg font-bold text-slate-900 dark:text-white'
                      : 'text-sm text-slate-600 dark:text-slate-300'
                  } leading-relaxed`}
                >
                  {currentQuestion.questionEn}
                </p>
              )}
            </div>

            {/* 4 Clean Deduplicated Options */}
            <div className="space-y-2.5 max-w-3xl">
              {[0, 1, 2, 3].map((optIdx) => {
                const chosen = responses[currentQuestion.id];
                const isRevealed = Boolean(revealedIds[currentQuestion.id]);
                const isSelected = chosen === optIdx;
                const isCorrect = currentQuestion.correctOptionIndex === optIdx;

                let style =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800';
                if (isRevealed) {
                  if (isCorrect) {
                    style =
                      'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                  } else if (isSelected && !isCorrect) {
                    style =
                      'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                  }
                }

                const optLabel =
                  lang === 'ta'
                    ? currentQuestion.optionsTa[optIdx]
                    : lang === 'en'
                    ? currentQuestion.optionsEn[optIdx]
                    : currentQuestion.optionsTa[optIdx] ===
                      currentQuestion.optionsEn[optIdx]
                    ? currentQuestion.optionsTa[optIdx]
                    : `${currentQuestion.optionsTa[optIdx]} / ${currentQuestion.optionsEn[optIdx]}`;

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                    className={`w-full text-left rounded-lg border px-4 py-3 text-sm transition-colors flex items-center justify-between gap-3 ${style}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center font-mono-tabular text-xs font-bold shrink-0">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="font-tamil">{optLabel}</span>
                    </div>
                    {isRevealed && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    {isRevealed && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant 10-Line Bilingual Explanation */}
            {revealedIds[currentQuestion.id] && (() => {
              const keys: OptionKey[] = ['A', 'B', 'C', 'D'];
              const getOpt = (idx: number) =>
                lang === 'ta'
                  ? currentQuestion.optionsTa[idx]
                  : lang === 'en'
                  ? currentQuestion.optionsEn[idx]
                  : currentQuestion.optionsTa[idx] === currentQuestion.optionsEn[idx]
                  ? currentQuestion.optionsTa[idx]
                  : `${currentQuestion.optionsTa[idx]} / ${currentQuestion.optionsEn[idx]}`;
              const chosenIdx = responses[currentQuestion.id];
              const correctKey = keys[currentQuestion.correctOptionIndex] || 'A';
              const selectedKey =
                typeof chosenIdx === 'number' && chosenIdx >= 0 && chosenIdx < 4
                  ? keys[chosenIdx]
                  : undefined;

              return (
                <TenLineExplanationCard
                  subject={currentQuestion.subject}
                  topic={currentQuestion.topic}
                  question={
                    lang === 'ta' ? currentQuestion.questionTa : currentQuestion.questionEn
                  }
                  options={{
                    A: getOpt(0),
                    B: getOpt(1),
                    C: getOpt(2),
                    D: getOpt(3),
                  }}
                  correctAnswer={correctKey}
                  selectedAnswer={selectedKey}
                  explanation={currentQuestion.explanationEn}
                  explanationTa={
                    lang === 'bilingual' || lang === 'ta'
                      ? currentQuestion.explanationTa
                      : undefined
                  }
                  isSelectedCorrect={chosenIdx === currentQuestion.correctOptionIndex}
                  rightAction={
                    currentQuestion.recommendedLessonId ? (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(currentQuestion.recommendedLessonId!)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-900 dark:text-blue-400 hover:underline"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Read Related Lesson</span>
                      </button>
                    ) : undefined
                  }
                />
              );
            })()}

            {/* Navigation Footer */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {currentIdx < activeQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishSession}
                  className="rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
                >
                  Finish & Save Progress
                </button>
              )}
            </div>
          </section>
        )
      )}
    </div>
  );
};
