import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  RotateCcw,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import {
  calculateDailyStudyAllocation,
  REVISION_INTERVAL_DAYS,
  type LanguageMode,
  type RevisionScheduleItem,
  type StudyTaskItem,
} from '../utils/examEngine';
import type { AppSection } from './StudentDashboardView';

interface StudyPlannerAndRevisionViewProps {
  mode: 'planner' | 'revision';
  lang: LanguageMode;
  dailyTargetHours: number;
  targetExamDate: string;
  planDurationDays: 30 | 60 | 90;
  studyTasks: StudyTaskItem[];
  revisions: RevisionScheduleItem[];
  onUpdatePlanConfig: (config: {
    dailyTargetHours: number;
    targetExamDate: string;
    planDurationDays: 30 | 60 | 90;
  }) => Promise<void>;
  onToggleTask: (taskId: string) => Promise<void>;
  onAddStudyTask: (task: {
    titleTa: string;
    titleEn: string;
    category: 'GS' | 'TAMIL' | 'APTITUDE' | 'MCQ' | 'REVISION' | 'CA';
    durationMinutes: number;
    scheduledDate: string;
  }) => Promise<void>;
  onRearrangeMissedDays: () => Promise<void>;
  onReviewItem: (
    revId: string,
    rating: 'again' | 'hard' | 'good' | 'easy'
  ) => Promise<void>;
  onNavigate: (section: AppSection, lessonId?: string) => void;
}

export const StudyPlannerAndRevisionView: React.FC<
  StudyPlannerAndRevisionViewProps
