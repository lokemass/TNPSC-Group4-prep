import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { z } from 'zod';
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
} from './src/data/tnpscSeedData';
import {
  calculateMockExamResult,
  updateMistakeNotebookEntries,
  calculateNextRevisionSchedule,
  rearrangeMissedStudyTasks,
  type QuestionItem,
  type MistakeEntry,
  type RevisionScheduleItem,
  type StudyTaskItem,
  type LanguageMode,
} from './src/utils/examEngine';
import { Models } from './src/server/models';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'tnpsc_store.json');
const PRACTICE_BANK_10K_PATH = path.join(DATA_DIR, 'tnpscGroup4PracticeBank10k.json');
const PRACTICE_BANK_FALLBACK_PATH = path.resolve(
  process.cwd(),
  'src/data/tnpscGroup4PracticeBank.json'
);

interface PracticeBankQuestionRecord {
  id: string;
  order?: number;
  subject: string;
  topic: string;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

interface PracticeBankCache {
  bankName: string;
  targetCapacity: number;
  questions: PracticeBankQuestionRecord[];
  bySubject: Record<string, PracticeBankQuestionRecord[]>;
  subjectCounts: Record<string, number>;
  subjects: string[];
}

let practiceBankCache: PracticeBankCache | null = null;

function rebuildPracticeBankCache(
  questions: PracticeBankQuestionRecord[],
  bankName = 'TNPSC Group 4 Master Practice Question Bank (10,000+ MCQs)',
  targetCapacity = 10000
): PracticeBankCache {
  const bySubject: Record<string, PracticeBankQuestionRecord[]> = {};
  const subjectCounts: Record<string, number> = {};
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (typeof q.order !== 'number') q.order = i + 1;
    if (!bySubject[q.subject]) {
      bySubject[q.subject] = [];
      subjectCounts[q.subject] = 0;
    }
    bySubject[q.subject].push(q);
    subjectCounts[q.subject] += 1;
  }
  const subjects = ['All', ...Object.keys(bySubject)];
  practiceBankCache = {
    bankName,
    targetCapacity,
    questions,
    bySubject,
    subjectCounts,
    subjects,
  };
  return practiceBankCache;
}

function getPracticeBankCache(): PracticeBankCache {
  if (practiceBankCache) return practiceBankCache;
  const candidatePaths = [PRACTICE_BANK_10K_PATH, PRACTICE_BANK_FALLBACK_PATH];
  for (const filePath of candidatePaths) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          return rebuildPracticeBankCache(
            parsed.questions,
            parsed.bankName || 'TNPSC Group 4 Master Practice Question Bank',
            parsed.targetCapacity || 10000
          );
        }
      }
    } catch {
      // Try fallback path
    }
  }
  return rebuildPracticeBankCache([]);
}

// Default MongoDB Atlas URI provided by user
const DEFAULT_ATLAS_URI_TEMPLATE =
  'mongodb+srv://mynameislokemass_db_user:HtupWKN9NXg9UzxE@cluster0.k63s3i1.mongodb.net/';

export interface UserAccount {
  id: string;
  username?: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'admin';
  languagePreference: LanguageMode;
  dailyTargetHours: number;
  targetExamDate: string;
  planDurationDays: 30 | 60 | 90;
  streakDays: number;
  totalStudyMinutes: number;
  isDemoAccount?: boolean;
}

export interface PracticeProgressRecord {
  userId: string;
  subjectFilter: string;
  currentIndex: number;
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  correctCount: number;
  wrongCount: number;
  updatedAtIso: string;
}

export interface QuizAttemptRecord {
  id: string;
  userId: string;
  title: string;
  subject: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercentage: number;
  timeSpentSeconds: number;
  completedAt: string;
}

export interface MockAttemptRecord {
  id: string;
  userId: string;
  mode: 'full200' | 'diagnostic25';
  totalQuestions: number;
  totalMarks: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPercentage: number;
  timeSpentSeconds: number;
  partAQualified: boolean;
  completedAt: string;
}

export interface ChatMessageRecord {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  topicContext?: string;
  isAiGenerated: boolean;
  createdAt: string;
}

interface PersistentDatabaseState {
  users: UserAccount[];
  lessons: LessonRecord[];
  questions: QuestionItem[];
  currentAffairs: CurrentAffairsItem[];
  mongoConfig?: {
    dbUsername?: string;
    customUri?: string;
  };
  userProgress: Record<
    string,
    {
      completedLessonIds: string[];
      bookmarkedLessonIds: string[];
      bookmarkedQuestionIds: string[];
      lastVisitedLessonId: string;
    }
  >;
  mistakesByUser: Record<string, MistakeEntry[]>;
  revisionsByUser: Record<string, RevisionScheduleItem[]>;
  studyTasksByUser: Record<string, StudyTaskItem[]>;
  quizAttemptsByUser: Record<string, QuizAttemptRecord[]>;
  mockAttemptsByUser: Record<string, MockAttemptRecord[]>;
  chatHistoryByUser: Record<string, ChatMessageRecord[]>;
  practiceProgressByUser?: Record<string, PracticeProgressRecord>;
}

