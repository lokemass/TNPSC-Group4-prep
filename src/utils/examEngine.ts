export type LanguageMode = 'bilingual' | 'ta' | 'en';

export type SubjectCode = 'TAMIL' | 'GS' | 'APTITUDE';

export interface QuestionItem {
  id: string;
  subject: SubjectCode;
  unitId: string;
  unitTitle: string;
  chapterId: string;
  chapterTitle: string;
  topic: string;
  questionTa: string;
  questionEn: string;
  optionsTa: [string, string, string, string];
  optionsEn: [string, string, string, string];
  correctOptionIndex: 0 | 1 | 2 | 3;
  explanationTa: string;
  explanationEn: string;
  difficulty: 'easy' | 'medium' | 'hard';
  sourceType: 'PYQ_VERIFIED' | 'PRACTICE_AI' | 'OFFICIAL_SAMPLE';
  sourceName: string;
  examYear?: number;
  verifiedByAdmin: boolean;
  recommendedLessonId: string;
}

export interface SubjectScoreSummary {
  subject: SubjectCode;
  label: string;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  marksObtained: number;
  maxMarks: number;
  accuracy: number;
}

export interface MockExamResult {
  totalQuestions: number;
  totalMarks: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPercentage: number;
  timeSpentSeconds: number;
  partAQualified: boolean;
  subjectBreakdown: Record<SubjectCode, SubjectScoreSummary>;
  weakSubjects: SubjectCode[];
  strongSubjects: SubjectCode[];
  recommendedLessonIds: string[];
}

export const TNPSC_GROUP4_SCHEME = {
  totalQuestions: 200,
  totalMarks: 300,
  marksPerQuestion: 1.5,
  negativeMarking: 0,
  durationMinutes: 180,
  partAMinQualifyingPercentage: 40,
  distribution: {
    TAMIL: 100,
    GS: 75,
    APTITUDE: 25,
  },
} as const;

export const REVISION_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

/**
 * Evaluates a mock exam or practice submission using official TNPSC Group 4 rules
 * (1.5 marks per question, 0 negative marking, 40% minimum qualifying threshold in Part A General Tamil).
 */
export function calculateMockExamResult(
  questions: QuestionItem[],
  responses: Record<string, number | null | undefined>,
  timeSpentSeconds: number
): MockExamResult {
  const marksPerQuestion = TNPSC_GROUP4_SCHEME.marksPerQuestion;

  const subjectBreakdown: Record<SubjectCode, SubjectScoreSummary> = {
    TAMIL: {
      subject: 'TAMIL',
      label: 'General Tamil (பொதுத்தமிழ்)',
      totalQuestions: 0,
      correct: 0,
      incorrect: 0,
      unanswered: 0,
      marksObtained: 0,
      maxMarks: 0,
      accuracy: 0,
    },
    GS: {
      subject: 'GS',
      label: 'General Studies (பொது அறிவு)',
      totalQuestions: 0,
      correct: 0,
      incorrect: 0,
      unanswered: 0,
      marksObtained: 0,
      maxMarks: 0,
      accuracy: 0,
    },
    APTITUDE: {
      subject: 'APTITUDE',
      label: 'Aptitude & Mental Ability (திறனறிவு)',
      totalQuestions: 0,
      correct: 0,
      incorrect: 0,
      unanswered: 0,
      marksObtained: 0,
      maxMarks: 0,
      accuracy: 0,
    },
  };

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  const recommendedSet = new Set<string>();

  for (const q of questions) {
    const sub = subjectBreakdown[q.subject];
    sub.totalQuestions += 1;
    sub.maxMarks = Number((sub.totalQuestions * marksPerQuestion).toFixed(2));

    const selected = responses[q.id];
    if (selected === undefined || selected === null || selected < 0) {
      unansweredCount += 1;
      sub.unanswered += 1;
      if (q.recommendedLessonId) recommendedSet.add(q.recommendedLessonId);
    } else if (selected === q.correctOptionIndex) {
      correctCount += 1;
      sub.correct += 1;
      sub.marksObtained = Number((sub.correct * marksPerQuestion).toFixed(2));
    } else {
      incorrectCount += 1;
      sub.incorrect += 1;
      if (q.recommendedLessonId) recommendedSet.add(q.recommendedLessonId);
    }
  }

  const weakSubjects: SubjectCode[] = [];
  const strongSubjects: SubjectCode[] = [];

  (Object.keys(subjectBreakdown) as SubjectCode[]).forEach((code) => {
    const sub = subjectBreakdown[code];
    const attempted = sub.correct + sub.incorrect;
    sub.accuracy = attempted > 0 ? Math.round((sub.correct / attempted) * 100) : 0;
    const scoreRatio = sub.totalQuestions > 0 ? (sub.correct / sub.totalQuestions) * 100 : 0;
    if (sub.totalQuestions > 0) {
      if (scoreRatio < 60) {
        weakSubjects.push(code);
      } else if (scoreRatio >= 75) {
        strongSubjects.push(code);
      }
    }
  });

  const totalQuestions = questions.length;
  const totalMarks = Number((correctCount * marksPerQuestion).toFixed(2));
  const maxMarks = Number((totalQuestions * marksPerQuestion).toFixed(2));
  const totalAttempted = correctCount + incorrectCount;
  const accuracyPercentage =
    totalAttempted > 0 ? Math.round((correctCount / totalAttempted) * 100) : 0;

  const tamilSummary = subjectBreakdown.TAMIL;
  const tamilPercentage =
    tamilSummary.totalQuestions > 0
      ? (tamilSummary.correct / tamilSummary.totalQuestions) * 100
      : 100;
  const partAQualified = tamilPercentage >= TNPSC_GROUP4_SCHEME.partAMinQualifyingPercentage;

  return {
    totalQuestions,
    totalMarks,
    maxMarks,
    correctCount,
    incorrectCount,
    unansweredCount,
    accuracyPercentage,
    timeSpentSeconds,
    partAQualified,
    subjectBreakdown,
    weakSubjects,
    strongSubjects,
    recommendedLessonIds: Array.from(recommendedSet),
  };
}

