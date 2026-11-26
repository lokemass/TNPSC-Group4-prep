import React from 'react';
import {
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  FileCheck2,
  Flame,
  Calendar,
  AlertTriangle,
  Newspaper,
  ArrowRight,
  Target,
  TrendingUp,
  RotateCcw,
} from 'lucide-react';
import type {
  LanguageMode,
  MistakeEntry,
  RevisionScheduleItem,
  StudyTaskItem,
} from '../utils/examEngine';
import { calculateDailyStudyAllocation } from '../utils/examEngine';
import type { LessonRecord, SyllabusUnit } from '../data/tnpscSeedData';

export type AppSection =
  | 'dashboard'
  | 'syllabus'
  | 'lesson'
  | 'tutor'
  | 'practice'
  | 'pyq'
  | 'mock'
  | 'mistakes'
  | 'planner'
  | 'revision'
  | 'current-affairs'
  | 'analytics'
  | 'admin';

interface StudentDashboardProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'student' | 'admin';
    languagePreference: LanguageMode;
    dailyTargetHours: number;
    targetExamDate: string;
    planDurationDays: 30 | 60 | 90;
    streakDays: number;
    totalStudyMinutes: number;
    isDemoAccount?: boolean;
  };
  lang: LanguageMode;
  lessons: LessonRecord[];
  syllabusUnits: SyllabusUnit[];
  completedLessonIds: string[];
  lastVisitedLessonId: string;
  mistakes: MistakeEntry[];
  revisions: RevisionScheduleItem[];
  studyTasks: StudyTaskItem[];
  quizAttempts: Array<{
    id: string;
    title: string;
    subject: string;
    totalQuestions: number;
    correctCount: number;
    accuracyPercentage: number;
    completedAt: string;
  }>;
  mockAttempts: Array<{
    id: string;
    mode: string;
    totalMarks: number;
    maxMarks: number;
    accuracyPercentage: number;
    completedAt: string;
  }>;
  onNavigate: (section: AppSection, lessonId?: string) => void;
  onToggleStudyTask: (taskId: string) => void;
}