function hashPassword(password: string): string {
  const salt = 'tnpsc_salt_v1';
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function getDefaultSampleAccounts(): UserAccount[] {
  return [
    {
      id: 'demo-student-1',
      username: 'student',
      name: 'கார்த்திக் சுப்பிரமணியன் (Karthik S)',
      email: 'student@tnpscprep.in',
      passwordHash: hashPassword('student123'),
      role: 'student',
      languagePreference: 'bilingual',
      dailyTargetHours: 2,
      targetExamDate: '2027-02-14',
      planDurationDays: 60,
      streakDays: 12,
      totalStudyMinutes: 1480,
      isDemoAccount: true,
    },
    {
      id: 'sample-user-tnpsc',
      username: 'tnpsc_demo',
      name: 'TNPSC Aspirant (Sample Account)',
      email: 'demo@tnpscprep.in',
      passwordHash: hashPassword('Tnpsc@2026'),
      role: 'student',
      languagePreference: 'bilingual',
      dailyTargetHours: 2,
      targetExamDate: '2027-02-14',
      planDurationDays: 60,
      streakDays: 1,
      totalStudyMinutes: 0,
      isDemoAccount: true,
    },
    {
      id: 'admin-1',
      username: 'admin',
      name: 'பேராசிரியர் மீனாட்சி சுந்தரம் (Chief Academic Admin)',
      email: 'admin@tnpscprep.in',
      passwordHash: hashPassword('admin123'),
      role: 'admin',
      languagePreference: 'bilingual',
      dailyTargetHours: 2,
      targetExamDate: '2027-02-14',
      planDurationDays: 60,
      streakDays: 30,
      totalStudyMinutes: 3200,
      isDemoAccount: false,
    },
  ];
}

function createInitialState(): PersistentDatabaseState {
  const demoStudentId = 'demo-student-1';
  const adminId = 'admin-1';

  return {
    users: getDefaultSampleAccounts(),
    lessons: [...SEED_LESSONS],
    questions: [...SEED_QUESTIONS],
    currentAffairs: [...SEED_CURRENT_AFFAIRS],
    mongoConfig: {
      dbUsername: process.env.MONGO_DB_USERNAME || 'mynameislokemass_db_user',
      customUri: DEFAULT_ATLAS_URI_TEMPLATE,
    },
    userProgress: {
      [demoStudentId]: {
        completedLessonIds: ['lesson-ta-1', 'lesson-gs-1'],
        bookmarkedLessonIds: ['lesson-ta-2', 'lesson-apt-1'],
        bookmarkedQuestionIds: ['q-ta-3', 'q-gs-1', 'q-apt-2'],
        lastVisitedLessonId: 'lesson-ta-1',
      },
      [adminId]: {
        completedLessonIds: ['lesson-ta-1', 'lesson-ta-2', 'lesson-gs-1'],
        bookmarkedLessonIds: ['lesson-gs-2'],
        bookmarkedQuestionIds: ['q-ta-1'],
        lastVisitedLessonId: 'lesson-ta-1',
      },
    },
    mistakesByUser: {
      [demoStudentId]: [...INITIAL_DEMO_MISTAKES],
      [adminId]: [],
    },
    revisionsByUser: {
      [demoStudentId]: [...INITIAL_DEMO_REVISIONS],
      [adminId]: [],
    },
    studyTasksByUser: {
      [demoStudentId]: [...INITIAL_DEMO_STUDY_TASKS],
      [adminId]: [...INITIAL_DEMO_STUDY_TASKS],
    },
    quizAttemptsByUser: {
      [demoStudentId]: [
        {
          id: 'qa-demo-1',
          userId: demoStudentId,
          title: 'அலகு 1: தமிழ் எழுத்து இலக்கணம் பயிற்சி (Sample Demo Record)',
          subject: 'TAMIL',
          totalQuestions: 10,
          correctCount: 9,
          incorrectCount: 1,
          accuracyPercentage: 90,
          timeSpentSeconds: 420,
          completedAt: '2026-10-29T18:00:00.000Z',
        },
        {
          id: 'qa-demo-2',
          userId: demoStudentId,
          title: 'Unit 4: Indian Polity – Fundamental Rights (Sample Demo Record)',
          subject: 'GS',
          totalQuestions: 10,
          correctCount: 8,
          incorrectCount: 2,
          accuracyPercentage: 80,
          timeSpentSeconds: 510,
          completedAt: '2026-10-30T19:30:00.000Z',
        },
        {
          id: 'qa-demo-3',
          userId: demoStudentId,
          title: 'Aptitude: HCF, LCM & Simple Interest (Sample Demo Record)',
          subject: 'APTITUDE',
          totalQuestions: 10,
          correctCount: 9,
          incorrectCount: 1,
          accuracyPercentage: 90,
          timeSpentSeconds: 600,
          completedAt: '2026-10-31T17:15:00.000Z',
        },
      ],
      [adminId]: [],
    },
    mockAttemptsByUser: {
      [demoStudentId]: [
        {
          id: 'mock-demo-1',
          userId: demoStudentId,
          mode: 'full200',
          totalQuestions: 200,
          totalMarks: 243,
          maxMarks: 300,
          correctCount: 162,
          incorrectCount: 28,
          unansweredCount: 10,
          accuracyPercentage: 85,
          timeSpentSeconds: 9420,
          partAQualified: true,
          completedAt: '2026-10-28T11:00:00.000Z',
        },
      ],
      [adminId]: [],
    },
    chatHistoryByUser: {
      [demoStudentId]: [
        {
          id: 'chat-welcome-1',
          userId: demoStudentId,
          role: 'assistant',
          content:
            'வணக்கம்! நான் உங்கள் TNPSC குரூப் 4 தமிழ்ப் பயிற்சியாளர் (Syllabus Study Coach). பொதுத்தமிழ் இலக்கணம், திருக்குறள், இந்திய ஆட்சியியல், தமிழ்நாடு வரலாறு மற்றும் கணிதத் திறனறிவுப் பாடங்களில் எந்தத் தலைப்பையும் எளிய தமிழிலும் ஆங்கிலத்திலும் விளக்கத் தயாராக உள்ளேன். கீழே உள்ள விரைவு வினாக்களைத் தேர்ந்தெடுக்கவும் அல்லது உங்கள் சந்தேகத்தைக் கேட்கவும்!\n\n*(Grounded in the official TNPSC Group 4 syllabus & Samacheer Kalvi textbooks.)*',
          topicContext: 'General Welcome',
          isAiGenerated: true,
          createdAt: '2026-11-01T08:00:00.000Z',
        },
      ],
      [adminId]: [],
    },
  };
}

let dbState: PersistentDatabaseState = createInitialState();
let mongoConnected = false;
let mongoActiveCluster = 'cluster0.k63s3i1.mongodb.net';
let mongoLastStatusMessage = 'Initializing MongoDB Atlas connection...';

function loadOrInitLocalStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as PersistentDatabaseState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.lessons)) {
        dbState = {
          ...createInitialState(),
          ...parsed,
          practiceProgressByUser: parsed.practiceProgressByUser || {},
          mongoConfig: {
            dbUsername:
              parsed.mongoConfig?.dbUsername ||
              process.env.MONGO_DB_USERNAME ||
              'mynameislokemass_db_user',
            customUri: DEFAULT_ATLAS_URI_TEMPLATE,
          },
        };
        // Ensure all default & sample login accounts (including tnpsc_demo) always exist with usernames
        for (const defAcc of getDefaultSampleAccounts()) {
          const existing = dbState.users.find(
            (u) => u.email.toLowerCase() === defAcc.email.toLowerCase()
          );
          if (!existing) {
            dbState.users.push(defAcc);
          } else if (!existing.username && defAcc.username) {
            existing.username = defAcc.username;
          }
        }
        return;
      }
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(dbState, null, 2), 'utf8');
  } catch (err) {
    console.warn('Using in-memory database state fallback:', err);
  }
}

function saveStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(dbState, null, 2), 'utf8');
  } catch (err) {
    console.warn('Could not persist store to disk:', err);
  }
}

async function seedAndSyncMongoCollections() {
  if (!mongoConnected) return;
  try {
    const lessonCount = await Models.Lesson.countDocuments();
    if (lessonCount === 0) {
      await Models.Lesson.insertMany(dbState.lessons, { ordered: false }).catch(() => {});
    } else {
      const remoteLessons = await Models.Lesson.find().lean();
      if (remoteLessons.length > 0) {
        dbState.lessons = remoteLessons as unknown as LessonRecord[];
      }
    }

    const questionCount = await Models.Question.countDocuments();
    if (questionCount === 0) {
      await Models.Question.insertMany(dbState.questions, { ordered: false }).catch(() => {});
    } else {
      const remoteQuestions = await Models.Question.find().lean();
      if (remoteQuestions.length > 0) {
        dbState.questions = remoteQuestions as unknown as QuestionItem[];
      }
    }

    const caCount = await Models.CurrentAffairs.countDocuments();
    if (caCount === 0) {
      await Models.CurrentAffairs.insertMany(dbState.currentAffairs, { ordered: false }).catch(() => {});
    } else {
      const remoteCa = await Models.CurrentAffairs.find().lean();
      if (remoteCa.length > 0) {
        dbState.currentAffairs = remoteCa as unknown as CurrentAffairsItem[];
      }
    }

    for (const defAcc of getDefaultSampleAccounts()) {
      await Models.User.updateOne(
        { email: defAcc.email },
        { $setOnInsert: defAcc },
        { upsert: true }
      ).catch(() => {});
      if (defAcc.username) {
        await Models.User.updateOne(
          { email: defAcc.email },
          { $set: { username: defAcc.username } }
        ).catch(() => {});
      }
    }

    // Automatically sync 10,000+ TNPSC Group 4 Practice Test Bank MCQs with MongoDB Atlas
    const practiceBank = getPracticeBankCache();
    if (practiceBank.questions.length > 0) {
      const remotePracticeCount = await Models.PracticeBankQuestion.countDocuments();
      if (remotePracticeCount < practiceBank.questions.length) {
        const CHUNK = 1000;
        for (let i = 0; i < practiceBank.questions.length; i += CHUNK) {
          const ops = practiceBank.questions.slice(i, i + CHUNK).map((q) => ({
            updateOne: {
              filter: { id: q.id },
              update: { $set: q },
              upsert: true,
            },
          }));
          await Models.PracticeBankQuestion.bulkWrite(ops, { ordered: false }).catch(() => {});
        }
        console.log(
          `Synced ${practiceBank.questions.length} TNPSC Group 4 practice MCQs to MongoDB Atlas.`
        );
      }
    }
  } catch (err) {
    console.warn('MongoDB initial seed check warning:', err);
  }
}

