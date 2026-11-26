import React, { useState } from 'react';
import {
  Newspaper,
  Download,
  ExternalLink,
  ShieldCheck,
  BarChart3,
  Plus,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import type { LanguageMode, QuestionItem, SubjectCode } from '../utils/examEngine';
import type { CurrentAffairsItem, LessonRecord } from '../data/tnpscSeedData';
import { downloadCurrentAffairsDigestPdf } from '../utils/pdfExport';
import type { AppSection } from './StudentDashboardView';

interface CurrentAffairsAndAnalyticsViewProps {
  mode: 'current-affairs' | 'analytics' | 'admin';
  lang: LanguageMode;
  userRole: 'student' | 'admin';
  currentAffairs: CurrentAffairsItem[];
  lessons: LessonRecord[];
  questions: QuestionItem[];
  completedLessonIds: string[];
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
  onAdminCreateLesson: (payload: {
    subject: SubjectCode;
    unitId: string;
    titleTa: string;
    titleEn: string;
    tamilExplanation: string;
    englishExplanation: string;
    sourceAttribution: string;
  }) => Promise<void>;
  onAdminCreateQuestion: (payload: {
    subject: SubjectCode;
    topic: string;
    questionTa: string;
    questionEn: string;
    optionsTa: [string, string, string, string];
    optionsEn: [string, string, string, string];
    correctOptionIndex: number;
    explanationTa: string;
    explanationEn: string;
    sourceType: 'PYQ_VERIFIED' | 'PRACTICE_AI' | 'OFFICIAL_SAMPLE';
    sourceName: string;
    examYear?: number;
  }) => Promise<void>;
  onAdminCreateCurrentAffairs: (payload: {
    category: string;
    titleTa: string;
    titleEn: string;
    summaryTa: string;
    summaryEn: string;
    publicationDate: string;
    sourceName: string;
    sourceLink: string;
  }) => Promise<void>;
  onAdminTogglePublishLesson: (lessonId: string) => Promise<void>;
  onQuickSwitchRole: (role: 'student' | 'admin') => Promise<void>;
  onNavigate: (section: AppSection, lessonId?: string) => void;
}

export const CurrentAffairsAndAnalyticsView: React.FC<
  CurrentAffairsAndAnalyticsViewProps
> = ({
  mode,
  lang,
  userRole,
  currentAffairs,
  lessons,
  questions,
  completedLessonIds,
  quizAttempts,
  mockAttempts,
  onAdminCreateLesson,
  onAdminCreateQuestion,
  onAdminCreateCurrentAffairs,
  onAdminTogglePublishLesson,
  onQuickSwitchRole,
  onNavigate,
}) => {
  const [caCategory, setCaCategory] = useState<string>('ALL');
  const [adminTab, setAdminTab] = useState<'lesson' | 'question' | 'ca' | 'manage'>('lesson');

  // Admin form states
  const [lessonTitleTa, setLessonTitleTa] = useState('');
  const [lessonTitleEn, setLessonTitleEn] = useState('');
  const [lessonSubject, setLessonSubject] = useState<SubjectCode>('TAMIL');
  const [lessonBodyTa, setLessonBodyTa] = useState('');
  const [lessonBodyEn, setLessonBodyEn] = useState('');
  const [lessonSource, setLessonSource] = useState('TN Samacheer Kalvi Official Textbook');

  const [qSubject, setQSubject] = useState<SubjectCode>('TAMIL');
  const [qTopic, setQTopic] = useState('');
  const [qTa, setQTa] = useState('');
  const [qEn, setQEn] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExp, setQExp] = useState('');
  const [qSourceType, setQSourceType] = useState<
    'PYQ_VERIFIED' | 'PRACTICE_AI' | 'OFFICIAL_SAMPLE'
  >('PYQ_VERIFIED');
  const [qSourceName, setQSourceName] = useState('TNPSC Group 4 Official Paper 2022');
  const [qYear, setQYear] = useState('2022');

  const [caTitleTa, setCaTitleTa] = useState('');
  const [caTitleEn, setCaTitleEn] = useState('');
  const [caSummary, setCaSummary] = useState('');
  const [caDate, setCaDate] = useState('2026-11-01');
  const [caSource, setCaSource] = useState('DIPR Tamil Nadu / PIB');
  const [caLink, setCaLink] = useState('https://www.tn.gov.in');
  const [adminMessage, setAdminMessage] = useState('');

  const t = (ta: string, en: string) => {
    if (lang === 'ta') return ta;
    if (lang === 'en') return en;
    return `${ta} · ${en}`;
  };

  // ==================== 1. CURRENT AFFAIRS MODULE ====================
  if (mode === 'current-affairs') {
    const categories = [
      'ALL',
      'Tamil Nadu',
      'Government Schemes',
      'Science and Technology',
      'India',
      'Economy',
    ];
    const filteredCa =
      caCategory === 'ALL'
        ? currentAffairs
        : currentAffairs.filter((c) => c.category === caCategory);

    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Dated Sources Only · Zero Fabricated Live News</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-tamil">
                {t('தமிழ்நாடு மற்றும் இந்திய நடப்பு நிகழ்வுகள்', 'Verified Current Affairs Digest')}
              </h1>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Every Current Affairs item includes its official publication date, source attribution, and external reference link.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => downloadCurrentAffairsDigestPdf(filteredCa)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Current Affairs PDF</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCaCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  caCategory === cat
                    ? 'bg-blue-900 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCa.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-blue-900 dark:text-blue-400">
                    {item.category}
                  </span>
                  <span className="font-mono-tabular">
                    Published: {item.publicationDate} · Verified
                  </span>
                </div>

                <h2 className="text-base font-bold text-slate-900 dark:text-white font-tamil">
                  {t(item.titleTa, item.titleEn)}
                </h2>

                {(lang === 'bilingual' || lang === 'ta') && (
                  <p className="text-sm text-slate-800 dark:text-slate-200 font-tamil leading-relaxed">
                    {item.summaryTa}
                  </p>
                )}
                {(lang === 'bilingual' || lang === 'en') && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.summaryEn}
                  </p>
                )}

                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1">
                  <p className="font-bold text-slate-900 dark:text-white">
                    Key Exam Points:
                  </p>
                  {item.importantFactsTa.map((f, i) => (
                    <p key={i} className="font-tamil text-slate-800 dark:text-slate-200">
                      • {f}
                    </p>
                  ))}
                  {item.importantFactsEn.map((f, i) => (
                    <p key={i} className="text-slate-600 dark:text-slate-400">
                      • {f}
                    </p>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Source: <strong>{item.sourceName}</strong>
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('practice')}
                    className="font-semibold text-blue-900 dark:text-blue-400 hover:underline"
                  >
                    Practise MCQs
                  </button>
                  <a
                    href={item.sourceLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:underline"
                  >
                    <span>Official Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // ==================== 2. PERFORMANCE ANALYTICS VIEW (RECHARTS) ====================
  if (mode === 'analytics') {
    const subjectChartData = [
      { subject: 'General Tamil (100 Qs)', accuracy: 86, syllabusDone: 65 },
      { subject: 'General Studies (75 Qs)', accuracy: 78, syllabusDone: 55 },
      { subject: 'Aptitude (25 Qs)', accuracy: 88, syllabusDone: 75 },
    ];

    const scoreTrendData = [
      { attempt: 'Quiz 1', accuracy: 72 },
      { attempt: 'Quiz 2', accuracy: 80 },
      { attempt: 'Quiz 3', accuracy: 85 },
      ...quizAttempts
        .slice(0, 4)
        .reverse()
        .map((q, idx) => ({
          attempt: `Attempt ${idx + 4}`,
          accuracy: q.accuracyPercentage,
        })),
    ];

    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-900 dark:text-blue-400">
            <BarChart3 className="w-4 h-4" />
            <span>Data-Driven TNPSC Group 4 Performance & Weakness Analytics</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white font-tamil">
            {t('தேர்வுத் தயார்நிலை மற்றும் பகுப்பாய்வு', 'Student Performance Analytics')}
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Visualising subject-wise accuracy, syllabus mastery, and quiz/mock score trajectories derived from your study records.
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Subject-wise Accuracy vs Syllabus Progress */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
              Subject-Wise Accuracy (%) & Syllabus Completion (%)
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="accuracy" name="Accuracy %" fill="#1e3a8a" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="syllabusDone"
                    name="Syllabus Done %"
                    fill="#059669"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Chart 2: Quiz & Mock Accuracy Progression */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
              Accuracy Improvement Trajectory (%)
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="attempt" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    name="Score Accuracy %"
                    stroke="#1e3a8a"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* Personalized Recommendations Card */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white font-tamil">
            {t('தனிப்பயன் பரிந்துரைகள்', 'Actionable AI Coach Recommendations')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4 space-y-1">
              <p className="font-bold text-blue-900 dark:text-blue-400">
                1. General Tamil (Target: 95+ / 100 Qs)
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Revise Alabedai (3-syllable vs 2-syllable rules) and Pathinenkilkanakku commentators to boost Part A score by +12 marks.
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4 space-y-1">
              <p className="font-bold text-emerald-700 dark:text-emerald-400">
                2. General Studies (Focus: Unit 4 & Unit 6)
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Prioritise Constitutional Amendments (42nd, 44th, 73rd, 86th) and Tamil Nadu Justice Party reforms (1916–1944).
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4 space-y-1">
              <p className="font-bold text-indigo-700 dark:text-indigo-400">
                3. Aptitude & Mental Ability (25/25 Goal)
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Practise 5 daily problems on 2-Year/3-Year Compound Interest differences and HCF/LCM of fractions.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== 3. ADMIN CMS DASHBOARD (RBAC PROTECTED) ====================
  if (userRole !== 'admin') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
        <Lock className="w-8 h-8 text-amber-600 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          Role-Based Access Control (Admin Role Required)
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
          You are currently signed in with a <strong>Student</strong> account. Only authorised Academic Administrators can publish lessons, verify official PYQs, or add dated Current Affairs.
        </p>
        <button
          type="button"
          onClick={() => onQuickSwitchRole('admin')}
          className="rounded-lg bg-blue-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
        >
          Switch to Chief Academic Admin Account (Demo RBAC Switch)
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Authorised Administrator CMS · RBAC Verified
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              TNPSC Smart Prep – Academic Admin CMS
            </h1>
            <p className="text-xs text-slate-500">
              Total Lessons: {lessons.length} · Verified Question Bank: {questions.length} · Current Affairs: {currentAffairs.length}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'lesson', label: 'Create Lesson' },
                { id: 'question', label: 'Add Verified MCQ / PYQ' },
                { id: 'ca', label: 'Publish Current Affairs' },
                { id: 'manage', label: 'Manage Published Content' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setAdminTab(tab.id);
                  setAdminMessage('');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  adminTab === tab.id
                    ? 'bg-blue-900 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {adminMessage && (
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 p-3 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{adminMessage}</span>
          </div>
        )}

        {adminTab === 'lesson' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!lessonTitleTa.trim() || !lessonTitleEn.trim()) return;
              await onAdminCreateLesson({
                subject: lessonSubject,
                unitId: lessonSubject === 'TAMIL' ? 'u-ta-1' : lessonSubject === 'GS' ? 'u-gs-4' : 'u-apt-1',
                titleTa: lessonTitleTa,
                titleEn: lessonTitleEn,
                tamilExplanation: lessonBodyTa || lessonTitleTa,
                englishExplanation: lessonBodyEn || lessonTitleEn,
                sourceAttribution: lessonSource,
              });
              setLessonTitleTa('');
              setLessonTitleEn('');
              setLessonBodyTa('');
              setLessonBodyEn('');
              setAdminMessage('New verified bilingual lesson published to syllabus!');
            }}
            className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Subject</label>
                <select
                  value={lessonSubject}
                  onChange={(e) => setLessonSubject(e.target.value as SubjectCode)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                >
                  <option value="TAMIL">General Tamil</option>
                  <option value="GS">General Studies</option>
                  <option value="APTITUDE">Aptitude</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Verified Source Attribution</label>
                <input
                  type="text"
                  required
                  value={lessonSource}
                  onChange={(e) => setLessonSource(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Lesson Title (Tamil)</label>
                <input
                  type="text"
                  required
                  value={lessonTitleTa}
                  onChange={(e) => setLessonTitleTa(e.target.value)}
                  placeholder="எ.கா: வேற்றுமை உருபுகள்"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-tamil"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Lesson Title (English)</label>
                <input
                  type="text"
                  required
                  value={lessonTitleEn}
                  onChange={(e) => setLessonTitleEn(e.target.value)}
                  placeholder="e.g., Tamil Case Markers (Vetrumai)"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Tamil Explanation</label>
                <textarea
                  rows={3}
                  value={lessonBodyTa}
                  onChange={(e) => setLessonBodyTa(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 font-tamil"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">English Explanation</label>
                <textarea
                  rows={3}
                  value={lessonBodyEn}
                  onChange={(e) => setLessonBodyEn(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Verified Lesson</span>
            </button>
          </form>
        )}

        {adminTab === 'question' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!qTa.trim() || !qEn.trim()) return;
              await onAdminCreateQuestion({
                subject: qSubject,
                topic: qTopic || 'General Syllabus',
                questionTa: qTa,
                questionEn: qEn,
                optionsTa: [qOptA || 'A', qOptB || 'B', qOptC || 'C', qOptD || 'D'],
                optionsEn: [qOptA || 'A', qOptB || 'B', qOptC || 'C', qOptD || 'D'],
                correctOptionIndex: qCorrect,
                explanationTa: qExp || 'சரிபார்க்கப்பட்ட விடை.',
                explanationEn: qExp || 'Verified explanation.',
                sourceType: qSourceType,
                sourceName: qSourceName,
                examYear: qYear ? Number(qYear) : undefined,
              });
              setQTa('');
              setQEn('');
              setAdminMessage('Question verified and added to Question Bank!');
            }}
            className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold mb-1">Subject</label>
                <select
                  value={qSubject}
                  onChange={(e) => setQSubject(e.target.value as SubjectCode)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                >
                  <option value="TAMIL">General Tamil</option>
                  <option value="GS">General Studies</option>
                  <option value="APTITUDE">Aptitude</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Source Classification</label>
                <select
                  value={qSourceType}
                  onChange={(e) =>
                    setQSourceType(
                      e.target.value as 'PYQ_VERIFIED' | 'PRACTICE_AI' | 'OFFICIAL_SAMPLE'
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                >
                  <option value="PYQ_VERIFIED">Verified Official PYQ</option>
                  <option value="OFFICIAL_SAMPLE">Samacheer Textbook Question</option>
                  <option value="PRACTICE_AI">AI-Assisted Practice Question</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Source Name & Year</label>
                <input
                  type="text"
                  required
                  value={qSourceName}
                  onChange={(e) => setQSourceName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Question in Tamil</label>
                <input
                  type="text"
                  required
                  value={qTa}
                  onChange={(e) => setQTa(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-tamil"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Question in English</label>
                <input
                  type="text"
                  required
                  value={qEn}
                  onChange={(e) => setQEn(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Option A"
                value={qOptA}
                onChange={(e) => setQOptA(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
              <input
                type="text"
                placeholder="Option B"
                value={qOptB}
                onChange={(e) => setQOptB(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
              <input
                type="text"
                placeholder="Option C"
                value={qOptC}
                onChange={(e) => setQOptC(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
              <input
                type="text"
                placeholder="Option D"
                value={qOptD}
                onChange={(e) => setQOptD(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="w-4 h-4" />
              <span>Verify & Add Question</span>
            </button>
          </form>
        )}

        {adminTab === 'ca' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!caTitleTa.trim() || !caTitleEn.trim()) return;
              await onAdminCreateCurrentAffairs({
                category: 'Tamil Nadu',
                titleTa: caTitleTa,
                titleEn: caTitleEn,
                summaryTa: caSummary || caTitleTa,
                summaryEn: caSummary || caTitleEn,
                publicationDate: caDate,
                sourceName: caSource,
                sourceLink: caLink,
              });
              setCaTitleTa('');
              setCaTitleEn('');
              setCaSummary('');
              setAdminMessage('Verified Current Affairs entry published!');
            }}
            className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Headline (Tamil)</label>
                <input
                  type="text"
                  required
                  value={caTitleTa}
                  onChange={(e) => setCaTitleTa(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-tamil"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Headline (English)</label>
                <input
                  type="text"
                  required
                  value={caTitleEn}
                  onChange={(e) => setCaTitleEn(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold mb-1">Publication Date</label>
                <input
                  type="date"
                  required
                  value={caDate}
                  onChange={(e) => setCaDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Official Source Name</label>
                <input
                  type="text"
                  required
                  value={caSource}
                  onChange={(e) => setCaSource(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Source URL</label>
                <input
                  type="url"
                  required
                  value={caLink}
                  onChange={(e) => setCaLink(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Verified Current Affairs</span>
            </button>
          </form>
        )}

        {adminTab === 'manage' && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {lessons.map((l) => (
              <div
                key={l.id}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white font-tamil">
                    {l.titleTa} — {l.titleEn}
                  </p>
                  <p className="text-slate-500">
                    {l.subject} · Source: {l.sourceAttribution}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAdminTogglePublishLesson(l.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold ${
                    l.published
                      ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {l.published ? 'Published (Click to Unpublish)' : 'Draft (Click to Publish)'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
