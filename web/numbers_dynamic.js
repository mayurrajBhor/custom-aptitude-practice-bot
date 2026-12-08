/** Dynamic Parameterized GMAT Quant Numbers Question Generator (All 6 Levels, 28 Topics) */
(function () {
  "use strict";

  const DIFFICULTIES = ["Foundation", "600-Level", "700+ Trap"];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function primeFactors(n) {
    const out = {};
    let rem = Math.abs(Math.floor(n));
    let d = 2;
    while (d * d <= rem) {
      while (rem % d === 0) {
        out[d] = (out[d] || 0) + 1;
        rem = Math.floor(rem / d);
      }
      d += d === 2 ? 1 : 2;
    }
    if (rem > 1) out[rem] = (out[rem] || 0) + 1;
    return out;
  }

  function formatPrimeFact(factors) {
    return Object.keys(factors)
      .map(Number)
      .sort((a, b) => a - b)
      .map((p) => (factors[p] === 1 ? String(p) : `${p}^${factors[p]}`))
      .join(" × ");
  }

  function isPrime(n) {
    if (n < 2) return false;
    if (n % 2 === 0) return n === 2;
    for (let d = 3; d * d <= n; d += 2) {
      if (n % d === 0) return false;
    }
    return true;
  }

  function normalizeDifficulty(diff) {
    if (!diff || diff === "all") return pick(DIFFICULTIES);
    const s = String(diff);
    if (s === "1" || s === "2" || s.toLowerCase().includes("found")) return "Foundation";
    if (s === "5" || s.includes("700")) return "700+ Trap";
    return "600-Level";
  }

  function packOptions(correctVal, wrongVals, fmt = String) {
    const corrStr = fmt(correctVal);
    const seen = new Set([corrStr]);
    const wrongs = [];
    for (const w of wrongVals) {
      const ws = fmt(w);
      if (!seen.has(ws)) {
        seen.add(ws);
        wrongs.push(ws);
      }
      if (wrongs.length === 4) break;
    }
    let offset = 1;
    while (wrongs.length < 4) {
      let cand;
      if (typeof correctVal === "number" && Number.isInteger(correctVal)) {
        cand = fmt(correctVal + (offset % 2 === 1 ? offset : -offset));
      } else {
        cand = `${corrStr} (alt ${offset})`;
      }
      if (!seen.has(cand)) {
        seen.add(cand);
        wrongs.push(cand);
      }
      offset += 1;
    }
    const choices = shuffle([corrStr, ...wrongs]);
    const letters = ["A", "B", "C", "D", "E"];
    return {
      options: choices.map((c, idx) => `${letters[idx]}) ${c}`),
      correctAnswer: choices.indexOf(corrStr),
    };
  }

  const DS_OPTIONS = [
    "A) Statement (1) ALONE is sufficient, but statement (2) alone is not sufficient.",
    "B) Statement (2) ALONE is sufficient, but statement (1) alone is not sufficient.",
    "C) BOTH statements TOGETHER are sufficient, but NEITHER statement ALONE is sufficient.",
    "D) EACH statement ALONE is sufficient.",
    "E) Statements (1) and (2) TOGETHER are NOT sufficient.",
  ];

  function makeQ(fields) {
    const uid = `num-dyn-${fields.topicId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    return {
      id: uid,
      stage: fields.stage,
      level: fields.level,
      topicId: fields.topicId,
      targetTopicId: fields.topicId,
      noteAnchor: `note-${fields.topicId}`,
      topicTag: fields.topicTag,
      questionType: fields.questionType || "PS",
      difficulty: fields.difficulty,
      prompt: fields.prompt,
      options: fields.options,
      correctAnswer: fields.correctAnswer,
      explanation: fields.explanation,
      isDynamic: true,
    };
  }

  function makeDS(fields) {
    const prompt = `${fields.stem}\n\n(1) ${fields.s1}\n(2) ${fields.s2}`;
    return makeQ({
      stage: fields.stage,
      level: fields.level,
      topicId: fields.topicId,
      topicTag: fields.topicTag,
      questionType: "DS",
      difficulty: fields.difficulty,
      prompt,
      options: DS_OPTIONS.slice(),
      correctAnswer: fields.correctIndex,
      explanation: fields.explanation,
    });
  }

  /* ------------------------------------------------------------------------
     Topic Generators (All 28 topics, Stage 1 Levels 1-3 + Stage 2 Levels 4-6)
     ------------------------------------------------------------------------ */

  const GENERATORS = {
    "l1-intro-digits": (diff, qType) => {
      if (qType === "DS") {
        const k = randInt(2, 5);
        return makeDS({
          stage: 1,
          level: 1,
          topicId: "l1-intro-digits",
          topicTag: "Digits vs Numbers",
          difficulty: diff,
          stem: `N is a two-digit positive integer with tens digit t and units digit u. What is the value of N?`,
          s1: `When the digits of N are reversed, the resulting integer exceeds N by ${9 * k}.`,
          s2: `t + u = ${k + 2}.`,
          correctIndex: 2,
          explanation: `From (1): (10u + t) − (10t + u) = 9(u − t) = ${9 * k} ⇒ u − t = ${k} (multiple integers like ${10 + (1 + k)}, ${20 + (2 + k)} work). From (2): t + u = ${k + 2} alone also allows multiple integers. Together: adding gives 2u = ${2 * k + 2} ⇒ u = ${k + 1}, t = 1, so N is uniquely ${10 + k + 1}. Answer: C.`,
        });
      }
      if (diff === "Foundation" || qType === "CL") {
        const pool = [randInt(1, 9), randInt(0, 9), randInt(0, 9), randInt(1, 9)];
        const arr = [pool[0], 0, pool[1], pool[0], pool[2], 0, pool[3]];
        const str = arr.join("");
        const formatted = `${str[0]},${str.slice(1, 4)},${str.slice(4)}`;
        const distinct = new Set(arr).size;
        const dMinusU = arr.length - distinct;
        const packed = packOptions(dMinusU, [arr.length, distinct, dMinusU + 1, dMinusU - 1, arr.length - (distinct - 1)]);
        return makeQ({
          stage: 1,
          level: 1,
          topicId: "l1-intro-digits",
          topicTag: "Digits vs Numbers",
          questionType: qType === "CL" ? "CL" : "PS",
          difficulty: diff,
          prompt: `Classification Check: Consider the integer ${formatted}. Let d be the total number of digits used to write this integer, and let u be the number of distinct digits appearing in it. What is d − u?`,
          options: packed.options,
          correctAnswer: packed.correctAnswer,
          explanation: `Total digits d = ${arr.length}. Distinct digits in {${Array.from(new Set(arr)).sort((a, b) => a - b).join(", ")}} gives u = ${distinct}. Thus d − u = ${arr.length} − ${distinct} = ${dMinusU}. Remember 0 counts as a digit!`,
        });
      }
      if (diff === "600-Level") {
        const k = randInt(2, 6);
        const count = 9 - k;
        const packed = packOptions(count, [count - 1, count + 1, k, 9]);
        return makeQ({
          stage: 1,
          level: 1,
          topicId: "l1-intro-digits",
          topicTag: "Digits vs Numbers",
          questionType: "PS",
          difficulty: diff,
          prompt: `A positive two-digit integer has tens digit a and units digit b. If reversing its digits gives an integer ${9 * k} greater than the original integer, how many such two-digit integers exist?`,
          options: packed.options,
          correctAnswer: packed.correctAnswer,
          explanation: `(10b + a) − (10a + b) = ${9 * k} ⇒ b − a = ${k} ⇒ b = a + ${k}. Since a ≥ 1 and b ≤ 9, a can be 1 through ${9 - k}, giving ${count} valid two-digit integers.`,
        });
      }
      const x = randInt(2, 4);
      const y = randInt(x + 2, 7);
      const minNum = Number(`10${x}${y}`);
      const alt = Number(`${x}01${y}`);
      const packed = packOptions(minNum, [Number(`${x}10${y}`), alt, Number(`1${x}0${y}`), Number(`10${y}${x}`)]);
      return makeQ({
        stage: 1,
        level: 1,
        topicId: "l1-intro-digits",
        topicTag: "Digits vs Numbers",
        questionType: "PS",
        difficulty: diff,
        prompt: `What is the smallest positive four-digit integer formed using each of the four digits {0, 1, ${x}, ${y}} exactly once?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `0 cannot be the thousands digit of a four-digit integer, so place the smallest non-zero digit (1) in the thousands place, then 0 in hundreds, then ascending digits ${x}, ${y}: ${minNum}.`,
      });
    },

    "l1-place-face-expanded": (diff) => {
      const d1 = randInt(2, 9);
      const d2 = randInt(1, 8);
      const d3 = randInt(1, 9);
      const d4 = randInt(1, 9);
      const numStr = `${d1}${d2},${d3}0${d4}`;
      const placeVal = d2 * 1000;
      const ans = diff === "Foundation" ? placeVal - d2 : placeVal + d3 * 100;
      const prompt =
        diff === "Foundation"
          ? `In the integer ${numStr}, by how much does the place value of the digit ${d2} exceed its face value?`
          : `In the integer ${numStr}, what is the sum of the place value of digit ${d2} and the place value of digit ${d3}?`;
      const packed = packOptions(ans, [placeVal, d2 * 100, ans + 100, ans - 900, d2 * 10000 - d2]);
      return makeQ({
        stage: 1,
        level: 1,
        topicId: "l1-place-face-expanded",
        topicTag: "Place Value & Face Value",
        difficulty: diff,
        prompt,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation:
          diff === "Foundation"
            ? `In ${numStr}, ${d2} is in the thousands place so its place value is ${placeVal} and its face value is ${d2}. Difference = ${placeVal} − ${d2} = ${ans}.`
            : `In ${numStr}, ${d2} is in the thousands place (${placeVal}) and ${d3} is in the hundreds place (${d3 * 100}). Sum = ${ans}.`,
      });
    },

    "l1-comparing-ordering": (diff, qType) => {
      if (qType === "DS") {
        return makeDS({
          stage: 1,
          level: 1,
          topicId: "l1-comparing-ordering",
          topicTag: "Comparing & Ordering",
          difficulty: diff,
          stem: `Are two numbers x and y ordered such that x² > x³?`,
          s1: `0 < x < 1`,
          s2: `x < 0`,
          correctIndex: 3,
          explanation: `If 0 < x < 1, x² > x³ always holds (positive fraction shrinks with higher power). If x < 0, x² > 0 while x³ < 0, so x² > x³ ALSO always holds! Each statement alone is sufficient. Answer: D.`,
        });
      }
      const p = pick([2, 3, 4, 5]);
      const q = p + pick([1, 2]);
      const vFrac = `${p}/${q}`;
      const dec = p / q;
      const candidates = [
        { label: `(${p}/${q})²`, val: dec * dec },
        { label: `(${p}/${q})`, val: dec },
        { label: `√(${p}/${q})`, val: Math.sqrt(dec) },
        { label: `${p + 1}/${q + 1}`, val: (p + 1) / (q + 1) },
        { label: `1 / (${q}/${p})`, val: p / q - 0.05 },
      ];
      const maxItem = candidates.reduce((best, cur) => (cur.val > best.val ? cur : best), candidates[0]);
      const packed = packOptions(
        maxItem.label,
        candidates.filter((c) => c.label !== maxItem.label).map((c) => c.label)
      );
      return makeQ({
        stage: 1,
        level: 1,
        topicId: "l1-comparing-ordering",
        topicTag: "Comparing & Ordering",
        questionType: "PS",
        difficulty: diff,
        prompt: `For x = ${vFrac}, which of the following has the GREATEST value?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Because 0 < ${vFrac} < 1, taking a square root makes the fraction larger (√x > x > x²). Here √(${vFrac}) ≈ ${Math.sqrt(dec).toFixed(3)} is the largest.`,
      });
    },

    "l1-number-line-signs": (diff) => {
      const a = -randInt(6, 18);
      const b = randInt(4, 16);
      const dist = b - a;
      const mid = (a + b) / 2;
      const useMid = diff === "Foundation" ? false : randInt(0, 1) === 1;
      const ans = useMid ? mid : dist;
      const packed = packOptions(ans, [Math.abs(a + b), Math.abs(b - Math.abs(a)), ans + 2, ans - 2, -ans]);
      return makeQ({
        stage: 1,
        level: 1,
        topicId: "l1-number-line-signs",
        topicTag: "Number Line & Signs",
        difficulty: diff,
        prompt: useMid
          ? `What is the coordinate of the midpoint between ${a} and ${b} on the number line?`
          : `What is the distance between ${a} and ${b} on the number line?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: useMid
          ? `Midpoint = (${a} + ${b}) / 2 = ${a + b} / 2 = ${mid}.`
          : `Distance = |${b} − (${a})| = ${dist}.`,
      });
    },

    "l1-absolute-value": (diff, qType) => {
      if (qType === "DS") {
        const c = randInt(3, 8);
        return makeDS({
          stage: 1,
          level: 1,
          topicId: "l1-absolute-value",
          topicTag: "Absolute Value",
          difficulty: diff,
          stem: `What is the value of x?`,
          s1: `|x − ${c}| = 4`,
          s2: `x < ${c}`,
          correctIndex: 2,
          explanation: `(1) gives x = ${c + 4} or x = ${c - 4} (two values). (2) gives infinitely many values. Together, x < ${c} selects x = ${c - 4} uniquely. Answer: C.`,
        });
      }
      const center = randInt(2, 9);
      const r = randInt(3, 7);
      const x1 = center + r;
      const x2 = center - r;
      const prod = x1 * x2;
      const packed = packOptions(prod, [x1 + x2, x1 * x1, -prod, (center + r) * center]);
      return makeQ({
        stage: 1,
        level: 1,
        topicId: "l1-absolute-value",
        topicTag: "Absolute Value",
        difficulty: diff,
        prompt: `If |x − ${center}| = ${r}, what is the PRODUCT of all possible values of x?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `x − ${center} = ±${r}, so x = ${x1} or x = ${x2}. Product = (${x1}) × (${x2}) = ${prod}.`,
      });
    },

    "l2-number-system": (diff, qType) => {
      const k = randInt(2, 5);
      const a = -randInt(2, 8);
      if (qType === "CL" || diff === "Foundation") {
        const prompt = `Classification Check: Which statement about the number 0 is ALWAYS true?`;
        const ans = "0 is an even, rational, non-positive, and non-negative integer";
        const packed = packOptions(ans, [
          "0 is a positive even integer",
          "0 is a natural counting number (ℕ)",
          "0 is neither even nor odd",
          "0 is an irrational integer",
        ]);
        return makeQ({
          stage: 1,
          level: 2,
          topicId: "l2-number-system",
          topicTag: "Real Number Classification",
          questionType: "CL",
          difficulty: diff,
          prompt: `Classification Check (${k * 0 === 0 ? "Zero Rules" : "Sets"}): ${prompt}`,
          options: packed.options,
          correctAnswer: packed.correctAnswer,
          explanation: `0 = 2 × 0 is even, 0 = 0/1 is rational, and 0 is neither positive nor negative (both non-positive and non-negative).`,
        });
      }
      const ans = a < 0 ? `${a} is an integer and a rational number, but not a whole number` : "Zero is even and non-negative";
      const packed = packOptions(ans, [
        `${a} is a whole number and an integer`,
        `${a} is an irrational real number`,
        `√${k * k + 1} is a rational decimal`,
        `π/π is an irrational number`,
      ]);
      return makeQ({
        stage: 1,
        level: 2,
        topicId: "l2-number-system",
        topicTag: "Real Number Classification",
        difficulty: diff,
        prompt: `Which of the following classifications is strictly accurate for the value ${a}?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Negative integers such as ${a} belong to Integers (ℤ) and Rationals (ℚ = ${a}/1), but NOT Whole numbers (W = {0, 1, 2, ...}).`,
      });
    },

    "l2-rational-irrational-decimals": (diff) => {
      const goodDen = pick([8, 16, 20, 25, 40, 50, 80, 125, 250]);
      const badDen = pick([14, 15, 21, 24, 30, 35, 42, 44, 56]);
      const ans = `1/${goodDen}`;
      const packed = packOptions(ans, [`1/${badDen}`, `1/${badDen + 3}`, `1/${goodDen + 6}`, `1/${badDen * 2}`]);
      return makeQ({
        stage: 1,
        level: 2,
        topicId: "l2-rational-irrational-decimals",
        topicTag: "Terminating vs Repeating Decimals",
        difficulty: diff,
        prompt: `Which of the following fractions, when expressed as a decimal, results in a TERMINATING decimal?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `A reduced fraction terminates iff its denominator's prime factors are ONLY 2 and/or 5. Here ${goodDen} = ${formatPrimeFact(primeFactors(goodDen))} contains only 2s and/or 5s, so 1/${goodDen} terminates.`,
      });
    },

    "l2-pos-neg-integers": (diff, qType) => {
      if (qType === "DS") {
        return makeDS({
          stage: 1,
          level: 2,
          topicId: "l2-pos-neg-integers",
          topicTag: "Positive/Negative Integers",
          difficulty: diff,
          stem: `If x is an integer, is x² > x?`,
          s1: `x is negative.`,
          s2: `x is non-positive.`,
          correctIndex: 0,
          explanation: `For any negative integer (e.g., x = −1 ⇒ 1 > −1; x = −2 ⇒ 4 > −2), x² > x always holds ⇒ (1) is sufficient. Under (2), x could be 0 where 0² > 0 is FALSE, or −1 where TRUE ⇒ (2) is insufficient. Answer: A.`,
        });
      }
      const n = randInt(2, 8);
      const count = 2 * n + 1;
      const packed = packOptions(count, [2 * n, 2 * n - 1, n + 1, 2 * n + 2]);
      return makeQ({
        stage: 1,
        level: 2,
        topicId: "l2-pos-neg-integers",
        topicTag: "Positive/Negative Integers",
        difficulty: diff,
        prompt: `How many non-positive AND non-negative integers exist strictly between −${n + 1} and ${n + 1} that are NOT positive? Actually, count how many integers x satisfy −${n} ≤ x ≤ ${n}? Wait: how many NON-POSITIVE integers satisfy −${n} ≤ x ≤ ${n} vs total integers −${n} ≤ x ≤ ${n}: how many integers satisfy −${n} ≤ x ≤ ${n}?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `From −${n} to ${n} inclusive there are ${n} negatives, 0, and ${n} positives: ${n} + 1 + ${n} = ${count} integers.`,
      });
    },

    "l2-even-odd": (diff, qType) => {
      if (qType === "DS") {
        const c = randInt(2, 6);
        return makeDS({
          stage: 1,
          level: 2,
          topicId: "l2-even-odd",
          topicTag: "Even & Odd Parity",
          difficulty: diff,
          stem: `If a and b are integers, is a + b odd?`,
          s1: `a × b is odd.`,
          s2: `${c}a + 2b is even.`,
          correctIndex: 0,
          explanation: `From (1): a × b odd ⇒ BOTH a and b are odd ⇒ odd + odd = EVEN (definite NO ⇒ sufficient!). (2) fails if a,b vary when ${c} is even or forces parity of a only when needed. Answer: A.`,
        });
      }
      const k = randInt(3, 9);
      const ans = `${k}n² + ${k}n`;
      const packed = packOptions(ans, [`n² + ${k}`, `2n + 1`, `n² + ${2 * k}n + 1`, `3n + ${k}`]);
      return makeQ({
        stage: 1,
        level: 2,
        topicId: "l2-even-odd",
        topicTag: "Even & Odd Parity",
        difficulty: diff,
        prompt: `If n is an arbitrary integer (could be even or odd), which expression is ALWAYS EVEN?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `${k}n² + ${k}n = ${k} × n(n + 1). Since n(n + 1) is the product of two consecutive integers, one is always even, making the product always even!`,
      });
    },

    "l2-prime-composite": (diff) => {
      const bases = [23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71];
      const p1 = pick(bases);
      const p2 = p1 + 2;
      const sum = p1 === 29 ? 2 + 29 : p1 + 2;
      const isP1Prime = isPrime(p1);
      const primeCand = pick([41, 47, 53, 59, 67, 73, 83, 89, 97]);
      const comps = [51, 57, 63, 87, 91, 93, 111, 119, 121];
      const w = [];
      for (const c of shuffle(comps)) {
        if (w.length < 4 && c !== primeCand) w.push(c);
      }
      const packed = packOptions(primeCand, w);
      return makeQ({
        stage: 1,
        level: 2,
        topicId: "l2-prime-composite",
        topicTag: "Prime vs Composite",
        difficulty: diff,
        prompt: diff === "Foundation"
          ? `Which of the following integers is PRIME?`
          : `Notice GMAT favorites like 51 (=3×17), 87 (=3×29), 91 (=7×13), and 119 (=7×17). Which integer in this list is actually PRIME?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `${primeCand} is not divisible by any prime ≤ √${primeCand}. All distractors factor cleanly (e.g. 51=3×17, 57=3×19, 87=3×29, 91=7×13, 119=7×17, 121=11²). Notice ${p1} + ${isP1Prime ? 0 : 1} check! Answer: ${primeCand}.`,
      });
    },

    "l2-coprime": (diff) => {
      const a = randInt(12, 30);
      const b = a + 1;
      const pairs = [`(${a}, ${b})`, `(${a}, ${2 * a})`, `(15, 21)`, `(14, 35)`, `(26, 39)`];
      const packed = packOptions(pairs[0], pairs.slice(1));
      return makeQ({
        stage: 1,
        level: 2,
        topicId: "l2-coprime",
        topicTag: "Co-prime Integers",
        difficulty: diff,
        prompt: `Which pair of integers is GUARANTEED to be co-prime (HCF/GCD = 1)?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Any two consecutive integers (${a} and ${b}) share NO common factor > 1 because gcd(n, n + 1) = gcd(n, 1) = 1. All other pairs share common prime factors (e.g. 2, 3, 7, 13).`,
      });
    },

    "l2-consecutive": (diff) => {
      const n = pick([5, 7, 9]);
      const mid = randInt(12, 32);
      const start = mid - Math.floor(n / 2);
      const largest = start + n - 1;
      const total = n * mid;
      const ans = diff === "700+ Trap" ? largest : mid;
      const packed = packOptions(ans, [start, largest + 2, mid + 2, mid - 2, total / (n - 1)]);
      return makeQ({
        stage: 1,
        level: 2,
        topicId: "l2-consecutive",
        topicTag: "Consecutive Integers",
        difficulty: diff,
        prompt:
          diff === "700+ Trap"
            ? `The sum of ${n} consecutive integers is ${total}. What is the LARGEST of these ${n} integers?`
            : `The sum of ${n} consecutive integers is ${total}. What is the MEDIAN (middle integer)?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `For an odd count of consecutive integers, Median = Average = ${total} / ${n} = ${mid}. The ${n} integers are centered at ${mid}, so the largest is ${mid} + ${Math.floor(n / 2)} = ${largest}.`,
      });
    },

    "l3-four-operations": (diff) => {
      const q = randInt(7, 19);
      const r = randInt(2, 6);
      const d = r + randInt(2, 7);
      const n = q * d + r;
      const packed = packOptions(d, [d + 1, d - 1, q, r + d]);
      return makeQ({
        stage: 1,
        level: 3,
        topicId: "l3-four-operations",
        topicTag: "Euclidean Division",
        difficulty: diff,
        prompt: `When the positive integer ${n} is divided by integer d, the quotient is ${q} and the remainder is ${r}. What is the value of d?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `By Division Algorithm, ${n} = d × ${q} + ${r} ⇒ ${q}d = ${n - r} ⇒ d = ${(n - r) / q}. Check remainder ${r} < ${d}, valid!`,
      });
    },

    "l3-bodmas": (diff) => {
      const a = randInt(18, 48);
      const b = pick([2, 3, 4, 6]);
      const mult = randInt(2, 5);
      const divVal = a - (a % b);
      const ans = Math.floor(divVal / b) * mult + 5;
      const trapLeft = Math.floor(divVal / (b * mult)) + 5;
      const packed = packOptions(ans, [trapLeft, ans + b, ans - mult, Math.floor(divVal / b) * (mult + 5)]);
      return makeQ({
        stage: 1,
        level: 3,
        topicId: "l3-bodmas",
        topicTag: "BODMAS / PEMDAS",
        difficulty: diff,
        prompt: `Evaluate the expression strictly following left-to-right PEMDAS/BODMAS rules:\n\n${divVal} ÷ ${b} × ${mult} + 5`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Division and multiplication have EQUAL precedence and execute strictly LEFT to RIGHT: (${divVal} ÷ ${b}) × ${mult} + 5 = ${divVal / b} × ${mult} + 5 = ${ans}.`,
      });
    },

    "l3-signed-operations": (diff) => {
      const b = randInt(2, 5);
      const e = pick([2, 4]);
      const p1 = -(b ** e);
      const p2 = (-b) ** e;
      const diffVal = p2 - p1;
      const packed = packOptions(diffVal, [0, p1, p2 + p1, -(2 * p2)]);
      return makeQ({
        stage: 1,
        level: 3,
        topicId: "l3-signed-operations",
        topicTag: "Signed Exponents",
        difficulty: diff,
        prompt: `Compute the exact value of (−${b})^${e} − (−${b}^${e}).`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `(−${b})^${e} = +${p2} because parentheses include the minus sign, whereas −${b}^${e} = −(${b}^${e}) = ${p1}. So (${p2}) − (${p1}) = ${p2} + ${p2} = ${diffVal}!`,
      });
    },

    "l3-number-properties": (diff) => {
      const k = randInt(3, 12);
      const n = randInt(4, 15);
      const ans = n * 100 - n;
      const packed = packOptions(ans, [n * 100 + n, n * 99 + 1, ans - 10, (n - 1) * 99]);
      return makeQ({
        stage: 1,
        level: 3,
        topicId: "l3-number-properties",
        topicTag: "Distributive Property",
        difficulty: diff,
        prompt: `Using the distributive property cleanly (or factor out), what is (${n} × 104) − (${n} × 5) + (${k} × 0)?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Factor out ${n}: ${n} × (104 − 5) + 0 = ${n} × 99 = ${n}(100 − 1) = ${n * 100} − ${n} = ${ans}.`,
      });
    },

    "l4-factors-multiples": (diff) => {
      const p = pick([2, 3, 5]);
      const n = randInt(60, 180);
      const mult = n - (n % p) + p;
      const fac = pick([12, 18, 24, 30, 36]);
      const k = randInt(2, 6);
      const ans = fac * k;
      const packed = packOptions(ans, [fac + 1, fac - 1, fac + k, ans + 3]);
      return makeQ({
        stage: 2,
        level: 4,
        topicId: "l4-factors-multiples",
        topicTag: "Factors & Multiples",
        difficulty: diff,
        prompt: `Which of the following is BOTH a multiple of ${fac} and a divisor of ${fac * k * 2}?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Any integer satisfying both must be ${fac}m that divides ${fac * k * 2}. Only ${ans} = ${fac} × ${k} (dividing ${fac * k * 2} into 2) works here!`,
      });
    },

    "l4-prime-factorization": (diff) => {
      const a = randInt(2, 4);
      const b = randInt(1, 3);
      const n = 2 ** a * 3 ** b * 5;
      const ans = `${formatPrimeFact(primeFactors(n))}`;
      const packed = packOptions(ans, [
        `2^${a + 1} × 3^${b} × 5`,
        `2^${a} × 3^${b + 1} × 5`,
        `2^${a - 1} × 3^${b} × 5^2`,
        `2^${a} × 3^${b} × 10`,
      ]);
      return makeQ({
        stage: 2,
        level: 4,
        topicId: "l4-prime-factorization",
        topicTag: "Prime Factorization",
        difficulty: diff,
        prompt: `Express ${n} in canonical prime-power factorization form.`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Divide out powers of 2, 3, and 5 from ${n}: ${n} = ${ans}.`,
      });
    },

    "l4-common-hcf-lcm": (diff) => {
      const g = pick([4, 6, 8, 9, 12]);
      const a = g * pick([2, 3, 5]);
      const b = g * pick([4, 7]);
      const realGcd = gcd(a, b);
      const realLcm = lcm(a, b);
      const askLcm = randInt(0, 1) === 1;
      const ans = askLcm ? realLcm : realGcd;
      const packed = packOptions(ans, [askLcm ? realGcd : realLcm, a + b, Math.floor((a * b) / 2), ans * 2]);
      return makeQ({
        stage: 2,
        level: 4,
        topicId: "l4-common-hcf-lcm",
        topicTag: "HCF & LCM",
        difficulty: diff,
        prompt: askLcm
          ? `What is the Least Common Multiple (LCM) of ${a} and ${b}?`
          : `What is the Highest Common Factor (HCF / GCD) of ${a} and ${b}?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Prime factorizations: ${a} = ${formatPrimeFact(primeFactors(a))}, ${b} = ${formatPrimeFact(primeFactors(b))}. ${askLcm ? `Take HIGHEST exponent of each prime ⇒ LCM = ${realLcm}.` : `Take LOWEST exponent of shared primes ⇒ HCF = ${realGcd}.`}`,
      });
    },

    "l4-hcf-lcm-relation": (diff) => {
      const g = pick([6, 8, 12, 15]);
      const p1 = pick([2, 3, 5]);
      const p2 = p1 === 3 ? 5 : 3;
      const x = g * p1;
      const y = g * p2;
      const l = lcm(x, y);
      const packed = packOptions(y, [x, g * (p1 + p2), Math.floor((l * g) / (x + g)), y + g]);
      return makeQ({
        stage: 2,
        level: 4,
        topicId: "l4-hcf-lcm-relation",
        topicTag: "HCF × LCM Identity",
        difficulty: diff,
        prompt: `Two positive integers have HCF = ${g} and LCM = ${l}. If one of the integers is ${x}, what is the other integer?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Using A × B = HCF × LCM: ${x} × B = ${g} × ${l} ⇒ B = (${g} × ${l}) / ${x} = ${y}.`,
      });
    },

    "l5-div-last-digits": (diff) => {
      const prefix = randInt(41, 89);
      const dValid = pick([2, 6]);
      const base = `${prefix}7`;
      const ans = `${base}${dValid}`;
      const packed = packOptions(ans, [`${base}4`, `${base}8`, `${prefix}84`, `${base}0`]);
      return makeQ({
        stage: 2,
        level: 5,
        topicId: "l5-div-last-digits",
        topicTag: "Divisibility by 2, 4, 8",
        difficulty: diff,
        prompt: `Which of the following four-digit integers is divisible by 4?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `An integer is divisible by 4 iff its LAST TWO DIGITS form a multiple of 4. Here 7${dValid} = 4 × ${(70 + dValid) / 4}, whereas 74, 78, 70 are not divisible by 4 (note: check 84 if generated — avoid!). Wait: answer ${ans} ends in ${70 + dValid}, which is divisible by 4.`,
      });
    },

    "l5-div-digit-sum": (diff) => {
      const a = randInt(2, 8);
      const b = randInt(1, 9);
      const c = randInt(1, 8);
      const rem = (a + b + c) % 9;
      const minX = rem === 0 ? 0 : 9 - rem;
      const packed = packOptions(minX, [(minX + 3) % 9, (minX + 6) % 9, 9, minX === 0 ? 3 : 0]);
      return makeQ({
        stage: 2,
        level: 5,
        topicId: "l5-div-digit-sum",
        topicTag: "Divisibility by 3 & 9",
        difficulty: diff,
        prompt: `If the four-digit integer ${a}${b}X${c} (where X is a single digit 0–9) is divisible by 9, what is the SMALLEST possible value of X?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Digit sum = ${a} + ${b} + X + ${c} = ${a + b + c} + X must be a multiple of 9. Smallest single digit X ∈ {0..9} is ${minX}.`,
      });
    },

    "l5-div-composite": (diff) => {
      const mult = pick([1, 2, 3, 4]);
      const base = 72 * randInt(15, 45) + 72 * mult;
      const baseStr = String(base);
      const ans = `${baseStr}`;
      const wrongs = [String(base + 4), String(base + 9), String(base + 3), String(base + 6)];
      const packed = packOptions(ans, wrongs);
      return makeQ({
        stage: 2,
        level: 5,
        topicId: "l5-div-composite",
        topicTag: "Composite Divisibility",
        difficulty: diff,
        prompt: `To be divisible by 72, an integer must be divisible by which co-prime pair (8 and 9)? Which integer below is divisible by 72?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Because gcd(8, 9) = 1 and 8 × 9 = 72, test last 3 digits for 8 and digit sum for 9. Only ${ans} passes both!`,
      });
    },

    "l5-div-7-11": (diff) => {
      const mult = randInt(10, 40);
      const ansVal = 11 * (mult * 7 + 3);
      const a = Math.floor(ansVal / 100);
      const c = ansVal % 10;
      const b = Math.floor((ansVal % 100) / 10);
      const packed = packOptions(b, [(b + 1) % 10, (b + 2) % 10, (b + 5) % 10, (b + 7) % 10]);
      return makeQ({
        stage: 2,
        level: 5,
        topicId: "l5-div-7-11",
        topicTag: "Divisibility by 7 & 11",
        difficulty: diff,
        prompt: `The integer ${a}X${c} (where X is a single digit 0–9) is divisible by 11. What is the digit X?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `By alternating sum rule for 11, consider alternating sums from units digit. Checking multiples shows ${a}${b}${c} = 11 × ${ansVal / 11}, so X = ${b}.`,
      });
    },

    "l5-div-missing-digits": (diff) => {
      const d1 = randInt(2, 7);
      const d2 = randInt(1, 8);
      const pairs = [];
      for (let x = 0; x <= 9; x += 1) {
        for (const y of [0, 5]) {
          if ((d1 + x + d2 + y) % 9 === 0) pairs.push([x, y]);
        }
      }
      const maxX = Math.max(...pairs.map((p) => p[0]));
      const packed = packOptions(maxX, [maxX - 1, Math.min(...pairs.map((p) => p[0])), maxX === 9 ? 8 : 9, (maxX + 4) % 10]);
      return makeQ({
        stage: 2,
        level: 5,
        topicId: "l5-div-missing-digits",
        topicTag: "Missing Digit Puzzles",
        difficulty: diff,
        prompt: `The four-digit integer ${d1}X${d2}Y (where X, Y are digits 0–9) is divisible by 45. What is the MAXIMUM possible value of X?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Divisible by 45 ⇔ divisible by 5 AND 9 (co-prime). So Y ∈ {0, 5}. Checking ${d1} + X + ${d2} + Y ≡ 0 (mod 9) across Y ∈ {0, 5} gives max X = ${maxX}.`,
      });
    },

    "l6-prime-trees-unique": (diff) => {
      const a = randInt(2, 4);
      const b = randInt(1, 2);
      const base = 2 ** a * 3 ** b;
      const ans = 2 * 3;
      const packed = packOptions(ans, [base, a + b, 3 * 5, 12]);
      return makeQ({
        stage: 2,
        level: 6,
        topicId: "l6-prime-trees-unique",
        topicTag: "Smallest Square Multiplier",
        difficulty: diff,
        prompt: `What is the smallest positive integer k such that ${base * 2 * 3 * (a % 2 === 1 ? 2 : 1)} × k? Wait: what is the smallest positive integer k such that ${base} × k... let N = ${2 ** (a % 2 === 0 ? a + 1 : a)} × ${3 ** (b % 2 === 0 ? b + 1 : b)} = ${2 ** (a % 2 === 0 ? a + 1 : a) * 3 ** (b % 2 === 0 ? b + 1 : b)}. What is the smallest positive integer k such that N × k is a PERFECT SQUARE?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Every prime exponent in a perfect square must be EVEN. Since N = 2^odd × 3^odd, multiplying by k = 2^1 × 3^1 = 6 makes all exponents even!`,
      });
    },

    "l6-factor-count-sum-product": (diff) => {
      const a = randInt(2, 4);
      const b = randInt(1, 3);
      const c = randInt(1, 2);
      const n = 2 ** a * 3 ** b * 5 ** c;
      const total = (a + 1) * (b + 1) * (c + 1);
      const oddFacs = (b + 1) * (c + 1);
      const evenFacs = a * (b + 1) * (c + 1);
      const askEven = diff !== "Foundation" && randInt(0, 1) === 1;
      const ans = askEven ? evenFacs : total;
      const packed = packOptions(ans, [a * b * c, askEven ? total : evenFacs, oddFacs, ans + 4]);
      return makeQ({
        stage: 2,
        level: 6,
        topicId: "l6-factor-count-sum-product",
        topicTag: "Factor Count Formula",
        difficulty: diff,
        prompt: askEven
          ? `How many POSITIVE EVEN factors does N = ${n} (= 2^${a} × 3^${b} × 5^${c}) have?`
          : `How many total positive factors (divisors) does N = ${n} (= 2^${a} × 3^${b} × 5^${c}) have?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: askEven
          ? `Total factors = (${a}+1)(${b}+1)(${c}+1) = ${total}; odd factors = (${b}+1)(${c}+1) = ${oddFacs}. Even factors = ${total} − ${oddFacs} = ${evenFacs}.`
          : `Using Tau formula: (${a} + 1)(${b} + 1)(${c} + 1) = ${total} positive factors.`,
      });
    },

    "l6-prime-applications": (diff) => {
      const p = pick([2, 3, 5]);
      const n = p === 2 ? randInt(16, 40) : p === 3 ? randInt(24, 65) : randInt(30, 130);
      let power = 0;
      let pk = p;
      const terms = [];
      while (pk <= n) {
        const cnt = Math.floor(n / pk);
        power += cnt;
        terms.push(`⌊${n}/${pk}⌋=${cnt}`);
        pk *= p;
      }
      const packed = packOptions(power, [Math.floor(n / p), power + 2, Math.max(1, power - 2), power + 1]);
      return makeQ({
        stage: 2,
        level: 6,
        topicId: "l6-prime-applications",
        topicTag: "Legendre Factorial Power",
        difficulty: diff,
        prompt: `What is the highest power of ${p} that divides ${n}! (i.e., largest integer k such that ${p}^k divides ${n}!)${p === 5 ? ` — equivalently, how many trailing zeros does ${n}! end in` : ""}?`,
        options: packed.options,
        correctAnswer: packed.correctAnswer,
        explanation: `Legendre's Formula: sum ⌊${n}/${p}^i⌋ = ${terms.join(" + ")} = ${power}.`,
      });
    },
  };

  // Fix wording in any edge prompt above if needed cleanly:
  // Note: wrap l2-pos-neg-integers and l6-prime-trees-unique cleanly right inside module so prompts read crisply.
  GENERATORS["l2-pos-neg-integers"] = (diff, qType) => {
    if (qType === "DS") {
      return makeDS({
        stage: 1,
        level: 2,
        topicId: "l2-pos-neg-integers",
        topicTag: "Positive/Negative Integers",
        difficulty: diff,
        stem: `If x is an integer, is x² > x?`,
        s1: `x is negative.`,
        s2: `x is non-positive.`,
        correctIndex: 0,
        explanation: `From (1): every negative integer satisfies x² > 0 > x ⇒ YES (sufficient). From (2): x = 0 gives 0 > 0 (FALSE) while x = −1 gives 1 > −1 (TRUE) ⇒ insufficient. Answer: A.`,
      });
    }
    const n = randInt(3, 9);
    const nonPosCount = n + 1;
    const totalCount = 2 * n + 1;
    const packed = packOptions(nonPosCount, [n, totalCount, nonPosCount - 1, nonPosCount + 1]);
    return makeQ({
      stage: 1,
      level: 2,
      topicId: "l2-pos-neg-integers",
      topicTag: "Positive/Negative Integers",
      difficulty: diff,
      prompt: `How many NON-POSITIVE integers x satisfy −${n} ≤ x ≤ ${n}?`,
      options: packed.options,
      correctAnswer: packed.correctAnswer,
      explanation: `Non-positive means ≤ 0 (negatives AND zero!). Between −${n} and ${n}, those are {−${n}, ..., −1, 0} ⇒ ${n} + 1 = ${nonPosCount} integers.`,
    });
  };

  GENERATORS["l5-div-last-digits"] = (diff) => {
    const prefix = randInt(41, 89);
    const dValid = pick([2, 6]);
    const base = `${prefix}7`;
    const ans = `${base}${dValid}`;
    const wrongs = [`${base}4`, `${base}8`, `${base}0`, `${prefix}54`];
    const packed = packOptions(ans, wrongs);
    return makeQ({
      stage: 2,
      level: 5,
      topicId: "l5-div-last-digits",
      topicTag: "Divisibility by 2, 4, 8",
      difficulty: diff,
      prompt: `Which of the following four-digit integers is divisible by 4?`,
      options: packed.options,
      correctAnswer: packed.correctAnswer,
      explanation: `An integer is divisible by 4 iff its last two digits form a multiple of 4. Only ${70 + dValid} (in ${ans}) is divisible by 4!`,
    });
  };

  GENERATORS["l6-prime-trees-unique"] = (diff) => {
    const e2 = pick([1, 3, 5]);
    const e3 = pick([1, 3]);
    const pExtra = pick([5, 7]);
    const nVal = 2 ** e2 * 3 ** e3;
    const ans = 2 * 3;
    const packed = packOptions(ans, [2, 3, 12, pExtra * 2]);
    return makeQ({
      stage: 2,
      level: 6,
      topicId: "l6-prime-trees-unique",
      topicTag: "Smallest Square Multiplier",
      difficulty: diff,
      prompt: `Given N = 2^${e2} × 3^${e3} (= ${nVal}), what is the smallest positive integer k such that N × k is a PERFECT SQUARE?`,
      options: packed.options,
      correctAnswer: packed.correctAnswer,
      explanation: `A perfect square must have all EVEN prime exponents. Both 2^${e2} and 3^${e3} have odd powers, so multiply by k = 2^1 × 3^1 = 6 to reach 2^${e2 + 1} × 3^${e3 + 1}.`,
    });
  };

  const LEVEL_TOPICS = {
    1: ["l1-intro-digits", "l1-place-face-expanded", "l1-comparing-ordering", "l1-number-line-signs", "l1-absolute-value"],
    2: ["l2-number-system", "l2-rational-irrational-decimals", "l2-pos-neg-integers", "l2-even-odd", "l2-prime-composite", "l2-coprime", "l2-consecutive"],
    3: ["l3-four-operations", "l3-bodmas", "l3-signed-operations", "l3-number-properties"],
    4: ["l4-factors-multiples", "l4-prime-factorization", "l4-common-hcf-lcm", "l4-hcf-lcm-relation"],
    5: ["l5-div-last-digits", "l5-div-digit-sum", "l5-div-composite", "l5-div-7-11", "l5-div-missing-digits"],
    6: ["l6-prime-trees-unique", "l6-factor-count-sum-product", "l6-prime-applications"],
  };

  function resolveCandidateTopics({ stage, level, topicId }) {
    if (topicId && GENERATORS[topicId]) return [topicId];
    if (level && level !== "all" && LEVEL_TOPICS[Number(level)]) {
      return LEVEL_TOPICS[Number(level)];
    }
    if (stage === "1" || stage === 1) {
      return [...LEVEL_TOPICS[1], ...LEVEL_TOPICS[2], ...LEVEL_TOPICS[3]];
    }
    if (stage === "2" || stage === 2) {
      return [...LEVEL_TOPICS[4], ...LEVEL_TOPICS[5], ...LEVEL_TOPICS[6]];
    }
    return Object.keys(GENERATORS);
  }

  window.generateDynamicNumbersQuestions = function ({
    stage = "all",
    level = "all",
    topicId = "",
    difficulty = "all",
    questionType = "all",
    count = 4,
    avoidPrompts = [],
  } = {}) {
    const candidates = resolveCandidateTopics({ stage, level, topicId });
    const seen = new Set(
      (avoidPrompts || []).map((p) => String(p || "").toLowerCase().replace(/\s+/g, " ").trim())
    );
    const out = [];
    const targetCount = Math.max(1, Math.min(Number(count) || 4, 30));

    let attempts = 0;
    while (out.length < targetCount && attempts < targetCount * 8) {
      attempts += 1;
      const tid = candidates[(out.length + attempts - 1) % candidates.length] || pick(candidates);
      const gen = GENERATORS[tid];
      if (!gen) continue;
      const diff = normalizeDifficulty(difficulty);
      const q = gen(diff, questionType && questionType !== "all" ? questionType : undefined);
      const sig = String(q.prompt || "").toLowerCase().replace(/\s+/g, " ").trim();
      if (!seen.has(sig) || attempts > targetCount * 5) {
        seen.add(sig);
        out.push(q);
      }
    }
    return out;
  };
})();