async function connectToMongoAtlas(customUsername?: string, customFullUri?: string): Promise<{
  connected: boolean;
  message: string;
}> {
  const envUri =
    process.env.MONGODB_URI &&
    !process.env.MONGODB_URI.includes('<db_username>') &&
    !process.env.MONGODB_URI.includes('<username>') &&
    process.env.MONGODB_URI !== 'MY_MONGODB_URI'
      ? process.env.MONGODB_URI
      : '';

  const baseTemplate =
    customFullUri?.trim() ||
    envUri ||
    DEFAULT_ATLAS_URI_TEMPLATE;

  const candidateUris: string[] = [];
  if (baseTemplate.includes('<db_username>') || baseTemplate.includes('<username>')) {
    const candidateUsernames = Array.from(
      new Set(
        [
          customUsername?.trim(),
          'mynameislokemass_db_user',
          dbState.mongoConfig?.dbUsername?.trim(),
          process.env.MONGO_DB_USERNAME?.trim(),
        ].filter((u): u is string => Boolean(u && u.length > 0))
      )
    );

    for (const uname of candidateUsernames) {
      const resolved = baseTemplate
        .replace('<db_username>', encodeURIComponent(uname))
        .replace('<username>', encodeURIComponent(uname));
      candidateUris.push(resolved);
    }
  } else {
    candidateUris.push(baseTemplate);
  }

  for (const uri of candidateUris) {
    try {
      if (mongoose.connection.readyState === 1) {
        await mongoose.disconnect();
      }

      await mongoose.connect(uri, {
        dbName: 'tnpsc_smart_prep',
        serverSelectionTimeoutMS: 8000,
      });
      mongoConnected = true;
      mongoLastStatusMessage = 'Connected to MongoDB Atlas (cluster0.k63s3i1.mongodb.net / tnpsc_smart_prep)';
      console.log(mongoLastStatusMessage);
      await seedAndSyncMongoCollections();
      return { connected: true, message: mongoLastStatusMessage };
    } catch (err: any) {
      const reason = err?.message || 'Authentication or network check failed';
      mongoLastStatusMessage = `MongoDB Atlas standby (${reason}) — using synced local store`;
    }
  }

  mongoConnected = false;
  return {
    connected: false,
    message: mongoLastStatusMessage,
  };
}

// Simple rate limiter per IP
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
function rateLimiter(maxRequests = 180, windowMs = 60_000) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || 'local';
    const now = Date.now();
    const record = rateLimitMap.get(ip);
    if (!record || now > record.resetAt) {
      rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    record.count += 1;
    if (record.count > maxRequests) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
      });
    }
    next();
  };
}

// Direct session resolution without JWT (can add JWT later if needed)
function resolveUser(req: Request): UserAccount {
  const headerUserId = req.headers['x-user-id'];
  if (typeof headerUserId === 'string' && headerUserId.trim()) {
    const found = dbState.users.find((u) => u.id === headerUserId.trim());
    if (found) return found;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const rawId = authHeader.slice(7).trim();
    const foundDirect = dbState.users.find((u) => u.id === rawId);
    if (foundDirect) return foundDirect;
  }

  return dbState.users[0];
}

function ensureUserBuckets(userId: string) {
  if (!dbState.userProgress[userId]) {
    dbState.userProgress[userId] = {
      completedLessonIds: [],
      bookmarkedLessonIds: [],
      bookmarkedQuestionIds: [],
      lastVisitedLessonId: 'lesson-ta-1',
    };
  }
  if (!dbState.mistakesByUser[userId]) dbState.mistakesByUser[userId] = [];
  if (!dbState.revisionsByUser[userId]) dbState.revisionsByUser[userId] = [];
  if (!dbState.studyTasksByUser[userId]) {
    dbState.studyTasksByUser[userId] = INITIAL_DEMO_STUDY_TASKS.map((t) => ({
      ...t,
      id: `${t.id}-${userId}`,
      completed: false,
    }));
  }
  if (!dbState.quizAttemptsByUser[userId]) dbState.quizAttemptsByUser[userId] = [];
  if (!dbState.mockAttemptsByUser[userId]) dbState.mockAttemptsByUser[userId] = [];
  if (!dbState.chatHistoryByUser[userId]) {
    dbState.chatHistoryByUser[userId] = [
      {
        id: `chat-welcome-${userId}`,
        userId,
        role: 'assistant',
        content:
          'வணக்கம்! நான் உங்கள் TNPSC குரூப் 4 தமிழ்ப் பயிற்சியாளர். எந்தப் பாடத் தலைப்பையும் எளிய தமிழிலும் ஆங்கிலத்திலும் கற்க என்னிடம் கேளுங்கள்!',
        topicContext: 'General Welcome',
        isAiGenerated: true,
        createdAt: new Date().toISOString(),
      },
    ];
  }
}

/**
 * Built-in Syllabus-Grounded TNPSC Group 4 Study Coach Engine
 * Works 100% without external Gemini API keys.
 * (Later, you can plug in @google/genai here if needed.)
 */
