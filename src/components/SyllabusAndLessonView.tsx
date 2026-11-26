import React, { useState } from 'react';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Download,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  FileText,
  Sparkles,
  Check,
  X,
} from 'lucide-react';
import type { LanguageMode, QuestionItem, SubjectCode } from '../utils/examEngine';
import type { LessonRecord, SyllabusUnit } from '../data/tnpscSeedData';
import { downloadLessonStudyNotesPdf } from '../utils/pdfExport';
import type { AppSection } from './StudentDashboardView';

interface SyllabusAndLessonViewProps {
  mode: 'syllabus' | 'lesson';
  lang: LanguageMode;
  syllabusUnits: SyllabusUnit[];
  lessons: LessonRecord[];
  questions: QuestionItem[];
  activeLessonId: string;
  completedLessonIds: string[];
  bookmarkedLessonIds: string[];
  onSelectLesson: (lessonId: string) => void;
  onCompleteLesson: (lessonId: string) => void;
  onToggleBookmark: (targetType: 'lesson' | 'question', targetId: string) => void;
  onSubmitLessonQuiz: (
    title: string,
    subject: string,
    questionIds: string[],
    responses: Record<string, number | null>
  ) => void;
  onNavigate: (section: AppSection, lessonId?: string) => void;
}

export const SyllabusAndLessonView: React.FC<SyllabusAndLessonViewProps> = ({
  mode,
  lang,
  syllabusUnits,
  lessons,
  questions,
  activeLessonId,
  completedLessonIds,
  bookmarkedLessonIds,
  onSelectLesson,
  onCompleteLesson,
  onToggleBookmark,
  onSubmitLessonQuiz,
  onNavigate,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectCode | 'ALL'>('ALL');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number | null>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const t = (ta: string, en: string) => {
    if (lang === 'ta') return ta;
    if (lang === 'en') return en;
    return `${ta} — ${en}`;
  };

  const currentLesson =
    lessons.find((l) => l.id === activeLessonId) || lessons[0];

  if (mode === 'syllabus') {
    const filteredUnits =
      selectedSubject === 'ALL'
        ? syllabusUnits
        : syllabusUnits.filter((u) => u.subject === selectedSubject);

    return (
      <div className="space-y-6">
        {/* Official Examination Scheme Summary Bar */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Official TNPSC Group 4 Combined Civil Services Examination-IV Structure
              </p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-tamil">
                {t(
                  'அதிகாரப்பூர்வ TNPSC குரூப் 4 பாடத்திட்டம் (Syllabus Explorer)',
                  'Official TNPSC Group 4 Syllabus & Unit Mapping'
                )}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Navigate: Subject → Unit → Chapter → Structured Daily Lesson → Practice Test
              </p>
            </div>

            {/* Subject Filter Controls */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
              {(
                [
                  { code: 'ALL', label: 'All Units (14)' },
                  { code: 'TAMIL', label: 'General Tamil (100 Qs)' },
                  { code: 'GS', label: 'General Studies (75 Qs)' },
                  { code: 'APTITUDE', label: 'Aptitude (25 Qs)' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.code}
                  type="button"
                  onClick={() => setSelectedSubject(tab.code)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    selectedSubject === tab.code
                      ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Total Questions & Marks:</span>
              <p className="mt-0.5 font-mono-tabular font-bold text-slate-900 dark:text-white">
                200 Questions · 300 Marks (3 Hours)
              </p>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Part A – General Tamil:</span>
              <p className="mt-0.5 font-mono-tabular font-bold text-blue-900 dark:text-blue-400">
                100 Qs · 150 Marks (7 Units)
              </p>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Part B – General Studies:</span>
              <p className="mt-0.5 font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                75 Qs · 112.5 Marks (6 Units)
              </p>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Part B – Aptitude & Mental Ability:</span>
              <p className="mt-0.5 font-mono-tabular font-bold text-indigo-700 dark:text-indigo-400">
                25 Qs · 37.5 Marks (14 Topics)
              </p>
            </div>
          </div>
        </section>

        {/* Units & Chapters List */}
        <div className="space-y-4">
          {filteredUnits.map((unit) => (
            <div
              key={unit.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-blue-900 dark:text-blue-400">
                      {unit.subject}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      Expected Weightage: ~{unit.weightageQuestions} Questions
                    </span>
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white font-tamil">
                    {t(unit.titleTa, unit.titleEn)}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 font-tamil">
                    {t(unit.descriptionTa, unit.descriptionEn)}
                  </p>
                </div>
              </div>

              <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                {unit.chapters.map((ch) => {
                  const linkedLessonId = ch.lessonIds[0] || 'lesson-ta-1';
                  const isDone = completedLessonIds.includes(linkedLessonId);
                  return (
                    <div
                      key={ch.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono-tabular font-semibold">{ch.code}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{ch.estimatedMinutes} mins</span>
                          {isDone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Completed
                              </span>
                            </>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100 font-tamil">
                          {t(ch.titleTa, ch.titleEn)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectLesson(linkedLessonId);
                            onNavigate('lesson', linkedLessonId);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Open Lesson</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('practice')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                        >
                          <span>Practice Test</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== DAILY LESSON ENGINE VIEW ====================
  if (!currentLesson) {
    return null;
  }

  const isCompleted = completedLessonIds.includes(currentLesson.id);
  const isBookmarked = bookmarkedLessonIds.includes(currentLesson.id);
  const lessonPracticeQuestions = questions.filter((q) =>
    currentLesson.practiceQuestionIds.includes(q.id)
  );

  return (
    <div className="space-y-6">
      {/* Lesson Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {lessons.filter((l) => l.published).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectLesson(item.id);
              setQuizAnswers({});
              setQuizSubmitted(false);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
              item.id === currentLesson.id
                ? 'bg-blue-900 text-white border-blue-900'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {completedLessonIds.includes(item.id) && (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span className="font-tamil">{lang === 'ta' ? item.titleTa : item.titleEn}</span>
          </button>
        ))}
      </div>

      {/* Lesson Header Card */}
      <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-2">
            {/* Syllabus Mapping Breadcrumb */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-blue-900 dark:text-blue-400">
                {currentLesson.subject}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-tamil">{currentLesson.unitTitleEn}</span>
              <span aria-hidden="true">·</span>
              <span className="font-tamil">{currentLesson.chapterTitleEn}</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {currentLesson.statusLabel === 'VERIFIED_OFFICIAL_SYLLABUS'
                  ? 'Verified Official Syllabus Material'
                  : 'Admin-Reviewed AI-Assisted Lesson'}
              </span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-tamil">
              {currentLesson.titleTa}
            </h1>
            <p className="text-base font-medium text-slate-600 dark:text-slate-300">
              {currentLesson.titleEn}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Source Attribution: {currentLesson.sourceAttribution} · Est. Study Time: {currentLesson.estimatedMinutes} mins
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleBookmark('lesson', currentLesson.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isBookmarked
                  ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark Lesson'}</span>
            </button>

            <button
              type="button"
              onClick={() => downloadLessonStudyNotesPdf(currentLesson)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF Notes</span>
            </button>

            <button
              type="button"
              onClick={() => onCompleteLesson(currentLesson.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isCompleted
                  ? 'bg-emerald-700 text-white'
                  : 'bg-blue-900 text-white hover:bg-blue-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}</span>
            </button>
          </div>
        </div>

        {/* 1 & 2. Introduction & Beginner-Friendly Explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-800 dark:text-blue-400" />
              <span>1. அறிமுகம் · Introduction</span>
            </h2>
            {(lang === 'bilingual' || lang === 'ta') && (
              <p className="text-sm text-slate-800 dark:text-slate-200 font-tamil leading-relaxed">
                {currentLesson.introductionTa}
              </p>
            )}
            {(lang === 'bilingual' || lang === 'en') && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {currentLesson.introductionEn}
              </p>
            )}
          </div>

          <div className="space-y-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4 border border-slate-200/80 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-600" />
              <span>2. ஆரம்பநிலையாளருக்கான எளிய விளக்கம் · Beginner Explanation</span>
            </h2>
            {(lang === 'bilingual' || lang === 'ta') && (
              <p className="text-sm text-slate-800 dark:text-slate-200 font-tamil leading-relaxed">
                {currentLesson.beginnerExplanationTa}
              </p>
            )}
            {(lang === 'bilingual' || lang === 'en') && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {currentLesson.beginnerExplanationEn}
              </p>
            )}
          </div>
        </div>

        {/* 3 & 4. Detailed Tamil & English Explanations */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-blue-900 dark:text-blue-400 font-tamil">
              3. விரிவான தமிழ் விளக்கம் (Detailed Tamil Explanation)
            </h2>
            <p className="text-sm text-slate-800 dark:text-slate-200 font-tamil leading-relaxed">
              {currentLesson.tamilExplanation}
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              4. Detailed English Explanation
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {currentLesson.englishExplanation}
            </p>
          </div>
        </div>

        {/* 5 & 6. Important Facts & Worked Examples */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              5. முக்கியத் தகவல்கள் · High-Yield Exam Facts
            </h2>
            <ul className="space-y-3">
              {currentLesson.importantFacts.map((fact, idx) => (
                <li
                  key={idx}
                  className="text-sm rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-1"
                >
                  {(lang === 'bilingual' || lang === 'ta') && (
                    <p className="font-medium text-slate-900 dark:text-slate-100 font-tamil">
                      • {fact.ta}
                    </p>
                  )}
                  {(lang === 'bilingual' || lang === 'en') && (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {fact.en}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              6. எடுத்துக்காட்டுகள் · Solved Examples
            </h2>
            <div className="space-y-3">
              {currentLesson.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5"
                >
                  <p className="text-xs font-bold text-blue-900 dark:text-blue-400 font-tamil">
                    {t(ex.titleTa, ex.titleEn)}
                  </p>
                  {(lang === 'bilingual' || lang === 'ta') && (
                    <p className="text-sm text-slate-800 dark:text-slate-200 font-tamil">
                      {ex.workTa}
                    </p>
                  )}
                  {(lang === 'bilingual' || lang === 'en') && (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {ex.workEn}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 7, 8 & 9. Exam-Oriented Notes, Dates/Personalities & Memory Tricks */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              7. தேர்வு நோக்குக் குறிப்புகள் · Exam Notes
            </h2>
            {currentLesson.examOrientedNotes.map((note, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1"
              >
                <p className="font-medium text-slate-900 dark:text-slate-100 font-tamil">
                  {note.ta}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{note.en}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              8. முக்கிய ஆண்டுகள் & ஆளுமைகள் · Personalities & Dates
            </h2>
            {currentLesson.importantDatesAndPersonalities.map((person, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1"
              >
                <p className="font-bold text-slate-900 dark:text-white font-tamil">
                  {t(person.labelTa, person.labelEn)}
                </p>
                <p className="text-slate-700 dark:text-slate-300 font-tamil">
                  {person.detailTa}
                </p>
                <p className="text-slate-500 dark:text-slate-400">{person.detailEn}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>9. நினைவுக் குறிப்புகள் · Memory Tricks</span>
            </h2>
            {currentLesson.memoryTricks.map((trick, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30 p-3 text-xs space-y-1"
              >
                <p className="font-semibold text-slate-900 dark:text-slate-100 font-tamil">
                  {trick.ta}
                </p>
                <p className="text-slate-600 dark:text-slate-300">{trick.en}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 10. Short Summary */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            10. பாடச் சுருக்கம் · Quick Revision Summary
          </h2>
          <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 font-tamil">
            {currentLesson.shortSummaryTa}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {currentLesson.shortSummaryEn}
          </p>
        </div>
      </article>

      {/* 11 & 12. Embedded Lesson Practice MCQs & Answer Explanations */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 font-tamil">
              <HelpCircle className="w-5 h-5 text-blue-800 dark:text-blue-400" />
              <span>
                {t(
                  `பாடப் பயிற்சி வினாக்கள் (${lessonPracticeQuestions.length} MCQs)`,
                  `Lesson Practice Questions (${lessonPracticeQuestions.length} MCQs with Explanations)`
                )}
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Any incorrect answer is automatically saved to your Mistake Notebook with a recommended revision link.
            </p>
          </div>
          {quizSubmitted && (
            <button
              type="button"
              onClick={() => {
                setQuizAnswers({});
                setQuizSubmitted(false);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Reset Lesson Quiz
            </button>
          )}
        </div>

        <div className="space-y-5">
          {lessonPracticeQuestions.map((q, idx) => {
            const selected = quizAnswers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Question {idx + 1} · {q.topic} · Difficulty: {q.difficulty.toUpperCase()}
                  </span>
                  <span>
                    {q.sourceType === 'PYQ_VERIFIED'
                      ? `Verified PYQ (${q.examYear})`
                      : q.sourceType === 'PRACTICE_AI'
                      ? 'AI-Generated Practice Question'
                      : 'Official Samacheer Textbook'}
                  </span>
                </div>

                <div className="space-y-1">
                  {(lang === 'bilingual' || lang === 'ta') && (
                    <p className="text-sm font-semibold text-slate-900 dark:text-white font-tamil">
                      {q.questionTa}
                    </p>
                  )}
                  {(lang === 'bilingual' || lang === 'en') && (
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      {q.questionEn}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[0, 1, 2, 3].map((optIdx) => {
                    const isSelected = selected === optIdx;
                    const isCorrect = q.correctOptionIndex === optIdx;
                    let btnStyle =
                      'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800';
                    if (quizSubmitted) {
                      if (isCorrect) {
                        btnStyle =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (isSelected && !isCorrect) {
                        btnStyle =
                          'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                      }
                    } else if (isSelected) {
                      btnStyle =
                        'border-blue-800 bg-blue-50/70 dark:bg-blue-950/50 text-blue-950 dark:text-blue-200 font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() =>
                          setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`text-left rounded-lg border px-3.5 py-2.5 text-xs transition-colors flex items-center justify-between gap-2 ${btnStyle}`}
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
                        {quizSubmitted && isCorrect && (
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {quizSubmitted && isSelected && !isCorrect && (
                          <X className="w-4 h-4 text-red-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizSubmitted && (
                  <div className="mt-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1">
                    <p className="font-bold text-emerald-800 dark:text-emerald-400">
                      Correct Answer: Option ({String.fromCharCode(65 + q.correctOptionIndex)})
                    </p>
                    <p className="text-slate-800 dark:text-slate-200 font-tamil">
                      {q.explanationTa}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400">{q.explanationEn}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!quizSubmitted && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setQuizSubmitted(true);
                onSubmitLessonQuiz(
                  `Lesson Check: ${currentLesson.titleEn}`,
                  currentLesson.subject,
                  lessonPracticeQuestions.map((q) => q.id),
                  quizAnswers
                );
              }}
              className="rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
            >
              Submit Lesson Practice Answers
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