> = ({
  mode,
  lang,
  dailyTargetHours,
  targetExamDate,
  planDurationDays,
  studyTasks,
  revisions,
  onUpdatePlanConfig,
  onToggleTask,
  onAddStudyTask,
  onRearrangeMissedDays,
  onReviewItem,
  onNavigate,
}) => {
  const [hoursInput, setHoursInput] = useState(dailyTargetHours);
  const [examDateInput, setExamDateInput] = useState(targetExamDate);
  const [durationInput, setDurationInput] = useState<30 | 60 | 90>(planDurationDays);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<
    'GS' | 'TAMIL' | 'APTITUDE' | 'MCQ' | 'REVISION' | 'CA'
  >('GS');
  const [newTaskMinutes, setNewTaskMinutes] = useState(30);
  const [rearrangedBanner, setRearrangedBanner] = useState(false);

  const t = (ta: string, en: string) => {
    if (lang === 'ta') return ta;
    if (lang === 'en') return en;
    return `${ta} · ${en}`;
  };

  const allocation = calculateDailyStudyAllocation(hoursInput);
  const overdueTasksCount = studyTasks.filter(
    (task) => !task.completed && task.scheduledDate < '2026-11-01'
  ).length;

  // ==================== SPACED REPETITION ENGINE VIEW ====================
  if (mode === 'revision') {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-900 dark:text-blue-400">
                <RotateCcw className="w-4 h-4" />
                <span>Adaptive Spaced Repetition System (1 · 3 · 7 · 14 · 30 Days)</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-tamil">
                {t(
                  'இடைவெளித் திருப்புதல் மையம் (Spaced Repetition Engine)',
                  'Spaced Repetition Revision Engine'
                )}
              </h1>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Completed lessons, difficult concepts, and mistake notebook items are automatically scheduled at 1, 3, 7, 14, and 30-day intervals. Rate your recall to adapt the next review date.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 self-start"
            >
              Switch to Daily Study Planner →
            </button>
          </div>

          {/* 5-Stage Interval Reference Bar */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-5 gap-3">
            {REVISION_INTERVAL_DAYS.map((days, idx) => (
              <div
                key={days}
                className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3 text-xs"
              >
                <span className="text-slate-500 dark:text-slate-400">
                  Revision Stage {idx + 1}
                </span>
                <p className="mt-0.5 font-mono-tabular font-bold text-slate-900 dark:text-white">
                  +{days} {days === 1 ? 'Day' : 'Days'} Later
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Revision Queue Cards */}
        <div className="space-y-4">
          {revisions.map((rev) => (
            <article
              key={rev.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                  <span className="font-bold text-blue-900 dark:text-blue-400">
                    {rev.subject}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Type: {rev.targetType.toUpperCase()}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Stage {rev.stage}/5 ({rev.intervalDays}d Interval)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Next Review: {rev.nextReviewDate}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    Mastery: {rev.masteryScore}%
                  </span>
                </div>

                <h2 className="text-base font-bold text-slate-900 dark:text-white font-tamil">
                  {t(rev.titleTa, rev.titleEn)}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onReviewItem(rev.id, 'again')}
                  className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-1.5 text-xs font-semibold text-red-800 dark:text-red-300 hover:bg-red-100"
                >
                  Forgot (Reset to 1d)
                </button>
                <button
                  type="button"
                  onClick={() => onReviewItem(rev.id, 'hard')}
                  className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100"
                >
                  Hard (Same Stage)
                </button>
                <button
                  type="button"
                  onClick={() => onReviewItem(rev.id, 'good')}
                  className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100"
                >
                  Good (Next Stage)
                </button>
                <button
                  type="button"
                  onClick={() => onReviewItem(rev.id, 'easy')}
                  className="rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Easy (+2 Stages)
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // ==================== SMART STUDY PLANNER VIEW ====================
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-900 dark:text-blue-400">
              <Calendar className="w-4 h-4" />
              <span>Personalised TNPSC Group 4 Study Planner (30 / 60 / 90 Days)</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-tamil">
              {t('புத்திசாலிப் படிப்புத் திட்டமிடுபவர்', 'Smart Study Planner & Timetable')}
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Automatically adapts your daily study blocks and rearranges missed study days across remaining preparation time without dropping unfinished lessons.
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await onRearrangeMissedDays();
              setRearrangedBanner(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-500 transition-colors whitespace-nowrap self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              Rearrange Missed Study Days ({overdueTasksCount} Pending Overdue)
            </span>
          </button>
        </div>

        {rearrangedBanner && (
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/50 p-3.5 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
            <span>
              All overdue unfinished lessons have been redistributed across your remaining preparation days without removing any topic.
            </span>
            <button
              type="button"
              onClick={() => setRearrangedBanner(false)}
              className="font-bold underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Configuration Controls */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdatePlanConfig({
              dailyTargetHours: hoursInput,
              targetExamDate: examDateInput,
              planDurationDays: durationInput,
            });
          }}
          className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label
              htmlFor="plan-duration"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Study Plan Horizon
            </label>
            <select
              id="plan-duration"
              value={durationInput}
              onChange={(e) => setDurationInput(Number(e.target.value) as 30 | 60 | 90)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value={30}>30-Day Crash Plan</option>
              <option value={60}>60-Day Structured Plan</option>
              <option value={90}>90-Day Comprehensive Beginner Plan</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="daily-hours"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Daily Study Hours ({hoursInput} hrs = {allocation.totalMinutes} mins)
            </label>
            <input
              id="daily-hours"
              type="number"
              step="0.5"
              min="1"
              max="12"
              value={hoursInput}
              onChange={(e) => setHoursInput(Number(e.target.value) || 2)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white font-mono-tabular"
            />
          </div>

          <div>
            <label
              htmlFor="target-exam-date"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Target Examination Date
            </label>
            <input
              id="target-exam-date"
              type="date"
              value={examDateInput}
              onChange={(e) => setExamDateInput(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white font-mono-tabular"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
          >
            Update Study Plan
          </button>
        </form>

        {/* Daily Time Allocation Breakdown (Default 120 mins: 30 GS, 25 Tamil, 25 Aptitude, 20 MCQ, 10 Revision, 10 CA) */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3">
            Daily Timetable Allocation ({allocation.totalMinutes} Minutes Total):
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono-tabular">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3">
              <span className="text-slate-500">General Studies</span>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                {allocation.generalStudiesMinutes} mins
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3">
              <span className="text-slate-500">General Tamil</span>
              <p className="mt-0.5 text-sm font-bold text-blue-900 dark:text-blue-400">
                {allocation.generalTamilMinutes} mins
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3">
              <span className="text-slate-500">Aptitude</span>
              <p className="mt-0.5 text-sm font-bold text-indigo-700 dark:text-indigo-400">
                {allocation.aptitudeMinutes} mins
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3">
              <span className="text-slate-500">MCQ Practice</span>
              <p className="mt-0.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                {allocation.mcqPracticeMinutes} mins
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3">
              <span className="text-slate-500">Spaced Revision</span>
              <p className="mt-0.5 text-sm font-bold text-amber-700 dark:text-amber-400">
                {allocation.revisionMinutes} mins
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3">
              <span className="text-slate-500">Current Affairs</span>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                {allocation.currentAffairsMinutes} mins
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Add Custom Task & Checklist */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newTaskTitle.trim()) return;
            await onAddStudyTask({
              titleTa: newTaskTitle.trim(),
              titleEn: newTaskTitle.trim(),
              category: newTaskCategory,
              durationMinutes: newTaskMinutes,
              scheduledDate: '2026-11-01',
            });
            setNewTaskTitle('');
          }}
          className="flex flex-col sm:flex-row gap-3 pb-5 border-b border-slate-200 dark:border-slate-800"
        >
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add custom study task (e.g., Revise Thirukkural Chapter 1–5)..."
            aria-label="New study task title"
            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs text-slate-900 dark:text-white font-tamil"
          />
          <select
            aria-label="Task category"
            value={newTaskCategory}
            onChange={(e) =>
              setNewTaskCategory(
                e.target.value as 'GS' | 'TAMIL' | 'APTITUDE' | 'MCQ' | 'REVISION' | 'CA'
              )
            }
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
          >
            <option value="TAMIL">General Tamil</option>
            <option value="GS">General Studies</option>
            <option value="APTITUDE">Aptitude</option>
            <option value="MCQ">MCQ Practice</option>
            <option value="REVISION">Revision</option>
            <option value="CA">Current Affairs</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Study Task</span>
          </button>
        </form>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {studyTasks.map((task) => (
            <div
              key={task.id}
              className="py-3.5 flex items-center justify-between gap-4"
            >
              <label className="flex items-start gap-3 cursor-pointer flex-1">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggleTask(task.id)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-900"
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
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {task.category} · {task.durationMinutes} mins · Scheduled: {task.scheduledDate}
                    {task.rescheduledCount > 0 && ` · Rearranged (${task.rescheduledCount}x)`}
                  </p>
                </div>
              </label>

              {task.lessonId && (
                <button
                  type="button"
                  onClick={() => onNavigate('lesson', task.lessonId)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-blue-900 dark:text-blue-400"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Open Lesson</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