function buildSyllabusGroundedCoachResponse(
  prompt: string,
  languagePreference: LanguageMode,
  topicContext?: string
): string {
  const lower = prompt.toLowerCase();
  const contextLower = (topicContext || '').toLowerCase();

  // Match any relevant lesson from our verified database
  const matchedLesson =
    dbState.lessons.find(
      (l) =>
        lower.includes(l.titleEn.toLowerCase().slice(0, 10)) ||
        lower.includes(l.titleTa.slice(0, 8)) ||
        contextLower.includes(l.unitTitleEn.toLowerCase().slice(0, 12)) ||
        (lower.includes('திருக்குறள்') && l.id === 'lesson-ta-2') ||
        (lower.includes('thirukkural') && l.id === 'lesson-ta-2') ||
        (lower.includes('polity') && l.subject === 'GS') ||
        (lower.includes('அரசியலமைப்பு') && l.subject === 'GS') ||
        (lower.includes('keeladi') && l.id === 'lesson-gs-2') ||
        (lower.includes('கீழடி') && l.id === 'lesson-gs-2') ||
        (lower.includes('hcf') && l.subject === 'APTITUDE') ||
        (lower.includes('lcm') && l.subject === 'APTITUDE') ||
        (lower.includes('interest') && l.subject === 'APTITUDE')
    ) || dbState.lessons[0];

  if (lower.includes('mcq') || lower.includes('வினா') || lower.includes('5 practice')) {
    const relatedQs = dbState.questions
      .filter((q) =>
        contextLower.includes('polity') || lower.includes('polity')
          ? q.subject === 'GS'
          : contextLower.includes('aptitude') || lower.includes('hcf')
          ? q.subject === 'APTITUDE'
          : q.subject === 'TAMIL'
      )
      .slice(0, 5);

    const formattedQs = relatedQs
      .map(
        (q, idx) =>
          `${idx + 1}. **${q.questionTa}**\n   *(${q.questionEn})*\n   - (A) ${q.optionsTa[0]} | (B) ${q.optionsTa[1]} | (C) ${q.optionsTa[2]} | (D) ${q.optionsTa[3]}\n   - **சரியான விடை (Answer):** (${['A', 'B', 'C', 'D'][q.correctOptionIndex]}) ${q.optionsTa[q.correctOptionIndex]}\n   - **விளக்கம்:** ${q.explanationTa} (${q.explanationEn})`
      )
      .join('\n\n');

    return `### [Practice Question Set – Grounded in Official TNPSC Group 4 Syllabus]

**தலைப்பு / Topic:** ${topicContext || `${matchedLesson.titleTa} / ${matchedLesson.titleEn}`}

${formattedQs}

*(Source Attribution: Grounded in TN Samacheer Kalvi 6th–10th Standard Textbooks & Official TNPSC Group 4 Syllabus.)*`;
  }

  if (lower.includes('memory') || lower.includes('trick') || lower.includes('நினைவு')) {
    const tricks = matchedLesson.memoryTricks
      .map((t, i) => `${i + 1}. **தமிழ்:** ${t.ta}\n   **English:** ${t.en}`)
      .join('\n');

    return `### [TNPSC Group 4 Memory Tricks & Exam Shortcuts]

**பாடம் / Topic:** ${matchedLesson.titleTa} (${matchedLesson.titleEn})

${tricks}

#### கூடுதல் குறுக்குவழிகள் (High-Yield Exam Shortcuts):
- **அளபெடை (Alabedai):** 2 சீர் = செய்யுளிசை (ஓஒதல் வேண்டும்) | 3 சீர் = இன்னிசை (கெடுப்பதூஉம்) | 'இ' முடிவு = சொல்லிசை (உரனசைஇ).
- **அடிப்படை உரிமைகள் (Articles 14–18):** சட்டத்தின் முன் சமம் (14), பாகுபாடு தடை (15), அரசு வேலைவாய்ப்பு சமம் (16), தீண்டாமை ஒழிப்பு (17), பட்டங்கள் ஒழிப்பு (18).
- **கூட்டு வட்டி 2 ஆண்டு வித்தியாசம் (CI - SI for 2 yrs):** $D = P \\times (R / 100)^2$.

*(Source: ${matchedLesson.sourceAttribution})*`;
  }

  if (languagePreference === 'ta' || lower.includes('simple tamil') || lower.includes('எளிய தமிழில்')) {
    return `### [TNPSC குரூப் 4 பாட வழிகாட்டி – எளிய தமிழ் விளக்கம்]

**தலைப்பு:** ${matchedLesson.titleTa}

#### 1. அறிமுகம் (Introduction)
${matchedLesson.introductionTa}

#### 2. எளிய விளக்கம் (Beginner Explanation)
${matchedLesson.tamilExplanation}

#### 3. முக்கியத் தேர்வுக் குறிப்புகள் (Exam-Oriented Notes)
${matchedLesson.importantFacts.map((f) => `- ${f.ta}`).join('\n')}

#### 4. சுருக்கம் (Quick Summary)
${matchedLesson.shortSummaryTa}

*(ஆதாரம் / Source: ${matchedLesson.sourceAttribution})*`;
  }

  if (languagePreference === 'en' || lower.includes('english')) {
    return `### [TNPSC Group 4 Study Coach – English Explanation]

**Topic:** ${matchedLesson.titleEn}

#### 1. Introduction
${matchedLesson.introductionEn}

#### 2. Beginner-Friendly Explanation
${matchedLesson.englishExplanation}

#### 3. Key Exam Facts
${matchedLesson.importantFacts.map((f) => `- ${f.en}`).join('\n')}

#### 4. Quick Summary
${matchedLesson.shortSummaryEn}

*(Source Attribution: ${matchedLesson.sourceAttribution})*`;
  }

  return `### [TNPSC Group 4 Bilingual Study Coach – தமிழ் + English]

**தலைப்பு / Topic:** ${matchedLesson.titleTa} / ${matchedLesson.titleEn}

#### 1. எளிய தமிழ் விளக்கம் (Tamil Explanation)
${matchedLesson.tamilExplanation}

#### 2. Clear English Explanation
${matchedLesson.englishExplanation}

#### 3. முக்கியத் தகவல்கள் (Important Facts for Exam)
${matchedLesson.importantFacts.map((f) => `- **தமிழ்:** ${f.ta}\n  **EN:** ${f.en}`).join('\n')}

#### 4. நினைவுக் குறிப்பு (Memory Trick)
${matchedLesson.memoryTricks.map((m) => `- ${m.ta} (${m.en})`).join('\n')}

*(Source Attribution: ${matchedLesson.sourceAttribution})*`;
}

