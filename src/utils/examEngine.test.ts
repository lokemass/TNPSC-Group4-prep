import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMockExamResult,
  updateMistakeNotebookEntries,
  calculateNextRevisionSchedule,
  calculateDailyStudyAllocation,
  rearrangeMissedStudyTasks,
  type QuestionItem,
  type StudyTaskItem,
} from './examEngine';

const sampleQuestions: QuestionItem[] = [
  {
    id: 'q1',
    subject: 'TAMIL',
    unitId: 'u-ta-1',
    unitTitle: 'இலக்கணம்',
    chapterId: 'ch-ta-1',
    chapterTitle: 'எழுத்து இலக்கணம்',
    topic: 'முதலெழுத்துக்கள்',
    questionTa: 'தமிழில் உள்ள முதலெழுத்துக்கள் மொத்தம் எத்தனை?',
    questionEn: 'How many primary letters (Mudhal Ezhuthukkal) are there in Tamil?',
    optionsTa: ['12', '18', '30', '216'],
    optionsEn: ['12', '18', '30', '216'],
    correctOptionIndex: 2,
    explanationTa: 'உயிரெழுத்து 12 + மெய்யெழுத்து 18 = 30 முதலெழுத்துக்கள்.',
    explanationEn: '12 vowels + 18 consonants = 30 primary letters.',
    difficulty: 'easy',
    sourceType: 'PYQ_VERIFIED',
    sourceName: 'TNPSC Group 4 Official Paper 2022',
    examYear: 2022,
    verifiedByAdmin: true,
    recommendedLessonId: 'lesson-ta-1',
  },
  {
    id: 'q2',
    subject: 'GS',
    unitId: 'u-gs-4',
    unitTitle: 'Indian Polity',
    chapterId: 'ch-gs-4',
    chapterTitle: 'Fundamental Rights',
    topic: 'Constitutional Remedies',
    questionTa: 'இந்திய அரசியலமைப்பின் இதயம் மற்றும் ஆன்மா என அம்பேத்கர் குறிப்பிட்ட சட்டப்பிரிவு எது?',
    questionEn: 'Which Article was described by Dr. B.R. Ambedkar as the heart and soul of the Indian Constitution?',
    optionsTa: ['பிரிவு 14', 'பிரிவு 19', 'பிரிவு 21', 'பிரிவு 32'],
    optionsEn: ['Article 14', 'Article 19', 'Article 21', 'Article 32'],
    correctOptionIndex: 3,
    explanationTa: 'சட்டப்பிரிவு 32 அரசியலமைப்புக்குட்பட்டு தீர்வு காணும் உரிமையை வழங்குகிறது.',
    explanationEn: 'Article 32 guarantees the Right to Constitutional Remedies.',
    difficulty: 'medium',
    sourceType: 'PYQ_VERIFIED',
    sourceName: 'TNPSC Group 4 Official Paper 2022',
    examYear: 2022,
    verifiedByAdmin: true,
    recommendedLessonId: 'lesson-gs-1',
  },
  {
    id: 'q3',
    subject: 'APTITUDE',
    unitId: 'u-apt-1',
    unitTitle: 'Aptitude',
    chapterId: 'ch-apt-1',
    chapterTitle: 'HCF & LCM',
    topic: 'HCF and LCM',
    questionTa: 'இரு எண்களின் பெருக்கற்பலன் 1600 மற்றும் அவற்றின் மீ.பொ.வ (HCF) 5 எனில், மீ.சி.ம (LCM) காண்க.',
    questionEn: 'If the product of two numbers is 1600 and their HCF is 5, find their LCM.',
    optionsTa: ['320', '240', '400', '160'],
    optionsEn: ['320', '240', '400', '160'],
    correctOptionIndex: 0,
    explanationTa: 'LCM = 1600 / 5 = 320.',
    explanationEn: 'Product of two numbers = HCF × LCM => LCM = 1600 / 5 = 320.',
    difficulty: 'easy',
    sourceType: 'PYQ_VERIFIED',
    sourceName: 'TNPSC Group 4 Official Paper 2022',
    examYear: 2022,
    verifiedByAdmin: true,
    recommendedLessonId: 'lesson-apt-1',
  },
];

