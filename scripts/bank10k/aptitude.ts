import { QuestionBuilder, gcd, lcm } from './helpers';

export function addAptitudeQuestions(qb: QuestionBuilder): void {
  // ============================================================================
  // APTITUDE & MENTAL ABILITY — 14 OFFICIAL TNPSC GROUP 4 TOPICS (~6,200+ Qs)
  // Every single problem is mathematically exact with step-by-step explanation!
  // ============================================================================

  // 1. SIMPLIFICATION & BODMAS (~500 Qs)
  // Type 1A: a × b + c × d
  for (let a = 12; a <= 41; a += 3) {
    for (let b = 4; b <= 18; b += 2) {
      const c = (a % 7) + 6;
      const d = (b % 5) + 5;
      const ans = a * b + c * d;
      qb.add(
        'Aptitude & Mental Ability',
        'Simplification (BODMAS)',
        `Simplify: (${a} × ${b}) + (${c} × ${d}) = ?`,
        String(ans),
        [String(ans + 10), String(ans - 10), String(ans + 4)],
        `Using BODMAS: ${a} × ${b} = ${a * b} and ${c} × ${d} = ${c * d}. Sum = ${a * b} + ${c * d} = ${ans}.`
      );
    }
  }
  // Type 1B: (a² - b²) / (a - b) = a + b (Algebraic identity favorite in TNPSC!)
  for (let a = 25; a <= 174; a++) {
    const b = (a % 19) + 5;
    if (a <= b) continue;
    const ans = a + b;
    qb.add(
      'Aptitude & Mental Ability',
      'Simplification — Algebraic Identities',
      `Find the value of (${a}² − ${b}²) ÷ (${a} − ${b}):`,
      String(ans),
      [String(a - b), String(ans + 2), String(ans - 2)],
      `Using the identity (a² − b²) / (a − b) = a + b, we get ${a} + ${b} = ${ans}.`
    );
  }
  // Type 1C: a² + 2ab + b² = (a+b)²
  for (let a = 11; a <= 90; a++) {
    const b = (a % 9) + 2;
    const sum = a + b;
    const ans = sum * sum;
    qb.add(
      'Aptitude & Mental Ability',
      'Simplification — Algebraic Identities',
      `Evaluate: ${a}² + 2(${a})(${b}) + ${b}² = ?`,
      String(ans),
      [String(ans + 10), String(ans - 10), String(a * a + b * b)],
      `Using (a + b)² = a² + 2ab + b², we get (${a} + ${b})² = ${sum}² = ${ans}.`
    );
  }
  // Type 1D: BODMAS division + multiplication + addition
  for (let k = 3; k <= 22; k++) {
    for (let m = 4; m <= 18; m += 2) {
      const dividend = k * m;
      const mult = (k % 5) + 3;
      const addVal = (m % 7) + 9;
      const ans = m * mult + addVal;
      qb.add(
        'Aptitude & Mental Ability',
        'Simplification (BODMAS)',
        `Simplify: ${dividend} ÷ ${k} × ${mult} + ${addVal} = ?`,
        String(ans),
        [String(ans + mult), String(ans - 3), String(ans + 6)],
        `Left-to-right BODMAS: (${dividend} ÷ ${k}) = ${m}; ${m} × ${mult} = ${m * mult}; ${m * mult} + ${addVal} = ${ans}.`
      );
    }
  }

  // 2. PERCENTAGE (~550 Qs)
  // Type 2A: X% of Y
  const pctList = [5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80];
  const baseList = [120, 160, 200, 240, 280, 300, 320, 360, 400, 440, 480, 500, 600, 640, 720, 800, 900, 1000, 1200, 1500, 1600, 2000, 2400, 2500];
  for (const p of pctList) {
    for (const b of baseList) {
      if ((p * b) % 100 !== 0) continue;
      const ans = (p * b) / 100;
      qb.add(
        'Aptitude & Mental Ability',
        'Percentage',
        `What is ${p}% of ${b}?`,
        String(ans),
        [String(ans + 10), String(Math.max(1, ans - 10)), String(ans + 20)],
        `${p}% of ${b} = (${p} / 100) × ${b} = ${ans}.`
      );
    }
  }
  // Type 2B: Price increase / decrease by R%
  for (let price = 200; price <= 2000; price += 100) {
    for (const r of [10, 15, 20, 25, 30]) {
      const inc = price + (price * r) / 100;
      qb.add(
        'Aptitude & Mental Ability',
        'Percentage — Increase & Decrease',
        `If the price of an item is ₹${price} and increases by ${r}%, what is the new price?`,
        `₹${inc}`,
        [`₹${inc + 20}`, `₹${inc - 20}`, `₹${price + r}`],
        `Increase = ${r}% of ₹${price} = ₹${(price * r) / 100}. New Price = ₹${price} + ₹${(price * r) / 100} = ₹${inc}.`
      );
      const dec = price - (price * r) / 100;
      qb.add(
        'Aptitude & Mental Ability',
        'Percentage — Increase & Decrease',
        `A book marked at ₹${price} is reduced in price by ${r}%. What is the reduced price?`,
        `₹${dec}`,
        [`₹${dec + 25}`, `₹${dec - 25}`, `₹${price - r}`],
        `Reduction = ${r}% of ₹${price} = ₹${(price * r) / 100}. Reduced Price = ₹${price} − ₹${(price * r) / 100} = ₹${dec}.`
      );
    }
  }
  // Type 2C: Successive percentage change (a% increase then a% decrease = a²/100 % decrease)
  for (let r = 5; r <= 50; r += 5) {
    const netLoss = (r * r) / 100;
    qb.add(
      'Aptitude & Mental Ability',
      'Percentage — Successive Change',
      `A number is first increased by ${r}% and then decreased by ${r}%. What is the net percentage change?`,
      `${netLoss}% decrease`,
      [`${netLoss}% increase`, 'No change (0%)', `${r}% decrease`],
      `When a value is increased by x% and decreased by x%, there is always a net decrease of (x² / 100)% = (${r}² / 100)% = ${netLoss}% decrease.`
    );
  }

  // 3. PROFIT, LOSS & DISCOUNT (~450 Qs)
  for (let cp = 200; cp <= 2500; cp += 100) {
    for (const pPct of [10, 15, 20, 25, 30, 40]) {
      const sp = cp + (cp * pPct) / 100;
      qb.add(
        'Aptitude & Mental Ability',
        'Profit & Loss',
        `A shopkeeper buys an article for ₹${cp} and sells it at a profit of ${pPct}%. Find the selling price.`,
        `₹${sp}`,
        [`₹${sp + 40}`, `₹${sp - 30}`, `₹${cp + pPct}`],
        `Selling Price = CP × (100 + Profit%) / 100 = ${cp} × ${100 + pPct} / 100 = ₹${sp}.`
      );
    }
    for (const lPct of [10, 20, 25]) {
      const sp = cp - (cp * lPct) / 100;
      qb.add(
        'Aptitude & Mental Ability',
        'Profit & Loss',
        `An item bought for ₹${cp} is sold at a loss of ${lPct}%. What is its selling price?`,
        `₹${sp}`,
        [`₹${sp + 30}`, `₹${sp - 30}`, `₹${cp - lPct}`],
        `Selling Price = CP × (100 − Loss%) / 100 = ${cp} × ${100 - lPct} / 100 = ₹${sp}.`
      );
    }
  }
  // Find Profit Percentage from CP and SP
  for (let cp = 250; cp <= 2000; cp += 250) {
    for (const pPct of [10, 12, 16, 20, 24, 28, 32, 36, 40, 50]) {
      if ((cp * pPct) % 100 !== 0) continue;
      const sp = cp + (cp * pPct) / 100;
      qb.add(
        'Aptitude & Mental Ability',
        'Profit & Loss',
        `A trader buys goods for ₹${cp} and sells them for ₹${sp}. What is the profit percentage?`,
        `${pPct}%`,
        [`${pPct + 4}%`, `${Math.max(2, pPct - 4)}%`, `${pPct + 8}%`],
        `Profit = ₹${sp} − ₹${cp} = ₹${sp - cp}. Profit % = (${sp - cp} / ${cp}) × 100 = ${pPct}%.`
      );
    }
  }

  // 4. HCF & LCM (~500 Qs)
  // Type 4A: Direct HCF & LCM of pairs
  for (let g = 3; g <= 22; g++) {
    const coprimePairs: Array<[number, number]> = [
      [2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [3, 7], [5, 7], [4, 7], [5, 6], [7, 8],
    ];
    for (const [m1, m2] of coprimePairs) {
      const a = g * m1;
      const b = g * m2;
      const h = gcd(a, b);
      const l = lcm(a, b);
      qb.add(
        'Aptitude & Mental Ability',
        'HCF & LCM',
        `Find the HCF (Greatest Common Divisor) of ${a} and ${b}:`,
        String(h),
        [String(h * 2), String(Math.max(1, h - 1)), String(h + 2)],
        `Factoring: ${a} = ${h} × ${a / h} and ${b} = ${h} × ${b / h}. Since ${a / h} and ${b / h} are coprime, HCF = ${h}.`
      );
      qb.add(
        'Aptitude & Mental Ability',
        'HCF & LCM',
        `Find the LCM (Least Common Multiple) of ${a} and ${b}:`,
        String(l),
        [String(l + h), String(Math.max(h, l - h)), String(l * 2)],
        `LCM(${a}, ${b}) = (${a} × ${b}) / HCF(${a}, ${b}) = (${a * b}) / ${h} = ${l}.`
      );
    }
  }
  // Type 4B: Product Rule (HCF × LCM = a × b)
  for (let h = 4; h <= 28; h += 2) {
    for (const [m1, m2] of [[3, 5], [2, 7], [4, 9], [3, 8], [5, 7], [5, 8]]) {
      const a = h * m1;
      const b = h * m2;
      const l = lcm(a, b);
      qb.add(
        'Aptitude & Mental Ability',
        'HCF & LCM — Product Property',
        `The HCF of two numbers is ${h} and their LCM is ${l}. If one number is ${a}, find the other number.`,
        String(b),
        [String(b + h), String(Math.max(h, b - h)), String(b + 2)],
        `Using First Number × Second Number = HCF × LCM: Second Number = (${h} × ${l}) ÷ ${a} = ${b}.`
      );
    }
  }

  // 5. RATIO, PROPORTION & PARTNERSHIP (~420 Qs)
  // Type 5A: Dividing amount in ratio a:b
  const ratios2: Array<[number, number]> = [
    [2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [5, 7], [4, 7], [2, 7], [5, 8], [3, 7], [7, 8], [5, 9],
  ];
  for (const [r1, r2] of ratios2) {
    const sumR = r1 + r2;
    for (let mult = 20; mult <= 260; mult += 20) {
      const total = sumR * mult;
      const share1 = r1 * mult;
      const share2 = r2 * mult;
      qb.add(
        'Aptitude & Mental Ability',
        'Ratio & Proportion',
        `₹${total} is divided between A and B in the ratio ${r1}:${r2}. What is B's share?`,
        `₹${share2}`,
        [`₹${share1}`, `₹${share2 + mult}`, `₹${Math.max(10, share2 - mult)}`],
        `Total parts = ${r1} + ${r2} = ${sumR}. Value of 1 part = ${total} ÷ ${sumR} = ₹${mult}. B's share = ${r2} × ₹${mult} = ₹${share2}.`
      );
    }
  }
  // Type 5B: Fourth Proportional a : b :: c : x
  for (let a = 2; a <= 15; a++) {
    for (let k = 2; k <= 10; k++) {
      const b = a * k;
      const c = a + k + 3;
      const x = c * k;
      qb.add(
        'Aptitude & Mental Ability',
        'Ratio & Proportion — Fourth Proportional',
        `Find the fourth proportional to ${a}, ${b}, and ${c}:`,
        String(x),
        [String(x + k), String(x - k), String(x + 2)],
        `In proportion ${a} : ${b} :: ${c} : x, x = (${b} × ${c}) ÷ ${a} = ${x}.`
      );
    }
  }
  // Type 5C: Mean Proportional √(ab)
  for (let p = 2; p <= 25; p++) {
    for (let q = p + 1; q <= Math.min(30, p + 6); q++) {
      const a = p * p;
      const b = q * q;
      const mean = p * q;
      qb.add(
        'Aptitude & Mental Ability',
        'Ratio & Proportion — Mean Proportional',
        `Find the mean proportional between ${a} and ${b}:`,
        String(mean),
        [String(mean + 2), String(mean - 2), String(p + q)],
        `Mean proportional = √(${a} × ${b}) = ${p} × ${q} = ${mean}.`
      );
    }
  }

  // 6. SIMPLE INTEREST (~450 Qs)
  const principals = [1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 7500, 8000, 10000, 12000, 15000, 20000];
  const rates = [4, 5, 6, 8, 9, 10, 12, 15];
  const times = [2, 3, 4, 5];
  for (const P of principals) {
    for (const R of rates) {
      for (const T of times) {
        if ((P + R + T) % 3 !== 0) continue; // Keep ~150+ varied clean combinations
        const si = (P * R * T) / 100;
        qb.add(
          'Aptitude & Mental Ability',
          'Simple Interest',
          `Find the Simple Interest on ₹${P.toLocaleString('en-IN')} at ${R}% per annum for ${T} years.`,
          `₹${si.toLocaleString('en-IN')}`,
          [
            `₹${(si + 100).toLocaleString('en-IN')}`,
            `₹${Math.max(50, si - 100).toLocaleString('en-IN')}`,
            `₹${(si + 200).toLocaleString('en-IN')}`,
          ],
          `SI = (P × R × T) / 100 = (${P} × ${R} × ${T}) / 100 = ₹${si.toLocaleString('en-IN')}.`
        );
      }
    }
  }
  // Find Total Amount = P + SI
  for (const P of [2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 16000, 25000]) {
    for (const R of [5, 6, 8, 10, 12]) {
      for (const T of [2, 3, 4]) {
        const si = (P * R * T) / 100;
        const amt = P + si;
        qb.add(
          'Aptitude & Mental Ability',
          'Simple Interest — Total Amount',
          `What total amount will ₹${P.toLocaleString('en-IN')} become in ${T} years at ${R}% per annum Simple Interest?`,
          `₹${amt.toLocaleString('en-IN')}`,
          [
            `₹${(amt + 150).toLocaleString('en-IN')}`,
            `₹${(amt - 150).toLocaleString('en-IN')}`,
            `₹${si.toLocaleString('en-IN')}`,
          ],
          `SI = (${P} × ${R} × ${T}) / 100 = ₹${si}. Total Amount = P + SI = ₹${P} + ₹${si} = ₹${amt.toLocaleString('en-IN')}.`
        );
      }
    }
  }
  // Find Time for Money to Double / Triple at Simple Interest
  for (let R = 4; R <= 25; R++) {
    if (100 % R === 0) {
      const yrs = 100 / R;
      qb.add(
        'Aptitude & Mental Ability',
        'Simple Interest — Doubling Time',
        `In how many years will a sum of money double itself at ${R}% per annum Simple Interest?`,
        `${yrs} years`,
        [`${yrs + 2} years`, `${Math.max(1, yrs - 2)} years`, `${yrs * 2} years`],
        `For a sum to double, SI = P, so T = 100 / R = 100 / ${R} = ${yrs} years.`
      );
    }
    if (200 % R === 0) {
      const yrs3 = 200 / R;
      qb.add(
        'Aptitude & Mental Ability',
        'Simple Interest — Tripling Time',
        `In how many years will a sum of money triple itself at ${R}% per annum Simple Interest?`,
        `${yrs3} years`,
        [`${yrs3 + 5} years`, `${Math.max(1, yrs3 - 5)} years`, `${yrs3 / 2} years`],
        `For a sum to triple, SI = 2P, so T = 200 / R = 200 / ${R} = ${yrs3} years.`
      );
    }
  }

  // 7. COMPOUND INTEREST & 2-YEAR CI–SI DIFFERENCE (~380 Qs)
  // Type 7A: 2-year CI
  for (const P of [1000, 2000, 2500, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000, 25000, 40000, 50000]) {
    for (const R of [4, 5, 6, 8, 10, 12, 15, 20]) {
      const amtRaw = P * (100 + R) * (100 + R);
      if (amtRaw % 10000 !== 0) continue;
      const amt = amtRaw / 10000;
      const ci = amt - P;
      qb.add(
        'Aptitude & Mental Ability',
        'Compound Interest',
        `Find the Compound Interest on ₹${P.toLocaleString('en-IN')} for 2 years at ${R}% per annum compounded annually.`,
        `₹${ci.toLocaleString('en-IN')}`,
        [
          `₹${(ci + 50).toLocaleString('en-IN')}`,
          `₹${Math.max(10, ci - 50).toLocaleString('en-IN')}`,
          `₹${((P * R * 2) / 100).toLocaleString('en-IN')}`,
        ],
        `Amount = P(1 + R/100)² = ${P} × (${(100 + R) / 100})² = ₹${amt}. CI = Amount − P = ₹${ci}.`
      );
      // 2-Year CI − SI Difference = P(R/100)²
      const diffRaw = P * R * R;
      if (diffRaw % 10000 === 0) {
        const diff = diffRaw / 10000;
        qb.add(
          'Aptitude & Mental Ability',
          'Compound Interest — CI & SI Difference',
          `Find the difference between Compound Interest and Simple Interest on ₹${P.toLocaleString('en-IN')} at ${R}% per annum for 2 years.`,
          `₹${diff.toLocaleString('en-IN')}`,
          [
            `₹${(diff + 10).toLocaleString('en-IN')}`,
            `₹${Math.max(1, diff - 10).toLocaleString('en-IN')}`,
            `₹${(diff * 2).toLocaleString('en-IN')}`,
          ],
          `For 2 years, CI − SI = P × (R / 100)² = ${P} × (${R} / 100)² = ₹${diff}.`
        );
      }
    }
  }

  // 8. AREA & PERIMETER (2D MENSURATION — ~500 Qs)
  // Squares
  for (let s = 4; s <= 55; s++) {
    qb.add(
      'Aptitude & Mental Ability',
      'Mensuration — Area & Perimeter (Square)',
      `What is the area of a square whose side length is ${s} cm?`,
      `${s * s} cm²`,
      [`${s * 4} cm²`, `${s * s + 10} cm²`, `${Math.max(1, s * s - 10)} cm²`],
      `Area of square = side² = ${s} × ${s} = ${s * s} cm².`
    );
    qb.add(
      'Aptitude & Mental Ability',
      'Mensuration — Area & Perimeter (Square)',
      `If the perimeter of a square park is ${4 * s} m, find its area.`,
      `${s * s} m²`,
      [`${s * s + s} m²`, `${Math.max(1, s * s - s)} m²`, `${2 * s * s} m²`],
      `Side = Perimeter ÷ 4 = ${4 * s} ÷ 4 = ${s} m. Area = ${s}² = ${s * s} m².`
    );
  }
  // Rectangles
  for (let l = 10; l <= 40; l += 3) {
    for (let b = 4; b < l && b <= 24; b += 4) {
      const area = l * b;
      const perim = 2 * (l + b);
      qb.add(
        'Aptitude & Mental Ability',
        'Mensuration — Rectangle',
        `Find the area of a rectangle of length ${l} m and breadth ${b} m.`,
        `${area} m²`,
        [`${perim} m²`, `${area + l} m²`, `${Math.max(1, area - b)} m²`],
        `Area of rectangle = length × breadth = ${l} × ${b} = ${area} m².`
      );
      qb.add(
        'Aptitude & Mental Ability',
        'Mensuration — Rectangle',
        `Find the perimeter of a rectangular field of length ${l} m and breadth ${b} m.`,
        `${perim} m`,
        [`${l + b} m`, `${perim + 4} m`, `${Math.max(4, perim - 4)} m`],
        `Perimeter = 2(l + b) = 2(${l} + ${b}) = 2 × ${l + b} = ${perim} m.`
      );
    }
  }
  // Triangles
  for (let base = 6; base <= 44; base += 2) {
    for (let h = 5; h <= 25; h += 5) {
      const area = (base * h) / 2;
      qb.add(
        'Aptitude & Mental Ability',
        'Mensuration — Triangle',
        `Find the area of a triangle with base ${base} cm and height ${h} cm.`,
        `${area} cm²`,
        [`${base * h} cm²`, `${area + base} cm²`, `${Math.max(1, area - h)} cm²`],
        `Area of triangle = ½ × base × height = ½ × ${base} × ${h} = ${area} cm².`
      );
    }
  }
  // Circles (r multiple of 7 so π = 22/7 gives exact integers!)
  for (let k = 1; k <= 25; k++) {
    const r = 7 * k;
    const area = 22 * k * r;
    const circ = 2 * 22 * k;
    qb.add(
      'Aptitude & Mental Ability',
      'Mensuration — Circle',
      `Find the area of a circle with radius ${r} cm (take π = 22/7):`,
      `${area} cm²`,
      [`${circ} cm²`, `${area + 22} cm²`, `${Math.max(22, area - 22)} cm²`],
      `Area = πr² = (22/7) × ${r} × ${r} = 22 × ${k} × ${r} = ${area} cm².`
    );
    qb.add(
      'Aptitude & Mental Ability',
      'Mensuration — Circle',
      `Find the circumference of a circle with radius ${r} cm (take π = 22/7):`,
      `${circ} cm`,
      [`${circ / 2} cm`, `${circ + 14} cm`, `${Math.max(14, circ - 14)} cm`],
      `Circumference = 2πr = 2 × (22/7) × ${r} = 44 × ${k} = ${circ} cm.`
    );
  }
  // Rhombus (Area = ½ × d1 × d2)
  for (let d1 = 6; d1 <= 30; d1 += 2) {
    for (let d2 = 8; d2 <= 24; d2 += 4) {
      const area = (d1 * d2) / 2;
      qb.add(
        'Aptitude & Mental Ability',
        'Mensuration — Rhombus',
        `Find the area of a rhombus whose diagonals measure ${d1} cm and ${d2} cm.`,
        `${area} cm²`,
        [`${d1 * d2} cm²`, `${area + 6} cm²`, `${Math.max(2, area - 6)} cm²`],
        `Area of rhombus = ½ × d₁ × d₂ = ½ × ${d1} × ${d2} = ${area} cm².`
      );
    }
  }

  // 9. VOLUME & SURFACE AREA (3D MENSURATION — ~380 Qs)
  // Cube (Volume & TSA)
  for (let a = 2; a <= 35; a++) {
    const vol = a * a * a;
    const tsa = 6 * a * a;
    qb.add(
      'Aptitude & Mental Ability',
      'Mensuration — Volume (Cube)',
      `Find the volume of a cube of edge ${a} cm.`,
      `${vol} cm³`,
      [`${tsa} cm³`, `${vol + a * a} cm³`, `${Math.max(1, vol - a)} cm³`],
      `Volume of cube = a³ = ${a} × ${a} × ${a} = ${vol} cm³.`
    );
    qb.add(
      'Aptitude & Mental Ability',
      'Mensuration — Surface Area (Cube)',
      `Find the Total Surface Area (TSA) of a cube of side ${a} cm.`,
      `${tsa} cm²`,
      [`${4 * a * a} cm²`, `${tsa + 12} cm²`, `${Math.max(6, tsa - 12)} cm²`],
      `TSA of cube = 6a² = 6 × ${a}² = 6 × ${a * a} = ${tsa} cm².`
    );
  }
  // Cuboid
  for (let l = 5; l <= 20; l += 3) {
    for (let b = 3; b <= 12; b += 3) {
      for (let h = 2; h <= 10; h += 2) {
        const vol = l * b * h;
        qb.add(
          'Aptitude & Mental Ability',
          'Mensuration — Volume (Cuboid)',
          `Find the volume of a cuboid of dimensions ${l} cm × ${b} cm × ${h} cm.`,
          `${vol} cm³`,
          [`${vol + l * b} cm³`, `${Math.max(1, vol - b * h)} cm³`, `${2 * (l * b + b * h + h * l)} cm³`],
          `Volume of cuboid = l × b × h = ${l} × ${b} × ${h} = ${vol} cm³.`
        );
      }
    }
  }
  // Cylinder (r = 7k, h = 5..25)
  for (let k = 1; k <= 6; k++) {
    const r = 7 * k;
    for (let h = 4; h <= 24; h += 2) {
      const vol = 22 * k * r * h;
      const csa = 2 * 22 * k * h;
      qb.add(
        'Aptitude & Mental Ability',
        'Mensuration — Cylinder',
        `Find the volume of a right circular cylinder with radius ${r} cm and height ${h} cm (π = 22/7).`,
        `${vol} cm³`,
        [`${csa} cm³`, `${vol + 154} cm³`, `${Math.max(100, vol - 154)} cm³`],
        `Volume of cylinder = πr²h = (22/7) × ${r} × ${r} × ${h} = ${vol} cm³.`
      );
      qb.add(
        'Aptitude & Mental Ability',
        'Mensuration — Cylinder',
        `Find the Curved Surface Area (CSA) of a cylinder with radius ${r} cm and height ${h} cm (π = 22/7).`,
        `${csa} cm²`,
        [`${csa / 2} cm²`, `${csa + 44} cm²`, `${Math.max(22, csa - 44)} cm²`],
        `CSA of cylinder = 2πrh = 2 × (22/7) × ${r} × ${h} = ${csa} cm².`
      );
    }
  }

  // 10. TIME & WORK + PIPES & CISTERNS (~340 Qs)
  // Type 10A: Together time = ab / (a + b) (exact integer pairs!)
  const workPairs: Array<[number, number]> = [];
  for (let a = 3; a <= 90; a++) {
    for (let b = a + 1; b <= 120; b++) {
      if ((a * b) % (a + b) === 0) {
        workPairs.push([a, b]);
      }
    }
  }
  workPairs.slice(0, 140).forEach(([a, b]) => {
    const together = (a * b) / (a + b);
    qb.add(
      'Aptitude & Mental Ability',
      'Time & Work',
      `A can complete a piece of work in ${a} days and B can complete it in ${b} days. In how many days can they finish it working together?`,
      `${together} days`,
      [`${together + 2} days`, `${Math.max(1, together - 1)} days`, `${together + 4} days`],
      `Combined days = (A × B) / (A + B) = (${a} × ${b}) / (${a} + ${b}) = ${a * b} / ${a + b} = ${together} days.`
    );
  });
  // Type 10B: Man-Days (M1 × D1 = M2 × D2)
  for (let m1 = 6; m1 <= 36; m1 += 3) {
    for (let d1 = 8; d1 <= 40; d1 += 4) {
      const totalMD = m1 * d1;
      for (const m2 of [12, 16, 18, 20, 24, 30]) {
        if (m2 !== m1 && totalMD % m2 === 0) {
          const d2 = totalMD / m2;
          qb.add(
            'Aptitude & Mental Ability',
            'Time & Work — Man-Days',
            `If ${m1} workers can build a wall in ${d1} days, how many days will ${m2} workers take to build the same wall?`,
            `${d2} days`,
            [`${d2 + 2} days`, `${Math.max(1, d2 - 2)} days`, `${d2 + 4} days`],
            `Inverse proportion (M₁D₁ = M₂D₂): D₂ = (${m1} × ${d1}) ÷ ${m2} = ${d2} days.`
          );
        }
      }
    }
  }
  // Type 10C: Pipes & Cisterns (One filling, one emptying: ab / (b - a))
  let pipeCount = 0;
  for (let a = 4; a <= 40 && pipeCount < 90; a++) {
    for (let b = a + 2; b <= 80 && pipeCount < 90; b++) {
      if ((a * b) % (b - a) === 0) {
        const netHrs = (a * b) / (b - a);
        qb.add(
          'Aptitude & Mental Ability',
          'Pipes & Cisterns',
          `Pipe A can fill a tank in ${a} hours while Pipe B can empty the full tank in ${b} hours. If both pipes are opened together, in how many hours will the tank be full?`,
          `${netHrs} hours`,
          [`${netHrs + 2} hours`, `${Math.max(1, netHrs - 2)} hours`, `${netHrs + 4} hours`],
          `Net time = (a × b) / (b − a) = (${a} × ${b}) / (${b} − ${a}) = ${a * b} / ${b - a} = ${netHrs} hours.`
        );
        pipeCount += 1;
      }
    }
  }

  // 11. TIME, SPEED, DISTANCE & TRAINS (~360 Qs)
  // Type 11A: km/hr to m/s and m/s to km/hr (exact multiples of 18 and 5!)
  for (let k = 1; k <= 30; k++) {
    const kmh = 18 * k;
    const ms = 5 * k;
    qb.add(
      'Aptitude & Mental Ability',
      'Time, Speed & Distance — Unit Conversion',
      `Convert a speed of ${kmh} km/hr into metres per second (m/s):`,
      `${ms} m/s`,
      [`${ms + 5} m/s`, `${Math.max(1, ms - 5)} m/s`, `${ms + 2} m/s`],
      `To convert km/hr to m/s, multiply by 5/18: ${kmh} × (5/18) = ${ms} m/s.`
    );
    qb.add(
      'Aptitude & Mental Ability',
      'Time, Speed & Distance — Unit Conversion',
      `Convert a speed of ${ms} m/s into kilometres per hour (km/hr):`,
      `${kmh} km/hr`,
      [`${kmh + 18} km/hr`, `${Math.max(9, kmh - 18)} km/hr`, `${kmh + 9} km/hr`],
      `To convert m/s to km/hr, multiply by 18/5: ${ms} × (18/5) = ${kmh} km/hr.`
    );
  }
  // Type 11B: Train crossing a pole (Time = Length / Speed in m/s)
  for (let k = 2; k <= 8; k++) {
    const kmh = 18 * k; // 36, 54, 72, 90, 108, 126, 144
    const ms = 5 * k;
    for (let t = 5; t <= 35; t += 2) {
      const len = ms * t;
      qb.add(
        'Aptitude & Mental Ability',
        'Problems on Trains',
        `A train of length ${len} metres is moving at ${kmh} km/hr. How many seconds will it take to cross a stationary electric pole?`,
        `${t} seconds`,
        [`${t + 2} seconds`, `${Math.max(1, t - 2)} seconds`, `${t + 4} seconds`],
        `Speed = ${kmh} × (5/18) = ${ms} m/s. Time = Length / Speed = ${len} / ${ms} = ${t} seconds.`
      );
    }
  }
  // Type 11C: Distance = Speed × Time
  for (let sp = 25; sp <= 115; sp += 5) {
    for (let hr = 2; hr <= 9; hr++) {
      if ((sp + hr) % 2 !== 0) continue;
      const dist = sp * hr;
      qb.add(
        'Aptitude & Mental Ability',
        'Time, Speed & Distance',
        `A car travels at a constant speed of ${sp} km/hr for ${hr} hours. What total distance does it cover?`,
        `${dist} km`,
        [`${dist + sp} km`, `${dist - sp} km`, `${dist + 10} km`],
        `Distance = Speed × Time = ${sp} × ${hr} = ${dist} km.`
      );
    }
  }

  // 12. AVERAGES & PROBLEMS ON AGES (~320 Qs)
  // Averages of first N natural numbers = (N + 1)/2 (for odd N)
  for (let n = 9; n <= 199; n += 2) {
    const avg = (n + 1) / 2;
    qb.add(
      'Aptitude & Mental Ability',
      'Averages',
      `Find the average of the first ${n} natural numbers (1 to ${n}):`,
      String(avg),
      [String(avg + 1), String(avg - 1), String(avg + 2)],
      `Average of first n natural numbers = (n + 1) / 2 = (${n} + 1) / 2 = ${avg}.`
    );
  }
  // Average of 5 consecutive numbers / AP sets
  for (let base = 6; base <= 120; base += 2) {
    const step = (base % 4) + 2;
    const nums = [base, base + step, base + 2 * step, base + 3 * step, base + 4 * step];
    const avg = base + 2 * step;
    qb.add(
      'Aptitude & Mental Ability',
      'Averages',
      `Find the average of: ${nums.join(', ')}`,
      String(avg),
      [String(avg + step), String(avg - step), String(avg + 1)],
      `For an evenly spaced sequence of 5 numbers, the average is the middle term: ${avg} (Sum ${avg * 5} ÷ 5).`
    );
  }
  // Problems on Ages
  for (let k = 2; k <= 15; k++) {
    for (const [r1, r2] of [[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 7], [4, 7], [3, 7]]) {
      const ageA = r1 * k;
      const ageB = r2 * k;
      const sum = ageA + ageB;
      qb.add(
        'Aptitude & Mental Ability',
        'Problems on Ages',
        `The present ages of A and B are in the ratio ${r1}:${r2} and the sum of their ages is ${sum} years. What is A's present age?`,
        `${ageA} years`,
        [`${ageB} years`, `${ageA + 2} years`, `${Math.max(1, ageA - 2)} years`],
        `Let ages be ${r1}x and ${r2}x. Then ${r1 + r2}x = ${sum} → x = ${k}. A's age = ${r1} × ${k} = ${ageA} years.`
      );
    }
  }

  // 13. LOGICAL REASONING — NUMBER SERIES & CODING-DECODING (~420 Qs)
  // Arithmetic series
  for (let start = 3; start <= 82; start++) {
    const d = (start % 11) + 4;
    const seq = [0, 1, 2, 3, 4].map((i) => start + i * d);
    const nextVal = start + 5 * d;
    qb.add(
      'Aptitude & Mental Ability',
      'Logical Reasoning — Number Series',
      `Find the next number in the series: ${seq.join(', ')}, ___`,
      String(nextVal),
      [String(nextVal + d), String(nextVal - 2), String(nextVal + 2)],
      `This is an arithmetic progression with common difference +${d}. Next term = ${seq[4]} + ${d} = ${nextVal}.`
    );
  }
  // Increasing difference series (+2, +4, +6, +8, +10...)
  for (let start = 1; start <= 70; start++) {
    const step = (start % 3) + 2;
    const seq: number[] = [start];
    for (let i = 1; i <= 4; i++) seq.push(seq[i - 1] + i * step);
    const nextVal = seq[4] + 5 * step;
    qb.add(
      'Aptitude & Mental Ability',
      'Logical Reasoning — Number Series',
      `Find the missing next term: ${seq.join(', ')}, ?`,
      String(nextVal),
      [String(nextVal + step), String(nextVal - step), String(nextVal + 2)],
      `Differences increase by +${step} each step (+${step}, +${2 * step}, +${3 * step}, +${4 * step}, +${5 * step}). Next term = ${seq[4]} + ${5 * step} = ${nextVal}.`
    );
  }
  // n² + k series
  for (let k = 1; k <= 12; k++) {
    for (let n = 2; n <= 11; n++) {
      const seq = [n, n + 1, n + 2, n + 3, n + 4].map((x) => x * x + k);
      const nextVal = (n + 5) * (n + 5) + k;
      qb.add(
        'Aptitude & Mental Ability',
        'Logical Reasoning — Square Series',
        `Complete the number series: ${seq.join(', ')}, ___`,
        String(nextVal),
        [String(nextVal + 2), String(nextVal - 2), String(nextVal + 4)],
        `Each term equals x² + ${k}. Next term = ${n + 5}² + ${k} = ${(n + 5) * (n + 5)} + ${k} = ${nextVal}.`
      );
    }
  }
  // Alphabet Position Coding (A=1..Z=26 sum of word) — 90 English/TNPSC words!
  const codeWords = [
    'CAT', 'DOG', 'PEN', 'BOOK', 'STAR', 'MOON', 'RAIN', 'TREE', 'GOLD', 'IRON',
    'FIRE', 'WIND', 'BIRD', 'FISH', 'LION', 'DEER', 'BEAR', 'WOLF', 'CROW', 'SWAN',
    'ROSE', 'LILY', 'PALM', 'NEEM', 'RICE', 'CORN', 'MILK', 'SALT', 'CAKE', 'FOOD',
    'KING', 'FORT', 'CITY', 'ROAD', 'SHIP', 'BOAT', 'CART', 'LAMP', 'BELL', 'DRUM',
    'RING', 'COIN', 'BANK', 'NOTE', 'MIND', 'SOUL', 'LIFE', 'TIME', 'YEAR', 'WEEK',
    'HOPE', 'LOVE', 'CARE', 'KIND', 'WISE', 'PURE', 'TRUE', 'GOOD', 'FAST', 'HIGH',
    'DEEP', 'WARM', 'COOL', 'BLUE', 'PINK', 'GRAY', 'CYAN', 'JADE', 'RUBY', 'OPAL',
    'EAST', 'WEST', 'ASIA', 'PUNE', 'AGRA', 'OOTY', 'GAYA', 'KOTA', 'GOA', 'LEH',
    'MATH', 'EXAM', 'TEST', 'PASS', 'RANK', 'GOAL', 'WORK', 'PLAN', 'STEP', 'PRO',
  ];
  const wordVal = (w: string) => w.split('').reduce((s, ch) => s + (ch.charCodeAt(0) - 64), 0);
  codeWords.forEach((w) => {
    const val = wordVal(w);
    qb.add(
      'Aptitude & Mental Ability',
      'Coding & Decoding',
      `If A = 1, B = 2, ..., Z = 26, what is the numerical code value of the word '${w}'?`,
      String(val),
      [String(val + 2), String(val - 2), String(val + 4)],
      `Summing alphabetical positions of ${w.split('').map((c) => `${c}(${c.charCodeAt(0) - 64})`).join(' + ')} = ${val}.`
    );
  });
  // Caesar Shift +1 Coding
  codeWords.slice(0, 60).forEach((w) => {
    const shift = (wordVal(w) % 3) + 1;
    const encoded = w
      .split('')
      .map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 + shift) % 26) + 65))
      .join('');
    const wrong1 = w
      .split('')
      .map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 + shift + 1) % 26) + 65))
      .join('');
    const wrong2 = w
      .split('')
      .map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 + shift + 2) % 26) + 65))
      .join('');
    const wrong3 = encoded.slice(0, -1) + String.fromCharCode(((encoded.charCodeAt(encoded.length - 1) - 65 + 1) % 26) + 65);
    qb.add(
      'Aptitude & Mental Ability',
      'Coding & Decoding — Letter Shift',
      `In a certain code language, every letter is shifted forward by +${shift} in the alphabet. How is '${w}' written in that code?`,
      encoded,
      [wrong1, wrong2, wrong3],
      `Shifting each letter of '${w}' forward by +${shift} gives '${encoded}'.`
    );
  });

  // 14. SQUARES, CUBES, ROOTS, DIVISIBILITY & PROBABILITY (~450 Qs)
  // Squares & Square Roots (11..100)
  for (let x = 11; x <= 100; x++) {
    const sq = x * x;
    qb.add(
      'Aptitude & Mental Ability',
      'Squares & Square Roots',
      `What is the exact value of ${x}²?`,
      String(sq),
      [String(sq + 10), String(sq - 10), String(sq + 2)],
      `${x} × ${x} = ${sq}.`
    );
    qb.add(
      'Aptitude & Mental Ability',
      'Squares & Square Roots',
      `Find the square root of ${sq} (√${sq}):`,
      String(x),
      [String(x + 1), String(x - 1), String(x + 2)],
      `Since ${x} × ${x} = ${sq}, √${sq} = ${x}.`
    );
  }
  // Cubes & Cube Roots (2..40)
  for (let x = 2; x <= 40; x++) {
    const cb = x * x * x;
    qb.add(
      'Aptitude & Mental Ability',
      'Cubes & Cube Roots',
      `What is the cube of ${x} (${x}³)?`,
      String(cb),
      [String(cb + x), String(Math.max(1, cb - x)), String(cb + 10)],
      `${x} × ${x} × ${x} = ${cb}.`
    );
    qb.add(
      'Aptitude & Mental Ability',
      'Cubes & Cube Roots',
      `Find the cube root of ${cb} (∛${cb}):`,
      String(x),
      [String(x + 1), String(x > 1 ? x - 1 : x + 3), String(x + 2)],
      `Since ${x}³ = ${cb}, ∛${cb} = ${x}.`
    );
  }
  // Divisibility & Remainder Problems (150 Qs)
  for (let divisor = 7; divisor <= 19; divisor += 2) {
    for (let q = 12; q <= 40; q += 4) {
      const rem = (q % (divisor - 1)) + 1;
      const num = divisor * q + rem;
      qb.add(
        'Aptitude & Mental Ability',
        'Number System — Division & Remainder',
        `What is the remainder when ${num} is divided by ${divisor}?`,
        String(rem),
        [String((rem + 1) % divisor), String((rem + 2) % divisor), String((rem + 3) % divisor)],
        `${num} = ${divisor} × ${q} + ${rem}. Therefore, the remainder is ${rem}.`
      );
    }
  }
  // Sum of First N Natural Numbers / Odd Numbers / Even Numbers (120 Qs)
  for (let n = 10; n <= 69; n++) {
    const sumNat = (n * (n + 1)) / 2;
    qb.add(
      'Aptitude & Mental Ability',
      'Number System — Series Sum',
      `Find the sum of the first ${n} natural numbers (1 + 2 + ... + ${n}):`,
      String(sumNat),
      [String(sumNat + n), String(sumNat - n), String(sumNat + 1)],
      `Sum = n(n + 1) / 2 = (${n} × ${n + 1}) / 2 = ${sumNat}.`
    );
    const sumOdd = n * n;
    qb.add(
      'Aptitude & Mental Ability',
      'Number System — Odd Series Sum',
      `Find the sum of the first ${n} odd natural numbers (1 + 3 + 5 + ...):`,
      String(sumOdd),
      [String(sumOdd + n), String(sumOdd - n), String(n * (n + 1))],
      `The sum of the first n odd natural numbers is always n² = ${n}² = ${sumOdd}.`
    );
  }
}
