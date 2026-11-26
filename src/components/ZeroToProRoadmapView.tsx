import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Circle,
  BookOpen,
  Bookmark,
  Download,
  RotateCcw,
  AlertTriangle,
  Newspaper,
  ExternalLink,
  Send,
  FileCheck2,
  Target,
  X,
} from 'lucide-react';
import type {
  SyllabusUnit,
  LessonRecord,
  CurrentAffairsItem,
} from '../data/tnpscSeedData';
import type {
  LanguageMode,
  QuestionItem,
  MistakeEntry,
  RevisionScheduleItem,
} from '../utils/examEngine';
import {
  downloadLessonStudyNotesPdf,
  downloadCurrentAffairsDigestPdf,
} from '../utils/pdfExport';

export type MainTab = 'learn' | 'practice' | 'mock' | 'progress';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  topicContext?: string;
  createdAt: string;
}

interface ZeroToProRoadmapViewProps {
  userName: string;
  lang: LanguageMode;
  syllabusUnits: SyllabusUnit[];
  lessons: LessonRecord[];
  questions: QuestionItem[];
  currentAffairs: CurrentAffairsItem[];
  completedLessonIds: string[];
  bookmarkedLessonIds: string[];
  mistakes: MistakeEntry[];
  revisions: RevisionScheduleItem[];
  quizAttemptsCount: number;
  mockAttemptsCount: number;
  chatHistory: ChatMessage[];
  isTutorSending: boolean;
  activeLessonId: string | null;
  onOpenLesson: (lessonId: string | null) => void;
  onCompleteLesson: (lessonId: string) => Promise<void>;
  onToggleBookmark: (targetType: 'lesson' | 'question', targetId: string) => Promise<void>;
  onSubmitQuiz: (
    title: string,
    subject: string,
    questionIds: string[],
    responses: Record<string, number | null>,
    timeSpentSeconds?: number
  ) => Promise<void>;
  onSendTutorMessage: (message: string, topicContext: string) => Promise<void>;
  onReviewRevision: (revId: string, rating: 'again' | 'hard' | 'good' | 'easy') => Promise<void>;
  onNavigateTab: (tab: MainTab, practiceSubMode?: 'topic' | 'pyq' | 'mistakes') => void;
  onOpenPracticeTest: () => void;
}

interface RoadmapStep {
  id: string;
  type: 'blueprint' | 'lesson' | 'pyq' | 'news' | 'mistakes' | 'mock25' | 'mock200';
  lessonId?: string;
  titleTa: string;
  titleEn: string;
  meta: string;
  completed: boolean;
}

interface RoadmapLevel {
  level: number;
  stageLabel: string;
  titleTa: string;
  titleEn: string;
  summary: string;
  steps: RoadmapStep[];
}