export interface MistakeEntry {
  id: string;
  userId: string;
  questionId: string;
  questionTa: string;
  questionEn: string;
  optionsTa: [string, string, string, string];
  optionsEn: [string, string, string, string];
  selectedOptionIndex: number;
  correctOptionIndex: number;
  explanationTa: string;
  explanationEn: string;
  subject: SubjectCode;
  unitTitle: string;
  topic: string;
  mistakeCount: number;
  lastMistakeDate: string;
  recommendedLessonId: string;
  resolved: boolean;
}

/**
 * Updates the student's Automatic Mistake Notebook when questions are answered.
 * Increments mistakeCount on repeated mistakes, and marks resolved if answered right on retry.
 */
export function updateMistakeNotebookEntries(
  existingMistakes: MistakeEntry[],
  questions: QuestionItem[],
  responses: Record<string, number | null | undefined>,
  userId: string,
  nowIso: string = new Date().toISOString()
): MistakeEntry[] {
  const byQuestionId = new Map<string, MistakeEntry>();
  for (const item of existingMistakes) {
    byQuestionId.set(item.questionId, { ...item });
  }

  for (const q of questions) {
    const selected = responses[q.id];
    if (selected === undefined || selected === null || selected < 0) {
      continue;
    }

    const existing = byQuestionId.get(q.id);
    if (selected !== q.correctOptionIndex) {
      if (existing) {
        existing.selectedOptionIndex = selected;
        existing.mistakeCount += 1;
        existing.lastMistakeDate = nowIso;
        existing.resolved = false;
      } else {
        byQuestionId.set(q.id, {
          id: `mistake-${userId}-${q.id}`,
          userId,
          questionId: q.id,
          questionTa: q.questionTa,
          questionEn: q.questionEn,
          optionsTa: q.optionsTa,
          optionsEn: q.optionsEn,
          selectedOptionIndex: selected,
          correctOptionIndex: q.correctOptionIndex,
          explanationTa: q.explanationTa,
          explanationEn: q.explanationEn,
          subject: q.subject,
          unitTitle: q.unitTitle,
          topic: q.topic,
          mistakeCount: 1,
          lastMistakeDate: nowIso,
          recommendedLessonId: q.recommendedLessonId,
          resolved: false,
        });
      }
    } else if (existing) {
      existing.resolved = true;
    }
  }

  return Array.from(byQuestionId.values()).sort(
    (a, b) => b.mistakeCount - a.mistakeCount || b.lastMistakeDate.localeCompare(a.lastMistakeDate)
  );
}

export interface RevisionScheduleItem {
  id: string;
  userId: string;
  targetType: 'lesson' | 'mistake' | 'fact' | 'chapter';
  targetId: string;
  titleTa: string;
  titleEn: string;
  subject: SubjectCode;
  stage: 1 | 2 | 3 | 4 | 5;
  intervalDays: number;
  nextReviewDate: string; // YYYY-MM-DD
  lastReviewedDate: string; // YYYY-MM-DD
  masteryScore: number;
}