test('calculateMockExamResult computes 1.5 marks per question and subject breakdown accurately', () => {
  const result = calculateMockExamResult(
    sampleQuestions,
    { q1: 2, q2: 1, q3: null },
    1800
  );

  assert.equal(result.totalQuestions, 3);
  assert.equal(result.correctCount, 1);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.unansweredCount, 1);
  assert.equal(result.totalMarks, 1.5);
  assert.equal(result.maxMarks, 4.5);
  assert.equal(result.accuracyPercentage, 50);
  assert.equal(result.partAQualified, true);
  assert.ok(result.recommendedLessonIds.includes('lesson-gs-1'));
  assert.ok(result.recommendedLessonIds.includes('lesson-apt-1'));
});

test('updateMistakeNotebookEntries tracks new mistakes, increments repeated mistakes, and resolves fixed ones', () => {
  const firstPass = updateMistakeNotebookEntries(
    [],
    sampleQuestions,
    { q1: 2, q2: 0 },
    'student-1',
    '2026-11-01T10:00:00.000Z'
  );

  assert.equal(firstPass.length, 1);
  assert.equal(firstPass[0].questionId, 'q2');
  assert.equal(firstPass[0].mistakeCount, 1);
  assert.equal(firstPass[0].resolved, false);

  const secondPass = updateMistakeNotebookEntries(
    firstPass,
    sampleQuestions,
    { q2: 1 },
    'student-1',
    '2026-11-02T10:00:00.000Z'
  );
  assert.equal(secondPass[0].mistakeCount, 2);

  const thirdPass = updateMistakeNotebookEntries(
    secondPass,
    sampleQuestions,
    { q2: 3 },
    'student-1',
    '2026-11-03T10:00:00.000Z'
  );
  assert.equal(thirdPass[0].resolved, true);
});

test('calculateNextRevisionSchedule follows 1-3-7-14-30 day spaced repetition intervals', () => {
  const s1To2 = calculateNextRevisionSchedule(1, 'good', '2026-11-01');
  assert.equal(s1To2.nextStage, 2);
  assert.equal(s1To2.intervalDays, 3);
  assert.equal(s1To2.nextReviewDate, '2026-11-04');

  const resetOnAgain = calculateNextRevisionSchedule(4, 'again', '2026-11-01');
  assert.equal(resetOnAgain.nextStage, 1);
  assert.equal(resetOnAgain.intervalDays, 1);
  assert.equal(resetOnAgain.nextReviewDate, '2026-11-02');
});

test('calculateDailyStudyAllocation preserves exact 120-minute default breakdown', () => {
  const alloc = calculateDailyStudyAllocation(2);
  assert.equal(alloc.totalMinutes, 120);
  assert.equal(alloc.generalStudiesMinutes, 30);
  assert.equal(alloc.generalTamilMinutes, 25);
  assert.equal(alloc.aptitudeMinutes, 25);
  assert.equal(alloc.mcqPracticeMinutes, 20);
  assert.equal(alloc.revisionMinutes, 10);
  assert.equal(alloc.currentAffairsMinutes, 10);
});

test('rearrangeMissedStudyTasks redistributes overdue tasks without dropping any unfinished lessons', () => {
  const tasks: StudyTaskItem[] = [
    {
      id: 't1',
      scheduledDate: '2026-10-28',
      category: 'TAMIL',
      titleTa: 'இலக்கணம் பாடம் 1',
      titleEn: 'Grammar Lesson 1',
      durationMinutes: 25,
      lessonId: 'lesson-ta-1',
      completed: false,
      rescheduledCount: 0,
    },
    {
      id: 't2',
      scheduledDate: '2026-10-29',
      category: 'GS',
      titleTa: 'இந்திய அரசியலமைப்பு',
      titleEn: 'Indian Polity Lesson 1',
      durationMinutes: 30,
      lessonId: 'lesson-gs-1',
      completed: false,
      rescheduledCount: 0,
    },
  ];

  const rearranged = rearrangeMissedStudyTasks(tasks, '2026-11-01', '2026-11-10');
  assert.equal(rearranged.length, 2);
  assert.equal(rearranged[0].scheduledDate >= '2026-11-01', true);
  assert.equal(rearranged[0].rescheduledCount, 1);
  assert.equal(rearranged[1].rescheduledCount, 1);
});