async function startServer() {
  loadOrInitLocalStore();
  await connectToMongoAtlas();

  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use('/api', rateLimiter(180, 60_000));

  let lastMongoAttemptAt = Date.now();
  const triggerBackgroundReconnectIfNeeded = () => {
    if (!mongoConnected && Date.now() - lastMongoAttemptAt > 15_000) {
      lastMongoAttemptAt = Date.now();
      connectToMongoAtlas().catch(() => {});
    }
  };

  // ==================== 0. MONGODB ATLAS CONNECTION MANAGEMENT ====================
  app.get('/api/mongo/status', (_req: Request, res: Response) => {
    triggerBackgroundReconnectIfNeeded();
    return res.json({
      mongoConnected,
      cluster: mongoActiveCluster,
      statusMessage: mongoLastStatusMessage,
      dbUsername: dbState.mongoConfig?.dbUsername || 'mynameislokemass_db_user',
      uriTemplate: DEFAULT_ATLAS_URI_TEMPLATE,
    });
  });

  app.post('/api/mongo/connect', async (req: Request, res: Response) => {
    const { dbUsername, customUri } = req.body as {
      dbUsername?: string;
      customUri?: string;
    };

    dbState.mongoConfig = {
      dbUsername: dbUsername?.trim() || dbState.mongoConfig?.dbUsername || '',
      customUri: customUri?.trim() || DEFAULT_ATLAS_URI_TEMPLATE,
    };
    saveStore();

    const result = await connectToMongoAtlas(dbUsername, customUri);
    return res.json({
      mongoConnected: result.connected,
      statusMessage: result.message,
      dbUsername: dbState.mongoConfig.dbUsername,
    });
  });

  // ==================== 1. AUTHENTICATION & RBAC (NO JWT REQUIRED) ====================
  const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Valid email address required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['student', 'admin']).optional().default('student'),
    languagePreference: z.enum(['bilingual', 'ta', 'en']).optional().default('bilingual'),
  });

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
    }
    const { name, email, password, role, languagePreference } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();
    if (dbState.users.some((u) => u.email === normalizedEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      role,
      languagePreference,
      dailyTargetHours: 2,
      targetExamDate: '2027-02-14',
      planDurationDays: 60,
      streakDays: 1,
      totalStudyMinutes: 30,
      isDemoAccount: false,
    };

    dbState.users.push(newUser);
    ensureUserBuckets(newUser.id);
    saveStore();

    if (mongoConnected) {
      await Models.User.create(newUser).catch(() => {});
    }

    const { passwordHash: _ph, ...safeUser } = newUser;
    return res.status(201).json({ sessionId: newUser.id, user: safeUser });
  });

  const loginSchema = z.object({
    email: z.string().optional(),
    username: z.string().optional(),
    identifier: z.string().optional(),
    password: z.string().min(1),
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid username/email and password.' });
    }
    const rawIdentifier = (
      parsed.data.identifier ||
      parsed.data.email ||
      parsed.data.username ||
      ''
    )
      .toLowerCase()
      .trim();
    const { password } = parsed.data;
    if (!rawIdentifier) {
      return res.status(400).json({ error: 'Please enter your username or email.' });
    }

    let user = dbState.users.find(
      (u) =>
        u.email.toLowerCase() === rawIdentifier ||
        (u.username && u.username.toLowerCase() === rawIdentifier)
    );

    // Fallback check against MongoDB Atlas users collection
    if (!user && mongoConnected) {
      try {
        const remoteUser = (await Models.User.findOne({
          $or: [{ email: rawIdentifier }, { username: rawIdentifier }],
        }).lean()) as unknown as UserAccount | null;
        if (remoteUser) {
          user = remoteUser;
          dbState.users.push(remoteUser);
        }
      } catch {
        // Ignore lookup error
      }
    }

    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ error: 'Invalid username/email or password.' });
    }
    ensureUserBuckets(user.id);
    const { passwordHash: _ph, ...safeUser } = user;
    return res.json({ sessionId: user.id, user: safeUser });
  });

  app.post('/api/auth/quick-switch', (req: Request, res: Response) => {
    const targetRole = req.body?.role === 'admin' ? 'admin' : 'student';
    const user =
      dbState.users.find((u) => u.role === targetRole) || dbState.users[0];
    ensureUserBuckets(user.id);
    const { passwordHash: _ph, ...safeUser } = user;
    return res.json({ sessionId: user.id, user: safeUser });
  });

  // ==================== 2. BOOTSTRAP & DASHBOARD DATA ====================
  app.get('/api/bootstrap', (req: Request, res: Response) => {
    triggerBackgroundReconnectIfNeeded();
    const user = resolveUser(req);
    ensureUserBuckets(user.id);
    const { passwordHash: _ph, ...safeUser } = user;

    return res.json({
      user: safeUser,
      mongoConnected,
      mongoStatusMessage: mongoLastStatusMessage,
      mongoDbUsername: dbState.mongoConfig?.dbUsername || '',
      syllabusUnits: OFFICIAL_SYLLABUS_UNITS,
      lessons: dbState.lessons,
      questions: dbState.questions,
      currentAffairs: dbState.currentAffairs,
      progress: dbState.userProgress[user.id],
      mistakes: dbState.mistakesByUser[user.id],
      revisions: dbState.revisionsByUser[user.id],
      studyTasks: dbState.studyTasksByUser[user.id],
      quizAttempts: dbState.quizAttemptsByUser[user.id],
      mockAttempts: dbState.mockAttemptsByUser[user.id],
      chatHistory: dbState.chatHistoryByUser[user.id],
    });
  });

  // ==================== 3. DAILY LESSON ENGINE & BOOKMARKS ====================
  app.post('/api/lessons/:id/complete', (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);
    const lessonId = req.params.id;
    const lesson = dbState.lessons.find((l) => l.id === lessonId);
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const prog = dbState.userProgress[user.id];
    const alreadyCompleted = prog.completedLessonIds.includes(lessonId);
    if (!alreadyCompleted) {
      prog.completedLessonIds.push(lessonId);
      user.totalStudyMinutes += lesson.estimatedMinutes;

      // Schedule automatic spaced repetition (Stage 1: +1 day)
      const todayStr = new Date().toISOString().slice(0, 10);
      const nextSchedule = calculateNextRevisionSchedule(1, 'good', todayStr);
      const existingRev = dbState.revisionsByUser[user.id].find((r) => r.targetId === lessonId);
      if (!existingRev) {
        dbState.revisionsByUser[user.id].unshift({
          id: `rev-${user.id}-${lessonId}`,
          userId: user.id,
          targetType: 'lesson',
          targetId: lessonId,
          titleTa: lesson.titleTa,
          titleEn: lesson.titleEn,
          subject: lesson.subject,
          stage: 1,
          intervalDays: 1,
          nextReviewDate: nextSchedule.nextReviewDate,
          lastReviewedDate: todayStr,
          masteryScore: 75,
        });
      }
    }
    prog.lastVisitedLessonId = lessonId;
    saveStore();

    return res.json({
      progress: prog,
      totalStudyMinutes: user.totalStudyMinutes,
      revisions: dbState.revisionsByUser[user.id],
    });
  });

  app.post('/api/bookmarks/toggle', (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);
    const { targetType, targetId } = req.body as {
      targetType: 'lesson' | 'question';
      targetId: string;
    };
    const prog = dbState.userProgress[user.id];
    const list =
      targetType === 'lesson' ? prog.bookmarkedLessonIds : prog.bookmarkedQuestionIds;
    const idx = list.indexOf(targetId);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(targetId);
    }
    saveStore();
    return res.json({ progress: prog });
  });

  // ==================== 4. MCQ QUIZ SUBMISSION & AUTOMATIC MISTAKE NOTEBOOK ====================
  app.post('/api/quizzes/submit', async (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);

    const { title, subject, questionIds, responses, timeSpentSeconds } = req.body as {
      title: string;
      subject: string;
      questionIds: string[];
      responses: Record<string, number | null>;
      timeSpentSeconds: number;
    };

    const quizQuestions = dbState.questions.filter((q) => questionIds.includes(q.id));
    if (quizQuestions.length === 0) {
      return res.status(400).json({ error: 'No valid questions found in submission.' });
    }

    const result = calculateMockExamResult(quizQuestions, responses || {}, timeSpentSeconds || 120);

    // Update Automatic Mistake Notebook
    const updatedMistakes = updateMistakeNotebookEntries(
      dbState.mistakesByUser[user.id],
      quizQuestions,
      responses || {},
      user.id
    );
    dbState.mistakesByUser[user.id] = updatedMistakes;

    // Record quiz attempt
    const attempt: QuizAttemptRecord = {
      id: `qa-${Date.now()}`,
      userId: user.id,
      title: title || 'Practice Quiz',
      subject: subject || 'MIXED',
      totalQuestions: result.totalQuestions,
      correctCount: result.correctCount,
      incorrectCount: result.incorrectCount,
      accuracyPercentage: result.accuracyPercentage,
      timeSpentSeconds: timeSpentSeconds || 120,
      completedAt: new Date().toISOString(),
    };
    dbState.quizAttemptsByUser[user.id].unshift(attempt);
    user.totalStudyMinutes += Math.max(5, Math.round((timeSpentSeconds || 300) / 60));
    saveStore();

    if (mongoConnected) {
      await Models.QuizAttempt.create(attempt).catch(() => {});
    }

    return res.json({
      result,
      attempt,
      mistakes: dbState.mistakesByUser[user.id],
      quizAttempts: dbState.quizAttemptsByUser[user.id],
      totalStudyMinutes: user.totalStudyMinutes,
    });
  });

  // ==================== 5. FULL-LENGTH OMR MOCK EXAM SUBMISSION ====================
  app.post('/api/mock-exams/submit', async (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);

    const { mode, questions, responses, timeSpentSeconds } = req.body as {
      mode: 'full200' | 'diagnostic25';
      questions: QuestionItem[];
      responses: Record<string, number | null>;
      timeSpentSeconds: number;
    };

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'Mock examination paper questions required.' });
    }

    const result = calculateMockExamResult(questions, responses || {}, timeSpentSeconds || 1800);

    // Also capture mistakes from real question bank items
    const realBankQuestions = questions.filter((q) => !q.id.startsWith('mock200-'));
    if (realBankQuestions.length > 0) {
      dbState.mistakesByUser[user.id] = updateMistakeNotebookEntries(
        dbState.mistakesByUser[user.id],
        realBankQuestions,
        responses || {},
        user.id
      );
    }

    const mockAttempt: MockAttemptRecord = {
      id: `mock-${Date.now()}`,
      userId: user.id,
      mode: mode || 'diagnostic25',
      totalQuestions: result.totalQuestions,
      totalMarks: result.totalMarks,
      maxMarks: result.maxMarks,
      correctCount: result.correctCount,
      incorrectCount: result.incorrectCount,
      unansweredCount: result.unansweredCount,
      accuracyPercentage: result.accuracyPercentage,
      timeSpentSeconds: result.timeSpentSeconds,
      partAQualified: result.partAQualified,
      completedAt: new Date().toISOString(),
    };

    dbState.mockAttemptsByUser[user.id].unshift(mockAttempt);
    user.totalStudyMinutes += Math.max(15, Math.round((timeSpentSeconds || 1800) / 60));
    saveStore();

    if (mongoConnected) {
      await Models.MockAttempt.create(mockAttempt).catch(() => {});
    }

    return res.json({
      result,
      mockAttempt,
      mockAttempts: dbState.mockAttemptsByUser[user.id],
      mistakes: dbState.mistakesByUser[user.id],
    });
  });

  // ==================== 6. SPACED REPETITION ENGINE ====================
  app.post('/api/revisions/:id/review', (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);
    const revId = req.params.id;
    const { rating } = req.body as { rating: 'again' | 'hard' | 'good' | 'easy' };

    const item = dbState.revisionsByUser[user.id].find((r) => r.id === revId);
    if (!item) {
      return res.status(404).json({ error: 'Revision item not found' });
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const next = calculateNextRevisionSchedule(item.stage, rating || 'good', todayStr);
    item.stage = next.nextStage;
    item.intervalDays = next.intervalDays;
    item.lastReviewedDate = todayStr;
    item.nextReviewDate = next.nextReviewDate;
    item.masteryScore =
      rating === 'easy'
        ? Math.min(100, item.masteryScore + 12)
        : rating === 'good'
        ? Math.min(100, item.masteryScore + 8)
        : rating === 'hard'
        ? Math.max(30, item.masteryScore - 4)
        : Math.max(20, item.masteryScore - 15);

    saveStore();
    return res.json({ revisions: dbState.revisionsByUser[user.id] });
  });

  // ==================== 7. SMART STUDY PLANNER ====================
  app.post('/api/study-planner/config', (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);
    const { dailyTargetHours, targetExamDate, planDurationDays, languagePreference } = req.body;
    if (typeof dailyTargetHours === 'number') user.dailyTargetHours = dailyTargetHours;
    if (typeof targetExamDate === 'string') user.targetExamDate = targetExamDate;
    if (planDurationDays === 30 || planDurationDays === 60 || planDurationDays === 90) {
      user.planDurationDays = planDurationDays;
    }
    if (
      languagePreference === 'bilingual' ||
      languagePreference === 'ta' ||
      languagePreference === 'en'
    ) {
      user.languagePreference = languagePreference;
    }
    saveStore();
    const { passwordHash: _ph, ...safeUser } = user;
    return res.json({ user: safeUser });
  });

  app.post('/api/study-planner/tasks/:id/toggle', (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);
    const task = dbState.studyTasksByUser[user.id].find((t) => t.id === req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    task.completed = !task.completed;
    if (task.completed) {
      user.totalStudyMinutes += task.durationMinutes;
    }
    saveStore();
    return res.json({
      studyTasks: dbState.studyTasksByUser[user.id],
      totalStudyMinutes: user.totalStudyMinutes,
    });
  });

  app.post('/api/study-planner/tasks', (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);
    const { titleTa, titleEn, category, durationMinutes, scheduledDate } = req.body;
    if (!titleEn && !titleTa) {
      return res.status(400).json({ error: 'Task title is required' });
    }
    const newTask: StudyTaskItem = {
      id: `task-${Date.now()}`,
      scheduledDate: scheduledDate || '2026-11-01',
      category: category || 'GS',
      titleTa: titleTa || titleEn,
      titleEn: titleEn || titleTa,
      durationMinutes: Number(durationMinutes) || 25,
      completed: false,
      rescheduledCount: 0,
    };
    dbState.studyTasksByUser[user.id].push(newTask);
    saveStore();
    return res.status(201).json({ studyTasks: dbState.studyTasksByUser[user.id] });
  });

  app.post('/api/study-planner/rearrange-missed', (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);
    const currentDateStr = req.body?.currentDate || '2026-11-01';
    dbState.studyTasksByUser[user.id] = rearrangeMissedStudyTasks(
      dbState.studyTasksByUser[user.id],
      currentDateStr,
      user.targetExamDate
    );
    saveStore();
    return res.json({ studyTasks: dbState.studyTasksByUser[user.id] });
  });

  // ==================== 8. BUILT-IN SYLLABUS STUDY COACH (NO GEMINI KEY NEEDED) ====================
  app.post('/api/ai-tutor/chat', async (req: Request, res: Response) => {
    const user = resolveUser(req);
    ensureUserBuckets(user.id);

    const { message, topicContext, languageMode } = req.body as {
      message: string;
      topicContext?: string;
      languageMode?: LanguageMode;
    };

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Please enter a question or topic for the Study Coach.' });
    }

    const userMsg: ChatMessageRecord = {
      id: `msg-u-${Date.now()}`,
      userId: user.id,
      role: 'user',
      content: message.trim(),
      topicContext,
      isAiGenerated: false,
      createdAt: new Date().toISOString(),
    };
    dbState.chatHistoryByUser[user.id].push(userMsg);

    const effectiveLang = languageMode || user.languagePreference || 'bilingual';
    const replyContent = buildSyllabusGroundedCoachResponse(
      message,
      effectiveLang,
      topicContext
    );

    const assistantMsg: ChatMessageRecord = {
      id: `msg-a-${Date.now() + 1}`,
      userId: user.id,
      role: 'assistant',
      content: replyContent,
      topicContext,
      isAiGenerated: true,
      createdAt: new Date().toISOString(),
    };
    dbState.chatHistoryByUser[user.id].push(assistantMsg);
    saveStore();

    return res.json({
      message: assistantMsg,
      chatHistory: dbState.chatHistoryByUser[user.id],
    });
  });

  // ==================== 9. ADMIN CMS ROUTES (RBAC PROTECTED) ====================
  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const user = resolveUser(req);
    if (user.role !== 'admin') {
      return res.status(403).json({
        error: 'Access Denied: Only authorised Administrators can modify published educational content.',
      });
    }
    next();
  };

  app.post('/api/admin/lessons', requireAdmin, async (req: Request, res: Response) => {
    const {
      subject,
      unitId,
      titleTa,
      titleEn,
      introductionTa,
      introductionEn,
      tamilExplanation,
      englishExplanation,
      sourceAttribution,
      shortSummaryTa,
      shortSummaryEn,
    } = req.body;

    if (!titleTa || !titleEn || !sourceAttribution) {
      return res.status(400).json({
        error: 'Tamil title, English title, and verified source attribution are required.',
      });
    }

    const unit =
      OFFICIAL_SYLLABUS_UNITS.find((u) => u.id === unitId) || OFFICIAL_SYLLABUS_UNITS[0];
    const chapter = unit.chapters[0];

    const newLesson: LessonRecord = {
      id: `lesson-custom-${Date.now()}`,
      subject: subject || unit.subject,
      unitId: unit.id,
      unitTitleTa: unit.titleTa,
      unitTitleEn: unit.titleEn,
      chapterId: chapter.id,
      chapterTitleTa: chapter.titleTa,
      chapterTitleEn: chapter.titleEn,
      titleTa,
      titleEn,
      estimatedMinutes: 35,
      statusLabel: 'VERIFIED_OFFICIAL_SYLLABUS',
      sourceAttribution,
      published: true,
      introductionTa: introductionTa || titleTa,
      introductionEn: introductionEn || titleEn,
      beginnerExplanationTa: tamilExplanation || titleTa,
      beginnerExplanationEn: englishExplanation || titleEn,
      tamilExplanation: tamilExplanation || titleTa,
      englishExplanation: englishExplanation || titleEn,
      importantFacts: [{ ta: shortSummaryTa || titleTa, en: shortSummaryEn || titleEn }],
      examples: [],
      examOrientedNotes: [{ ta: 'தேர்வு நோக்கு முக்கியக் குறிப்பு', en: 'Verified Exam Note' }],
      importantDatesAndPersonalities: [],
      memoryTricks: [],
      shortSummaryTa: shortSummaryTa || titleTa,
      shortSummaryEn: shortSummaryEn || titleEn,
      practiceQuestionIds: ['q-ta-1', 'q-gs-1'],
    };

    dbState.lessons.unshift(newLesson);
    saveStore();
    if (mongoConnected) {
      await Models.Lesson.create(newLesson).catch(() => {});
    }
    return res.status(201).json({ lessons: dbState.lessons, created: newLesson });
  });

  app.post('/api/admin/lessons/:id/toggle-publish', requireAdmin, async (req: Request, res: Response) => {
    const lesson = dbState.lessons.find((l) => l.id === req.params.id);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
    lesson.published = !lesson.published;
    saveStore();
    if (mongoConnected) {
      await Models.Lesson.updateOne({ id: lesson.id }, { $set: { published: lesson.published } }).catch(() => {});
    }
    return res.json({ lessons: dbState.lessons });
  });

  app.post('/api/admin/questions', requireAdmin, async (req: Request, res: Response) => {
    const {
      subject,
      topic,
      questionTa,
      questionEn,
      optionsTa,
      optionsEn,
      correctOptionIndex,
      explanationTa,
      explanationEn,
      difficulty,
      sourceType,
      sourceName,
      examYear,
    } = req.body;

    if (!questionTa || !questionEn || !sourceName) {
      return res.status(400).json({
        error: 'Question text (Tamil & English) and verified Source Attribution are required.',
      });
    }

    const newQ: QuestionItem = {
      id: `q-custom-${Date.now()}`,
      subject: subject || 'TAMIL',
      unitId: subject === 'GS' ? 'u-gs-4' : subject === 'APTITUDE' ? 'u-apt-1' : 'u-ta-1',
      unitTitle:
        subject === 'GS'
          ? 'Unit 4: Indian Polity'
          : subject === 'APTITUDE'
          ? 'Aptitude & Mental Ability'
          : 'அலகு 1: இலக்கணம்',
      chapterId: 'ch-custom',
      chapterTitle: topic || 'General Chapter',
      topic: topic || 'General',
      questionTa,
      questionEn,
      optionsTa: (Array.isArray(optionsTa) && optionsTa.length === 4
        ? optionsTa.map(String)
        : ['A', 'B', 'C', 'D']) as [string, string, string, string],
      optionsEn: (Array.isArray(optionsEn) && optionsEn.length === 4
        ? optionsEn.map(String)
        : ['A', 'B', 'C', 'D']) as [string, string, string, string],
      correctOptionIndex: (Number(correctOptionIndex) || 0) as 0 | 1 | 2 | 3,
      explanationTa: explanationTa || 'சரியான விடை விளக்கம்.',
      explanationEn: explanationEn || 'Verified answer explanation.',
      difficulty: difficulty || 'medium',
      sourceType: sourceType || 'OFFICIAL_SAMPLE',
      sourceName,
      examYear: examYear ? Number(examYear) : undefined,
      verifiedByAdmin: true,
      recommendedLessonId:
        subject === 'GS' ? 'lesson-gs-1' : subject === 'APTITUDE' ? 'lesson-apt-1' : 'lesson-ta-1',
    };

    dbState.questions.unshift(newQ);
    saveStore();
    if (mongoConnected) {
      await Models.Question.create(newQ).catch(() => {});
    }
    return res.status(201).json({ questions: dbState.questions, created: newQ });
  });

  app.post('/api/admin/questions/:id/verify', requireAdmin, async (req: Request, res: Response) => {
    const q = dbState.questions.find((item) => item.id === req.params.id);
    if (!q) return res.status(404).json({ error: 'Question not found' });
    q.verifiedByAdmin = !q.verifiedByAdmin;
    saveStore();
    if (mongoConnected) {
      await Models.Question.updateOne({ id: q.id }, { $set: { verifiedByAdmin: q.verifiedByAdmin } }).catch(() => {});
    }
    return res.json({ questions: dbState.questions });
  });

  app.post('/api/admin/current-affairs', requireAdmin, async (req: Request, res: Response) => {
    const { category, titleTa, titleEn, summaryTa, summaryEn, publicationDate, sourceName, sourceLink } =
      req.body;
    if (!titleTa || !titleEn || !publicationDate || !sourceName || !sourceLink) {
      return res.status(400).json({
        error: 'Title, publication date, source name, and source link are mandatory for Current Affairs.',
      });
    }

    const newCa: CurrentAffairsItem = {
      id: `ca-custom-${Date.now()}`,
      category: category || 'Tamil Nadu',
      titleTa,
      titleEn,
      summaryTa: summaryTa || titleTa,
      summaryEn: summaryEn || titleEn,
      importantFactsTa: [summaryTa || titleTa],
      importantFactsEn: [summaryEn || titleEn],
      publicationDate,
      sourceName,
      sourceLink,
      verifiedByAdmin: true,
      relatedQuestionIds: ['q-gs-19'],
    };

    dbState.currentAffairs.unshift(newCa);
    saveStore();
    if (mongoConnected) {
      await Models.CurrentAffairs.create(newCa).catch(() => {});
    }
    return res.status(201).json({ currentAffairs: dbState.currentAffairs, created: newCa });
  });

  // ==================== 10. SCALABLE 10,000+ MCQ PRACTICE TEST BANK & PROGRESS ====================
  async function loadUserPracticeProgress(userId: string): Promise<PracticeProgressRecord | null> {
    if (!dbState.practiceProgressByUser) dbState.practiceProgressByUser = {};
    if (mongoConnected) {
      try {
        const remote = (await Models.PracticeProgress.findOne({ userId }).lean()) as any;
        if (remote) {
          const normalized: PracticeProgressRecord = {
            userId,
            subjectFilter: remote.subjectFilter || 'All',
            currentIndex: Number(remote.currentIndex) || 0,
            answers: remote.answers || {},
            correctCount: Number(remote.correctCount) || 0,
            wrongCount: Number(remote.wrongCount) || 0,
            updatedAtIso: remote.updatedAtIso || new Date().toISOString(),
          };
          dbState.practiceProgressByUser[userId] = normalized;
          return normalized;
        }
      } catch {
        // Fallback to local store
      }
    }
    return dbState.practiceProgressByUser[userId] || null;
  }

  app.get('/api/practice-test/summary', async (req: Request, res: Response) => {
    triggerBackgroundReconnectIfNeeded();
    const user = resolveUser(req);
    const bank = getPracticeBankCache();
    const progress = await loadUserPracticeProgress(user.id);

    return res.json({
      bankName: bank.bankName,
      totalCount: bank.questions.length,
      targetCapacity: bank.targetCapacity,
      subjects: bank.subjects,
      subjectCounts: bank.subjectCounts,
      mongoSynced: mongoConnected,
      userId: user.id,
      progress,
    });
  });

  app.get('/api/practice-test/questions', async (req: Request, res: Response) => {
    triggerBackgroundReconnectIfNeeded();
    const bank = getPracticeBankCache();
    const subject = typeof req.query.subject === 'string' ? req.query.subject : 'All';
    const rawOffset = parseInt(String(req.query.offset ?? '0'), 10);
    const rawLimit = parseInt(String(req.query.limit ?? '50'), 10);
    const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 200) : 50;

    const pool =
      subject === 'All' || !bank.bySubject[subject] ? bank.questions : bank.bySubject[subject];
    const slice = pool.slice(offset, offset + limit);

    return res.json({
      totalCount: bank.questions.length,
      subject,
      subjectTotal: pool.length,
      offset,
      limit,
      targetCapacity: bank.targetCapacity,
      mongoSynced: mongoConnected,
      questions: slice,
    });
  });

  app.get('/api/practice-test/progress', async (req: Request, res: Response) => {
    const user = resolveUser(req);
    const progress = await loadUserPracticeProgress(user.id);
    return res.json({ userId: user.id, progress });
  });

  app.post('/api/practice-test/progress', async (req: Request, res: Response) => {
    const user = resolveUser(req);
    if (!dbState.practiceProgressByUser) dbState.practiceProgressByUser = {};
    const { subjectFilter, currentIndex, answers, correctCount, wrongCount } = req.body as {
      subjectFilter?: string;
      currentIndex?: number;
      answers?: Record<string, 'A' | 'B' | 'C' | 'D'>;
      correctCount?: number;
      wrongCount?: number;
    };

    const existing = dbState.practiceProgressByUser[user.id];
    const nextRecord: PracticeProgressRecord = {
      userId: user.id,
      subjectFilter: typeof subjectFilter === 'string' ? subjectFilter : existing?.subjectFilter || 'All',
      currentIndex:
        typeof currentIndex === 'number' && Number.isFinite(currentIndex) && currentIndex >= 0
          ? currentIndex
          : existing?.currentIndex || 0,
      answers: answers && typeof answers === 'object' ? answers : existing?.answers || {},
      correctCount:
        typeof correctCount === 'number' && Number.isFinite(correctCount)
          ? correctCount
          : existing?.correctCount || 0,
      wrongCount:
        typeof wrongCount === 'number' && Number.isFinite(wrongCount)
          ? wrongCount
          : existing?.wrongCount || 0,
      updatedAtIso: new Date().toISOString(),
    };

    dbState.practiceProgressByUser[user.id] = nextRecord;
    saveStore();

    if (mongoConnected) {
      await Models.PracticeProgress.updateOne(
        { userId: user.id },
        { $set: nextRecord },
        { upsert: true }
      ).catch(() => {});
    }

    return res.json({ saved: true, progress: nextRecord });
  });

  app.post('/api/practice-test/progress/reset', async (req: Request, res: Response) => {
    const user = resolveUser(req);
    if (!dbState.practiceProgressByUser) dbState.practiceProgressByUser = {};
    const subjectFilter =
      typeof req.body?.subjectFilter === 'string' ? req.body.subjectFilter : 'All';

    const resetRecord: PracticeProgressRecord = {
      userId: user.id,
      subjectFilter,
      currentIndex: 0,
      answers: {},
      correctCount: 0,
      wrongCount: 0,
      updatedAtIso: new Date().toISOString(),
    };

    dbState.practiceProgressByUser[user.id] = resetRecord;
    saveStore();

    if (mongoConnected) {
      await Models.PracticeProgress.updateOne(
        { userId: user.id },
        { $set: resetRecord },
        { upsert: true }
      ).catch(() => {});
    }

    return res.json({ reset: true, progress: resetRecord });
  });

  app.post('/api/practice-test/sync-mongo', async (_req: Request, res: Response) => {
    const bank = getPracticeBankCache();
    if (!mongoConnected) {
      await connectToMongoAtlas();
    }
    if (!mongoConnected) {
      return res.status(503).json({
        synced: false,
        totalLocalCount: bank.questions.length,
        message: mongoLastStatusMessage,
      });
    }
    try {
      const CHUNK = 1000;
      let upsertedCount = 0;
      let modifiedCount = 0;
      for (let i = 0; i < bank.questions.length; i += CHUNK) {
        const ops = bank.questions.slice(i, i + CHUNK).map((q) => ({
          updateOne: {
            filter: { id: q.id },
            update: { $set: q },
            upsert: true,
          },
        }));
        const resChunk = await Models.PracticeBankQuestion.bulkWrite(ops, { ordered: false });
        upsertedCount += resChunk.upsertedCount;
        modifiedCount += resChunk.modifiedCount;
      }
      const totalAtlasCount = await Models.PracticeBankQuestion.countDocuments();
      return res.json({
        synced: true,
        upsertedCount,
        modifiedCount,
        totalAtlasCount,
      });
    } catch (err: any) {
      return res.status(500).json({
        synced: false,
        message: err?.message || 'Failed to bulk-upsert practice questions into MongoDB Atlas.',
      });
    }
  });

  app.post('/api/practice-test/append-batch', async (req: Request, res: Response) => {
    const incoming = Array.isArray(req.body?.questions) ? req.body.questions : [];
    if (incoming.length === 0) {
      return res.status(400).json({ error: 'Provide a non-empty questions array.' });
    }

    const bank = getPracticeBankCache();
    const existingIds = new Set(bank.questions.map((q) => q.id));
    let nextOrder = bank.questions.length + 1;
    const toAdd: PracticeBankQuestionRecord[] = incoming
      .filter(
        (q: any) =>
          q &&
          typeof q.id === 'string' &&
          !existingIds.has(q.id) &&
          typeof q.question === 'string' &&
          q.options &&
          ['A', 'B', 'C', 'D'].includes(String(q.correctAnswer).toUpperCase())
      )
      .map((q: any) => ({
        id: String(q.id).trim(),
        order: nextOrder++,
        subject: String(q.subject || 'General Studies').trim(),
        topic: String(q.topic || 'TNPSC Group 4').trim(),
        question: String(q.question).trim(),
        options: {
          A: String(q.options.A).trim(),
          B: String(q.options.B).trim(),
          C: String(q.options.C).trim(),
          D: String(q.options.D).trim(),
        },
        correctAnswer: String(q.correctAnswer).toUpperCase() as 'A' | 'B' | 'C' | 'D',
        explanation: String(q.explanation || 'Verified answer.').trim(),
      }));

    if (toAdd.length > 0) {
      const updatedList = [...bank.questions, ...toAdd];
      const rebuilt = rebuildPracticeBankCache(updatedList, bank.bankName, bank.targetCapacity);
      try {
        if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
        fs.writeFileSync(
          PRACTICE_BANK_10K_PATH,
          JSON.stringify({
            bankName: rebuilt.bankName,
            version: '3.0.0',
            targetCapacity: rebuilt.targetCapacity,
            totalQuestions: rebuilt.questions.length,
            subjectCounts: rebuilt.subjectCounts,
            questions: rebuilt.questions,
          }),
          'utf8'
        );
      } catch (err) {
        console.warn('Could not persist appended practice batch to 10k JSON file:', err);
      }

      if (mongoConnected) {
        await Models.PracticeBankQuestion.insertMany(toAdd, { ordered: false }).catch(() => {});
      }
    }

    const latest = getPracticeBankCache();
    return res.status(201).json({
      addedCount: toAdd.length,
      totalCount: latest.questions.length,
      subjectCounts: latest.subjectCounts,
      mongoSynced: mongoConnected,
    });
  });

  // Vite middleware for development / static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TNPSC Smart Prep server running at http://localhost:${PORT}`);
  });
}

startServer();
