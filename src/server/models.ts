import mongoose, { Schema } from 'mongoose';

/**
 * Complete MongoDB Atlas Mongoose Schema Architecture for TNPSC Smart Prep
 * Covers all 19 collections with indexes and validation.
 */

const UserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    username: { type: String, trim: true, lowercase: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
    languagePreference: { type: String, enum: ['bilingual', 'ta', 'en'], default: 'bilingual' },
    dailyTargetHours: { type: Number, default: 2, min: 0.5, max: 14 },
    targetExamDate: { type: String, default: '2027-02-14' },
    planDurationDays: { type: Number, enum: [30, 60, 90], default: 60 },
    streakDays: { type: Number, default: 1 },
    totalStudyMinutes: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'users' }
);

const SubjectSchema = new Schema(
  {
    code: { type: String, enum: ['TAMIL', 'GS', 'APTITUDE'], required: true, unique: true },
    titleTa: { type: String, required: true },
    titleEn: { type: String, required: true },
    totalQuestions: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
  },
  { timestamps: true, collection: 'subjects' }
);

const UnitSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    subject: { type: String, enum: ['TAMIL', 'GS', 'APTITUDE'], required: true, index: true },
    unitNumber: { type: Number, required: true },
    titleTa: { type: String, required: true },
    titleEn: { type: String, required: true },
    descriptionTa: { type: String, required: true },
    descriptionEn: { type: String, required: true },
    weightageQuestions: { type: Number, required: true },
  },
  { timestamps: true, collection: 'units' }
);

const ChapterSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    unitId: { type: String, required: true, index: true },
    code: { type: String, required: true },
    titleTa: { type: String, required: true },
    titleEn: { type: String, required: true },
    lessonIds: [{ type: String }],
    estimatedMinutes: { type: Number, default: 35 },
  },
  { timestamps: true, collection: 'chapters' }
);

const LessonSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    subject: { type: String, enum: ['TAMIL', 'GS', 'APTITUDE'], required: true, index: true },
    unitId: { type: String, required: true, index: true },
    unitTitleTa: { type: String, required: true },
    unitTitleEn: { type: String, required: true },
    chapterId: { type: String, required: true },
    chapterTitleTa: { type: String, required: true },
    chapterTitleEn: { type: String, required: true },
    titleTa: { type: String, required: true },
    titleEn: { type: String, required: true },
    estimatedMinutes: { type: Number, default: 35 },
    statusLabel: {
      type: String,
      enum: ['VERIFIED_OFFICIAL_SYLLABUS', 'AI_ASSISTED_ADMIN_REVIEWED'],
      default: 'VERIFIED_OFFICIAL_SYLLABUS',
    },
    sourceAttribution: { type: String, required: true },
    published: { type: Boolean, default: true, index: true },
    introductionTa: { type: String, required: true },
    introductionEn: { type: String, required: true },
    beginnerExplanationTa: { type: String, required: true },
    beginnerExplanationEn: { type: String, required: true },
    tamilExplanation: { type: String, required: true },
    englishExplanation: { type: String, required: true },
    importantFacts: [{ ta: String, en: String }],
    examples: [{ titleTa: String, titleEn: String, workTa: String, workEn: String }],
    examOrientedNotes: [{ ta: String, en: String }],
    importantDatesAndPersonalities: [
      { labelTa: String, labelEn: String, detailTa: String, detailEn: String },
    ],
    memoryTricks: [{ ta: String, en: String }],
    shortSummaryTa: { type: String, required: true },
    shortSummaryEn: { type: String, required: true },
    practiceQuestionIds: [{ type: String }],
  },
  { timestamps: true, collection: 'lessons' }
);

const QuestionSourceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    sourceType: {
      type: String,
      enum: ['PYQ_VERIFIED', 'PRACTICE_AI', 'OFFICIAL_SAMPLE'],
      required: true,
    },
    examYear: { type: Number },
    notificationRef: { type: String },
    verifiedByAdmin: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'question_sources' }
);

const QuestionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    subject: { type: String, enum: ['TAMIL', 'GS', 'APTITUDE'], required: true, index: true },
    unitId: { type: String, required: true, index: true },
    unitTitle: { type: String, required: true },
    chapterId: { type: String, required: true },
    chapterTitle: { type: String, required: true },
    topic: { type: String, required: true, index: true },
    questionTa: { type: String, required: true },
    questionEn: { type: String, required: true },
    optionsTa: [{ type: String, required: true }],
    optionsEn: [{ type: String, required: true }],
    correctOptionIndex: { type: Number, required: true, min: 0, max: 3 },
    explanationTa: { type: String, required: true },
    explanationEn: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium', index: true },
    sourceType: {
      type: String,
      enum: ['PYQ_VERIFIED', 'PRACTICE_AI', 'OFFICIAL_SAMPLE'],
      required: true,
      index: true,
    },
    sourceName: { type: String, required: true },
    examYear: { type: Number, index: true },
    verifiedByAdmin: { type: Boolean, default: false, index: true },
    recommendedLessonId: { type: String, required: true },
  },
  { timestamps: true, collection: 'questions' }
);

const QuizAttemptSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    subject: { type: String, required: true },
    totalQuestions: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    incorrectCount: { type: Number, required: true },
    accuracyPercentage: { type: Number, required: true },
    timeSpentSeconds: { type: Number, default: 0 },
    completedAt: { type: String, required: true },
  },
  { timestamps: true, collection: 'quiz_attempts' }
);

const MockTestSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    titleTa: { type: String, required: true },
    titleEn: { type: String, required: true },
    totalQuestions: { type: Number, default: 200 },
    totalMarks: { type: Number, default: 300 },
    durationMinutes: { type: Number, default: 180 },
    questionIds: [{ type: String }],
  },
  { timestamps: true, collection: 'mock_tests' }
);

const MockAttemptSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    mode: { type: String, enum: ['full200', 'diagnostic25'], default: 'diagnostic25' },
    totalQuestions: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    maxMarks: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    incorrectCount: { type: Number, required: true },
    unansweredCount: { type: Number, required: true },
    accuracyPercentage: { type: Number, required: true },
    timeSpentSeconds: { type: Number, required: true },
    partAQualified: { type: Boolean, required: true },
    completedAt: { type: String, required: true },
  },
  { timestamps: true, collection: 'mock_attempts' }
);

const StudyPlanSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    planDurationDays: { type: Number, enum: [30, 60, 90], default: 60 },
    dailyHours: { type: Number, default: 2 },
    targetExamDate: { type: String, required: true },
    languageMode: { type: String, enum: ['bilingual', 'ta', 'en'], default: 'bilingual' },
  },
  { timestamps: true, collection: 'study_plans' }
);

const StudyTaskSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    scheduledDate: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: ['GS', 'TAMIL', 'APTITUDE', 'MCQ', 'REVISION', 'CA'],
      required: true,
    },
    titleTa: { type: String, required: true },
    titleEn: { type: String, required: true },
    durationMinutes: { type: Number, required: true },
    lessonId: { type: String },
    completed: { type: Boolean, default: false },
    rescheduledCount: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'study_tasks' }
);

const UserProgressSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    completedLessonIds: [{ type: String }],
    lastVisitedLessonId: { type: String, default: 'lesson-ta-1' },
    totalStudyMinutes: { type: Number, default: 840 },
    streakDays: { type: Number, default: 7 },
  },
  { timestamps: true, collection: 'user_progress' }
);

const BookmarkSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    targetType: { type: String, enum: ['lesson', 'question'], required: true },
    targetId: { type: String, required: true },
    createdAt: { type: String, required: true },
  },
  { timestamps: true, collection: 'bookmarks' }
);

const MistakeNotebookSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    questionId: { type: String, required: true, index: true },
    questionTa: { type: String, required: true },
    questionEn: { type: String, required: true },
    optionsTa: [{ type: String }],
    optionsEn: [{ type: String }],
    selectedOptionIndex: { type: Number, required: true },
    correctOptionIndex: { type: Number, required: true },
    explanationTa: { type: String, required: true },
    explanationEn: { type: String, required: true },
    subject: { type: String, enum: ['TAMIL', 'GS', 'APTITUDE'], required: true, index: true },
    unitTitle: { type: String, required: true },
    topic: { type: String, required: true, index: true },
    mistakeCount: { type: Number, default: 1 },
    lastMistakeDate: { type: String, required: true },
    recommendedLessonId: { type: String, required: true },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'mistake_notebook' }
);

const RevisionScheduleSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    targetType: { type: String, enum: ['lesson', 'mistake', 'fact', 'chapter'], required: true },
    targetId: { type: String, required: true },
    titleTa: { type: String, required: true },
    titleEn: { type: String, required: true },
    subject: { type: String, enum: ['TAMIL', 'GS', 'APTITUDE'], required: true },
    stage: { type: Number, enum: [1, 2, 3, 4, 5], default: 1 },
    intervalDays: { type: Number, default: 1 },
    nextReviewDate: { type: String, required: true, index: true },
    lastReviewedDate: { type: String, required: true },
    masteryScore: { type: Number, default: 60 },
  },
  { timestamps: true, collection: 'revision_schedule' }
);

const CurrentAffairsSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    category: { type: String, required: true, index: true },
    titleTa: { type: String, required: true },
    titleEn: { type: String, required: true },
    summaryTa: { type: String, required: true },
    summaryEn: { type: String, required: true },
    importantFactsTa: [{ type: String }],
    importantFactsEn: [{ type: String }],
    publicationDate: { type: String, required: true, index: true },
    sourceName: { type: String, required: true },
    sourceLink: { type: String, required: true },
    verifiedByAdmin: { type: Boolean, default: true },
    relatedQuestionIds: [{ type: String }],
  },
  { timestamps: true, collection: 'current_affairs' }
);

const AiChatHistorySchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    topicContext: { type: String },
    createdAt: { type: String, required: true },
  },
  { timestamps: true, collection: 'ai_chat_history' }
);

const NotificationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    titleTa: { type: String, required: true },
    titleEn: { type: String, required: true },
    type: { type: String, enum: ['revision', 'streak', 'mock', 'system'], default: 'system' },
    read: { type: Boolean, default: false },
    createdAt: { type: String, required: true },
  },
  { timestamps: true, collection: 'notifications' }
);

export const Models = {
  User: mongoose.models.User || mongoose.model('User', UserSchema),
  Subject: mongoose.models.Subject || mongoose.model('Subject', SubjectSchema),
  Unit: mongoose.models.Unit || mongoose.model('Unit', UnitSchema),
  Chapter: mongoose.models.Chapter || mongoose.model('Chapter', ChapterSchema),
  Lesson: mongoose.models.Lesson || mongoose.model('Lesson', LessonSchema),
  QuestionSource:
    mongoose.models.QuestionSource || mongoose.model('QuestionSource', QuestionSourceSchema),
  Question: mongoose.models.Question || mongoose.model('Question', QuestionSchema),
  QuizAttempt: mongoose.models.QuizAttempt || mongoose.model('QuizAttempt', QuizAttemptSchema),
  MockTest: mongoose.models.MockTest || mongoose.model('MockTest', MockTestSchema),
  MockAttempt: mongoose.models.MockAttempt || mongoose.model('MockAttempt', MockAttemptSchema),
  StudyPlan: mongoose.models.StudyPlan || mongoose.model('StudyPlan', StudyPlanSchema),
  StudyTask: mongoose.models.StudyTask || mongoose.model('StudyTask', StudyTaskSchema),
  UserProgress: mongoose.models.UserProgress || mongoose.model('UserProgress', UserProgressSchema),
  Bookmark: mongoose.models.Bookmark || mongoose.model('Bookmark', BookmarkSchema),
  MistakeNotebook:
    mongoose.models.MistakeNotebook || mongoose.model('MistakeNotebook', MistakeNotebookSchema),
  RevisionSchedule:
    mongoose.models.RevisionSchedule || mongoose.model('RevisionSchedule', RevisionScheduleSchema),
  CurrentAffairs:
    mongoose.models.CurrentAffairs || mongoose.model('CurrentAffairs', CurrentAffairsSchema),
  AiChatHistory:
    mongoose.models.AiChatHistory || mongoose.model('AiChatHistory', AiChatHistorySchema),
  Notification: mongoose.models.Notification || mongoose.model('Notification', NotificationSchema),
  PracticeBankQuestion:
    mongoose.models.PracticeBankQuestion ||
    mongoose.model(
      'PracticeBankQuestion',
      new Schema(
        {
          id: { type: String, required: true, unique: true, index: true },
          order: { type: Number, default: 0, index: true },
          subject: { type: String, required: true, index: true },
          topic: { type: String, required: true, index: true },
          question: { type: String, required: true },
          options: {
            A: { type: String, required: true },
            B: { type: String, required: true },
            C: { type: String, required: true },
            D: { type: String, required: true },
          },
          correctAnswer: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
          explanation: { type: String, required: true },
        },
        { timestamps: true, collection: 'tnpsc_group4_practice_bank' }
      ).index({ subject: 1, order: 1 })
    ),
  PracticeProgress:
    mongoose.models.PracticeProgress ||
    mongoose.model(
      'PracticeProgress',
      new Schema(
        {
          userId: { type: String, required: true, unique: true, index: true },
          subjectFilter: { type: String, default: 'All' },
          currentIndex: { type: Number, default: 0 },
          answers: { type: Schema.Types.Mixed, default: {} },
          correctCount: { type: Number, default: 0 },
          wrongCount: { type: Number, default: 0 },
          updatedAtIso: { type: String, default: () => new Date().toISOString() },
        },
        { timestamps: true, collection: 'practice_progress' }
      )
    ),
};
