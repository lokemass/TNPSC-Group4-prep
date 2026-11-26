import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Calendar,
  RotateCcw,
  Plus,
  Shield,
} from 'lucide-react';
import type { LessonRecord, CurrentAffairsItem } from '../data/tnpscSeedData';
import type {
  LanguageMode,
  QuestionItem,
  RevisionScheduleItem,
  StudyTaskItem,
  SubjectCode,
} from '../utils/examEngine';
import { calculateDailyStudyAllocation } from '../utils/examEngine';

interface SimpleProgressViewProps {
  user: {
    name: string;
    role: 'student' | 'admin';
    dailyTargetHours: number;
    targetExamDate: string;
    planDurationDays: 30 | 60 | 90;
    streakDays: number;
    totalStudyMinutes: number;
  };
  lang: LanguageMode;
  lessons: LessonRecord[];
  questions: QuestionItem[];
  currentAffairs: CurrentAffairsItem[];
  completedLessonIds: string[];
  revisions: RevisionScheduleItem[];
  studyTasks: StudyTaskItem[];
  quizAttempts: Array<{
    id: string;
    title: string;
    subject: string;
    correctCount: number;
    totalQuestions: number;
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
  onReviewItem: (revId: string, rating: 'again' | 'hard' | 'good' | 'easy') => Promise<void>;
  onAdminCreateLesson: (payload: Record<string, any>) => Promise<void>;
  onAdminCreateQuestion: (payload: Record<string, any>) => Promise<void>;
  onAdminCreateCurrentAffairs: (payload: Record<string, any>) => Promise<void>;
}

export const SimpleProgressView: React.FC<SimpleProgressViewProps> = ({
  user,
  lang,
  lessons,
  completedLessonIds,
  revisions,
  studyTasks,
  quizAttempts,
  mockAttempts,
  onUpdatePlanConfig,
  onToggleTask,
  onAddStudyTask,
  onRearrangeMissedDays,
  onReviewItem,
  onAdminCreateLesson,
  onAdminCreateQuestion,
  onAdminCreateCurrentAffairs,
}) => {
  const [targetHours, setTargetHours] = useState(user.dailyTargetHours);
  const [planDays, setPlanDays] = useState<30 | 60 | 90>(user.planDurationDays);
  const [examDate, setExamDate] = useState(user.targetExamDate);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  // Lightweight Admin CMS state (only rendered if user.role === 'admin')
  const [adminTab, setAdminTab] = useState<'lesson' | 'question' | 'news'>('lesson');
  const [adminTitleEn, setAdminTitleEn] = useState('');
  const [adminTitleTa, setAdminTitleTa] = useState('');
  const [adminSource, setAdminSource] = useState('');
  const [adminSummary, setAdminSummary] = useState('');
  const [adminSavedMsg, setAdminSavedMsg] = useState('');

  const avgAccuracy = useMemo(() => {
    if (quizAttempts.length === 0) return 0;
    const total = quizAttempts.reduce((acc, q) => acc + (q.accuracyPercentage || 0), 0);
    return Math.round(total / quizAttempts.length);
  }, [quizAttempts]);

  const studyHours = Math.round((user.totalStudyMinutes / 60) * 10) / 10;

  const daysUntilExam = useMemo(() => {
    const diff = new Date(examDate).getTime() - Date.now();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [examDate]);

  const subjectReadiness = useMemo(() => {
    const subjects: Array<{ code: SubjectCode; label: string; weight: string }> = [
      { code: 'TAMIL', label: 'General Tamil (பொதுத்தமிழ்)', weight: '100 Qs · 150 Marks' },
      { code: 'GS', label: 'General Studies (பொது அறிவு)', weight: '75 Qs · 112.5 Marks' },
      { code: 'APTITUDE', label: 'Aptitude & Mental Ability', weight: '25 Qs · 37.5 Marks' },
    ];
    return subjects.map((s) => {
      const subLessons = lessons.filter((l) => l.subject === s.code);
      const done = subLessons.filter((l) => completedLessonIds.includes(l.id)).length;
      const pct = subLessons.length > 0 ? Math.round((done / subLessons.length) * 100) : 0;
      return { ...s, done, total: subLessons.length, pct };
    });
  }, [lessons, completedLessonIds]);

  const dailyPlanBreakdown = useMemo(
    () => calculateDailyStudyAllocation(targetHours),
    [targetHours]
  );

  const handleSavePlan = async () => {
    await onUpdatePlanConfig({
      dailyTargetHours: targetHours,
      targetExamDate: examDate,
      planDurationDays: planDays,
    });
    setSavedNotice('Study plan updated.');
    window.setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleQuickAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await onAddStudyTask({
      titleTa: newTaskTitle.trim(),
      titleEn: newTaskTitle.trim(),
      category: 'GS',
      durationMinutes: 25,
      scheduledDate: new Date().toISOString().slice(0, 10),
    });
    setNewTaskTitle('');
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminTitleEn.trim() || !adminSource.trim()) return;
    if (adminTab === 'lesson') {
      await onAdminCreateLesson({
        subject: 'TAMIL',
        unitId: 'u-ta-1',
        titleTa: adminTitleTa.trim() || adminTitleEn.trim(),
        titleEn: adminTitleEn.trim(),
        tamilExplanation: adminSummary.trim() || adminTitleTa.trim() || adminTitleEn.trim(),
        englishExplanation: adminSummary.trim() || adminTitleEn.trim(),
        sourceAttribution: adminSource.trim(),
      });
    } else if (adminTab === 'question') {
      await onAdminCreateQuestion({
        subject: 'TAMIL',
        topic: 'Admin Verified',
        questionTa: adminTitleTa.trim() || adminTitleEn.trim(),
        questionEn: adminTitleEn.trim(),
        optionsTa: ['விடை A', 'விடை B', 'விடை C', 'விடை D'],
        optionsEn: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctOptionIndex: 0,
        explanationTa: adminSummary.trim() || 'சரியான விடை விளக்கம்.',
        explanationEn: adminSummary.trim() || 'Verified explanation.',
        sourceName: adminSource.trim(),
      });
    } else {
      await onAdminCreateCurrentAffairs({
        category: 'Tamil Nadu',
        titleTa: adminTitleTa.trim() || adminTitleEn.trim(),
        titleEn: adminTitleEn.trim(),
        summaryTa: adminSummary.trim() || adminTitleTa.trim() || adminTitleEn.trim(),
        summaryEn: adminSummary.trim() || adminTitleEn.trim(),
        publicationDate: new Date().toISOString().slice(0, 10),
        sourceName: adminSource.trim(),
        sourceLink: 'https://www.tn.gov.in',
      });
    }
    setAdminTitleEn('');
    setAdminTitleTa('');
    setAdminSource('');
    setAdminSummary('');
    setAdminSavedMsg('Published to database.');
    window.setTimeout(() => setAdminSavedMsg(''), 3000);
  };

  return (
    <div className="space-y-8">
      {/* 1. AT-A-GLANCE METRICS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {lang === 'ta' ? 'உங்கள் முன்னேற்றம் & திட்டம்' : 'Your Progress & Daily Plan'}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {daysUntilExam} days remaining until target exam date ({examDate})
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <span className="text-xs text-slate-500">Lessons Completed</span>
            <p className="mt-1 text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white">
              {completedLessonIds.length} / {lessons.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <span className="text-xs text-slate-500">Daily Streak</span>
            <p className="mt-1 text-2xl font-bold font-mono-tabular text-blue-900 dark:text-blue-400">
              {user.streakDays} days
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <span className="text-xs text-slate-500">Quiz Accuracy</span>
            <p className="mt-1 text-2xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
              {avgAccuracy}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <span className="text-xs text-slate-500">Total Study Time</span>
            <p className="mt-1 text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white">
              {studyHours} hrs
            </p>
          </div>
        </div>
      </section>

      {/* 2. SUBJECT READINESS BARS */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Subject Readiness
        </h2>
        <div className="space-y-4">
          {subjectReadiness.map((s) => (
            <div key={s.code} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-white font-tamil">
                  {s.label}
                </span>
                <span className="text-slate-500 font-mono-tabular">
                  {s.done}/{s.total} lessons · {s.pct}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-900 dark:bg-blue-500 transition-all"
                  style={{ width: `${s.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SPACED REVISION QUEUE */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Spaced Revision Queue
            </h2>
            <p className="text-xs text-slate-500">
              Review topics at 1, 3, 7, 14, and 30 day intervals so you never forget.
            </p>
          </div>
          <span className="text-xs font-mono-tabular text-slate-500">
            {revisions.length} items
          </span>
        </div>

        {revisions.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Complete a lesson in the Learn roadmap to automatically schedule your first revision.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {revisions.map((rev) => (
              <div
                key={rev.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white font-tamil">
                    {lang === 'ta' ? rev.titleTa : rev.titleEn}
                  </p>
                  <p className="text-xs text-slate-500 font-mono-tabular">
                    Stage {rev.stage} · Interval {rev.intervalDays}d · Next {rev.nextReviewDate} ·
                    Mastery {rev.masteryScore}%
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
                      onClick={() => onReviewItem(rev.id, btn.id)}
                      className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. DAILY STUDY PLANNER */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-900 dark:text-blue-400" />
              <span>Daily Study Planner</span>
            </h2>
            <p className="text-xs text-slate-500 font-mono-tabular">
              Suggested split ({dailyPlanBreakdown.totalMinutes}m): GS {dailyPlanBreakdown.generalStudiesMinutes}m
              · Tamil {dailyPlanBreakdown.generalTamilMinutes}m · Aptitude {dailyPlanBreakdown.aptitudeMinutes}m
              · MCQ {dailyPlanBreakdown.mcqPracticeMinutes}m
            </p>
          </div>

          <button
            type="button"
            onClick={onRearrangeMissedDays}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Rearrange Missed Days</span>
          </button>
        </div>

        {/* Plan Settings */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Plan Length
            </label>
            <select
              value={planDays}
              onChange={(e) => setPlanDays(Number(e.target.value) as 30 | 60 | 90)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value={30}>30-Day Fast Track</option>
              <option value={60}>60-Day Balanced</option>
              <option value={90}>90-Day Deep Mastery</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Daily Hours
            </label>
            <input
              type="number"
              min={1}
              max={8}
              step={0.5}
              value={targetHours}
              onChange={(e) => setTargetHours(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono-tabular text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Target Exam Date
            </label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono-tabular text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={handleSavePlan}
            className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            {savedNotice || 'Save Plan'}
          </button>
        </div>

        {/* Today's Checklist */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {studyTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => onToggleTask(task.id)}
              className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 rounded-lg px-2 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                {task.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
                )}
                <span
                  className={`text-sm font-tamil truncate ${
                    task.completed
                      ? 'line-through text-slate-400'
                      : 'text-slate-900 dark:text-white font-medium'
                  }`}
                >
                  {lang === 'ta' ? task.titleTa : task.titleEn}
                </span>
              </div>
              <span className="text-xs text-slate-500 font-mono-tabular shrink-0">
                {task.durationMinutes}m · {task.scheduledDate}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleQuickAddTask} className="flex items-center gap-2 pt-2">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add a custom study task..."
            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>
        </form>
      </section>

      {/* 5. RECENT TEST HISTORY */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Recent Quiz & Mock History
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2.5">Assessment</th>
                <th className="py-2.5 text-right">Score</th>
                <th className="py-2.5 text-right">Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {mockAttempts.slice(0, 3).map((m) => (
                <tr key={m.id}>
                  <td className="py-3 font-medium text-slate-900 dark:text-white">
                    {m.mode === 'full200'
                      ? 'Full 200-Q OMR Mock Exam'
                      : '25-Q Diagnostic OMR Mock'}
                  </td>
                  <td className="py-3 text-right font-mono-tabular font-semibold text-blue-900 dark:text-blue-400">
                    {m.totalMarks} / {m.maxMarks}
                  </td>
                  <td className="py-3 text-right font-mono-tabular">{m.accuracyPercentage}%</td>
                </tr>
              ))}
              {quizAttempts.slice(0, 5).map((q) => (
                <tr key={q.id}>
                  <td className="py-3 font-medium text-slate-800 dark:text-slate-200 font-tamil">
                    {q.title}
                  </td>
                  <td className="py-3 text-right font-mono-tabular">
                    {q.correctCount} / {q.totalQuestions}
                  </td>
                  <td className="py-3 text-right font-mono-tabular">{q.accuracyPercentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. LIGHTWEIGHT ADMIN CONTENT MANAGER (Visible Only to Admin Role) */}
      {user.role === 'admin' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-900 dark:text-blue-400" />
              <span>Admin Content Publisher</span>
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              {(
                [
                  { id: 'lesson', label: 'Add Lesson' },
                  { id: 'question', label: 'Add Question' },
                  { id: 'news', label: 'Add News' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAdminTab(t.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md ${
                    adminTab === t.id
                      ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAdminSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              type="text"
              required
              value={adminTitleEn}
              onChange={(e) => setAdminTitleEn(e.target.value)}
              placeholder="English Title / Question"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={adminTitleTa}
              onChange={(e) => setAdminTitleTa(e.target.value)}
              placeholder="Tamil Title / Question (தமிழ்)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white font-tamil"
            />
            <input
              type="text"
              required
              value={adminSource}
              onChange={(e) => setAdminSource(e.target.value)}
              placeholder="Verified Source (e.g. 10th Samacheer / TNPSC 2024)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={adminSummary}
              onChange={(e) => setAdminSummary(e.target.value)}
              placeholder="Short Explanation / Summary"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
            />
            <div className="sm:col-span-2 flex items-center justify-between">
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {adminSavedMsg}
              </span>
              <button
                type="submit"
                className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Publish Verified Content
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
};
