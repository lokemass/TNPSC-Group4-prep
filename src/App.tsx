/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Compass,
  CheckSquare,
  FileCheck2,
  TrendingUp,
  Sun,
  Moon,
} from 'lucide-react';
import {
  OFFICIAL_SYLLABUS_UNITS,
  SEED_LESSONS,
  SEED_QUESTIONS,
  SEED_CURRENT_AFFAIRS,
  INITIAL_DEMO_MISTAKES,
  INITIAL_DEMO_REVISIONS,
  INITIAL_DEMO_STUDY_TASKS,
  type LessonRecord,
  type CurrentAffairsItem,
} from './data/tnpscSeedData';
import type {
  LanguageMode,
  QuestionItem,
  MistakeEntry,
  RevisionScheduleItem,
  StudyTaskItem,
} from './utils/examEngine';
import {
  ZeroToProRoadmapView,
  type MainTab,
} from './components/ZeroToProRoadmapView';
import {
  SimplePracticeView,
  type PracticeSubMode,
} from './components/SimplePracticeView';
import { OmrMockExamView } from './components/OmrMockExamView';
import { SimpleProgressView } from './components/SimpleProgressView';
import { TnpscPracticeTestView } from './components/TnpscPracticeTestView';
import { AuthModal } from './components/AuthModal';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallPrompt';

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('learn');
  const [practiceSubMode, setPracticeSubMode] = useState<PracticeSubMode>('topic');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [showPracticeTest, setShowPracticeTest] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [langMode, setLangMode] = useState<LanguageMode>('bilingual');
  const [sessionId, setSessionId] = useState<string>(
    () => localStorage.getItem('tnpsc_session_user_id') || 'demo-student-1'
  );
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);

  // Application State hydrated from /api/bootstrap
  const [user, setUser] = useState({
    id: 'demo-student-1',
    name: 'கார்த்திக் சுப்பிரமணியன் (Karthik S)',
    email: 'student@tnpscprep.in',
    role: 'student' as 'student' | 'admin',
    languagePreference: 'bilingual' as LanguageMode,
    dailyTargetHours: 2,
    targetExamDate: '2027-02-14',
    planDurationDays: 60 as 30 | 60 | 90,
    streakDays: 12,
    totalStudyMinutes: 1480,
    isDemoAccount: true,
  });

  const [lessons, setLessons] = useState<LessonRecord[]>(SEED_LESSONS);
  const [questions, setQuestions] = useState<QuestionItem[]>(SEED_QUESTIONS);
  const [currentAffairs, setCurrentAffairs] =
    useState<CurrentAffairsItem[]>(SEED_CURRENT_AFFAIRS);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([
    'lesson-ta-1',
    'lesson-gs-1',
  ]);
  const [bookmarkedLessonIds, setBookmarkedLessonIds] = useState<string[]>([
    'lesson-ta-2',
    'lesson-apt-1',
  ]);
  const [bookmarkedQuestionIds, setBookmarkedQuestionIds] = useState<string[]>([
    'q-ta-3',
    'q-gs-1',
    'q-apt-2',
  ]);
  const [mistakes, setMistakes] = useState<MistakeEntry[]>(INITIAL_DEMO_MISTAKES);
  const [revisions, setRevisions] =
    useState<RevisionScheduleItem[]>(INITIAL_DEMO_REVISIONS);
  const [studyTasks, setStudyTasks] =
    useState<StudyTaskItem[]>(INITIAL_DEMO_STUDY_TASKS);
  const [quizAttempts, setQuizAttempts] = useState<any[]>([
    {
      id: 'qa-demo-1',
      title: 'அலகு 1: தமிழ் எழுத்து இலக்கணம் பயிற்சி',
      subject: 'TAMIL',
      totalQuestions: 10,
      correctCount: 9,
      accuracyPercentage: 90,
      completedAt: '2026-10-29T18:00:00.000Z',
    },
    {
      id: 'qa-demo-2',
      title: 'Unit 4: Indian Polity – Fundamental Rights',
      subject: 'GS',
      totalQuestions: 10,
      correctCount: 8,
      accuracyPercentage: 80,
      completedAt: '2026-10-30T19:30:00.000Z',
    },
  ]);
  const [mockAttempts, setMockAttempts] = useState<any[]>([
    {
      id: 'mock-demo-1',
      mode: 'full200',
      totalMarks: 243,
      maxMarks: 300,
      accuracyPercentage: 85,
      completedAt: '2026-10-28T11:00:00.000Z',
    },
  ]);
  const [chatHistory, setChatHistory] = useState<any[]>([
    {
      id: 'chat-welcome-1',
      userId: 'demo-student-1',
      role: 'assistant',
      content:
        'வணக்கம்! நான் உங்கள் TNPSC குரூப் 4 தமிழ்ப் பயிற்சியாளர் (Study Coach). இந்தப் பாடத்தில் உங்களுக்கு எந்த சந்தேகம் இருந்தாலும் கேளுங்கள்!',
      topicContext: 'General Welcome',
      isAiGenerated: true,
      createdAt: '2026-11-01T08:00:00.000Z',
    },
  ]);
  const [isTutorSending, setIsTutorSending] = useState(false);

  // Sync Dark Mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const apiHeaders = useCallback(() => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (sessionId) {
      headers['x-user-id'] = sessionId;
    }
    return headers;
  }, [sessionId]);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap', { headers: apiHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      if (data.user) setUser(data.user);
      if (Array.isArray(data.lessons)) setLessons(data.lessons);
      if (Array.isArray(data.questions)) setQuestions(data.questions);
      if (Array.isArray(data.currentAffairs)) setCurrentAffairs(data.currentAffairs);
      if (data.progress) {
        setCompletedLessonIds(data.progress.completedLessonIds || []);
        setBookmarkedLessonIds(data.progress.bookmarkedLessonIds || []);
        setBookmarkedQuestionIds(data.progress.bookmarkedQuestionIds || []);
      }
      if (Array.isArray(data.mistakes)) setMistakes(data.mistakes);
      if (Array.isArray(data.revisions)) setRevisions(data.revisions);
      if (Array.isArray(data.studyTasks)) setStudyTasks(data.studyTasks);
      if (Array.isArray(data.quizAttempts)) setQuizAttempts(data.quizAttempts);
      if (Array.isArray(data.mockAttempts)) setMockAttempts(data.mockAttempts);
      if (Array.isArray(data.chatHistory)) setChatHistory(data.chatHistory);
    } catch {
      // Offline / local state fallback already populated
    }
  }, [apiHeaders]);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  const handleNavigateTab = (tab: MainTab, nextPracticeMode?: PracticeSubMode) => {
    setShowPracticeTest(false);
    if (tab === 'learn') {
      setActiveLessonId(null);
    }
    if (tab === 'practice' && nextPracticeMode) {
      setPracticeSubMode(nextPracticeMode);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLesson = (lessonId: string | null) => {
    setShowPracticeTest(false);
    setActiveLessonId(lessonId);
    setActiveTab('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPracticeTest = () => {
    setActiveLessonId(null);
    setShowPracticeTest(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ==================== API ACTION HANDLERS ====================
  const handleCompleteLesson = async (lessonId: string) => {
    if (!completedLessonIds.includes(lessonId)) {
      setCompletedLessonIds((prev) => [...prev, lessonId]);
    }
    try {
      const res = await fetch(`/api/lessons/${lessonId}/complete`, {
        method: 'POST',
        headers: apiHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setCompletedLessonIds(data.progress.completedLessonIds);
        setRevisions(data.revisions);
        setUser((prev) => ({
          ...prev,
          totalStudyMinutes: data.totalStudyMinutes,
        }));
      }
    } catch {
      // Optimistic update preserved
    }
  };

  const handleToggleBookmark = async (
    targetType: 'lesson' | 'question',
    targetId: string
  ) => {
    if (targetType === 'lesson') {
      setBookmarkedLessonIds((prev) =>
        prev.includes(targetId)
          ? prev.filter((id) => id !== targetId)
          : [...prev, targetId]
      );
    } else {
      setBookmarkedQuestionIds((prev) =>
        prev.includes(targetId)
          ? prev.filter((id) => id !== targetId)
          : [...prev, targetId]
      );
    }
    try {
      await fetch('/api/bookmarks/toggle', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({ targetType, targetId }),
      });
    } catch {
      // Optimistic update preserved
    }
  };

  const handleSubmitQuiz = async (
    title: string,
    subject: string,
    questionIds: string[],
    responses: Record<string, number | null>,
    timeSpentSeconds: number = 180
  ) => {
    try {
      const res = await fetch('/api/quizzes/submit', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({
          title,
          subject,
          questionIds,
          responses,
          timeSpentSeconds,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setMistakes(data.mistakes);
        setQuizAttempts(data.quizAttempts);
        setUser((prev) => ({
          ...prev,
          totalStudyMinutes: data.totalStudyMinutes,
        }));
      }
    } catch {
      // Offline graceful handling
    }
  };

  const handleSubmitMockExam = async (
    mode: 'full200' | 'diagnostic25',
    paperQuestions: QuestionItem[],
    responses: Record<string, number | null>,
    timeSpentSeconds: number
  ) => {
    try {
      const res = await fetch('/api/mock-exams/submit', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({
          mode,
          questions: paperQuestions,
          responses,
          timeSpentSeconds,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setMockAttempts(data.mockAttempts);
        setMistakes(data.mistakes);
      }
    } catch {
      // Offline graceful handling
    }
  };

  const handleSendTutorMessage = async (message: string, topicContext: string) => {
    setIsTutorSending(true);
    try {
      const res = await fetch('/api/ai-tutor/chat', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({
          message,
          topicContext,
          languageMode: langMode,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setChatHistory(data.chatHistory);
      }
    } finally {
      setIsTutorSending(false);
    }
  };

  const handleToggleStudyTask = async (taskId: string) => {
    setStudyTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
    try {
      const res = await fetch(`/api/study-planner/tasks/${taskId}/toggle`, {
        method: 'POST',
        headers: apiHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setStudyTasks(data.studyTasks);
        setUser((prev) => ({
          ...prev,
          totalStudyMinutes: data.totalStudyMinutes,
        }));
      }
    } catch {
      // Optimistic state preserved
    }
  };

  const handleAddStudyTask = async (task: {
    titleTa: string;
    titleEn: string;
    category: 'GS' | 'TAMIL' | 'APTITUDE' | 'MCQ' | 'REVISION' | 'CA';
    durationMinutes: number;
    scheduledDate: string;
  }) => {
    const res = await fetch('/api/study-planner/tasks', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify(task),
    });
    if (res.ok) {
      const data = await res.json();
      setStudyTasks(data.studyTasks);
    }
  };

  const handleRearrangeMissedDays = async () => {
    const res = await fetch('/api/study-planner/rearrange-missed', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ currentDate: new Date().toISOString().slice(0, 10) }),
    });
    if (res.ok) {
      const data = await res.json();
      setStudyTasks(data.studyTasks);
    }
  };

  const handleUpdatePlanConfig = async (config: {
    dailyTargetHours: number;
    targetExamDate: string;
    planDurationDays: 30 | 60 | 90;
  }) => {
    const res = await fetch('/api/study-planner/config', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify(config),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
    }
  };

  const handleReviewRevisionItem = async (
    revId: string,
    rating: 'again' | 'hard' | 'good' | 'easy'
  ) => {
    const res = await fetch(`/api/revisions/${revId}/review`, {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ rating }),
    });
    if (res.ok) {
      const data = await res.json();
      setRevisions(data.revisions);
    }
  };

  const handleQuickSwitchRole = async (role: 'student' | 'admin') => {
    const res = await fetch('/api/auth/quick-switch', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      const data = await res.json();
      const nextSessionId = data.sessionId || data.user?.id || 'demo-student-1';
      localStorage.setItem('tnpsc_session_user_id', nextSessionId);
      setSessionId(nextSessionId);
      setUser(data.user);
    }
  };

  const navItems: Array<{ id: MainTab; label: string; icon: React.ReactNode }> = [
    { id: 'learn', label: 'Learn', icon: <Compass className="w-4 h-4" /> },
    { id: 'practice', label: 'Practice', icon: <CheckSquare className="w-4 h-4" /> },
    { id: 'mock', label: 'Mock', icon: <FileCheck2 className="w-4 h-4" /> },
    { id: 'progress', label: 'Progress', icon: <TrendingUp className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract: Brand Wordmark — 4 Core Nav Links — 1 Primary Action */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#learn"
            onClick={(e) => {
              e.preventDefault();
              handleNavigateTab('learn');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-blue-950 dark:text-white whitespace-nowrap shrink-0"
          >
            TNPSC SMART PREP
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigateTab(item.id)}
                className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'text-blue-900 dark:text-blue-400 font-semibold underline underline-offset-8 decoration-2'
                    : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              {user.role === 'admin' ? 'Admin' : 'Account'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Minimal Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-6">
        {/* Quiet In-Canvas Language & Theme Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Select learning language"
            className="flex items-center gap-1 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            {(
              [
                { id: 'bilingual', label: 'Tamil + English' },
                { id: 'ta', label: 'தமிழ்' },
                { id: 'en', label: 'English' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setLangMode(mode.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  langMode === mode.id
                    ? 'bg-blue-900 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Active Tab Viewport */}
        {showPracticeTest ? (
          <TnpscPracticeTestView
            userId={sessionId}
            onBackHome={() => setShowPracticeTest(false)}
          />
        ) : activeTab === 'learn' && (
          <ZeroToProRoadmapView
            userName={user.name}
            lang={langMode}
            syllabusUnits={OFFICIAL_SYLLABUS_UNITS}
            lessons={lessons}
            questions={questions}
            currentAffairs={currentAffairs}
            completedLessonIds={completedLessonIds}
            bookmarkedLessonIds={bookmarkedLessonIds}
            mistakes={mistakes}
            revisions={revisions}
            quizAttemptsCount={quizAttempts.length}
            mockAttemptsCount={mockAttempts.length}
            chatHistory={chatHistory}
            isTutorSending={isTutorSending}
            activeLessonId={activeLessonId}
            onOpenLesson={handleOpenLesson}
            onCompleteLesson={handleCompleteLesson}
            onToggleBookmark={handleToggleBookmark}
            onSubmitQuiz={handleSubmitQuiz}
            onSendTutorMessage={handleSendTutorMessage}
            onReviewRevision={handleReviewRevisionItem}
            onNavigateTab={handleNavigateTab}
            onOpenPracticeTest={handleOpenPracticeTest}
          />
        )}

        {!showPracticeTest && activeTab === 'practice' && (
          <SimplePracticeView
            initialSubMode={practiceSubMode}
            lang={langMode}
            questions={questions}
            mistakes={mistakes}
            bookmarkedQuestionIds={bookmarkedQuestionIds}
            onToggleBookmark={handleToggleBookmark}
            onSubmitQuiz={handleSubmitQuiz}
            onOpenLesson={(lessonId) => handleOpenLesson(lessonId)}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {!showPracticeTest && activeTab === 'mock' && (
          <OmrMockExamView
            lang={langMode}
            onSubmitMockExam={handleSubmitMockExam}
            onOpenLesson={(lessonId) => handleOpenLesson(lessonId)}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {!showPracticeTest && activeTab === 'progress' && (
          <SimpleProgressView
            user={user}
            lang={langMode}
            lessons={lessons}
            questions={questions}
            currentAffairs={currentAffairs}
            completedLessonIds={completedLessonIds}
            revisions={revisions}
            studyTasks={studyTasks}
            quizAttempts={quizAttempts}
            mockAttempts={mockAttempts}
            onUpdatePlanConfig={handleUpdatePlanConfig}
            onToggleTask={handleToggleStudyTask}
            onAddStudyTask={handleAddStudyTask}
            onRearrangeMissedDays={handleRearrangeMissedDays}
            onReviewItem={handleReviewRevisionItem}
            onAdminCreateLesson={async (payload) => {
              const res = await fetch('/api/admin/lessons', {
                method: 'POST',
                headers: apiHeaders(),
                body: JSON.stringify(payload),
              });
              if (res.ok) {
                const data = await res.json();
                setLessons(data.lessons);
              }
            }}
            onAdminCreateQuestion={async (payload) => {
              const res = await fetch('/api/admin/questions', {
                method: 'POST',
                headers: apiHeaders(),
                body: JSON.stringify(payload),
              });
              if (res.ok) {
                const data = await res.json();
                setQuestions(data.questions);
              }
            }}
            onAdminCreateCurrentAffairs={async (payload) => {
              const res = await fetch('/api/admin/current-affairs', {
                method: 'POST',
                headers: apiHeaders(),
                body: JSON.stringify(payload),
              });
              if (res.ok) {
                const data = await res.json();
                setCurrentAffairs(data.currentAffairs);
              }
            }}
          />
        )}
      </main>

      {/* Compact 4-Tab Mobile Bottom Bar (<= 15% mobile sticky height) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 grid grid-cols-4 gap-1"
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavigateTab(item.id)}
            className={`flex flex-col items-center justify-center py-1 rounded-lg text-[11px] font-semibold ${
              activeTab === item.id
                ? 'text-blue-900 dark:text-blue-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {item.icon}
            <span className="mt-0.5 truncate">{item.label}</span>
          </button>
        ))}
      </nav>

      <OfflineIndicator />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={(nextSessionId, loggedInUser) => {
          const resolvedId = nextSessionId || loggedInUser?.id || 'demo-student-1';
          localStorage.setItem('tnpsc_session_user_id', resolvedId);
          setSessionId(resolvedId);
          setUser(loggedInUser);
        }}
        onQuickSwitchRole={handleQuickSwitchRole}
      />
    </div>
  );
}