export const ZeroToProRoadmapView: React.FC<ZeroToProRoadmapViewProps> = ({
  userName,
  lang,
  syllabusUnits,
  lessons,
  questions,
  currentAffairs,
  completedLessonIds,
  bookmarkedLessonIds,
  mistakes,
  revisions,
  quizAttemptsCount,
  mockAttemptsCount,
  chatHistory,
  isTutorSending,
  activeLessonId,
  onOpenLesson,
  onCompleteLesson,
  onToggleBookmark,
  onSubmitQuiz,
  onSendTutorMessage,
  onReviewRevision,
  onNavigateTab,
  onOpenPracticeTest,
}) => {
  // Lesson reader step state (1: Concept, 2: Notes & Tricks, 3: Quick Quiz, 4: Study Coach)
  const [lessonStep, setLessonStep] = useState<1 | 2 | 3 | 4>(1);
  const [lessonResponses, setLessonResponses] = useState<Record<string, number | null>>({});
  const [lessonQuizSubmitted, setLessonQuizSubmitted] = useState(false);
  const [coachInput, setCoachInput] = useState('');

  // Inline roadmap disclosure states
  const [showBlueprint, setShowBlueprint] = useState(false);
  const [showCurrentAffairs, setShowCurrentAffairs] = useState(false);
  const [showSyllabusDrawer, setShowSyllabusDrawer] = useState(false);
  const [showQuickRevision, setShowQuickRevision] = useState(false);
  const [justCompletedToast, setJustCompletedToast] = useState<string | null>(null);

  const unresolvedMistakes = useMemo(
    () => mistakes.filter((m) => !m.resolved),
    [mistakes]
  );

  const dueRevisions = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return revisions.filter((r) => r.nextReviewDate <= today || r.stage <= 2).slice(0, 3);
  }, [revisions]);

  const publishedLessons = useMemo(
    () => lessons.filter((l) => l.published !== false),
    [lessons]
  );

  const getLesson = (id: string) => publishedLessons.find((l) => l.id === id);

  // Build 5-Stage Zero-to-Pro Roadmap
  const roadmapLevels: RoadmapLevel[] = useMemo(() => {
    const lTa1 = getLesson('lesson-ta-1');
    const lTa2 = getLesson('lesson-ta-2');
    const lGs1 = getLesson('lesson-gs-1');
    const lGs2 = getLesson('lesson-gs-2');
    const lGs3 = getLesson('lesson-gs-3');
    const lApt1 = getLesson('lesson-apt-1');

    // Include any custom admin-published lessons in Level 3
    const baseIds = new Set([
      'lesson-ta-1',
      'lesson-ta-2',
      'lesson-gs-1',
      'lesson-gs-2',
      'lesson-gs-3',
      'lesson-apt-1',
    ]);
    const extraLessons = publishedLessons.filter((l) => !baseIds.has(l.id));

    return [
      {
        level: 1,
        stageLabel: 'Level 1 · Zero',
        titleTa: 'அடிப்படை தொடக்கம் (தேர்வு அமைப்பு & தமிழ் எழுத்து)',
        titleEn: 'Exam Basics & Tamil Foundations',
        summary: 'Understand the 200-question exam pattern and master core Tamil letters.',
        steps: [
          {
            id: 'step-blueprint',
            type: 'blueprint',
            titleTa: 'TNPSC குரூப் 4 தேர்வு அமைப்பைப் புரிந்துகொள்ளுங்கள்',
            titleEn: 'Understand TNPSC Group 4 Exam Pattern (200 Qs · 300 Marks)',
            meta: '5 min overview · Official Scheme',
            completed: completedLessonIds.length > 0 || showBlueprint,
          },
          ...(lTa1
            ? [
                {
                  id: `step-${lTa1.id}`,
                  type: 'lesson' as const,
                  lessonId: lTa1.id,
                  titleTa: lTa1.titleTa,
                  titleEn: lTa1.titleEn,
                  meta: `General Tamil · ${lTa1.estimatedMinutes} min`,
                  completed: completedLessonIds.includes(lTa1.id),
                },
              ]
            : []),
        ],
      },
      {
        level: 2,
        stageLabel: 'Level 2 · Beginner',
        titleTa: 'திருக்குறள் இலக்கியம் & இந்திய அரசியலமைப்பு',
        titleEn: 'Classical Literature & Indian Polity',
        summary: 'Build high-scoring marks in Tamil literature and Constitutional Rights.',
        steps: [
          ...(lTa2
            ? [
                {
                  id: `step-${lTa2.id}`,
                  type: 'lesson' as const,
                  lessonId: lTa2.id,
                  titleTa: lTa2.titleTa,
                  titleEn: lTa2.titleEn,
                  meta: `General Tamil · ${lTa2.estimatedMinutes} min`,
                  completed: completedLessonIds.includes(lTa2.id),
                },
              ]
            : []),
          ...(lGs1
            ? [
                {
                  id: `step-${lGs1.id}`,
                  type: 'lesson' as const,
                  lessonId: lGs1.id,
                  titleTa: lGs1.titleTa,
                  titleEn: lGs1.titleEn,
                  meta: `General Studies · ${lGs1.estimatedMinutes} min`,
                  completed: completedLessonIds.includes(lGs1.id),
                },
              ]
            : []),
        ],
      },
      {
        level: 3,
        stageLabel: 'Level 3 · Intermediate',
        titleTa: 'தமிழ்நாடு வரலாறு, அறிவியல் & கணிதத் திறனறிவு',
        titleEn: 'Tamil Nadu Heritage, Science & Core Aptitude',
        summary: 'Master Unit 6 Tamil Nadu heritage, General Science, and 25-mark math shortcuts.',
        steps: [
          ...(lGs2
            ? [
                {
                  id: `step-${lGs2.id}`,
                  type: 'lesson' as const,
                  lessonId: lGs2.id,
                  titleTa: lGs2.titleTa,
                  titleEn: lGs2.titleEn,
                  meta: `General Studies · ${lGs2.estimatedMinutes} min`,
                  completed: completedLessonIds.includes(lGs2.id),
                },
              ]
            : []),
          ...(lGs3
            ? [
                {
                  id: `step-${lGs3.id}`,
                  type: 'lesson' as const,
                  lessonId: lGs3.id,
                  titleTa: lGs3.titleTa,
                  titleEn: lGs3.titleEn,
                  meta: `General Studies · ${lGs3.estimatedMinutes} min`,
                  completed: completedLessonIds.includes(lGs3.id),
                },
              ]
            : []),
          ...(lApt1
            ? [
                {
                  id: `step-${lApt1.id}`,
                  type: 'lesson' as const,
                  lessonId: lApt1.id,
                  titleTa: lApt1.titleTa,
                  titleEn: lApt1.titleEn,
                  meta: `Aptitude · ${lApt1.estimatedMinutes} min`,
                  completed: completedLessonIds.includes(lApt1.id),
                },
              ]
            : []),
          ...extraLessons.map((l) => ({
            id: `step-${l.id}`,
            type: 'lesson' as const,
            lessonId: l.id,
            titleTa: l.titleTa,
            titleEn: l.titleEn,
            meta: `${l.subject} · ${l.estimatedMinutes} min`,
            completed: completedLessonIds.includes(l.id),
          })),
        ],
      },
      {
        level: 4,
        stageLabel: 'Level 4 · Advanced',
        titleTa: 'முந்தைய ஆண்டு வினாக்கள் & நடப்பு நிகழ்வுகள்',
        titleEn: 'Verified PYQs, Current Affairs & Mistake Mastery',
        summary: 'Test yourself with authentic TNPSC questions and dated current affairs.',
        steps: [
          {
            id: 'step-pyq',
            type: 'pyq',
            titleTa: 'அதிகாரப்பூர்வ முந்தைய ஆண்டு வினாக்கள் பயிற்சி',
            titleEn: 'Practice Verified Previous-Year Questions (PYQ)',
            meta: `${questions.filter((q) => q.sourceType === 'PYQ_VERIFIED').length} verified questions`,
            completed: quizAttemptsCount >= 3,
          },
          {
            id: 'step-news',
            type: 'news',
            titleTa: 'தமிழ்நாடு & தேசிய நடப்பு நிகழ்வுகள் சுருக்கம்',
            titleEn: 'Read Verified Current Affairs Brief',
            meta: `${currentAffairs.length} dated entries · Source-verified`,
            completed: showCurrentAffairs,
          },
          {
            id: 'step-mistakes',
            type: 'mistakes',
            titleTa: 'தவறுகளைத் திருத்தி முழுத் தேர்ச்சி பெறுங்கள்',
            titleEn: 'Clear All Unresolved Mistakes',
            meta:
              unresolvedMistakes.length === 0
                ? 'All clear · 0 pending mistakes'
                : `${unresolvedMistakes.length} mistakes waiting for retry`,
            completed: unresolvedMistakes.length === 0,
          },
        ],
      },
      {
        level: 5,
        stageLabel: 'Level 5 · Pro',
        titleTa: 'முழு OMR மாதிரித் தேர்வு (300 மதிப்பெண்கள்)',
        titleEn: 'Full OMR Exam Readiness',
        summary: 'Build 3-hour exam stamina and verify your 40% Part A Tamil qualification.',
        steps: [
          {
            id: 'step-mock25',
            type: 'mock25',
            titleTa: '25 வினாக்கள் விரைவு OMR பயிற்சித் தேர்வு',
            titleEn: '25-Question Timed Diagnostic OMR Test',
            meta: '30 mins · Instant subject scorecard',
            completed: mockAttemptsCount >= 1,
          },
          {
            id: 'step-mock200',
            type: 'mock200',
            titleTa: '200 வினாக்கள் முழு TNPSC குரூப் 4 OMR தேர்வு',
            titleEn: 'Full 200-Question Official OMR Simulation',
            meta: '3 hours · 300 marks · Part A 40% check',
            completed: mockAttemptsCount >= 2,
          },
        ],
      },
    ];
  }, [
    publishedLessons,
    completedLessonIds,
    questions,
    currentAffairs,
    unresolvedMistakes.length,
    quizAttemptsCount,
    mockAttemptsCount,
    showBlueprint,
    showCurrentAffairs,
  ]);

  const allSteps = useMemo(
    () => roadmapLevels.flatMap((lvl) => lvl.steps),
    [roadmapLevels]
  );
  const completedStepsCount = allSteps.filter((s) => s.completed).length;
  const overallProgressPct = Math.round(
    (completedStepsCount / Math.max(1, allSteps.length)) * 100
  );

  // Determine the single next recommended step
  const nextStep = useMemo(() => {
    return allSteps.find((s) => !s.completed) || allSteps[allSteps.length - 1];
  }, [allSteps]);

  const currentStage = useMemo(() => {
    const found = roadmapLevels.find((lvl) => lvl.steps.some((s) => !s.completed));
    return found || roadmapLevels[roadmapLevels.length - 1];
  }, [roadmapLevels]);

  const handleLaunchStep = (step: RoadmapStep) => {
    if (step.type === 'lesson' && step.lessonId) {
      setLessonStep(1);
      setLessonResponses({});
      setLessonQuizSubmitted(false);
      onOpenLesson(step.lessonId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (step.type === 'blueprint') {
      setShowBlueprint((v) => !v);
    } else if (step.type === 'pyq') {
      onNavigateTab('practice', 'pyq');
    } else if (step.type === 'news') {
      setShowCurrentAffairs((v) => !v);
    } else if (step.type === 'mistakes') {
      onNavigateTab('practice', 'mistakes');
    } else if (step.type === 'mock25' || step.type === 'mock200') {
      onNavigateTab('mock');
    }
  };

  // ==================== DISTRACTION-FREE 4-STEP LESSON READER ====================
  const activeLesson = activeLessonId
    ? publishedLessons.find((l) => l.id === activeLessonId) || publishedLessons[0]
    : null;

  if (activeLesson) {
    const isCompleted = completedLessonIds.includes(activeLesson.id);
    const isBookmarked = bookmarkedLessonIds.includes(activeLesson.id);
    const lessonQuestions = questions.filter((q) =>
      activeLesson.practiceQuestionIds.includes(q.id)
    );
    const fallbackQuestions =
      lessonQuestions.length > 0
        ? lessonQuestions
        : questions.filter((q) => q.subject === activeLesson.subject).slice(0, 5);

    const handleFinishLessonQuiz = async () => {
      setLessonQuizSubmitted(true);
      await onSubmitQuiz(
        `${activeLesson.titleEn} · Quick Check`,
        activeLesson.subject,
        fallbackQuestions.map((q) => q.id),
        lessonResponses,
        150
      );
    };

    const handleMarkComplete = async () => {
      await onCompleteLesson(activeLesson.id);
      setJustCompletedToast('Lesson completed and scheduled for spaced revision.');
      window.setTimeout(() => setJustCompletedToast(null), 3500);
    };

    const handleQuickCoach = async (promptText: string) => {
      await onSendTutorMessage(
        promptText,
        `${activeLesson.titleEn} (${activeLesson.unitTitleEn})`
      );
    };

    const handleCoachFormSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!coachInput.trim() || isTutorSending) return;
      const msg = coachInput.trim();
      setCoachInput('');
      await handleQuickCoach(msg);
    };

    const lessonScore = fallbackQuestions.filter(
      (q) => lessonResponses[q.id] === q.correctOptionIndex
    ).length;

    return (
      <div className="space-y-6">
        {/* Clean Back Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenLesson(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Roadmap</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark('lesson', activeLesson.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  isBookmarked ? 'fill-blue-900 text-blue-900 dark:fill-blue-400 dark:text-blue-400' : ''
                }`}
              />
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadLessonStudyNotesPdf(activeLesson)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF Notes</span>
            </button>
          </div>
        </div>

        {/* Lesson Header */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{activeLesson.unitTitleEn}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{activeLesson.estimatedMinutes} min read</span>
              <span aria-hidden="true">·</span>
              <span>{activeLesson.sourceAttribution}</span>
            </div>

            {(lang === 'bilingual' || lang === 'ta') && (
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-tamil [text-wrap:balance]">
                {activeLesson.titleTa}
              </h1>
            )}
            {(lang === 'bilingual' || lang === 'en') && (
              <p
                className={`${
                  lang === 'en'
                    ? 'text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white'
                    : 'text-base font-medium text-slate-600 dark:text-slate-300'
                } [text-wrap:balance]`}
              >
                {activeLesson.titleEn}
              </p>
            )}
          </div>

          {/* Progressive 4-Step Lesson Tabs */}
          <div
            role="tablist"
            aria-label="Lesson learning steps"
            className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
          >
            {(
              [
                { step: 1, label: '1. Simple Concept' },
                { step: 2, label: '2. Notes & Tricks' },
                { step: 3, label: `3. Quick Quiz (${fallbackQuestions.length})` },
                { step: 4, label: '4. Study Coach' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.step}
                type="button"
                role="tab"
                aria-selected={lessonStep === tab.step}
                onClick={() => setLessonStep(tab.step)}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate ${
                  lessonStep === tab.step
                    ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {justCompletedToast && (
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{justCompletedToast}</span>
            </div>
          )}

          {/* STEP 1: SIMPLE CONCEPT */}
          {lessonStep === 1 && (
            <div className="space-y-8 max-w-3xl">
              <div className="space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Why This Matters for TNPSC Group 4
                </h2>
                {(lang === 'bilingual' || lang === 'ta') && (
                  <p className="text-[15px] text-slate-800 dark:text-slate-200 font-tamil leading-relaxed">
                    {activeLesson.introductionTa}
                  </p>
                )}
                {(lang === 'bilingual' || lang === 'en') && (
                  <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeLesson.introductionEn}
                  </p>
                )}
              </div>

              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Beginner Explanation (From Zero)
                </h2>
                {(lang === 'bilingual' || lang === 'ta') && (
                  <p className="text-[15px] text-slate-800 dark:text-slate-200 font-tamil leading-relaxed">
                    {activeLesson.beginnerExplanationTa}
                  </p>
                )}
                {(lang === 'bilingual' || lang === 'en') && (
                  <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeLesson.beginnerExplanationEn}
                  </p>
                )}
              </div>

              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Detailed Explanation
                </h2>
                {(lang === 'bilingual' || lang === 'ta') && (
                  <p className="text-[15px] text-slate-800 dark:text-slate-200 font-tamil leading-relaxed">
                    {activeLesson.tamilExplanation}
                  </p>
                )}
                {(lang === 'bilingual' || lang === 'en') && (
                  <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeLesson.englishExplanation}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: EXAM NOTES, EXAMPLES & MEMORY TRICKS */}
          {lessonStep === 2 && (
            <div className="space-y-8 max-w-3xl">
              <div className="space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Key Facts to Remember
                </h2>
                <ul className="space-y-3">
                  {activeLesson.importantFacts.map((fact, idx) => (
                    <li
                      key={idx}
                      className="pb-3 border-b border-slate-100 dark:border-slate-800/80 last:border-0 space-y-1"
                    >
                      {(lang === 'bilingual' || lang === 'ta') && (
                        <p className="text-[15px] text-slate-900 dark:text-slate-100 font-tamil">
                          {idx + 1}. {fact.ta}
                        </p>
                      )}
                      {(lang === 'bilingual' || lang === 'en') && (
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          {lang === 'en' ? `${idx + 1}. ` : ''}
                          {fact.en}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {activeLesson.memoryTricks.length > 0 && (
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Memory Tricks & Exam Shortcuts
                  </h2>
                  <div className="space-y-3">
                    {activeLesson.memoryTricks.map((trick, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1"
                      >
                        {(lang === 'bilingual' || lang === 'ta') && (
                          <p className="text-sm font-medium text-slate-900 dark:text-white font-tamil">
                            {trick.ta}
                          </p>
                        )}
                        {(lang === 'bilingual' || lang === 'en') && (
                          <p className="text-sm text-slate-600 dark:text-slate-300">
                            {trick.en}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeLesson.examples.length > 0 && (
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Worked Examples
                  </h2>
                  <div className="space-y-3">
                    {activeLesson.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1"
                      >
                        <p className="text-xs font-semibold text-blue-900 dark:text-blue-400">
                          {lang === 'ta' ? ex.titleTa : ex.titleEn}
                        </p>
                        {(lang === 'bilingual' || lang === 'ta') && (
                          <p className="text-sm text-slate-900 dark:text-slate-100 font-tamil">
                            {ex.workTa}
                          </p>
                        )}
                        {(lang === 'bilingual' || lang === 'en') && (
                          <p className="text-sm text-slate-600 dark:text-slate-300">
                            {ex.workEn}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  1-Minute Summary
                </h2>
                {(lang === 'bilingual' || lang === 'ta') && (
                  <p className="text-sm text-slate-800 dark:text-slate-200 font-tamil">
                    {activeLesson.shortSummaryTa}
                  </p>
                )}
                {(lang === 'bilingual' || lang === 'en') && (
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {activeLesson.shortSummaryEn}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: QUICK CHECK QUIZ */}
          {lessonStep === 3 && (
            <div className="space-y-6 max-w-3xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Quick Lesson Check
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Wrong answers are automatically added to My Mistakes for later revision.
                  </p>
                </div>
                {lessonQuizSubmitted && (
                  <span className="text-sm font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                    Score: {lessonScore} / {fallbackQuestions.length}
                  </span>
                )}
              </div>

              <div className="space-y-6">
                {fallbackQuestions.map((q, qIdx) => {
                  const chosen = lessonResponses[q.id];
                  return (
                    <div
                      key={q.id}
                      className="pb-6 border-b border-slate-200 dark:border-slate-800 last:border-0 space-y-3"
                    >
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span>Question {qIdx + 1}</span>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {q.sourceType === 'PYQ_VERIFIED'
                            ? `Official PYQ ${q.examYear || ''}`
                            : q.sourceName}
                        </span>
                      </div>

                      {(lang === 'bilingual' || lang === 'ta') && (
                        <p className="text-[15px] font-semibold text-slate-900 dark:text-white font-tamil">
                          {q.questionTa}
                        </p>
                      )}
                      {(lang === 'bilingual' || lang === 'en') && (
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {q.questionEn}
                        </p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {[0, 1, 2, 3].map((optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect = q.correctOptionIndex === optIdx;
                          let style =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800';
                          if (lessonQuizSubmitted) {
                            if (isCorrect) {
                              style =
                                'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                            } else if (isSelected && !isCorrect) {
                              style =
                                'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                            }
                          } else if (isSelected) {
                            style =
                              'border-blue-900 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/50 text-blue-950 dark:text-blue-100 font-semibold';
                          }

                          const optLabel =
                            lang === 'ta'
                              ? q.optionsTa[optIdx]
                              : lang === 'en'
                              ? q.optionsEn[optIdx]
                              : q.optionsTa[optIdx] === q.optionsEn[optIdx]
                              ? q.optionsTa[optIdx]
                              : `${q.optionsTa[optIdx]} / ${q.optionsEn[optIdx]}`;

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={lessonQuizSubmitted}
                              onClick={() =>
                                setLessonResponses((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`text-left rounded-lg border px-3.5 py-2.5 text-sm transition-colors flex items-start gap-2.5 ${style}`}
                            >
                              <span className="font-mono-tabular text-xs font-bold mt-0.5 shrink-0">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <span className="font-tamil">{optLabel}</span>
                            </button>
                          );
                        })}
                      </div>

                      {lessonQuizSubmitted && (
                        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3.5 text-xs space-y-1 text-slate-700 dark:text-slate-200">
                          {(lang === 'bilingual' || lang === 'ta') && (
                            <p className="font-tamil">
                              <strong>விளக்கம்:</strong> {q.explanationTa}
                            </p>
                          )}
                          {(lang === 'bilingual' || lang === 'en') && (
                            <p>
                              <strong>Explanation:</strong> {q.explanationEn}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                {!lessonQuizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleFinishLessonQuiz}
                    className="rounded-lg bg-blue-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
                  >
                    Check Answers
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setLessonResponses({});
                      setLessonQuizSubmitted(false);
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Retry Quiz
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: INLINE CONTEXT-AWARE STUDY COACH */}
          {lessonStep === 4 && (
            <div className="space-y-5 max-w-3xl">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Syllabus Study Coach
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ask for simpler Tamil explanations, memory tricks, or extra practice questions on{' '}
                  {activeLesson.titleEn}.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Explain in Simple Tamil', prompt: `Explain ${activeLesson.titleEn} in simple Tamil for a beginner.` },
                  { label: 'Give Memory Tricks', prompt: `Give memory tricks for ${activeLesson.titleEn}.` },
                  { label: '5 Practice MCQs', prompt: `Generate 5 practice MCQs for ${activeLesson.titleEn}.` },
                  { label: 'English Summary', prompt: `Give a short English revision summary of ${activeLesson.titleEn}.` },
                ].map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    disabled={isTutorSending}
                    onClick={() => handleQuickCoach(q.prompt)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
                  >
                    {q.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {chatHistory.slice(-6).map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-lg p-4 text-sm whitespace-pre-wrap leading-relaxed font-tamil ${
                      msg.role === 'user'
                        ? 'bg-blue-900 text-white ml-8'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 mr-4'
                    }`}
                  >
                    {msg.content}
                  </div>
                ))}
              </div>

              <form onSubmit={handleCoachFormSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={coachInput}
                  onChange={(e) => setCoachInput(e.target.value)}
                  placeholder="Ask a doubt in Tamil or English..."
                  className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-900"
                />
                <button
                  type="submit"
                  disabled={isTutorSending || !coachInput.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isTutorSending ? 'Thinking...' : 'Ask'}</span>
                </button>
              </form>
            </div>
          )}

          {/* Lesson Step Navigation & Completion Footer */}
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {lessonStep > 1 && (
                <button
                  type="button"
                  onClick={() => setLessonStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
              )}
              {lessonStep < 4 && (
                <button
                  type="button"
                  onClick={() => setLessonStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleMarkComplete}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition-colors ${
                isCompleted
                  ? 'bg-emerald-700 text-white hover:bg-emerald-600'
                  : 'bg-blue-900 text-white hover:bg-blue-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCompleted ? 'Completed' : 'Mark Complete & Continue'}</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ==================== MAIN ZERO-TO-PRO GUIDED ROADMAP ====================
  return (
    <div className="space-y-8">
      {/* 1. SINGLE DOMINANT FOCAL ANCHOR: Current Stage & Next Step */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{currentStage.stageLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {completedStepsCount} of {allSteps.length} steps complete ({overallProgressPct}%)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
              {lang === 'ta'
                ? 'பூஜ்யத்திலிருந்து வெற்றிக்கு — உங்கள் தினசரி வழித்தடம்'
                : 'Zero to Pro — Your Guided TNPSC Group 4 Path'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Welcome, {userName.split('(')[0].trim()}. Follow one step at a time—mistakes,
              spaced revisions, and exam news appear automatically when you need them.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenPracticeTest}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Target className="w-4 h-4" />
              <span>TNPSC Group 4 Practice Test</span>
            </button>

            <button
              type="button"
              onClick={() => handleLaunchStep(nextStep)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                {completedStepsCount === 0 ? 'Start Level 1' : 'Continue Next Step'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Progress Track */}
        <div className="space-y-2">
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-900 dark:bg-blue-500 transition-all duration-300"
              style={{ width: `${overallProgressPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Next up: {lang === 'ta' ? nextStep.titleTa : nextStep.titleEn}</span>
            <button
              type="button"
              onClick={() => setShowSyllabusDrawer(true)}
              className="font-semibold text-blue-900 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Browse all 14 official syllabus units
            </button>
          </div>
        </div>
      </section>

      {/* 2. CONTEXTUAL AUTO-PROMPTS (Only appear when actionable — zero clutter) */}
      {(unresolvedMistakes.length > 0 || dueRevisions.length > 0) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {unresolvedMistakes.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Auto-Captured Mistakes</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Fix {unresolvedMistakes.length} mistake
                  {unresolvedMistakes.length > 1 ? 's' : ''} before advancing
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('practice', 'mistakes')}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Review Now
              </button>
            </div>
          )}

          {dueRevisions.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900 dark:text-blue-400">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Spaced Revision Due</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {dueRevisions.length} topic{dueRevisions.length > 1 ? 's' : ''} ready for a 2-minute recap
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickRevision((v) => !v)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                {showQuickRevision ? 'Hide' : 'Quick Recap'}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Expandable Inline Quick Spaced Revision Panel */}
      {showQuickRevision && dueRevisions.length > 0 && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Quick Spaced Revision Check (1 · 3 · 7 · 14 · 30 Day Memory System)
            </h2>
            <button
              type="button"
              onClick={() => setShowQuickRevision(false)}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {dueRevisions.map((rev) => (
              <div
                key={rev.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white font-tamil">
                    {lang === 'ta' ? rev.titleTa : rev.titleEn}
                  </p>
                  <p className="text-xs text-slate-500 font-mono-tabular">
                    Stage {rev.stage} · Next due {rev.nextReviewDate} · Mastery {rev.masteryScore}%
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'again', label: 'Again' },
                      { id: 'hard', label: 'Hard' },
                      { id: 'good', label: 'Good' },
                      { id: 'easy', label: 'Easy' },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => onReviewRevision(rev.id, btn.id)}
                      className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. FIVE-STAGE ZERO-TO-PRO VERTICAL ROADMAP */}
      <div className="space-y-6">
        {roadmapLevels.map((lvl) => {
          const doneInLevel = lvl.steps.filter((s) => s.completed).length;
          const levelComplete = doneInLevel === lvl.steps.length && lvl.steps.length > 0;

          return (
            <section
              key={lvl.level}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
            >
              {/* Level Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-blue-900 dark:text-blue-400">
                      {lvl.stageLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {doneInLevel}/{lvl.steps.length} complete
                    </span>
                    {levelComplete && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                          Completed
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white font-tamil">
                    {lang === 'ta'
                      ? lvl.titleTa
                      : lang === 'en'
                      ? lvl.titleEn
                      : `${lvl.titleEn} — ${lvl.titleTa}`}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{lvl.summary}</p>
                </div>
              </div>

              {/* Ordered Steps List */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {lvl.steps.map((step) => {
                  const isNextRecommended = step.id === nextStep.id;

                  return (
                    <div key={step.id} className="py-4 first:pt-1 last:pb-1 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="mt-0.5 shrink-0">
                            {step.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Circle
                                className={`w-5 h-5 ${
                                  isNextRecommended
                                    ? 'text-blue-900 dark:text-blue-400'
                                    : 'text-slate-300 dark:text-slate-600'
                                }`}
                              />
                            )}
                          </div>

                          <div className="space-y-1 min-w-0">
                            {(lang === 'bilingual' || lang === 'ta') && (
                              <p className="text-sm font-semibold text-slate-900 dark:text-white font-tamil">
                                {step.titleTa}
                              </p>
                            )}
                            {(lang === 'bilingual' || lang === 'en') && (
                              <p
                                className={`${
                                  lang === 'en'
                                    ? 'text-sm font-semibold text-slate-900 dark:text-white'
                                    : 'text-xs text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {step.titleEn}
                              </p>
                            )}
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                              {step.meta}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleLaunchStep(step)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            isNextRecommended
                              ? 'bg-blue-900 text-white hover:bg-blue-800'
                              : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {step.type === 'lesson' && <BookOpen className="w-3.5 h-3.5" />}
                          {step.type === 'pyq' && <Target className="w-3.5 h-3.5" />}
                          {step.type === 'news' && <Newspaper className="w-3.5 h-3.5" />}
                          {(step.type === 'mock25' || step.type === 'mock200') && (
                            <FileCheck2 className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {step.type === 'blueprint'
                              ? showBlueprint
                                ? 'Hide Pattern'
                                : 'View Pattern'
                              : step.type === 'news'
                              ? showCurrentAffairs
                                ? 'Hide Brief'
                                : 'Read Brief'
                              : step.completed
                              ? 'Review'
                              : isNextRecommended
                              ? 'Start Now'
                              : 'Open'}
                          </span>
                        </button>
                      </div>

                      {/* Inline Exam Pattern Drawer (Step 1.1) */}
                      {step.type === 'blueprint' && showBlueprint && (
                        <div className="ml-8 rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3 text-xs text-slate-700 dark:text-slate-200">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Official TNPSC Group 4 Examination Scheme (3 Hours · 200 Questions · 300 Marks · Zero Negative Marks)
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono-tabular">
                            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
                              <p className="font-sans font-semibold text-slate-900 dark:text-white">
                                Part A · General Tamil
                              </p>
                              <p className="mt-1 text-slate-600 dark:text-slate-300">
                                100 Qs · 150 Marks · 40% min pass
                              </p>
                            </div>
                            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
                              <p className="font-sans font-semibold text-slate-900 dark:text-white">
                                Part B · General Studies
                              </p>
                              <p className="mt-1 text-slate-600 dark:text-slate-300">
                                75 Qs · 112.5 Marks · 6 Units
                              </p>
                            </div>
                            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
                              <p className="font-sans font-semibold text-slate-900 dark:text-white">
                                Part B · Aptitude
                              </p>
                              <p className="mt-1 text-slate-600 dark:text-slate-300">
                                25 Qs · 37.5 Marks · 14 Topics
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Inline Verified Current Affairs Drawer (Step 4.2) */}
                      {step.type === 'news' && showCurrentAffairs && (
                        <div className="ml-0 sm:ml-8 rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white">
                              Verified Current Affairs with Dated Official Sources
                            </span>
                            <button
                              type="button"
                              onClick={() => downloadCurrentAffairsDigestPdf(currentAffairs)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 dark:text-blue-400 hover:underline"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download PDF Digest</span>
                            </button>
                          </div>
                          <div className="divide-y divide-slate-200 dark:divide-slate-700">
                            {currentAffairs.map((ca) => (
                              <article key={ca.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                  <span>{ca.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-tabular">{ca.publicationDate}</span>
                                  <span aria-hidden="true">·</span>
                                  <a
                                    href={ca.sourceLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-blue-900 dark:text-blue-400 hover:underline"
                                  >
                                    <span>{ca.sourceName}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                                {(lang === 'bilingual' || lang === 'ta') && (
                                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white font-tamil">
                                    {ca.titleTa}
                                  </h3>
                                )}
                                {(lang === 'bilingual' || lang === 'en') && (
                                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                    {ca.titleEn}
                                  </p>
                                )}
                                <p className="text-xs text-slate-600 dark:text-slate-400">
                                  {lang === 'ta' ? ca.summaryTa : ca.summaryEn}
                                </p>
                              </article>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* 4. OPTIONAL OFFICIAL SYLLABUS DRAWER MODAL */}
      {showSyllabusDrawer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="syllabus-modal-title"
        >
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2
                  id="syllabus-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Official TNPSC Group 4 Syllabus (14 Units)
                </h2>
                <p className="text-xs text-slate-500">
                  General Tamil (7 Units) · General Studies (6 Units) · Aptitude (14 Topics)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSyllabusDrawer(false)}
                aria-label="Close syllabus explorer"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {syllabusUnits.map((unit) => {
                const linkedLessonId = unit.chapters[0]?.lessonIds[0];
                return (
                  <div
                    key={unit.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs text-slate-500 font-mono-tabular">
                        {unit.subject} · ~{unit.weightageQuestions} Questions
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white font-tamil">
                        {lang === 'ta'
                          ? unit.titleTa
                          : lang === 'en'
                          ? unit.titleEn
                          : `${unit.titleEn} · ${unit.titleTa}`}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {lang === 'ta' ? unit.descriptionTa : unit.descriptionEn}
                      </p>
                    </div>
                    {linkedLessonId && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowSyllabusDrawer(false);
                          setLessonStep(1);
                          onOpenLesson(linkedLessonId);
                        }}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-blue-900 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                      >
                        Study Unit
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
