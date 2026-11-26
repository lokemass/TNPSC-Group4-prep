import starterBankJson from './tnpscGroup4PracticeBank.json';

export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type PracticeSubject =
  | 'General Tamil'
  | 'General English'
  | 'General Studies'
  | 'Aptitude & Mental Ability';

export interface PracticeTestQuestion {
  id: string;
  subject: PracticeSubject | string;
  topic: string;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: OptionKey;
  explanation: string;
}

export interface PracticeTestBankFile {
  bankName: string;
  version: string;
  targetCapacity: number;
  questions: PracticeTestQuestion[];
}

export const PRACTICE_BANK_TARGET_CAPACITY = starterBankJson.targetCapacity || 1000;

/**
 * Loads the primary JSON question bank.
 * To scale to 1,000+ questions, either:
 * 1) Append question objects directly to `src/data/tnpscGroup4PracticeBank.json`, OR
 * 2) Import additional JSON batch files here and pass them into `mergePracticeBatches(...)`, OR
 * 3) Append batches dynamically via the in-app JSON Batch Importer / POST /api/practice-test/append-batch.
 */
export function loadStarterPracticeBank(): PracticeTestQuestion[] {
  return validatePracticeBatch(starterBankJson.questions);
}

/**
 * Validates and normalizes incoming question batches (JSON arrays or bank objects)
 * so malformed items never break the test UI.
 */
export function validatePracticeBatch(rawInput: unknown): PracticeTestQuestion[] {
  const list = Array.isArray(rawInput)
    ? rawInput
    : rawInput &&
      typeof rawInput === 'object' &&
      Array.isArray((rawInput as { questions?: unknown[] }).questions)
    ? (rawInput as { questions: unknown[] }).questions
    : [];

  const valid: PracticeTestQuestion[] = [];
  const validKeys = new Set<OptionKey>(['A', 'B', 'C', 'D']);

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const q = item as Record<string, any>;
    const opts = q.options;
    const answer = String(q.correctAnswer || '').trim().toUpperCase() as OptionKey;

    if (
      typeof q.id === 'string' &&
      q.id.trim() &&
      typeof q.question === 'string' &&
      q.question.trim() &&
      opts &&
      typeof opts === 'object' &&
      typeof opts.A === 'string' &&
      typeof opts.B === 'string' &&
      typeof opts.C === 'string' &&
      typeof opts.D === 'string' &&
      validKeys.has(answer)
    ) {
      valid.push({
        id: q.id.trim(),
        subject: typeof q.subject === 'string' && q.subject.trim() ? q.subject.trim() : 'General Studies',
        topic: typeof q.topic === 'string' && q.topic.trim() ? q.topic.trim() : 'TNPSC Group 4',
        question: q.question.trim(),
        options: {
          A: opts.A.trim(),
          B: opts.B.trim(),
          C: opts.C.trim(),
          D: opts.D.trim(),
        },
        correctAnswer: answer,
        explanation:
          typeof q.explanation === 'string' && q.explanation.trim()
            ? q.explanation.trim()
            : `Option ${answer} is the correct answer.`,
      });
    }
  }

  return valid;
}

/**
 * Deduplicates and merges multiple question batches by `id` while preserving order.
 */
export function mergePracticeBatches(
  ...batches: PracticeTestQuestion[][]
): PracticeTestQuestion[] {
  const seen = new Set<string>();
  const merged: PracticeTestQuestion[] = [];

  for (const batch of batches) {
    for (const q of batch) {
      if (!seen.has(q.id)) {
        seen.add(q.id);
        merged.push(q);
      }
    }
  }

  return merged;
}
