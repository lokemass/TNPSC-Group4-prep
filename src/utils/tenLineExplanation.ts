export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface ExplanationLine {
  number: number;
  label: string;
  text: string;
}

export interface TenLineExplanationInput {
  subject: string;
  topic: string;
  question: string;
  options: Record<OptionKey, string>;
  correctAnswer: OptionKey;
  selectedAnswer?: OptionKey;
  explanation: string;
  explanationTa?: string;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

function getSubjectExamTip(subject: string, topic: string): {
  howToRead: string;
  examTip: string;
  takeaway: string;
} {
  const s = subject.toLowerCase();
  const t = topic.toLowerCase();

  if (s.includes('aptitude') || s.includes('mental') || s.includes('math')) {
    if (t.includes('interest')) {
      return {
        howToRead:
          'Identify Principal (P), Rate of Interest (R%), and Time (N years) from the question before choosing Simple or Compound Interest.',
        examTip:
          'Use SI = (P × N × R) / 100 and for 2-year CI − SI difference use the shortcut P × (R / 100)² to solve in under 20 seconds.',
        takeaway:
          'Double-check whether the question asks for Interest alone or Total Amount (Principal + Interest) before shading the OMR bubble.',
      };
    }
    if (t.includes('hcf') || t.includes('lcm')) {
      return {
        howToRead:
          'Check whether the problem asks for the greatest common divisor (HCF), least common multiple (LCM), or the second number via product rule.',
        examTip:
          'Remember the identity HCF × LCM = Product of the two numbers, and verify divisibility quickly using prime factors.',
        takeaway:
          'HCF is always less than or equal to the smallest number, while LCM is always greater than or equal to the largest number.',
      };
    }
    if (t.includes('percentage') || t.includes('profit') || t.includes('loss') || t.includes('discount')) {
      return {
        howToRead:
          'Separate the base value (Cost Price or original 100%) from the changed value (Selling Price or increased/decreased percentage).',
        examTip:
          'Always compute Profit% and Loss% on Cost Price (CP), and convert common percentages like 25% = 1/4 or 20% = 1/5 for faster mental math.',
        takeaway:
          'Writing SP = CP × (100 ± profit/loss%) / 100 avoids sign errors in high-pressure TNPSC Group 4 exams.',
      };
    }
    if (t.includes('ratio') || t.includes('proportion') || t.includes('age') || t.includes('average')) {
      return {
        howToRead:
          'Represent each unknown share as a multiple of a common unit (x) and equate the total or difference given in the problem.',
        examTip:
          'Find the value of 1 part first (Total ÷ Sum of ratio parts), then multiply by the target ratio part to get the answer immediately.',
        takeaway:
          'Check units and time shifts (ago vs. hence for Ages) carefully so your final ratio matches the exact person asked.',
      };
    }
    if (t.includes('time') || t.includes('work') || t.includes('pipe') || t.includes('speed') || t.includes('train')) {
      return {
        howToRead:
          'Convert the given data into per-day work rates (1/days) or consistent speed units (km/h ↔ m/s using × 5/18 or × 18/5).',
        examTip:
          'Use the LCM method for Time & Work (assume Total Work = LCM of days) and remember Distance = Speed × Time for motion problems.',
        takeaway:
          'Always convert km/h to m/s when train length is in metres and time is in seconds so unit mismatches never happen.',
      };
    }
    if (t.includes('area') || t.includes('volume') || t.includes('mensuration') || t.includes('perimeter')) {
      return {
        howToRead:
          'Recognise the exact 2D or 3D geometric shape mentioned and confirm whether radius or diameter is provided.',
        examTip:
          'Keep core Samacheer Kalvi formulas ready (π ≈ 22/7, Area of circle = πr², Cylinder volume = πr²h, Cone = ⅓πr²h) and check square vs. cubic units.',
        takeaway:
          'Halving diameter to get radius and cancelling multiples of 7 with π = 22/7 makes mensuration calculations fast and error-free.',
      };
    }
    return {
      howToRead:
        'Break the expression or sequence down step-by-step, spotting the underlying arithmetic rule, BODMAS priority, or pattern.',
      examTip:
        'Work neatly with BODMAS order (Brackets → Orders → Division/Multiplication → Addition/Subtraction) and cross-verify by back-substitution.',
      takeaway:
        'Aptitude carries 25 guaranteed scoring questions (37.5 marks) in TNPSC Group 4—practising step-by-step models builds 100% accuracy.',
    };
  }

  if (s.includes('tamil') || t.includes('தமிழ்') || t.includes('இலக்கண') || t.includes('திருக்குறள்')) {
    if (t.includes('பிரித்தெழுது') || t.includes('சேர்த்தெழுது') || t.includes('sandhi')) {
      return {
        howToRead:
          'Split the compound Tamil word into நிலைமொழி (first word) and வருமொழி (second word) so both parts retain clear grammatical meaning.',
        examTip:
          'Check for புணர்ச்சி rules (தோன்றல், திரிதல், கெடுதல்) and vowel-ending transitions like உ + உயிர் (குற்றியலுகரம்) when joining or splitting.',
        takeaway:
          'Say both split words aloud—if either part loses its natural Tamil root meaning, eliminate that option immediately.',
      };
    }
    if (t.includes('வேர்ச்சொல்') || t.includes('வினை') || t.includes('பெயர்') || t.includes('verb')) {
      return {
        howToRead:
          'Locate the imperative root command (வேர்ச்சொல்) and inspect the suffix (விகுதி) to identify வினையெச்சம், பெயரெச்சம், or தொழிற்பெயர்.',
        examTip:
          'Remember: பெயரெச்சம் ends in "அ" (படித்த), வினையெச்சம் ends in "உ/இ" (படித்து), and தொழிற்பெயர் often ends in "தல்/அல்" (படித்தல்).',
        takeaway:
          'Mastering Tamil root-word transformations is one of the highest-yield areas in Part A (General Tamil — 100 questions).',
      };
    }
    return {
      howToRead:
        'Focus on the exact Tamil literary, grammatical, or vocabulary clue inside the prompt and link it to Samacheer Kalvi (6th–12th) Tamil lessons.',
      examTip:
        'Group Tamil authors with their classic works, epithets (சிறப்புப் பெயர்கள்), and Thirukkural couplets using short revision flashcards.',
      takeaway:
        'General Tamil carries 100 questions (150 marks) and requires 40% minimum qualifying score—clear factual recall secures top ranks.',
    };
  }

  if (s.includes('english')) {
    if (t.includes('verb') || t.includes('tense') || t.includes('tag') || t.includes('preposition')) {
      return {
        howToRead:
          'Inspect the subject-verb agreement, time marker, or sentence polarity (positive vs. negative) to determine the exact grammatical form.',
        examTip:
          'For irregular verbs, recite the V1–V2–V3 triad aloud; for question tags, flip the polarity (positive statement → negative tag, and vice versa).',
        takeaway:
          'Regular grammar drills from Samacheer Kalvi English textbooks help eliminate near-sounding wrong forms in seconds.',
      };
    }
    return {
      howToRead:
        'Identify whether the question tests exact vocabulary meaning, opposite (antonym), British/American usage, idiom, or textbook literature.',
      examTip:
        'Use context clues and word roots/prefixes to narrow down choices, and keep a short list of commonly confused idioms and authors.',
      takeaway:
        'Precision in vocabulary and textbook references prevents silly slips between close options in General English.',
    };
  }

  // General Studies (Polity, History, Geography, Science, Economy, TN Administration)
  if (t.includes('polity') || t.includes('constitution') || t.includes('article') || t.includes('amendment')) {
    return {
      howToRead:
        'Pinpoint the exact Constitutional Article, Part, Schedule, Amendment number, or institutional authority referenced in the question.',
      examTip:
        'Anchor key constitutional ranges: Part III (Arts 12–35 Fundamental Rights), Part IV (Arts 36–51 DPSP), Part IVA (Art 51A Duties).',
      takeaway:
        'Indian Polity questions in TNPSC Group 4 are direct and factual—memorising landmark Articles and Amendments yields quick marks.',
    };
  }
  if (t.includes('science') || t.includes('physics') || t.includes('chemistry') || t.includes('biology') || t.includes('vitamin') || t.includes('disease')) {
    return {
      howToRead:
        'Connect the scientific term, unit, formula, instrument, or biological function in the stem directly to its standard textbook definition.',
      examTip:
        'Revise high-frequency tables (SI Units, Chemical Formulas, Vitamins & Deficiencies, Diseases & Pathogens) from 6th–10th Samacheer Science.',
      takeaway:
        'Scientific definitions do not change—confirming exact units and chemical symbols eliminates look-alike distractors reliably.',
    };
  }
  if (t.includes('geography') || t.includes('district') || t.includes('river') || t.includes('park')) {
    return {
      howToRead:
        'Map the geographical feature, river, national park, or Tamil Nadu district to its correct state, region, or distinguishing characteristic.',
      examTip:
        'Visualise the Tamil Nadu 38-district map and major Indian river basins when revising so locations stick naturally.',
      takeaway:
        'Linking every geographical fact to a map location makes recall effortless during the TNPSC Group 4 General Studies paper.',
    };
  }
  return {
    howToRead:
      'Focus on the key historical personality, year, welfare scheme, or factual milestone highlighted in the question statement.',
    examTip:
      'Build a chronological timeline of Indian National Movement milestones and Tamil Nadu social reform / welfare schemes for rapid revision.',
    takeaway:
      'TNPSC Group 4 awards +1.5 marks per correct answer with zero negative marking—steady conceptual revision turns every topic into a strength.',
  };
}

function cleanSentence(raw: string): string {
  const trimmed = (raw || '').trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';
  return /[.!?।]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/**
 * Generates a clear, structured 10-line explanation for any TNPSC MCQ
 * immediately after the user answers.
 */
export function buildTenLineExplanation(input: TenLineExplanationInput): ExplanationLine[] {
  const {
    subject,
    topic,
    question,
    options,
    correctAnswer,
    selectedAnswer,
    explanation,
    explanationTa,
  } = input;

  const correctValue = options[correctAnswer] || '';
  const isCorrect = selectedAnswer === correctAnswer;
  const wrongKeys = OPTION_KEYS.filter((k) => k !== correctAnswer);
  const tips = getSubjectExamTip(subject, topic);

  const primaryExplanation = cleanSentence(explanation);
  const tamilNote = explanationTa ? cleanSentence(explanationTa) : '';

  // Line 1: Clear Result & Correct Option
  const line1Text = selectedAnswer
    ? isCorrect
      ? `Your choice Option (${selectedAnswer}) — "${correctValue}" — is completely correct.`
      : `You selected Option (${selectedAnswer}) ("${options[selectedAnswer] || ''}"), whereas the correct answer is Option (${correctAnswer}) — "${correctValue}".`
    : `The correct answer to this question is Option (${correctAnswer}) — "${correctValue}".`;

  // Line 2: Core Verified Explanation
  const line2Text =
    primaryExplanation ||
    `"${correctValue}" directly satisfies the core fact tested in this ${topic} question.`;

  // Line 3: Syllabus Context (and Tamil context if bilingual question)
  const line3Text = tamilNote
    ? `Syllabus Area: ${subject} → ${topic}. தமிழ் விளக்கம்: ${tamilNote}`
    : `This question is drawn from the TNPSC Group 4 ${subject} syllabus under the topic "${topic}".`;

  // Line 4: Breaking Down What the Question Asks
  const shortPrompt =
    question.length > 130 ? `${question.slice(0, 127).trim()}...` : question.trim();
  const line4Text = `Question focus: "${shortPrompt}" — ${tips.howToRead}`;

  // Line 5: Step-by-Step Confirmation of Correct Answer
  const line5Text = `Matching the requirement against the 4 choices confirms that Option (${correctAnswer}) "${correctValue}" is the only exact, syllabus-accurate match.`;

  // Lines 6, 7, 8: Clear Elimination of Each Incorrect Option
  const makeDistractorLine = (key: OptionKey, rank: number): string => {
    const val = options[key] || '';
    const userPickedThis = selectedAnswer === key;
    if (userPickedThis) {
      return `Option (${key}) "${val}" is incorrect (this was your selected choice) because it does not match the rule or fact required; the accurate answer is "${correctValue}".`;
    }
    if (rank === 0) {
      return `Option (${key}) "${val}" is a distractor and can be eliminated because it refers to a different concept/value than "${correctValue}".`;
    }
    if (rank === 1) {
      return `Option (${key}) "${val}" is ruled out since it does not satisfy the condition stated in "${topic}".`;
    }
    return `Option (${key}) "${val}" is incorrect and does not align with the verified answer Option (${correctAnswer}) "${correctValue}".`;
  };

  return [
    { number: 1, label: 'Correct Answer', text: line1Text },
    { number: 2, label: 'Core Explanation', text: line2Text },
    { number: 3, label: 'Syllabus & Topic', text: line3Text },
    { number: 4, label: 'What Is Asked', text: line4Text },
    { number: 5, label: 'Why It Fits', text: line5Text },
    {
      number: 6,
      label: `Why Option (${wrongKeys[0]}) Is Wrong`,
      text: makeDistractorLine(wrongKeys[0], 0),
    },
    {
      number: 7,
      label: `Why Option (${wrongKeys[1]}) Is Wrong`,
      text: makeDistractorLine(wrongKeys[1], 1),
    },
    {
      number: 8,
      label: `Why Option (${wrongKeys[2]}) Is Wrong`,
      text: makeDistractorLine(wrongKeys[2], 2),
    },
    { number: 9, label: 'Exam Tip / Shortcut', text: tips.examTip },
    { number: 10, label: 'Key Takeaway', text: tips.takeaway },
  ];
}