/**
 * Calculates the next spaced repetition schedule (1, 3, 7, 14, 30 days)
 * adapting frequency based on student recall rating.
 */
export function calculateNextRevisionSchedule(
  currentStage: 1 | 2 | 3 | 4 | 5,
  performanceRating: 'again' | 'hard' | 'good' | 'easy',
  referenceDateStr: string
): { nextStage: 1 | 2 | 3 | 4 | 5; intervalDays: number; nextReviewDate: string } {
  let nextStage: 1 | 2 | 3 | 4 | 5 = currentStage;

  if (performanceRating === 'again') {
    nextStage = 1;
  } else if (performanceRating === 'hard') {
    nextStage = currentStage;
  } else if (performanceRating === 'good') {
    nextStage = Math.min(5, currentStage + 1) as 1 | 2 | 3 | 4 | 5;
  } else if (performanceRating === 'easy') {
    nextStage = Math.min(5, currentStage + 2) as 1 | 2 | 3 | 4 | 5;
  }

  const intervalDays = REVISION_INTERVAL_DAYS[nextStage - 1];
  const baseDate = new Date(`${referenceDateStr}T00:00:00.000Z`);
  baseDate.setUTCDate(baseDate.getUTCDate() + intervalDays);
  const nextReviewDate = baseDate.toISOString().slice(0, 10);

  return {
    nextStage,
    intervalDays,
    nextReviewDate,
  };
}

export interface DailyStudyAllocation {
  generalStudiesMinutes: number;
  generalTamilMinutes: number;
  aptitudeMinutes: number;
  mcqPracticeMinutes: number;
  revisionMinutes: number;
  currentAffairsMinutes: number;
  totalMinutes: number;
}

/**
 * Computes daily study timetable allocation scaled from the default 2-hour (120-min) TNPSC schedule:
 * 30m GS, 25m Tamil, 25m Aptitude, 20m MCQ, 10m Revision, 10m Current Affairs.
 */
export function calculateDailyStudyAllocation(dailyHours: number): DailyStudyAllocation {
  const totalMinutes = Math.max(30, Math.round(dailyHours * 60));
  const ratio = totalMinutes / 120;

  const generalStudiesMinutes = Math.round(30 * ratio);
  const generalTamilMinutes = Math.round(25 * ratio);
  const aptitudeMinutes = Math.round(25 * ratio);
  const mcqPracticeMinutes = Math.round(20 * ratio);
  const revisionMinutes = Math.round(10 * ratio);
  const currentAffairsMinutes =
    totalMinutes -
    (generalStudiesMinutes +
      generalTamilMinutes +
      aptitudeMinutes +
      mcqPracticeMinutes +
      revisionMinutes);

  return {
    generalStudiesMinutes,
    generalTamilMinutes,
    aptitudeMinutes,
    mcqPracticeMinutes,
    revisionMinutes,
    currentAffairsMinutes: Math.max(5, currentAffairsMinutes),
    totalMinutes,
  };
}

export interface StudyTaskItem {
  id: string;
  scheduledDate: string; // YYYY-MM-DD
  category: 'GS' | 'TAMIL' | 'APTITUDE' | 'MCQ' | 'REVISION' | 'CA';
  titleTa: string;
  titleEn: string;
  durationMinutes: number;
  lessonId?: string;
  completed: boolean;
  rescheduledCount: number;
}

/**
 * Rearranges missed / overdue study tasks across remaining preparation days
 * without silently removing any unfinished lessons.
 */
export function rearrangeMissedStudyTasks(
  tasks: StudyTaskItem[],
  currentDateStr: string,
  examDateStr: string
): StudyTaskItem[] {
  const updated = tasks.map((t) => ({ ...t }));
  const overduePending = updated.filter(
    (t) => !t.completed && t.scheduledDate < currentDateStr
  );

  if (overduePending.length === 0) {
    return updated;
  }

  const startMs = new Date(`${currentDateStr}T00:00:00.000Z`).getTime();
  const endMs = new Date(`${examDateStr}T00:00:00.000Z`).getTime();
  const totalDaysRemaining = Math.max(
    1,
    Math.min(30, Math.floor((endMs - startMs) / (1000 * 60 * 60 * 24)) + 1)
  );

  overduePending.forEach((task, index) => {
    const dayOffset = index % totalDaysRemaining;
    const targetDate = new Date(startMs);
    targetDate.setUTCDate(targetDate.getUTCDate() + dayOffset);
    task.scheduledDate = targetDate.toISOString().slice(0, 10);
    task.rescheduledCount += 1;
  });

  return updated.sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
}
