import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Upload,
  BookOpen,
  Play,
  X,
} from 'lucide-react';
import {
  loadStarterPracticeBank,
  validatePracticeBatch,
  type PracticeTestQuestion,
  type OptionKey,
} from '../data/practiceTestBank';

interface TnpscPracticeTestViewProps {
  userId: string;
  onBackHome: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];
const PAGE_SIZE = 50;

interface SavedPracticeProgress {
  subjectFilter: string;
  currentIndex: number;
  answers: Record<string, OptionKey>;
  correctCount: number;
  wrongCount: number;
  updatedAtIso?: string;
}

export const TnpscPracticeTestView: React.FC<TnpscPracticeTestViewProps> = ({
  userId,
  onBackHome,
}) => {
  const storageKey = `tnpsc_g4_practice_v3_${userId || 'guest'}`;
  const fallbackBank = useMemo(() => loadStarterPracticeBank(), []);

  // Launcher vs Active Test view ('launcher' gives clear Continue vs Start from First options)
  const [viewMode, setViewMode] = useState<'launcher' | 'active'>('launcher');

  // Bank metadata from /api/practice-test/summary (supports 10,000+ MCQs cleanly)
  const [totalBankCount, setTotalBankCount] = useState<number>(fallbackBank.length);
  const [subjects, setSubjects] = useState<string[]>([
    'All',
    'General Tamil',
    'General English',
    'General Studies',
    'Aptitude & Mental Ability',
  ]);
  const [subjectCounts, setSubjectCounts] = useState<Record<string, number>>({});
  const [summaryLoaded, setSummaryLoaded] = useState(false);

  // Per-user progress state (synced with MongoDB Atlas + localStorage)
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [wrongCount, setWrongCount] = useState<number>(0);

  // Paginated chunk cache: key = `${subject}::${pageNum}` -> PracticeTestQuestion[]
  const [chunkCache, setChunkCache] = useState<Record<string, PracticeTestQuestion[]>>({});
  const [loadingQuestion, setLoadingQuestion] = useState<boolean>(false);

  // UI helper states
  const [showCompletionCard, setShowCompletionCard] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [jumpInput, setJumpInput] = useState('');
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchJsonText, setBatchJsonText] = useState('');
  const [batchFeedback, setBatchFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const inflightChunksRef = useRef<Set<string>>(new Set());

  const activeSubjectTotal = useMemo(() => {
    if (subjectFilter === 'All') return totalBankCount;
    return subjectCounts[subjectFilter] ?? fallbackBank.filter((q) => q.subject === subjectFilter).length;
  }, [subjectFilter, totalBankCount, subjectCounts, fallbackBank]);

  const answeredCount = correctCount + wrongCount;
  const accuracyPct = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  // Save progress locally + to MongoDB Atlas
  const persistProgress = useCallback(
    (next: SavedPracticeProgress) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      fetch('/api/practice-test/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify(next),
      }).catch(() => {});
    },
    [storageKey, userId]
  );

  // Fetch bank summary & user's saved progress on mount / user change
  useEffect(() => {
    let cancelled = false;
    setSummaryLoaded(false);

    // Load local cache immediately first
    let localSaved: SavedPracticeProgress | null = null;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) localSaved = JSON.parse(raw) as SavedPracticeProgress;
    } catch {
      localSaved = null;
    }

    if (localSaved) {
      setSubjectFilter(localSaved.subjectFilter || 'All');
      setCurrentIndex(Math.max(0, Number(localSaved.currentIndex) || 0));
      setAnswers(localSaved.answers || {});
      setCorrectCount(Number(localSaved.correctCount) || 0);
      setWrongCount(Number(localSaved.wrongCount) || 0);
    } else {
      setSubjectFilter('All');
      setCurrentIndex(0);
      setAnswers({});
      setCorrectCount(0);
      setWrongCount(0);
    }

    fetch('/api/practice-test/summary', {
      headers: { 'x-user-id': userId },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (typeof data.totalCount === 'number' && data.totalCount > 0) {
          setTotalBankCount(data.totalCount);
        }
        if (Array.isArray(data.subjects) && data.subjects.length > 0) {
          setSubjects(data.subjects);
        }
        if (data.subjectCounts && typeof data.subjectCounts === 'object') {
          setSubjectCounts(data.subjectCounts);
        }
        // Prefer MongoDB remote progress if it exists and has more or newer progress
        const remote = data.progress as SavedPracticeProgress | null;
        if (remote) {
          const remoteAnswered = Object.keys(remote.answers || {}).length;
          const localAnswered = localSaved ? Object.keys(localSaved.answers || {}).length : 0;
          if (remoteAnswered >= localAnswered || !localSaved) {
            setSubjectFilter(remote.subjectFilter || 'All');
            setCurrentIndex(Math.max(0, Number(remote.currentIndex) || 0));
            setAnswers(remote.answers || {});
            setCorrectCount(Number(remote.correctCount) || 0);
            setWrongCount(Number(remote.wrongCount) || 0);
            try {
              localStorage.setItem(storageKey, JSON.stringify(remote));
            } catch {
              // Ignore
            }
          }
        }
      })
      .catch(() => {
        // Fallback metadata already present
      })
      .finally(() => {
        if (!cancelled) setSummaryLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, storageKey]);

  // Fetch a 50-question chunk from server / MongoDB Atlas
  const ensureChunkLoaded = useCallback(
    async (subject: string, pageNum: number) => {
      const key = `${subject}::${pageNum}`;
      if (chunkCache[key] || inflightChunksRef.current.has(key)) return;
      inflightChunksRef.current.add(key);

      const offset = pageNum * PAGE_SIZE;
      setLoadingQuestion(true);
      try {
        const params = new URLSearchParams({
          subject,
          offset: String(offset),
          limit: String(PAGE_SIZE),
        });
        const res = await fetch(`/api/practice-test/questions?${params.toString()}`, {
          headers: { 'x-user-id': userId },
        });
        if (res.ok) {
          const data = await res.json();
          const valid = validatePracticeBatch(data.questions || []);
          setChunkCache((prev) => ({ ...prev, [key]: valid }));
        }
      } catch {
        // Offline fallback slice
        const pool =
          subject === 'All'
            ? fallbackBank
            : fallbackBank.filter((q) => q.subject === subject);
        setChunkCache((prev) => ({
          ...prev,
          [key]: pool.slice(offset, offset + PAGE_SIZE),
        }));
      } finally {
        inflightChunksRef.current.delete(key);
        setLoadingQuestion(false);
      }
    },
    [chunkCache, fallbackBank, userId]
  );

  // Whenever active view or currentIndex / subjectFilter changes, load current chunk + prefetch next chunk
  useEffect(() => {
    if (viewMode !== 'active') return;
    const pageNum = Math.floor(currentIndex / PAGE_SIZE);
    ensureChunkLoaded(subjectFilter, pageNum);
    // Prefetch next chunk smoothly when user is in the last 10 questions of current page
    const posInPage = currentIndex % PAGE_SIZE;
    if (posInPage >= PAGE_SIZE - 10 && (pageNum + 1) * PAGE_SIZE < activeSubjectTotal) {
      ensureChunkLoaded(subjectFilter, pageNum + 1);
    }
  }, [viewMode, currentIndex, subjectFilter, activeSubjectTotal, ensureChunkLoaded]);

  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, activeSubjectTotal - 1));
  const currentPage = Math.floor(safeIndex / PAGE_SIZE);
  const indexInPage = safeIndex % PAGE_SIZE;
  const activeChunk = chunkCache[`${subjectFilter}::${currentPage}`];
  const currentQuestion: PracticeTestQuestion | undefined =
    activeChunk?.[indexInPage] ||
    (currentPage === 0
      ? (subjectFilter === 'All'
          ? fallbackBank
          : fallbackBank.filter((q) => q.subject === subjectFilter))[indexInPage]
      : undefined);

  const progressPct =
    activeSubjectTotal > 0 ? Math.round(((safeIndex + 1) / activeSubjectTotal) * 100) : 0;

  const hasSavedProgress = answeredCount > 0 || currentIndex > 0;

  // Continue where user left off
  const handleContinuePractice = () => {
    setShowCompletionCard(false);
    setConfirmResetOpen(false);
    setViewMode('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Start fresh from Question #1 (resets saved attempt in MongoDB + localStorage)
  const handleStartFromFirstFresh = async (nextSubject?: string) => {
    const targetSubject = nextSubject ?? subjectFilter;
    setSubjectFilter(targetSubject);
    setAnswers({});
    setCorrectCount(0);
    setWrongCount(0);
    setCurrentIndex(0);
    setShowCompletionCard(false);
    setConfirmResetOpen(false);
    setViewMode('active');

    const freshState: SavedPracticeProgress = {
      subjectFilter: targetSubject,
      currentIndex: 0,
      answers: {},
      correctCount: 0,
      wrongCount: 0,
      updatedAtIso: new Date().toISOString(),
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(freshState));
    } catch {
      // Ignore
    }
    fetch('/api/practice-test/progress/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ subjectFilter: targetSubject }),
    }).catch(() => {});

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Jump to Q#1 while keeping previous answers & score
  const handleGoToFirstKeepScore = () => {
    setCurrentIndex(0);
    setShowCompletionCard(false);
    setViewMode('active');
    persistProgress({
      subjectFilter,
      currentIndex: 0,
      answers,
      correctCount,
      wrongCount,
      updatedAtIso: new Date().toISOString(),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Instant validation & permanent option locking
  const handleSelectOption = (optionKey: OptionKey) => {
    if (!currentQuestion) return;
    if (answers[currentQuestion.id]) return;

    const isRight = optionKey === currentQuestion.correctAnswer;
    const nextAnswers = { ...answers, [currentQuestion.id]: optionKey };
    const nextCorrect = correctCount + (isRight ? 1 : 0);
    const nextWrong = wrongCount + (isRight ? 0 : 1);

    setAnswers(nextAnswers);
    setCorrectCount(nextCorrect);
    setWrongCount(nextWrong);

    persistProgress({
      subjectFilter,
      currentIndex: safeIndex,
      answers: nextAnswers,
      correctCount: nextCorrect,
      wrongCount: nextWrong,
      updatedAtIso: new Date().toISOString(),
    });
  };

  const handleMoveToIndex = (targetIdx: number) => {
    const clamped = Math.min(Math.max(0, targetIdx), Math.max(0, activeSubjectTotal - 1));
    setShowCompletionCard(false);
    setCurrentIndex(clamped);
    persistProgress({
      subjectFilter,
      currentIndex: clamped,
      answers,
      correctCount,
      wrongCount,
      updatedAtIso: new Date().toISOString(),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextQuestion = () => {
    if (safeIndex < activeSubjectTotal - 1) {
      handleMoveToIndex(safeIndex + 1);
    } else {
      setShowCompletionCard(true);
    }
  };

  const handlePreviousQuestion = () => {
    if (safeIndex > 0) {
      handleMoveToIndex(safeIndex - 1);
    }
  };

  const handleSwitchSubject = (nextSub: string) => {
    setSubjectFilter(nextSub);
    setCurrentIndex(0);
    setShowCompletionCard(false);
    if (viewMode === 'active') {
      persistProgress({
        subjectFilter: nextSub,
        currentIndex: 0,
        answers,
        correctCount,
        wrongCount,
        updatedAtIso: new Date().toISOString(),
      });
    }
  };

  const handleJumpToQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = parseInt(jumpInput, 10);
    if (!Number.isFinite(targetNum) || activeSubjectTotal === 0) return;
    handleMoveToIndex(targetNum - 1);
    setJumpInput('');
  };

  const handleAppendBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBatchFeedback(null);

    try {
      const parsed = JSON.parse(batchJsonText);
      const validIncoming = validatePracticeBatch(parsed);
      if (validIncoming.length === 0) {
        setBatchFeedback({
          type: 'error',
          message:
            'No valid questions found. Ensure each object has id, subject, topic, question, options {A,B,C,D}, correctAnswer (A-D), and explanation.',
        });
        return;
      }

      const res = await fetch('/api/practice-test/append-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
        body: JSON.stringify({ questions: validIncoming }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBatchFeedback({ type: 'error', message: data.error || 'Could not append batch.' });
        return;
      }

      setTotalBankCount(data.totalCount || totalBankCount + validIncoming.length);
      if (data.subjectCounts) setSubjectCounts(data.subjectCounts);
      setChunkCache({}); // Clear chunk cache so appended items appear cleanly
      setBatchJsonText('');
      setBatchFeedback({
        type: 'success',
        message: `Added ${data.addedCount} new question${data.addedCount === 1 ? '' : 's'} to MongoDB Atlas. Bank now holds ${(data.totalCount || 0).toLocaleString()} MCQs.`,
      });
    } catch {
      setBatchFeedback({
        type: 'error',
        message: 'Invalid JSON format. Paste a JSON array or {"questions": [...]} object.',
      });
    }
  };

  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isLocked = Boolean(selectedOption);
  const isSelectedCorrect =
    isLocked && currentQuestion && selectedOption === currentQuestion.correctAnswer;

  // ==================== LAUNCHER SCREEN: CONTINUE OR START FROM FIRST ====================
  if (viewMode === 'launcher') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        </div>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              TNPSC Group 4 Practice Test
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              <strong className="font-mono-tabular text-slate-900 dark:text-white">
                {totalBankCount.toLocaleString()}
              </strong>{' '}
              verified MCQs covering General Tamil, General English, General Studies, and Aptitude &
              Mental Ability — with instant validation and explanations.
            </p>
          </div>

          {/* Subject Selection with Exact Live Counts */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Choose Subject Scope
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {subjects.map((sub) => {
                const subCount =
                  sub === 'All' ? totalBankCount : subjectCounts[sub] ?? 0;
                const active = subjectFilter === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubjectFilter(sub)}
                    className={`rounded-lg border px-4 py-3 text-left transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'border-blue-900 bg-blue-900 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-xs font-semibold truncate">{sub}</span>
                    <span
                      className={`text-xs font-mono-tabular shrink-0 ${
                        active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {subCount.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Saved Progress Summary + Continue / Start From First Options */}
          {!summaryLoaded ? (
            <div className="py-6 text-xs text-slate-500 font-mono-tabular">
              Loading your saved practice progress...
            </div>
          ) : hasSavedProgress ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Saved Progress Found ({subjectFilter})
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-mono-tabular">
                    Last Position: Question {(safeIndex + 1).toLocaleString()} /{' '}
                    {activeSubjectTotal.toLocaleString()} · Answered: {answeredCount.toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono-tabular">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Correct: {correctCount}
                  </span>
                  <span className="font-semibold text-red-600 dark:text-red-400">
                    Wrong: {wrongCount}
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Accuracy: {accuracyPct}%
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleContinuePractice}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
                >
                  <Play className="w-4 h-4" />
                  <span>Continue from Question #{(safeIndex + 1).toLocaleString()}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStartFromFirstFresh(subjectFilter)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Start Fresh from Question #1</span>
                </button>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleGoToFirstKeepScore}
                  className="text-xs font-semibold text-blue-900 dark:text-blue-400 hover:underline"
                >
                  Or review from Question #1 without clearing your score
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleStartFromFirstFresh(subjectFilter)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>
                  Start from Question #1 ({activeSubjectTotal.toLocaleString()} MCQs)
                </span>
              </button>
            </div>
          )}
        </section>
      </div>
    );
  }

  // ==================== ACTIVE PRACTICE TEST VIEW ====================
  return (
    <div className="space-y-6">
      {/* Top Bar: Back + Start from First + Append */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('launcher')}
            className="text-xs font-semibold text-blue-900 dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            Change Mode / Subject
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {confirmResetOpen ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-2.5 py-1 text-xs">
              <span className="font-medium text-red-700 dark:text-red-300">
                Reset score & start at Q #1?
              </span>
              <button
                type="button"
                onClick={() => handleStartFromFirstFresh(subjectFilter)}
                className="rounded bg-red-600 px-2 py-0.5 font-semibold text-white hover:bg-red-700"
              >
                Yes, Start Q #1
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-1.5 py-0.5 font-semibold text-slate-600 dark:text-slate-300 hover:underline"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start from First</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setBatchFeedback(null);
              setShowBatchModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Append Questions</span>
          </button>
        </div>
      </div>

      {/* Header, Subject Filter, Progress Indicator & Live Score Counter */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              TNPSC Group 4 Practice Test
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
              Instant Validation · {totalBankCount.toLocaleString()} MCQs in Database · Auto-Saved
            </p>
          </div>

          {/* Live Score Counter (Correct / Wrong / Accuracy) */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs font-mono-tabular">
            <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Correct: {correctCount}</span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold text-red-600 dark:text-red-400">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>Wrong: {wrongCount}</span>
            </div>
            <div className="text-slate-600 dark:text-slate-300 font-semibold">
              Accuracy: {accuracyPct}%
            </div>
          </div>
        </div>

        {/* Subject Filter Controls */}
        <div
          role="tablist"
          aria-label="Filter practice test by subject"
          className="flex flex-wrap items-center gap-1.5 pt-4 border-t border-slate-100 dark:border-slate-800"
        >
          {subjects.map((sub) => (
            <button
              key={sub}
              type="button"
              role="tab"
              aria-selected={subjectFilter === sub}
              onClick={() => handleSwitchSubject(sub)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                subjectFilter === sub
                  ? 'bg-blue-900 text-white'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {sub} (
              {(sub === 'All' ? totalBankCount : subjectCounts[sub] ?? 0).toLocaleString()})
            </button>
          ))}
        </div>

        {/* Progress Indicator + Jump to Q# + Bar */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular">
            <span className="font-bold text-slate-900 dark:text-white">
              Question {(activeSubjectTotal > 0 ? safeIndex + 1 : 0).toLocaleString()} /{' '}
              {activeSubjectTotal.toLocaleString()}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-slate-500 dark:text-slate-400">
                Answered {answeredCount.toLocaleString()} ({progressPct}%)
              </span>
              {activeSubjectTotal > 10 && (
                <form onSubmit={handleJumpToQuestion} className="inline-flex items-center gap-1">
                  <label htmlFor="jump-q-input" className="sr-only">
                    Jump to question number
                  </label>
                  <input
                    id="jump-q-input"
                    type="number"
                    min={1}
                    max={activeSubjectTotal}
                    value={jumpInput}
                    onChange={(e) => setJumpInput(e.target.value)}
                    placeholder="Go to #"
                    className="w-24 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-900"
                  />
                  <button
                    type="submit"
                    className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Go
                  </button>
                </form>
              )}
            </div>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-900 dark:bg-blue-500 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main Single-Question Card or Completion Summary */}
      {showCompletionCard ? (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-6">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Practice Bank Complete
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              You have reached the end of the {subjectFilter} question set.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Correct</span>
              <p className="mt-1 text-2xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                {correctCount}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Wrong</span>
              <p className="mt-1 text-2xl font-bold font-mono-tabular text-red-600 dark:text-red-400">
                {wrongCount}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-4">
              <span className="text-xs text-slate-500">Accuracy</span>
              <p className="mt-1 text-2xl font-bold font-mono-tabular text-blue-900 dark:text-blue-400">
                {accuracyPct}%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleStartFromFirstFresh(subjectFilter)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start Fresh from Question #1</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Back to Home
            </button>
          </div>
        </section>
      ) : !currentQuestion ? (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 font-mono-tabular">
          {loadingQuestion ? 'Loading question from database...' : 'No question available at this index.'}
        </section>
      ) : (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          {/* Unboxed Question Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-blue-900 dark:text-blue-400">
                {currentQuestion.subject}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-tamil">{currentQuestion.topic}</span>
            </div>
            <span className="font-mono-tabular">{currentQuestion.id}</span>
          </div>

          {/* Question Stem */}
          <div className="max-w-3xl">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-tamil leading-relaxed">
              {currentQuestion.question}
            </h2>
          </div>

          {/* 4 Clickable Option Buttons (Instant Validation + Auto-Lock) */}
          <div className="space-y-3 max-w-3xl" role="group" aria-label="Answer choices">
            {OPTION_KEYS.map((key) => {
              const isSelected = selectedOption === key;
              const isActualCorrect = currentQuestion.correctAnswer === key;

              let containerStyle =
                'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:border-blue-900 dark:hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer';
              let badgeStyle =
                'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300';
              let statusTag: React.ReactNode = null;

              if (isLocked) {
                if (isActualCorrect) {
                  containerStyle =
                    'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 font-semibold cursor-default';
                  badgeStyle = 'border-emerald-600 bg-emerald-600 text-white';
                  statusTag = (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isSelected ? 'Correct' : 'Correct Answer'}</span>
                    </span>
                  );
                } else if (isSelected && !isActualCorrect) {
                  containerStyle =
                    'border-red-600 bg-red-50 dark:bg-red-950/50 text-red-950 dark:text-red-100 font-semibold cursor-default';
                  badgeStyle = 'border-red-600 bg-red-600 text-white';
                  statusTag = (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400 whitespace-nowrap shrink-0">
                      <XCircle className="w-4 h-4" />
                      <span>Wrong</span>
                    </span>
                  );
                } else {
                  containerStyle =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 text-slate-400 dark:text-slate-500 cursor-default';
                }
              }

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleSelectOption(key)}
                  className={`w-full text-left rounded-xl border px-4 py-3.5 text-sm sm:text-[15px] transition-colors flex items-center justify-between gap-3 ${containerStyle}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full border flex items-center justify-center font-mono-tabular text-xs font-bold shrink-0 ${badgeStyle}`}
                    >
                      {key}
                    </span>
                    <span className="font-tamil leading-snug">
                      {currentQuestion.options[key]}
                    </span>
                  </div>
                  {statusTag}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation Card (Appears immediately upon selecting an option) */}
          {isLocked && (
            <div
              role="region"
              aria-label="Answer Explanation"
              className="max-w-3xl rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-900 dark:text-blue-400" />
                  <span>Explanation</span>
                </h3>
                <span
                  className={`text-xs font-semibold ${
                    isSelectedCorrect
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {isSelectedCorrect
                    ? 'Great job — your answer is correct.'
                    : `Correct Option: ${currentQuestion.correctAnswer}`}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 font-tamil leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Navigation Footer */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={handlePreviousQuestion}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              <span>
                {safeIndex < activeSubjectTotal - 1 ? 'Next Question' : 'View Final Score'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Optional JSON Batch Appender Modal */}
      {showBatchModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="append-batch-title"
        >
          <div className="w-full max-w-xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h2
                  id="append-batch-title"
                  className="text-base font-bold text-slate-900 dark:text-white"
                >
                  Append Question Batch (JSON)
                </h2>
                <p className="text-xs text-slate-500">
                  Paste a JSON array of questions to append directly into MongoDB Atlas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBatchModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAppendBatch} className="space-y-3">
              <textarea
                rows={7}
                value={batchJsonText}
                onChange={(e) => setBatchJsonText(e.target.value)}
                placeholder={`[\n  {\n    "id": "tnpsc-g4-custom-1",\n    "subject": "General Studies",\n    "topic": "Indian Polity",\n    "question": "Which Part of the Constitution deals with Fundamental Rights?",\n    "options": { "A": "Part II", "B": "Part III", "C": "Part IV", "D": "Part V" },\n    "correctAnswer": "B",\n    "explanation": "Part III (Articles 12 to 35) covers Fundamental Rights."\n  }\n]`}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-xs font-mono text-slate-900 dark:text-white"
              />

              {batchFeedback && (
                <p
                  className={`text-xs font-medium ${
                    batchFeedback.type === 'success'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {batchFeedback.message}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBatchModal(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Import & Append Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
