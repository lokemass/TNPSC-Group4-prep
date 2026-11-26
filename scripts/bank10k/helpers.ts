export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface PracticeQ {
  id: string;
  order: number;
  subject: 'General Tamil' | 'General English' | 'General Studies' | 'Aptitude & Mental Ability';
  topic: string;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  correctAnswer: OptionKey;
  explanation: string;
}

const KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export function seededHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

export function pickDistractors(pool: string[], exclude: string, seedIdx: number): string[] {
  const cleanExclude = exclude.trim();
  const filtered = Array.from(new Set(pool.map((p) => p.trim()))).filter(
    (p) => p && p !== cleanExclude
  );
  const out: string[] = [];
  if (filtered.length === 0) return out;
  const start = Math.abs(seedIdx * 7 + 1) % filtered.length;
  for (let step = 0; step < filtered.length && out.length < 3; step++) {
    const candidate = filtered[(start + step * 3) % filtered.length];
    if (!out.includes(candidate)) out.push(candidate);
  }
  for (let i = 0; i < filtered.length && out.length < 3; i++) {
    if (!out.includes(filtered[i])) out.push(filtered[i]);
  }
  return out;
}

// Traditional Tamil Numeral converter (Samacheer Kalvi syllabus standard)
const TAMIL_DIGITS: Record<number, string> = {
  1: '௧',
  2: '௨',
  3: '௩',
  4: '௪',
  5: '௫',
  6: '௬',
  7: '௭',
  8: '௮',
  9: '௯',
};

export function toTamilNumeral(n: number): string {
  if (n <= 0 || n >= 1000) return String(n);
  let res = '';
  const hundreds = Math.floor(n / 100);
  const remAfterH = n % 100;
  const tens = Math.floor(remAfterH / 10);
  const ones = remAfterH % 10;

  if (hundreds > 0) {
    res += (hundreds === 1 ? '' : TAMIL_DIGITS[hundreds]) + '௱';
  }
  if (tens > 0) {
    res += (tens === 1 ? '' : TAMIL_DIGITS[tens]) + '௰';
  }
  if (ones > 0) {
    res += TAMIL_DIGITS[ones];
  }
  return res;
}

export class QuestionBuilder {
  private questions: PracticeQ[] = [];
  private seenStems = new Set<string>();
  private seq = 1;

  constructor(starterQuestions: Omit<PracticeQ, 'order'>[] = []) {
    for (const q of starterQuestions) {
      const normalizedStem = q.question.trim().toLowerCase();
      if (this.seenStems.has(normalizedStem)) continue;
      this.seenStems.add(normalizedStem);
      this.questions.push({
        ...q,
        order: this.seq,
        id: q.id || `tnpsc-g4-${String(this.seq).padStart(5, '0')}`,
      });
      this.seq += 1;
    }
  }

  public add(
    subject: PracticeQ['subject'],
    topic: string,
    question: string,
    correctText: string,
    distractors: string[],
    explanation: string
  ): boolean {
    const cleanStem = question.trim();
    const stemKey = cleanStem.toLowerCase();
    if (!cleanStem || this.seenStems.has(stemKey)) return false;

    const cleanCorrect = correctText.trim();
    if (!cleanCorrect) return false;

    const cleanDistractors = Array.from(
      new Set(distractors.map((d) => d.trim()).filter((d) => d && d !== cleanCorrect))
    );
    if (cleanDistractors.length < 3) return false;

    const all = [cleanCorrect, cleanDistractors[0], cleanDistractors[1], cleanDistractors[2]];
    const seed = seededHash(`${this.seq}-${cleanStem}`);
    const perm = [...all];
    for (let i = perm.length - 1; i > 0; i--) {
      const j = (seed + i * 7) % (i + 1);
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }

    const correctIndex = perm.indexOf(cleanCorrect);
    const correctAnswer = KEYS[correctIndex >= 0 ? correctIndex : 0];

    this.seenStems.add(stemKey);
    this.questions.push({
      id: `tnpsc-g4-${String(this.seq).padStart(5, '0')}`,
      order: this.seq,
      subject,
      topic: topic.trim(),
      question: cleanStem,
      options: {
        A: perm[0],
        B: perm[1],
        C: perm[2],
        D: perm[3],
      },
      correctAnswer,
      explanation: explanation.trim(),
    });
    this.seq += 1;
    return true;
  }

  public getAll(): PracticeQ[] {
    return this.questions;
  }

  public count(): number {
    return this.questions.length;
  }
}