export const StudentDashboardView: React.FC<StudentDashboardProps> = ({
  user,
  lang,
  lessons,
  completedLessonIds,
  lastVisitedLessonId,
  mistakes,
  revisions,
  studyTasks,
  quizAttempts,
  mockAttempts,
  onNavigate,
  onToggleStudyTask,
}) => {
  const totalLessons = lessons.filter((l) => l.published).length;
  const completedCount = completedLessonIds.length;
  const remainingCount = Math.max(0, totalLessons - completedCount);
  const syllabusCompletionPct =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const totalStudyHours = (user.totalStudyMinutes / 60).toFixed(1);
  const lastMock = mockAttempts[0];
  const activeMistakes = mistakes.filter((m) => !m.resolved);

  // Days until exam calculation
  const nowMs = new Date('2026-11-01T00:00:00Z').getTime();
  const examMs = new Date(`${user.targetExamDate}T00:00:00Z`).getTime();
  const daysToExam = Math.max(1, Math.ceil((examMs - nowMs) / (1000 * 60 * 60 * 24)));

  const allocation = calculateDailyStudyAllocation(user.dailyTargetHours);
  const lastLesson =
    lessons.find((l) => l.id === lastVisitedLessonId) || lessons[0];

  const t = (ta: string, en: string) => {
    if (lang === 'ta') return ta;
    if (lang === 'en') return en;
    return `${ta} · ${en}`;
  };

  const quickCards: Array<{
    id: AppSection;
    titleTa: string;
    titleEn: string;
    descTa: string;
    descEn: string;
    meta: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'lesson',
      titleTa: 'கற்றலைத் தொடர்க',
      titleEn: 'Continue Learning',
      descTa: lastLesson ? lastLesson.titleTa : 'பாடத்தைத் தொடங்குக',
      descEn: lastLesson ? lastLesson.titleEn : 'Resume structured syllabus lesson',
      meta: `${completedCount}/${totalLessons} Lessons Done`,
      icon: <BookOpen className="w-5 h-5 text-blue-800 dark:text-blue-400" />,
    },
    {
      id: 'tutor',
      titleTa: 'AI தமிழ்ப் பயிற்சியாளர்',
      titleEn: 'AI Tamil Tutor',
      descTa: 'பாடச் சந்தேகங்களை எளிய தமிழில் கேளுங்கள்',
      descEn: 'Ask doubts & generate bilingual notes with Gemini',
      meta: 'Gemini Server-Side Coach',
      icon: <Bot className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />,
    },
    {
      id: 'practice',
      titleTa: 'தினசரி வினாடி வினா',
      titleEn: 'Daily MCQ Quiz',
      descTa: 'பாடம் மற்றும் அலகு வாரியான பயிற்சி வினாக்கள்',
      descEn: 'Topic-wise & difficulty-graded practice MCQs',
      meta: 'Instant Explanations',
      icon: <CheckCircle2 className="w-5 h-5 text-blue-800 dark:text-blue-400" />,
    },
    {
      id: 'mock',
      titleTa: 'முழு மாதிரித் தேர்வு (OMR)',
      titleEn: 'Full OMR Mock Test',
      descTa: '200 வினாக்கள் · 300 மதிப்பெண்கள் · 3 மணி நேரம்',
      descEn: '200 Qs · 300 Marks · 180 Mins OMR Simulator',
      meta: 'Official Group 4 Pattern',
      icon: <FileCheck2 className="w-5 h-5 text-indigo-700 dark:text-indigo-400" />,
    },
    {
      id: 'pyq',
      titleTa: 'முந்தைய ஆண்டு வினாத்தாள்கள்',
      titleEn: 'Previous-Year Questions',
      descTa: 'சரிபார்க்கப்பட்ட அதிகாரப்பூர்வ TNPSC வினாக்கள்',
      descEn: 'Verified official TNPSC PYQs with answer keys',
      meta: '2018 – 2022 Verified',
      icon: <Target className="w-5 h-5 text-blue-800 dark:text-blue-400" />,
    },
    {
      id: 'mistakes',
      titleTa: 'தவறுக் குறிப்பேடு',
      titleEn: 'Mistake Notebook',
      descTa: 'தவறாகப் பதிலளித்த வினாக்களை மீண்டும் பயிற்சி செய்க',
      descEn: 'Auto-saved wrong answers & custom retry quizzes',
      meta: `${activeMistakes.length} Active Mistakes`,
      icon: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    },
    {
      id: 'current-affairs',
      titleTa: 'நடப்பு நிகழ்வுகள்',
      titleEn: 'Current Affairs',
      descTa: 'ஆதாரத்துடன் கூடிய தமிழ்நாடு & இந்திய நிகழ்வுகள்',
      descEn: 'Dated, source-verified TN & National updates',
      meta: 'PDF Notes Ready',
      icon: <Newspaper className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />,
    },
    {
      id: 'planner',
      titleTa: 'படிப்புத் திட்டமிடுபவர்',
      titleEn: 'Smart Study Planner',
      descTa: '30/60/90 நாள் திட்டம் & இடைவெளித் திருப்புதல்',
      descEn: 'Adaptive timetable & spaced repetition engine',
      meta: `${user.dailyTargetHours}h / Day Target`,
      icon: <Calendar className="w-5 h-5 text-blue-800 dark:text-blue-400" />,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome & Target Header Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>TNPSC Group 4 Examination Target</span>
              <span aria-hidden="true">·</span>
              <span>200 Questions / 300 Marks</span>
              {user.isDemoAccount && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-amber-700 dark:text-amber-400">
                    Demo Student Profile (Sample Seed Records Active)
                  </span>
                </>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-tamil">
              {lang === 'en' ? `Welcome back, ${user.name}!` : `வணக்கம், ${user.name}!`}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl font-tamil">
              {lang === 'ta'
                ? 'திறம்படக் கற்போம். தினமும் பயிற்சி செய்வோம். டி.என்.பி.எஸ்.சி குரூப் 4 தேர்வில் வெற்றி பெறுவோம்.'
                : lang === 'en'
                ? 'Learn Smart. Practise Daily. Crack TNPSC Group 4 with verified study modules and systematic revision.'
                : 'திறம்படக் கற்போம். தினமும் பயிற்சி செய்வோம் · Learn Smart. Practise Daily. Crack TNPSC Group 4.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('lesson', lastLesson?.id)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              <span>{t('பாடத்தைத் தொடர்க', 'Resume Lesson')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mock')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              <span>{t('OMR மாதிரித் தேர்வு', 'Take OMR Mock Test')}</span>
            </button>
          </div>
        </div>

        {/* 6 Core Telemetry Metrics Row */}
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('தேர்வுக்கு உள்ள நாட்கள்', 'Exam Countdown')}
            </p>
            <p className="mt-1 text-xl font-bold font-mono-tabular text-slate-900 dark:text-white">
              {daysToExam} Days
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Target: {user.targetExamDate}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('பாடத்திட்ட நிறைவு', 'Syllabus Completion')}
            </p>
            <p className="mt-1 text-xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
              {syllabusCompletionPct}%
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {completedCount} Completed · {remainingCount} Left
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('மொத்த படிப்பு நேரம்', 'Total Study Hours')}
            </p>
            <p className="mt-1 text-xl font-bold font-mono-tabular text-slate-900 dark:text-white">
              {totalStudyHours} hrs
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Daily Plan: {user.dailyTargetHours}h/day
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('தொடர் கற்றல் நாட்கள்', 'Learning Streak')}
            </p>
            <p className="mt-1 text-xl font-bold font-mono-tabular text-slate-900 dark:text-white flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>{user.streakDays} Days</span>
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400">
              Consistent Daily Prep
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('கடைசி மாதிரித் தேர்வு', 'Last Mock Score')}
            </p>
            <p className="mt-1 text-xl font-bold font-mono-tabular text-blue-900 dark:text-blue-400">
              {lastMock ? `${lastMock.totalMarks} / ${lastMock.maxMarks}` : 'Not Taken'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lastMock ? `${lastMock.accuracyPercentage}% Accuracy` : '300-Mark Scheme'}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('தவறுக் குறிப்பேடு', 'Mistake Notebook')}
            </p>
            <p className="mt-1 text-xl font-bold font-mono-tabular text-amber-700 dark:text-amber-400">
              {activeMistakes.length} Items
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {revisions.length} Scheduled Revisions
            </p>
          </div>
        </div>
      </section>

      {/* 8 Quick-Access Cards */}
      <section aria-labelledby="quick-access-heading">
        <div className="flex items-center justify-between mb-4">
          <h2
            id="quick-access-heading"
            className="text-lg font-bold text-slate-900 dark:text-white font-tamil"
          >
            {t('விரைவு அணுகல் மையங்கள்', 'Quick-Access Study Modules')}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            8 Integrated Preparation Engines
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                card.id === 'lesson'
                  ? onNavigate('lesson', lastLesson?.id)
                  : onNavigate(card.id)
              }
              className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-800 dark:hover:border-blue-500 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                    {card.icon}
                  </div>
                  <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                    {card.meta}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-900 dark:group-hover:text-blue-400 transition-colors font-tamil">
                  {t(card.titleTa, card.titleEn)}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 font-tamil">
                  {t(card.descTa, card.descEn)}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-blue-900 dark:text-blue-400">
                <span>Open Module</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Main Split Grid: Daily Study Plan & Subject Performance + Weak/Strong Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Study Plan & Checklist (7 cols) */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-tamil">
                  {t('இன்றைய படிப்புத் திட்டம்', 'Today’s Structured Study Plan')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {allocation.totalMinutes} mins daily target · GS {allocation.generalStudiesMinutes}m · Tamil {allocation.generalTamilMinutes}m · Aptitude {allocation.aptitudeMinutes}m · MCQ {allocation.mcqPracticeMinutes}m
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="text-xs font-semibold text-blue-900 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Customize Timetable →
              </button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {studyTasks.slice(0, 6).map((task) => (
                <div
                  key={task.id}
                  className="py-3 flex items-start justify-between gap-4"
                >
                  <label className="flex items-start gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleStudyTask(task.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-900 focus:ring-blue-800"
                    />
                    <div>
                      <p
                        className={`text-sm font-medium font-tamil ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {t(task.titleTa, task.titleEn)}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{task.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{task.durationMinutes} mins</span>
                        <span aria-hidden="true">·</span>
                        <span>Date: {task.scheduledDate}</span>
                        {task.rescheduledCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 dark:text-amber-400">
                              Rearranged ({task.rescheduledCount}x)
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </label>

                  {task.lessonId && (
                    <button
                      type="button"
                      onClick={() => onNavigate('lesson', task.lessonId)}
                      className="px-2.5 py-1 text-xs font-medium text-blue-900 dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors shrink-0"
                    >
                      Study
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>
              Completed {studyTasks.filter((t) => t.completed).length} of {studyTasks.length} scheduled tasks
            </span>
            <button
              type="button"
              onClick={() => onNavigate('revision')}
              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Open Spaced Repetition Queue ({revisions.length}) →
            </button>
          </div>
        </section>

        {/* Subject-Wise Performance, Weak & Strong Topics (5 cols) */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white font-tamil">
                {t('பாடம் வாரியான செயல்திறன்', 'Subject-Wise Exam Weightage & Readiness')}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="text-xs font-semibold text-blue-900 dark:text-blue-400 hover:underline"
              >
                Full Analytics →
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    General Tamil (பொதுத்தமிழ் · 100 Qs / 150 Marks)
                  </span>
                  <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                    86% Accuracy
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-blue-900 dark:bg-blue-500 rounded-full" style={{ width: '86%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    General Studies (பொது அறிவு · 75 Qs / 112.5 Marks)
                  </span>
                  <span className="font-mono-tabular font-semibold text-blue-800 dark:text-blue-400">
                    78% Accuracy
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: '78%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Aptitude & Mental Ability (திறனறிவு · 25 Qs / 37.5 Marks)
                  </span>
                  <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                    88% Accuracy
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: '88%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-xs font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{t('கவனம் தேவைப்படும் தலைப்புகள்', 'Weak Topics (Needs Revision)')}</span>
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {activeMistakes.length > 0 ? (
                  activeMistakes.slice(0, 3).map((m) => (
                    <li key={m.id} className="flex items-center justify-between gap-2">
                      <span className="truncate font-tamil">{m.topic}</span>
                      <span className="font-mono-tabular text-amber-700 dark:text-amber-400 shrink-0">
                        {m.mistakeCount}x mistake
                      </span>
                    </li>
                  ))
                ) : (
                  <li>அளபெடை வகைகள் · Constitutional Writs</li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{t('வலுவான தலைப்புகள்', 'Strong Topics (Mastered)')}</span>
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 font-tamil">
                <li>முதலெழுத்துக்கள் (Primary Letters 30)</li>
                <li>HCF & LCM · Simple Interest</li>
                <li>Fundamental Rights (Art 14–18)</li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Row: Upcoming Revision Tasks & Recent Quiz History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-tamil">
              <RotateCcw className="w-4 h-4 text-blue-800 dark:text-blue-400" />
              <span>{t('வரவிருக்கும் திருப்புதல் பணிகள்', 'Upcoming Spaced Repetition Tasks')}</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('revision')}
              className="text-xs font-semibold text-blue-900 dark:text-blue-400 hover:underline"
            >
              Review All →
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {revisions.slice(0, 4).map((rev) => (
              <div key={rev.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 font-tamil">
                    {t(rev.titleTa, rev.titleEn)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Stage {rev.stage}/5 ({rev.intervalDays}-Day Interval) · Due: {rev.nextReviewDate} · Mastery: {rev.masteryScore}%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('revision')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
                >
                  Revise
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-tamil">
              <Clock className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>{t('சமீபத்திய தேர்வு வரலாறு', 'Recent Quiz & Practice History')}</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="text-xs font-semibold text-blue-900 dark:text-blue-400 hover:underline"
            >
              New Quiz →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="pb-2 font-medium">Quiz Title</th>
                  <th className="pb-2 font-medium">Subject</th>
                  <th className="pb-2 font-medium text-right">Score</th>
                  <th className="pb-2 font-medium text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {quizAttempts.slice(0, 5).map((qa) => (
                  <tr key={qa.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100 font-tamil">
                      {qa.title}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400">
                      {qa.subject}
                    </td>
                    <td className="py-2.5 text-right font-mono-tabular text-slate-800 dark:text-slate-200">
                      {qa.correctCount}/{qa.totalQuestions}
                    </td>
                    <td className="py-2.5 text-right font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                      {qa.accuracyPercentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
