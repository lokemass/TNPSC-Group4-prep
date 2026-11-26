import React, { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  FileCheck2,
  Flag,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import {
  calculateMockExamResult,
  type LanguageMode,
  type QuestionItem,
  type MockExamResult,
} from '../utils/examEngine';
import { buildFullLengthMockPaper } from '../data/tnpscSeedData';
import type { MainTab } from './ZeroToProRoadmapView';

interface OmrMockExamViewProps {
  lang: LanguageMode;
  onSubmitMockExam: (
    mode: 'full200' | 'diagnostic25',
    questions: QuestionItem[],
    responses: Record<string, number | null>,
    timeSpentSeconds: number
  ) => Promise<void>;
  onOpenLesson: (lessonId: string) => void;
  onNavigateTab: (tab: MainTab, practiceSubMode?: 'topic' | 'pyq' | 'mistakes') => void;
}

export const OmrMockExamView: React.FC<OmrMockExamViewProps> = ({
  lang,
  onSubmitMockExam,
  onOpenLesson,
  onNavigateTab,
}) => {
  const [examMode, setExamMode] = useState<'diagnostic25' | 'full200'>('diagnostic25');
  const [examStarted, setExamStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, number | null>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(180 * 60);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<MockExamResult | null>(null);

  const paperQuestions = useMemo(() => buildFullLengthMockPaper(examMode), [examMode]);

  useEffect(() => {
    if (!examStarted || submittedResult) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examStarted, submittedResult]);

  // Auto-submit on timeout
  useEffect(() => {
    if (examStarted && !submittedResult && secondsLeft === 0) {
      handleFinalSubmit();
    }
  }, [secondsLeft, examStarted, submittedResult]);

  const startSimulator = (selectedMode: 'diagnostic25' | 'full200') => {
    setExamMode(selectedMode);
    setResponses({});
    setMarkedForReview({});
    setCurrentIdx(0);
    setSubmittedResult(null);
    setSecondsLeft(selectedMode === 'full200' ? 180 * 60 : 30 * 60);
    setExamStarted(true);
  };

  const handleFinalSubmit = async () => {
    setConfirmModalOpen(false);
    const totalDuration = examMode === 'full200' ? 180 * 60 : 30 * 60;
    const spent = Math.max(30, totalDuration - secondsLeft);
    const result = calculateMockExamResult(paperQuestions, responses, spent);
    setSubmittedResult(result);
    await onSubmitMockExam(examMode, paperQuestions, responses, spent);
  };

  const formatTimer = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const rem = secs % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const currentQuestion = paperQuestions[currentIdx] || paperQuestions[0];
  const answeredCount = paperQuestions.filter(
    (q) => responses[q.id] !== undefined && responses[q.id] !== null
  ).length;
  const reviewCount = Object.values(markedForReview).filter(Boolean).length;
  const unansweredCount = paperQuestions.length - answeredCount;

  // ==================== 1. PRE-EXAM BRIEFING SCREEN ====================
  if (!examStarted && !submittedResult) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
            <p className="text-xs font-semibold text-blue-900 dark:text-blue-400">
              Official TNPSC Group 4 OMR Examination Simulator
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-tamil">
              முழு நீள TNPSC குரூப் 4 மாதிரித் தேர்வு · Full-Length OMR Exam Simulator
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Simulate the exact OMR shading and question palette experience with official marking rules (1.5 marks per question, 0 negative marking, Part A 40% minimum qualifying rule).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Option 1: Full 200-Question Official Scheme */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-mono-tabular font-semibold text-blue-900 dark:text-blue-400">
                  OFFICIAL FULL-LENGTH SCHEME (200 QUESTIONS)
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white font-tamil">
                  200 வினாக்கள் முழு மாதிரித் தேர்வு (300 மதிப்பெண்கள்)
                </h2>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                  <li>• Part A – General Tamil (பொதுத்தமிழ்): 100 Questions (150 Marks)</li>
                  <li>• Part B – General Studies (பொது அறிவு): 75 Questions (112.5 Marks)</li>
                  <li>• Part B – Aptitude (திறனறிவு): 25 Questions (37.5 Marks)</li>
                  <li>• Duration: 180 Minutes (3 Hours) · 1.5 Marks / Question</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => startSimulator('full200')}
                className="w-full rounded-lg bg-blue-900 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
              >
                Start Full 200-Question OMR Mock Exam
              </button>
            </div>

            {/* Option 2: Quick 25-Question Diagnostic OMR Simulator */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                  RAPID DIAGNOSTIC OMR SIMULATOR (25 QUESTIONS)
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white font-tamil">
                  25 வினாக்கள் விரைவு OMR தேர்வு (37.5 மதிப்பெண்கள்)
                </h2>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                  <li>• Proportional Group 4 Split: 12 Tamil + 8 General Studies + 5 Aptitude</li>
                  <li>• Verified PYQ & Official Textbook Questions Only</li>
                  <li>• Duration: 30 Minutes · 1.5 Marks / Question</li>
                  <li>• Ideal for daily timed OMR practice and instant subject diagnostics</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => startSimulator('diagnostic25')}
                className="w-full rounded-lg border border-blue-900 dark:border-blue-500 bg-slate-50 dark:bg-slate-800 py-2.5 text-xs font-semibold text-blue-900 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors"
              >
                Start 25-Question Diagnostic OMR Exam
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== 2. POST-SUBMISSION SCORECARD SCREEN ====================
  if (submittedResult) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>OMR Answer Sheet Evaluated · Official TNPSC Group 4 Scoring Applied</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-tamil">
                மாதிரித் தேர்வு முடிவுகள் · Mock Examination Scorecard
              </h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setExamStarted(false);
                setSubmittedResult(null);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Take Another Mock Test</span>
            </button>
          </div>

          {/* Primary Score Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Total Marks</span>
              <p className="mt-1 text-xl font-bold font-mono-tabular text-blue-900 dark:text-blue-400">
                {submittedResult.totalMarks} / {submittedResult.maxMarks}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Correct Answers</span>
              <p className="mt-1 text-xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                {submittedResult.correctCount}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Incorrect Answers</span>
              <p className="mt-1 text-xl font-bold font-mono-tabular text-red-600 dark:text-red-400">
                {submittedResult.incorrectCount}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Unanswered</span>
              <p className="mt-1 text-xl font-bold font-mono-tabular text-slate-700 dark:text-slate-300">
                {submittedResult.unansweredCount}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Accuracy</span>
              <p className="mt-1 text-xl font-bold font-mono-tabular text-slate-900 dark:text-white">
                {submittedResult.accuracyPercentage}%
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Part A Eligibility (40%)</span>
              <p
                className={`mt-1 text-sm font-bold ${
                  submittedResult.partAQualified
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {submittedResult.partAQualified ? 'QUALIFIED' : 'BELOW 40% THRESHOLD'}
              </p>
            </div>
          </div>

          {/* Subject-Wise Breakdown Table */}
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
              Subject-Wise Score Breakdown
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5">Subject Section</th>
                    <th className="py-2.5 text-right">Questions</th>
                    <th className="py-2.5 text-right">Correct</th>
                    <th className="py-2.5 text-right">Incorrect</th>
                    <th className="py-2.5 text-right">Unanswered</th>
                    <th className="py-2.5 text-right">Marks Obtained</th>
                    <th className="py-2.5 text-right">Accuracy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-tabular">
                  {Object.values(submittedResult.subjectBreakdown).map((sub) => (
                    <tr key={sub.subject}>
                      <td className="py-3 font-sans font-semibold text-slate-900 dark:text-white font-tamil">
                        {sub.label}
                      </td>
                      <td className="py-3 text-right">{sub.totalQuestions}</td>
                      <td className="py-3 text-right text-emerald-700 dark:text-emerald-400 font-semibold">
                        {sub.correct}
                      </td>
                      <td className="py-3 text-right text-red-600 dark:text-red-400">
                        {sub.incorrect}
                      </td>
                      <td className="py-3 text-right text-slate-500">{sub.unanswered}</td>
                      <td className="py-3 text-right font-bold text-slate-900 dark:text-white">
                        {sub.marksObtained} / {sub.maxMarks}
                      </td>
                      <td className="py-3 text-right">{sub.accuracy}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recommended Remediation Lessons */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <span>
                Weak Subjects Identified:{' '}
                <strong>
                  {submittedResult.weakSubjects.length > 0
                    ? submittedResult.weakSubjects.join(', ')
                    : 'None (Strong across all sections!)'}
                </strong>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab('practice', 'mistakes')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <span>Practice Wrong Answers</span>
              </button>
              {submittedResult.recommendedLessonIds.map((lid) => (
                <button
                  key={lid}
                  type="button"
                  onClick={() => onOpenLesson(lid)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-blue-900 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Revise Lesson</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== 3. ACTIVE OMR SIMULATOR INTERFACE ====================
  return (
    <div className="space-y-6">
      {/* Sticky Exam Status & Countdown Bar */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-900 dark:text-blue-400">
            {examMode === 'full200'
              ? 'TNPSC GROUP 4 FULL MOCK (200 Qs · 300 Marks)'
              : 'TNPSC GROUP 4 DIAGNOSTIC OMR MOCK (25 Qs · 37.5 Marks)'}
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
            Answered: {answeredCount} · Unanswered: {unansweredCount} · Marked for Review: {reviewCount}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 px-3.5 py-2 font-mono-tabular text-sm font-bold text-slate-900 dark:text-white">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>{formatTimer(secondsLeft)}</span>
          </div>

          <button
            type="button"
            onClick={() => setConfirmModalOpen(true)}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors"
          >
            Submit OMR Sheet
          </button>
        </div>
      </section>

      {/* Main Split: Question View (7 cols) + OMR Bubble Sheet & Palette (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Question & Controls */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                Question {currentIdx + 1} of {paperQuestions.length}
              </span>
              <span>
                Section: <strong>{currentQuestion.subject}</strong> · +1.5 Marks · 0 Negative
              </span>
            </div>

            <div className="space-y-2">
              {(lang === 'bilingual' || lang === 'ta') && (
                <p className="text-base font-bold text-slate-900 dark:text-white font-tamil leading-relaxed">
                  {currentQuestion.questionTa}
                </p>
              )}
              {(lang === 'bilingual' || lang === 'en') && (
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {currentQuestion.questionEn}
                </p>
              )}
            </div>

            {/* 4 OMR Options */}
            <div className="space-y-2.5 pt-2">
              {[0, 1, 2, 3].map((optIdx) => {
                const isSelected = responses[currentQuestion.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() =>
                      setResponses((prev) => ({
                        ...prev,
                        [currentQuestion.id]: optIdx,
                      }))
                    }
                    className={`w-full text-left rounded-lg border px-4 py-3 text-xs transition-colors flex items-center gap-3 ${
                      isSelected
                        ? 'border-blue-900 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/50 text-blue-950 dark:text-blue-100 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-mono-tabular text-xs font-bold shrink-0 border ${
                        isSelected
                          ? 'bg-blue-900 text-white border-blue-900 dark:bg-blue-400 dark:text-slate-950'
                          : 'border-slate-400 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="font-tamil">
                      {currentQuestion.optionsTa[optIdx] === currentQuestion.optionsEn[optIdx]
                        ? currentQuestion.optionsTa[optIdx]
                        : `${currentQuestion.optionsTa[optIdx]} / ${currentQuestion.optionsEn[optIdx]}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Simulator Action Footer: Previous, Clear Response, Mark for Review, Save & Next */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setResponses((prev) => ({
                    ...prev,
                    [currentQuestion.id]: null,
                  }))
                }
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Clear Response
              </button>

              <button
                type="button"
                onClick={() =>
                  setMarkedForReview((prev) => ({
                    ...prev,
                    [currentQuestion.id]: !prev[currentQuestion.id],
                  }))
                }
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold ${
                  markedForReview[currentQuestion.id]
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>
                  {markedForReview[currentQuestion.id] ? 'Marked for Review' : 'Mark for Review'}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setCurrentIdx((i) => Math.min(paperQuestions.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <span>Save & Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Right: OMR Sheet Palette (5 cols) */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-blue-900 dark:text-blue-400" />
              <span>OMR Navigation Palette</span>
            </h2>
            <span className="text-xs font-mono-tabular text-slate-500">
              {answeredCount}/{paperQuestions.length} Shaded
            </span>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Review
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded border border-slate-300 dark:border-slate-700 inline-block" /> Unanswered
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 max-h-96 overflow-y-auto p-1">
            {paperQuestions.map((q, idx) => {
              const isAns = responses[q.id] !== undefined && responses[q.id] !== null;
              const isRev = markedForReview[q.id];
              const isCurr = idx === currentIdx;

              let cellStyle =
                'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
              if (isRev) {
                cellStyle = 'border-amber-500 bg-amber-500 text-white font-bold';
              } else if (isAns) {
                cellStyle = 'border-emerald-600 bg-emerald-600 text-white font-bold';
              }
              if (isCurr) {
                cellStyle += ' ring-2 ring-blue-900 dark:ring-blue-400 ring-offset-1';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`Jump to question ${idx + 1}`}
                  className={`h-8 rounded border font-mono-tabular text-xs transition-all ${cellStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Submit Confirmation Modal */}
      {confirmModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertCircle className="w-5 h-5" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Confirm OMR Examination Submission
              </h3>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 font-mono-tabular">
              <p>• Total Questions: {paperQuestions.length}</p>
              <p>• Answered (Shaded): {answeredCount}</p>
              <p>• Unanswered: {unansweredCount}</p>
              <p>• Marked for Review: {reviewCount}</p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Return to Exam
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
              >
                Confirm & Evaluate OMR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
