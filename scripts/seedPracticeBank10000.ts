import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Models } from '../src/server/models';
import { QuestionBuilder, type PracticeQ } from './bank10k/helpers';
import { addTamilAndEnglishQuestions } from './bank10k/tamilAndEnglish';
import { addGeneralStudiesQuestions } from './bank10k/generalStudies';
import { addAptitudeQuestions } from './bank10k/aptitude';
import { addExtraSyllabusCoverage } from './bank10k/extraSyllabusCoverage';

dotenv.config();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function main() {
  const starterPath = path.resolve(process.cwd(), 'src/data/tnpscGroup4PracticeBank.json');
  const dataDir = path.resolve(process.cwd(), 'data');
  const master10kPath = path.join(dataDir, 'tnpscGroup4PracticeBank10k.json');

  let starter50: Omit<PracticeQ, 'order'>[] = [];
  if (fs.existsSync(starterPath)) {
    const raw = JSON.parse(fs.readFileSync(starterPath, 'utf8'));
    if (Array.isArray(raw.questions)) {
      starter50 = raw.questions.slice(0, 50);
    }
  }

  const qb = new QuestionBuilder(starter50);
  addTamilAndEnglishQuestions(qb);
  addGeneralStudiesQuestions(qb);
  addAptitudeQuestions(qb);
  addExtraSyllabusCoverage(qb);

  const allQuestions = qb.getAll();

  // Strict Integrity Verification
  const idSet = new Set<string>();
  const countsBySubject: Record<string, number> = {};
  for (const q of allQuestions) {
    if (idSet.has(q.id)) {
      throw new Error(`Duplicate ID detected: ${q.id}`);
    }
    idSet.add(q.id);
    if (!q.options.A || !q.options.B || !q.options.C || !q.options.D) {
      throw new Error(`Missing option on ${q.id}`);
    }
    const optSet = new Set([q.options.A, q.options.B, q.options.C, q.options.D]);
    if (optSet.size !== 4) {
      throw new Error(`Duplicate options on ${q.id}: ${JSON.stringify(q.options)}`);
    }
    countsBySubject[q.subject] = (countsBySubject[q.subject] || 0) + 1;
  }

  console.log(`📊 Generated ${allQuestions.length.toLocaleString()} verified unique TNPSC Group 4 MCQs`);
  console.log('📊 Breakdown by Subject:', countsBySubject);

  if (allQuestions.length < 10000) {
    throw new Error(`Expected 10,000+ questions, got ${allQuestions.length}. Please expand generators.`);
  }

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // 1. Write full 10,000+ master bank to server-side /data/tnpscGroup4PracticeBank10k.json
  const masterPayload = {
    bankName: 'TNPSC Group 4 Master Practice Question Bank (10,000+ MCQs)',
    version: '3.0.0',
    targetCapacity: 10000,
    totalQuestions: allQuestions.length,
    subjectCounts: countsBySubject,
    questions: allQuestions,
  };
  fs.writeFileSync(master10kPath, JSON.stringify(masterPayload), 'utf8');
  console.log(`✅ Wrote full ${allQuestions.length.toLocaleString()}-MCQ master bank to ${master10kPath}`);

  // 2. Keep lightweight 100-question fallback in src/data/tnpscGroup4PracticeBank.json (keeps Vite bundle fast!)
  const lightweightFallback = {
    bankName: 'TNPSC Group 4 Master Practice Question Bank',
    version: '3.0.0',
    targetCapacity: 10000,
    totalQuestions: allQuestions.length,
    subjectCounts: countsBySubject,
    instructions:
      'Full 10,000+ MCQ bank is stored in MongoDB Atlas (tnpsc_group4_practice_bank) and served via paginated API /api/practice-test/questions.',
    questions: allQuestions.slice(0, 100),
  };
  fs.writeFileSync(starterPath, JSON.stringify(lightweightFallback, null, 2), 'utf8');
  console.log(`✅ Updated lightweight 100-MCQ frontend fallback in ${starterPath}`);

  // 3. Bulk-upsert all 10,000+ questions into MongoDB Atlas via process.env.MONGODB_URI
  const atlasUri = process.env.MONGODB_URI?.trim();
  if (!atlasUri || atlasUri.includes('<db_username>') || atlasUri.includes('<username>')) {
    console.log(
      'ℹ️ MONGODB_URI is not set in environment. Local JSON banks were updated; set MONGODB_URI in .env or Secrets to sync to MongoDB Atlas.'
    );
    return;
  }

  console.log('⏳ Connecting to MongoDB Atlas (tnpsc_smart_prep)...');
  await mongoose.connect(atlasUri, {
    dbName: 'tnpsc_smart_prep',
    serverSelectionTimeoutMS: 12000,
  });

  // Optionally upsert sample login user account only when SAMPLE_USER_PASSWORD is set via env
  const samplePassword = process.env.SAMPLE_USER_PASSWORD?.trim();
  if (samplePassword) {
    const sampleAccount = {
      id: 'sample-user-tnpsc',
      username: 'tnpsc_demo',
      name: 'TNPSC Aspirant (Sample Account)',
      email: 'demo@tnpscprep.in',
      passwordHash: hashPassword(samplePassword),
      role: 'student',
      languagePreference: 'bilingual',
      dailyTargetHours: 2,
      targetExamDate: '2027-02-14',
      planDurationDays: 60,
      streakDays: 1,
      totalStudyMinutes: 0,
    };

    await Models.User.updateOne(
      { email: sampleAccount.email },
      { $set: sampleAccount },
      { upsert: true }
    );
    console.log('✅ Sample account synced in MongoDB Atlas from environment config.');
  }

  // Remove stale IDs from previous 1,129 format if any, or replace cleanly so exact count matches
  const newIds = new Set(allQuestions.map((q) => q.id));
  const existingDocs = await Models.PracticeBankQuestion.find({}, { id: 1 }).lean();
  const staleIds = existingDocs
    .map((d: any) => d.id as string)
    .filter((id) => !newIds.has(id));
  if (staleIds.length > 0) {
    await Models.PracticeBankQuestion.deleteMany({ id: { $in: staleIds } });
    console.log(`🧹 Cleaned ${staleIds.length} superseded legacy practice IDs before inserting 10,000+ bank`);
  }

  // Bulk upsert in chunks of 1,000 for reliable MongoDB Atlas M0 throughput
  const CHUNK_SIZE = 1000;
  let totalUpserted = 0;
  let totalModified = 0;

  for (let i = 0; i < allQuestions.length; i += CHUNK_SIZE) {
    const chunk = allQuestions.slice(i, i + CHUNK_SIZE);
    const ops = chunk.map((q) => ({
      updateOne: {
        filter: { id: q.id },
        update: { $set: q },
        upsert: true,
      },
    }));
    const res = await Models.PracticeBankQuestion.bulkWrite(ops, { ordered: false });
    totalUpserted += res.upsertedCount;
    totalModified += res.modifiedCount;
    console.log(
      `   ↳ Synced chunk ${Math.floor(i / CHUNK_SIZE) + 1}/${Math.ceil(allQuestions.length / CHUNK_SIZE)} (${Math.min(i + CHUNK_SIZE, allQuestions.length)}/${allQuestions.length})`
    );
  }

  // Ensure indexes exist on MongoDB Atlas for fast pagination by subject & order
  await Models.PracticeBankQuestion.syncIndexes().catch(() => {});

  const finalAtlasCount = await Models.PracticeBankQuestion.countDocuments();
  console.log(
    `✅ MongoDB Atlas Sync Complete! Upserted: ${totalUpserted}, Modified: ${totalModified}, Live Atlas Count: ${finalAtlasCount.toLocaleString()}`
  );

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
