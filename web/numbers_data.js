/** GMAT Quant Foundations — Stage 1 & Stage 2 Curriculum Data */
window.NUMBERS_DATA = {
  "meta": {
    "title": "Numbers — GMAT Quant Foundations",
    "subtitle": "Stage 1 & Stage 2 Complete Study Guide (Levels 1–6)",
    "version": "1.0"
  },
  "realNumberSystem": {
    "title": "The Real Number System (ℝ)",
    "subtitle": "Click or focus any region to see how Natural, Whole, Integer, Rational, and Irrational numbers nest together to form the continuous Real number line.",
    "sets": {
      "natural": {
        "id": "natural",
        "label": "Natural Numbers",
        "symbol": "ℕ",
        "definition": "Positive counting numbers starting at 1 and continuing infinitely (1, 2, 3, ...). Zero, negative numbers, fractions, and decimals are NOT natural numbers.",
        "examples": [
          "1",
          "2",
          "3",
          "72",
          "431"
        ],
        "rule": "Every natural number automatically belongs to Whole (W), Integers (ℤ), Rational (ℚ), and Real (ℝ).",
        "trap": "GMAT calls these 'positive integers' (> 0). Never include 0 when a prompt says natural or positive integer."
      },
      "whole": {
        "id": "whole",
        "label": "Whole Numbers",
        "symbol": "W",
        "definition": "All natural (counting) numbers together with zero: 0, 1, 2, 3, ... Adding 0 is the sole difference between Whole numbers and Natural numbers.",
        "examples": [
          "0",
          "1",
          "2",
          "72",
          "431"
        ],
        "rule": "Smallest whole number is 0. Every whole number is an integer, rational number, and real number.",
        "trap": "In GMAT Quant, 'non-negative integers' means Whole numbers (x ≥ 0, including 0), whereas 'positive integers' excludes 0."
      },
      "integers": {
        "id": "integers",
        "label": "Integers",
        "symbol": "ℤ",
        "definition": "All whole numbers together with their negative opposites: ..., -3, -2, -1, 0, 1, 2, 3, ... Integers sit squarely on the main tick marks of the number line.",
        "examples": [
          "-562",
          "-22",
          "-3",
          "0",
          "72",
          "431"
        ],
        "rule": "Closed under +, −, and × (never division). Zero is an even integer that is neither positive nor negative.",
        "trap": "In Data Sufficiency, 'x is a positive number' allows fractions/decimals like 0.5 or √2; only 'integer' restricts x to ℤ."
      },
      "rational": {
        "id": "rational",
        "label": "Rational Numbers",
        "symbol": "ℚ",
        "definition": "Any number expressible as p/q where p and q are integers and q ≠ 0. Includes all integers, standard fractions, terminating decimals, and repeating decimals.",
        "examples": [
          "3/5",
          "1.375",
          "21.6̅",
          "3.56̅",
          "-22",
          "0",
          "72"
        ],
        "rule": "A reduced fraction p/q terminates iff q's prime factors are ONLY 2s and/or 5s (2^m × 5^n); otherwise it repeats endlessly.",
        "trap": "22/7 and 3.14 are RATIONAL approximations of π—they are NOT π. Also, 0/5 = 0 is rational, whereas 5/0 is undefined."
      },
      "irrational": {
        "id": "irrational",
        "label": "Irrational Numbers",
        "symbol": "ℝ \\ ℚ",
        "definition": "Real numbers that CANNOT be written as a ratio p/q of integers. Their decimal expansions continue forever without ever terminating or repeating in a fixed block.",
        "examples": [
          "√2",
          "π",
          "√72",
          "√(8/23)"
        ],
        "rule": "Non-perfect roots (√2, √72 = 6√2), π, and e live here. Disjoint from ℚ—no number can be both rational and irrational.",
        "trap": "0 × √2 = 0 is RATIONAL! Only a NON-ZERO rational combined (+, −, ×, ÷) with an irrational is guaranteed irrational. Also √16 = 4 is rational."
      },
      "real": {
        "id": "real",
        "label": "Real Numbers",
        "symbol": "ℝ",
        "definition": "All Rational numbers and all Irrational numbers combined—every single point on a continuous, unbroken number line from −∞ to +∞.",
        "examples": [
          "-562",
          "0",
          "3/5",
          "1.375",
          "21.6̅",
          "√2",
          "π",
          "√72"
        ],
        "rule": "Every number in ℕ, W, ℤ, ℚ, and ℝ \\ ℚ is a real number, and for any real x, x² ≥ 0.",
        "trap": "Square roots of negative numbers (√−1 = i, √−4 = 2i) and division by zero (1/0) are NOT real numbers. On GMAT, variables are real unless stated otherwise."
      }
    }
  },
  "stages": [
    {
      "id": 1,
      "title": "Understanding Numbers",
      "subtitle": "Builds mathematical language",
      "description": "Master the foundational vocabulary, positional notation, number-line geometry, classification hierarchy, and arithmetic order-of-operations rules that every GMAT Quant problem rests on.",
      "levels": [
        {
          "id": 1,
          "title": "Introduction to Numbers",
          "badge": "Foundation",
          "priorityTag": "Foundation",
          "overview": "Build crystal-clear fluency with digits vs. numbers, decimal place value, positive/negative/zero number-line geometry, rapid fraction/decimal comparison, and absolute-value distance.",
          "shortSummary": [
            "Digits are the 10 symbols (0–9); position determines value (2-digit integer = 10a + b, reversal difference = 9|a − b|).",
            "Place value = digit × 10^k (4,582 = 4,000+500+80+2; 63.47 = 60+3+0.4+0.07); Face value = digit itself.",
            "Zero is neutral (neither + nor −) and EVEN; 0/k = 0 while k/0 is undefined; in 0 < x < 1, x² < x < √x < 1/x.",
            "Compare fractions via cross-multiplication ONLY with positive denominators; ascending = small → large.",
            "Absolute value |a − b| is the distance between a and b; watch −|−9| = −9 and √(x²) = |x|."
          ],
          "masteryTargets": [
            "Identify the value of each digit in a number",
            "Compare positive and negative numbers",
            "Arrange numbers in ascending and descending order",
            "Understand the distance between numbers"
          ],
          "topics": [
            {
              "id": "l1-intro-digits",
              "noteAnchor": "note-l1-intro-digits",
              "title": "What Is a Number & Digits vs. Numbers",
              "tags": [
                "Foundation",
                "Base-10",
                "Digit Algebra"
              ],
              "summary": "Understand the difference between the ten base-10 symbols (digits 0–9) and the values they represent (numbers), including how digit order and leading-zero constraints work.",
              "shortNote": "Digits = symbols {0,1,2,3,4,5,6,7,8,9}; Numbers = values built from digits. • n-digit positive integer: leading digit ∈ {1..9}; count = 9 × 10^(n−1) (90 two-digit, 900 three-digit). • 2-digit algebra: N = 10a + b; Reversal sum = 11(a + b), Reversal diff = 9(a − b).",
              "explanationHtml": "<p>A <strong>number</strong> represents a mathematical quantity or position on the number line, whereas a <strong>digit</strong> is one of the ten base-10 symbols (<code>0, 1, 2, 3, 4, 5, 6, 7, 8, 9</code>) used to write numbers—just as letters form words.</p><ul><li><strong>Single-digit vs. Multi-digit:</strong> Every digit <code>0–9</code> can stand alone as a 1-digit number, or combine by position to form multi-digit numbers (<code>10</code> to <code>99</code> are 2-digit positive integers; <code>100</code> to <code>999</code> are 3-digit positive integers).</li><li><strong>Place-based meaning:</strong> The same digits arranged differently create totally different values: <code>25 ≠ 52</code> because <code>25 = 2(10) + 5</code> while <code>52 = 5(10) + 2</code>.</li><li><strong>GMAT Digit Algebra:</strong> Write any 2-digit positive integer with tens digit <code>a</code> and units digit <code>b</code> as <code>10a + b</code> (where <code>1 ≤ a ≤ 9</code> and <code>0 ≤ b ≤ 9</code>), and a 3-digit integer as <code>100a + 10b + c</code>.</li></ul>",
              "keyRules": [
                "There are exactly 10 digits in the decimal (base-10) system: 0, 1, 2, 3, 4, 5, 6, 7, 8, and 9.",
                "Leading Zero Rule: The leftmost digit of an n-digit integer (n ≥ 2) can NEVER be 0 (045 is 45, a 2-digit integer).",
                "Count of positive n-digit integers = 9 × 10^(n−1): 9 one-digit (1–9), 90 two-digit (10–99), 900 three-digit (100–999).",
                "Any 2-digit number 10a + b minus its digit-reversed counterpart 10b + a equals 9(a − b), always divisible by 9."
              ],
              "tricksAndTips": [
                "Reversal Shortcut: For any 2-digit integer ab and its reverse ba, Sum = 11(a + b) and Difference = 9|a − b|.",
                "For 'different digits' problems, always check whether 0 is allowed and remember 0 cannot go in the first slot.",
                "To maximize a number from given digits, place the largest digits on the far left; to minimize, place the smallest non-zero digit first, then 0, then remaining digits ascending."
              ],
              "gmatTraps": [
                "Leading-zero trap: Forming the smallest 3-digit integer from {0, 4, 7} gives 407—NOT 047!",
                "Writing a 2-digit number with digits x and y as 'xy' (which means x × y in algebra!) instead of 10x + y.",
                "Forgetting that 'two-digit integer' can also mean negative integers (−99 to −10) unless 'positive' is specified."
              ],
              "tables": [
                {
                  "title": "Digits vs. Numbers & Multi-Digit Counts",
                  "headers": [
                    "Category",
                    "Range (Positive)",
                    "Count",
                    "Key Constraint"
                  ],
                  "rows": [
                    [
                      "Digits (Symbols)",
                      "0, 1, 2, ..., 9",
                      "10 symbols",
                      "Individual building blocks only"
                    ],
                    [
                      "1-Digit Positive Integers",
                      "1 to 9",
                      "9",
                      "0 is a 1-digit non-negative integer"
                    ],
                    [
                      "2-Digit Positive Integers",
                      "10 to 99",
                      "90",
                      "Tens digit ∈ {1..9}, Units ∈ {0..9}"
                    ],
                    [
                      "3-Digit Positive Integers",
                      "100 to 999",
                      "900",
                      "Hundreds digit cannot be 0"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Largest vs. Smallest 3-Digit Integer from {0, 4, 7}",
                  "steps": [
                    "For the largest 3-digit integer, sort digits descending from left to right: 7, 4, 0 → 740.",
                    "For the smallest 3-digit integer, 0 cannot be the hundreds digit (047 is only 2 digits).",
                    "Place the smallest non-zero digit (4) in the hundreds place, then 0 in the tens place, then 7 → 407.",
                    "Difference = 740 − 407 = 333."
                  ],
                  "answer": "Largest: 740 | Smallest: 407 | Difference: 333"
                },
                {
                  "title": "GMAT Digit-Reversal Word Problem",
                  "steps": [
                    "Problem: A 2-digit positive integer exceeds the integer formed by reversing its digits by 36. If the sum of its digits is 10, find the integer.",
                    "Let the number be 10a + b (with reverse 10b + a). Then (10a + b) − (10b + a) = 9(a − b) = 36 → a − b = 4.",
                    "Add a + b = 10 and a − b = 4: 2a = 14 → a = 7, so b = 3.",
                    "Check: 73 − 37 = 36 and 7 + 3 = 10."
                  ],
                  "answer": "73"
                }
              ]
            },
            {
              "id": "l1-place-face-expanded",
              "noteAnchor": "note-l1-place-face-expanded",
              "title": "Place Value, Face Value & Expanded Form",
              "tags": [
                "Place Value",
                "Decimals",
                "Expanded Form"
              ],
              "summary": "Distinguish a digit's intrinsic face value from its positional place value, and write both whole numbers and decimals in expanded form using zero placeholders properly.",
              "shortNote": "Face Value = digit itself (constant); Place Value = digit × place weight (10^k). • Whole: 4,582 = 4,000 + 500 + 80 + 2; Zero placeholder: 309 = 300 + 9 (skip 0 in sum, never in digits). • Decimal: 63.47 = 60 + 3 + 0.4 + 0.07 = 6×10¹ + 3×10⁰ + 4×10⁻¹ + 7×10⁻².",
              "explanationHtml": "<p>Every digit inside a number carries two distinct meanings:</p><ul><li><strong>Face Value:</strong> The digit's own face value regardless of position. In <code>4,582</code>, the face value of <code>5</code> is simply <code>5</code>.</li><li><strong>Place Value:</strong> The digit multiplied by its positional weight (powers of <code>10</code>). In <code>4,582</code>, <code>5</code> sits in the hundreds place, so its place value is <code>5 × 100 = 500</code>.</li><li><strong>Expanded Form:</strong> Writing a compact <em>standard form</em> number as the sum of each digit's place value: <code>4,582 = 4,000 + 500 + 80 + 2</code>.</li><li><strong>Zero Placeholder Rule:</strong> Zero has both face value <code>0</code> and place value <code>0</code>, so you omit zero terms in expanded form (<code>309 = 300 + 9</code>). However, in standard form <code>0</code> is essential to keep <code>309</code> distinct from <code>39</code>.</li><li><strong>Decimals:</strong> Digits right of the decimal point use negative powers of 10: tenths (<code>0.1 = 1/10</code>), hundredths (<code>0.01 = 1/100</code>), thousandths (<code>0.001 = 1/1000</code>). Thus <code>63.47 = 60 + 3 + 0.4 + 0.07</code>.</li></ul><p><em>Algebra connection:</em> 'Expanded form' in algebra also means distributing brackets, e.g., rewriting <code>3(x + 2)</code> as <code>3x + 6</code>.</p>",
              "keyRules": [
                "Place Value = (Face Value) × (Value of Position), e.g., 10³, 10², 10¹, 10⁰, 10⁻¹, 10⁻².",
                "For any digit 0 in any position, Face Value = 0 and Place Value = 0.",
                "In the units (ones) place only, Place Value equals Face Value (for any digit 0–9).",
                "Moving 1 place left multiplies place value by 10; moving 1 place right divides place value by 10.",
                "Rounding Rule: Locate the target place digit and check the single digit immediately to its right—if 0–4 keep it unchanged (round down); if 5–9 add +1 to the target digit and zero/drop digits to the right."
              ],
              "tricksAndTips": [
                "To round to the 'nearest hundredth', locate the 2nd digit after the decimal point (10⁻²), then inspect the thousandths digit right beside it.",
                "Decimal Place Count Trick: 'Tenths' has 1 zero in 10 (1 decimal place), 'Hundredths' has 2 zeros in 100 (2 decimal places), 'Thousandths' has 3 zeros (3 decimal places).",
                "When comparing place values of the same digit in a number (e.g., two 5s in 5,250), count place jumps k and multiply by 10^k (5,000 is 100× larger than 50)."
              ],
              "gmatTraps": [
                "Confusing 'tens' (×10) with 'tenths' (×0.1) or 'hundreds' (×100) with 'hundredths' (×0.01) in GMAT word problems.",
                "Forgetting that in 63.47, the 7 has place value 0.07 (7/100), NOT 7 or 0.7.",
                "Dropping zero placeholders when converting expanded form back to standard form: 80,000 + 9,000 + 30 = 89,030, NOT 8,930!"
              ],
              "tables": [
                {
                  "title": "Standard Form vs. Expanded Form Reference",
                  "headers": [
                    "Standard Form",
                    "Place Value Breakdown",
                    "Expanded Form"
                  ],
                  "rows": [
                    [
                      "75",
                      "7 tens + 5 ones",
                      "70 + 5"
                    ],
                    [
                      "309",
                      "3 hundreds + 0 tens + 9 ones",
                      "300 + 9"
                    ],
                    [
                      "1,204",
                      "1 thousand + 2 hundreds + 0 tens + 4 ones",
                      "1,000 + 200 + 4"
                    ],
                    [
                      "89,030",
                      "8 ten-thousands + 9 thousands + 3 tens",
                      "80,000 + 9,000 + 30"
                    ],
                    [
                      "5.19",
                      "5 ones + 1 tenth + 9 hundredths",
                      "5 + 0.1 + 0.09"
                    ],
                    [
                      "63.47",
                      "6 tens + 3 ones + 4 tenths + 7 hundredths",
                      "60 + 3 + 0.4 + 0.07"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Expanding Whole Numbers & Decimals (63.47 and 89,030)",
                  "steps": [
                    "Break 63.47 by place: 6 tens (60) + 3 ones (3) + 4 tenths (0.4 or 4/10) + 7 hundredths (0.07 or 7/100).",
                    "Expanded form of 63.47 = 60 + 3 + 0.4 + 0.07 = 6×10¹ + 3×10⁰ + 4×10⁻¹ + 7×10⁻².",
                    "Break 89,030 by place: 8 ten-thousands (80,000) + 9 thousands (9,000) + 0 hundreds (skip) + 3 tens (30) + 0 ones (skip).",
                    "Expanded form of 89,030 = 80,000 + 9,000 + 30."
                  ],
                  "answer": "63.47 = 60 + 3 + 0.4 + 0.07 | 89,030 = 80,000 + 9,000 + 30"
                },
                {
                  "title": "Place Value vs. Face Value & Rounding Calculation",
                  "steps": [
                    "In 46,312.58, find (Place value of 6 − Face value of 6) and round 3.496 to the nearest hundredth.",
                    "6 is in the thousands place → Place value = 6,000; Face value = 6 → Difference = 6,000 − 6 = 5,994.",
                    "To round 3.496 to the nearest hundredth (2nd decimal place): target digit is 9, next digit is 6 (≥ 5) → round up!",
                    "Adding 0.01 to 3.49 carries into tenths: 3.50 (keep the trailing 0 to show hundredths precision)."
                  ],
                  "answer": "5,994 and 3.50"
                }
              ]
            },
            {
              "id": "l1-number-line-signs",
              "noteAnchor": "note-l1-number-line-signs",
              "title": "Number Line, Positive Numbers, Negative Numbers & Zero",
              "tags": [
                "Number Line",
                "Zero Rules",
                "0 < x < 1 Trap"
              ],
              "summary": "Visualize positive (> 0), negative (< 0), and neutral zero (0) on a continuous line, graph inequalities with ○ vs. ● circles, and master GMAT fraction-zone behavior (0 < x < 1).",
              "shortNote": "Origin 0 is NEITHER positive NOR negative, and 0 IS EVEN. Right = larger; Left = smaller (−10 < −2). • Inequalities: ○ (<, >) excludes endpoint; ● (≤, ≥) includes endpoint. • Zero: 0/k = 0 (k ≠ 0), k/0 = undefined, x⁰ = 1 (x ≠ 0). • GMAT 0 < x < 1 Zone Tip: x² < x < √x < 1/x (powers shrink, roots & reciprocals grow!).",
              "explanationHtml": "<p>A <strong>number line</strong> is an infinite horizontal line with equally spaced tick marks centered at the <strong>origin (0)</strong>. Every real number—integer, fraction, decimal, or irrational like <code>π ≈ 3.14</code>—corresponds to an exact point on it.</p><ul><li><strong>Positive Numbers (&gt; 0):</strong> Sit to the right of <code>0</code>. Values increase as you move right.</li><li><strong>Negative Numbers (&lt; 0):</strong> Sit to the left of <code>0</code>. The larger the digit looks, the <em>smaller</em> the value (<code>−10 &lt; −2</code> because <code>−10</code> is further left).</li><li><strong>Zero (0):</strong> The neutral divider—<strong>neither positive nor negative</strong>, and strictly an <strong>even integer</strong>. Dividing 0 by a non-zero number gives <code>0/k = 0</code>, whereas dividing BY zero (<code>k/0</code>) is <strong>undefined</strong>. Also, <code>x⁰ = 1</code> for any <code>x ≠ 0</code>.</li><li><strong>Graphing Inequalities:</strong> Use an <strong>open circle (○)</strong> for strict inequalities (<code>&lt;</code>, <code>&gt;</code>; endpoint excluded) and a <strong>closed/solid circle (●)</strong> for inclusive inequalities (<code>≤</code>, <code>≥</code>; endpoint included).</li></ul>",
              "keyRules": [
                "Number further right on the number line is ALWAYS greater: positive > 0 > negative.",
                "Zero (0) is neither positive nor negative, and 0 is an even integer (0 ÷ 2 = 0).",
                "0 ÷ k = 0 for any k ≠ 0, but k ÷ 0 is ALWAYS undefined (impossible).",
                "x⁰ = 1 for every non-zero real number x (including negative numbers, e.g., (−5)⁰ = 1).",
                "Open circle ○ means endpoint NOT included (< or >); Closed circle ● means endpoint INCLUDED (≤ or ≥)."
              ],
              "tricksAndTips": [
                "CRITICAL GMAT 0 < x < 1 Zone Tip: Between 0 and 1 (positive proper fractions), powers make numbers SMALLER and roots/reciprocals make them LARGER: 0 < x³ < x² < x < √x < 1 < 1/x!",
                "GMAT −1 < x < 0 Zone Tip: Here x² > 0 > x³ > x > 1/x (cubing a negative fraction moves it CLOSER to 0, making it larger!).",
                "Always test 4 regions in GMAT Data Sufficiency inequality questions: x > 1 (e.g., 2), 0 < x < 1 (e.g., 1/2), −1 < x < 0 (e.g., −1/2), and x < −1 (e.g., −2)—plus x ∈ {−1, 0, 1}."
              ],
              "gmatTraps": [
                "Assuming x² ≥ x for all numbers: FAILS whenever 0 < x < 1 (e.g., (1/2)² = 1/4 < 1/2)!",
                "Assuming 'x is non-negative' means x > 0: non-negative means x ≥ 0, so x = 0 IS allowed.",
                "Writing 0/5 = undefined or 5/0 = 0 (remember: '0 on top is OK → 0; 0 underneath is UNDEFINED').",
                "Misreading −x⁰ vs (−x)⁰: (−5)⁰ = 1, whereas −5⁰ = −(5⁰) = −1."
              ],
              "tables": [
                {
                  "title": "Special Arithmetic Rules of Zero (0)",
                  "headers": [
                    "Operation",
                    "Rule",
                    "Example",
                    "GMAT Note"
                  ],
                  "rows": [
                    [
                      "a + 0 / a − 0",
                      "Leaves a unchanged",
                      "7 + 0 = 7; 7 − 0 = 7",
                      "0 − 7 = −7 (order matters for −)"
                    ],
                    [
                      "a × 0",
                      "Always 0",
                      "99 × 0 = 0",
                      "If xy = 0, at least one factor is 0"
                    ],
                    [
                      "0 ÷ k (k ≠ 0)",
                      "Always 0",
                      "0 ÷ 5 = 0",
                      "0 is divisible by every non-zero integer"
                    ],
                    [
                      "k ÷ 0",
                      "Undefined",
                      "5 ÷ 0 = Undefined",
                      "Denominator can NEVER equal 0"
                    ],
                    [
                      "x⁰ (x ≠ 0)",
                      "Always 1",
                      "8⁰ = 1; (−3)⁰ = 1",
                      "0⁰ is indeterminate (avoided on GMAT)"
                    ]
                  ]
                },
                {
                  "title": "GMAT Number-Line Zones: How x, x², √x, 1/x Behave",
                  "headers": [
                    "Zone",
                    "Test Value",
                    "Ordering of x, x², x³, 1/x",
                    "Key Insight"
                  ],
                  "rows": [
                    [
                      "x > 1",
                      "x = 2",
                      "1/x (0.5) < x (2) < x² (4) < x³ (8)",
                      "Powers grow; reciprocal shrinks"
                    ],
                    [
                      "0 < x < 1",
                      "x = 0.25",
                      "x³ < x² (0.0625) < x (0.25) < √x (0.5) < 1/x (4)",
                      "Powers shrink! √x > x and 1/x > 1"
                    ],
                    [
                      "−1 < x < 0",
                      "x = −0.5",
                      "1/x (−2) < x (−0.5) < x³ (−0.125) < 0 < x² (0.25)",
                      "Odd powers move closer to 0 (bigger)"
                    ],
                    [
                      "x < −1",
                      "x = −2",
                      "x³ (−8) < x (−2) < 1/x (−0.5) < 0 < x² (4)",
                      "Even power positive; odd power very negative"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Ordering Powers & Roots in the 0 < x < 1 Zone",
                  "steps": [
                    "Let x = 0.09 (which satisfies 0 < x < 1). Order x², x, √x, and 1/x from least to greatest.",
                    "Compute x² = (0.09)² = 0.0081.",
                    "x = 0.09.",
                    "Compute √x = √0.09 = 0.3 (since 0.3 × 0.3 = 0.09).",
                    "Compute 1/x = 1 / 0.09 = 100/9 ≈ 11.11."
                  ],
                  "answer": "x² (0.0081) < x (0.09) < √x (0.3) < 1/x (11.11...)"
                },
                {
                  "title": "Inequality Interval & Integer Count (−3 < x ≤ 2)",
                  "steps": [
                    "On the number line, −3 < x uses an open circle ○ at −3 (−3 is NOT included).",
                    "x ≤ 2 uses a closed circle ● at +2 (+2 IS included).",
                    "List all integers inside (−3, 2]: −2, −1, 0, 1, 2.",
                    "Count = 5 integers (including 0, which is an integer!)."
                  ],
                  "answer": "{−2, −1, 0, 1, 2} — 5 integers"
                }
              ]
            },
            {
              "id": "l1-comparing-ordering",
              "noteAnchor": "note-l1-comparing-ordering",
              "title": "Comparing Numbers & Ascending / Descending Order",
              "tags": [
                "Comparison",
                "Fractions",
                "Decimals",
                "Ordering"
              ],
              "summary": "Compare whole numbers, negatives, decimals, and fractions without a calculator, and order mixed sets accurately in ascending or descending sequence.",
              "shortNote": "Whole: more digits wins; tie → compare left to right. Negatives: closer to 0 is larger (−2 > −9). • Decimals: align decimal points & pad trailing zeros (0.7 = 0.70 > 0.68). • Fractions Butterfly Trick: a/b vs c/d (b, d > 0) → compare a·d vs b·c! NEVER cross-multiply unknown signs.",
              "explanationHtml": "<p>Comparing numbers means determining which value lies further right on the number line using <code>&gt;</code> (greater than), <code>&lt;</code> (less than), or <code>=</code>.</p><ul><li><strong>Whole Numbers:</strong> More digits is always larger (<code>1,000 &gt; 999</code>). If digit counts match, compare from left to right (<code>4,891 &gt; 4,820</code>).</li><li><strong>Negative Numbers:</strong> Flip the size intuition—the value closer to <code>0</code> is larger (<code>−2 &gt; −9</code>, <code>0 &gt; −5</code>).</li><li><strong>Decimals (Trailing-Zero Trick):</strong> Align decimal points vertically and pad trailing zeros so lengths match: <code>0.7 = 0.70 &gt; 0.68</code>.</li><li><strong>Fractions (Butterfly Cross-Multiply Trick):</strong> For positive denominators <code>b, d &gt; 0</code>, <code>a/b &gt; c/d</code> iff <code>a × d &gt; b × c</code>. Example: <code>2/3</code> vs <code>3/5</code> → compare <code>2×5 = 10</code> vs <code>3×3 = 9</code> → <code>2/3 &gt; 3/5</code>.</li><li><strong>Ascending vs. Descending:</strong> <em>Ascending</em> runs smallest → largest (left to right on the number line); <em>Descending</em> runs largest → smallest (right to left).</li></ul>",
              "keyRules": [
                "Number further right on the number line is ALWAYS greater.",
                "Same positive denominator: larger numerator is larger (5/8 > 3/8). Same positive numerator: SMALLER denominator is larger (3/7 > 3/11).",
                "Trailing zeros to the right of a decimal do not change its value (0.7 = 0.70 = 0.700), making comparison instant.",
                "Cross-multiplication preserves inequality direction ONLY when both denominators are POSITIVE."
              ],
              "tricksAndTips": [
                "Positive-Denominator Butterfly Check: Before cross-multiplying a/b vs c/d, move any minus sign to the numerator (e.g., rewrite 2/(−3) as −2/3) so denominators stay positive!",
                "Memorize benchmark decimals for fast ordering: 1/2 = 0.5, 1/3 ≈ 0.333, 1/4 = 0.25, 1/5 = 0.2, 1/6 ≈ 0.167, 1/7 ≈ 0.143, 1/8 = 0.125, 1/9 ≈ 0.111.",
                "Constant-Gap Fraction Shortcut: For proper fractions (numerator < denominator) where (den − num) is equal (e.g., 3/4, 5/6, 9/10), the fraction with LARGER numbers is closer to 1 and therefore LARGER (3/4 < 5/6 < 9/10)!"
              ],
              "gmatTraps": [
                "Cross-multiplying in algebra when a denominator contains a variable (like 1/x > 2): if x can be negative, multiplying by x flips the inequality!",
                "Thinking 0.68 > 0.7 because '68 > 7'—always pad trailing zeros (0.68 vs 0.70) first!",
                "Reversing negative order: −4/5 (−0.80) is SMALLER than −3/4 (−0.75), even though 4/5 > 3/4.",
                "Reading 'descending' as ascending or forgetting which direction 'in decreasing order' goes."
              ],
              "tables": [
                {
                  "title": "Benchmark Fraction-to-Decimal Speed Table",
                  "headers": [
                    "Fraction",
                    "Decimal",
                    "Percent",
                    "Fraction",
                    "Decimal",
                    "Percent"
                  ],
                  "rows": [
                    [
                      "1/2",
                      "0.5",
                      "50%",
                      "1/7",
                      "0.1428...",
                      "≈ 14.3%"
                    ],
                    [
                      "1/3",
                      "0.333...",
                      "33.3̅%",
                      "1/8",
                      "0.125",
                      "12.5%"
                    ],
                    [
                      "1/4",
                      "0.25",
                      "25%",
                      "3/8",
                      "0.375",
                      "37.5%"
                    ],
                    [
                      "1/5",
                      "0.2",
                      "20%",
                      "5/8",
                      "0.625",
                      "62.5%"
                    ],
                    [
                      "1/6",
                      "0.166...",
                      "16.6̅%",
                      "1/9",
                      "0.111...",
                      "11.1̅%"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Comparing Positive & Negative Fractions with Butterfly Trick",
                  "steps": [
                    "Compare (a) 2/3 vs. 3/5, and (b) −2/3 vs. −5/8.",
                    "(a) Both denominators are positive (3, 5). Cross-multiply upward: 2 × 5 = 10 (left) vs. 3 × 3 = 9 (right). Since 10 > 9, 2/3 > 3/5.",
                    "(b) Keep negative signs on numerators: (−2)/3 vs. (−5)/8. Cross-multiply with positive denominators 3 and 8:",
                    "Left = (−2) × 8 = −16; Right = (−5) × 3 = −15. Since −16 < −15, −2/3 < −5/8."
                  ],
                  "answer": "(a) 2/3 > 3/5 | (b) −2/3 < −5/8"
                },
                {
                  "title": "Ordering a Mixed Set in Ascending & Descending Order",
                  "steps": [
                    "Order {−0.75, −4/5, 0, 0.6, 5/8}.",
                    "Convert fractions to padded 3-place decimals: −4/5 = −0.800, −0.75 = −0.750, 0 = 0.000, 0.6 = 0.600, 5/8 = 0.625.",
                    "Compare from left to right on the number line: −0.800 < −0.750 < 0 < 0.600 < 0.625."
                  ],
                  "answer": "Ascending: −4/5, −0.75, 0, 0.6, 5/8 | Descending: 5/8, 0.6, 0, −0.75, −4/5"
                }
              ]
            },
            {
              "id": "l1-absolute-value",
              "noteAnchor": "note-l1-absolute-value",
              "title": "Absolute Value & Distance Between Numbers",
              "tags": [
                "Absolute Value",
                "Distance",
                "GMAT Algebra Traps"
              ],
              "summary": "Interpret |x| as distance from 0 and |a − b| as distance between a and b, evaluate nested bars accurately, and avoid the classic −|−x| and √(x²) = |x| GMAT traps.",
              "shortNote": "|x| = distance from 0 ≥ 0 always. Algebraic definition: |x| = x if x ≥ 0, and |x| = −x if x < 0. • Distance between a and b = |a − b| = |b − a|. • GMAT Traps: −|−9| = −9 (outside minus stays negative!) and √(x²) = |x| (NOT x!).",
              "explanationHtml": "<p>The <strong>absolute value</strong> of a number <code>x</code>, written <code>|x|</code>, is its <strong>distance from 0</strong> on the number line—ignoring direction. Because distance is never negative, <code>|x| ≥ 0</code> for every real number.</p><ul><li><strong>Piecewise Definition:</strong> <code>|x| = x</code> when <code>x ≥ 0</code>, and <code>|x| = −x</code> when <code>x &lt; 0</code> (for example, if <code>x = −5</code>, then <code>−x = −(−5) = +5</code>).</li><li><strong>Distance Between Two Numbers:</strong> The distance between <code>a</code> and <code>b</code> on the number line is <code>|a − b|</code> (equivalently <code>|b − a|</code>). For instance, temperature changing from <code>10°C</code> to <code>−4°C</code> covers <code>|−4 − 10| = 14°C</code>.</li><li><strong>Grouping Priority:</strong> Treat <code>| |</code> bars like brackets in BODMAS—compute everything inside FIRST, then strip any inner negative sign, and finally apply anything outside the bars.</li></ul>",
              "keyRules": [
                "|x| ≥ 0 for all real x; |x| = 0 if and only if x = 0.",
                "Distance between a and b = |a − b| = |b − a|; exact Midpoint between a and b = (a + b) / 2.",
                "Symmetric Center-Radius Form: |x − c| = d means x = c ± d; |x − c| < r means c − r < x < c + r; |x − c| > r means x < c − r or x > c + r.",
                "√(x²) = |x| for ALL real x (NOT x!). By contrast, (√x)² = x requires x ≥ 0."
              ],
              "tricksAndTips": [
                "Number-Line Translation: When you see |x − 3| < 5, read it visually as 'x is strictly less than 5 units away from +3' → −2 < x < 8 in two seconds!",
                "When you see |x + 4| = 7, rewrite as |x − (−4)| = 7: 'x is 7 units from −4' → −11 or +3.",
                "Multiplicative property: |a × b| = |a| × |b| and |a/b| = |a|/|b| (b ≠ 0), while Triangle Inequality gives |a + b| ≤ |a| + |b|."
              ],
              "gmatTraps": [
                "Outside Negative Trap: −|−9| = −(9) = −9, and −|6| = −6! The negative sign outside the bars is applied AFTER taking the absolute value.",
                "√(x²) = |x| Trap: If x = −5, √((−5)²) = √25 = +5 = |−5|, NOT −5! Whenever a GMAT problem writes √(x²) = −x, it is telling you x ≤ 0.",
                "|x| = x Trap in DS: |x| = x means x ≥ 0 (including x = 0!), NOT strictly x > 0!"
              ],
              "tables": [
                {
                  "title": "Evaluating Absolute Value Expressions Step-by-Step",
                  "headers": [
                    "Expression",
                    "Step 1 (Inside)",
                    "Step 2 (Apply | |)",
                    "Step 3 (Outside Sign)",
                    "Final Answer"
                  ],
                  "rows": [
                    [
                      "|3 − 8|",
                      "3 − 8 = −5",
                      "|−5| = 5",
                      "—",
                      "5"
                    ],
                    [
                      "|−4 + 1|",
                      "−4 + 1 = −3",
                      "|−3| = 3",
                      "—",
                      "3"
                    ],
                    [
                      "−|6|",
                      "6",
                      "|6| = 6",
                      "−(6)",
                      "−6"
                    ],
                    [
                      "−|−9|",
                      "−9",
                      "|−9| = 9",
                      "−(9)",
                      "−9"
                    ],
                    [
                      "√((−7)²)",
                      "(−7)² = 49",
                      "√49 = 7 (= |−7|)",
                      "—",
                      "7"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Outside Negative & Nested Absolute Value Simplification",
                  "steps": [
                    "Evaluate −|3 − 11| + |−4 + 1| − |−2|.",
                    "Simplify inside each pair of bars first: 3 − 11 = −8, −4 + 1 = −3, and −2.",
                    "Evaluate each absolute value: |−8| = 8, |−3| = 3, |−2| = 2.",
                    "Apply the signs outside the bars: −(8) + 3 − 2 = −7."
                  ],
                  "answer": "−7"
                },
                {
                  "title": "GMAT Distance & √(x²) = −x Trap",
                  "steps": [
                    "If |x − 3| = 5 and √(x²) = −x, find the value of x.",
                    "|x − 3| = 5 means distance from 3 is 5 → x = 3 + 5 = 8 or x = 3 − 5 = −2.",
                    "Remember √(x²) = |x|, so the second equation says |x| = −x, which holds iff x ≤ 0.",
                    "Between 8 and −2, only x = −2 satisfies x ≤ 0."
                  ],
                  "answer": "x = −2"
                }
              ]
            }
          ]
        },
        {
          "id": 2,
          "title": "Types of Numbers",
          "badge": "Classification",
          "priorityTag": "Core Concept",
          "overview": "Master the complete Real Number System hierarchy plus every high-frequency GMAT number classification: positive/negative/non-negative integers, even/odd parity, primes/composites, co-primes, consecutive patterns, and terminating vs. repeating decimals.",
          "shortSummary": [
            "Hierarchy: ℕ (1,2,3..) ⊂ W (0,1,2..) ⊂ ℤ (..−1,0,1..) ⊂ ℚ (p/q) ⊂ ℝ; Irrationals (ℝ \\ ℚ) sit disjoint from ℚ; √−1 = i & 1/0 are NOT real.",
            "'Non-negative integer' means x ≥ 0 (includes 0!); 'number' ≠ 'integer' (fractions/decimals allowed unless 'integer' is stated).",
            "Parity: 0 is EVEN; E±E=E, O±O=E, E±O=O; product is odd iff ALL factors are odd; non-integers have NO parity.",
            "Primes: 25 primes in 1–100; 1 is NEITHER prime nor composite; 2 is ONLY even prime; 4 smallest composite, 9 smallest odd composite; beware 51, 57, 87, 91.",
            "Co-prime means HCF = 1 (e.g., 8 & 15, consecutive integers); consecutive evens AND consecutive odds BOTH use x, x+2, x+4.",
            "Reduce p/q first: terminates iff denominator = 2^m × 5^n; repeating conversion: 0.2̅7̅ = 27/99 = 3/11, 0.16̅ = (16−1)/90 = 1/6."
          ],
          "masteryTargets": [
            "Given any number, identify all the number categories it belongs to"
          ],
          "topics": [
            {
              "id": "l2-number-system",
              "noteAnchor": "note-l2-number-system",
              "title": "Complete Number System (ℕ, W, ℤ, ℚ, ℝ \\ ℚ, ℝ)",
              "tags": [
                "Number System",
                "Classification",
                "Venn Hierarchy"
              ],
              "summary": "Classify any number across Natural, Whole, Integer, Rational, Irrational, and Real sets, and recognize what sits outside the Real numbers (√−1 = i and 1/0).",
              "shortNote": "Nested inside → out: ℕ ⊂ W ⊂ ℤ ⊂ ℚ ⊂ ℝ (every inner member belongs to every outer ring). • Irrational (ℝ \\ ℚ) is completely separate from ℚ; Real (ℝ) = Rational (ℚ) ∪ Irrational (ℝ \\ ℚ). • NOT Real: √−1 = i (imaginary), √−4 = 2i, 1/0 (undefined), ∞.",
              "explanationHtml": "<p>The <strong>Real Number System (ℝ)</strong> organizes every point on the number line into two disjoint branches—<strong>Rational Numbers (ℚ)</strong> and <strong>Irrational Numbers (ℝ \\ ℚ)</strong>—with nested integer subsets inside ℚ:</p><ul><li><strong>Natural Numbers (ℕ):</strong> Counting numbers <code>1, 2, 3, 4, ...</code></li><li><strong>Whole Numbers (W):</strong> Natural numbers plus <code>0</code>: <code>0, 1, 2, 3, ...</code></li><li><strong>Integers (ℤ):</strong> Whole numbers plus negatives: <code>..., −3, −2, −1, 0, 1, ...</code></li><li><strong>Rational Numbers (ℚ):</strong> Any ratio <code>p/q</code> (<code>p, q ∈ ℤ, q ≠ 0</code>)—includes all integers, fractions like <code>3/5</code>, terminating decimals like <code>1.375</code>, and repeating decimals like <code>21.6̅</code> and <code>3.56̅</code>.</li><li><strong>Irrational Numbers (ℝ \\ ℚ):</strong> Non-terminating, non-repeating decimals like <code>√2, π, √72, √(8/23)</code>.</li><li><strong>Real Numbers (ℝ):</strong> All Rational + All Irrational numbers combined (completing the entire number line with zero gaps).</li></ul><p><strong>What is NOT Real?</strong> Because squaring any real number gives a value <code>≥ 0</code>, square roots of negative numbers such as <code>√−1 = i</code> or <code>√−4 = 2i</code> are <em>imaginary/complex</em> (not real). Undefined forms like <code>1/0</code> and <code>∞</code> are also not real numbers.</p>",
              "keyRules": [
                "Golden Inclusion Rule: Any number inside an inner box automatically belongs to EVERY surrounding outer box (e.g., 72 ∈ ℕ, W, ℤ, ℚ, and ℝ).",
                "Rational (ℚ) and Irrational (ℝ \\ ℚ) share ZERO overlap—every real number is strictly one or the other.",
                "Every integer n is rational because n = n/1 (including 0 = 0/1 and −22 = −22/1).",
                "GMAT Quant assumes ALL numbers and variables are Real (ℝ) unless explicitly stated otherwise; √(negative) has no real value."
              ],
              "tricksAndTips": [
                "Always SIMPLIFY an expression before classifying it! √16 looks like a radical, but √16 = 4 ∈ ℕ, W, ℤ, ℚ, ℝ; √(8/2) = √4 = 2 ∈ ℕ; 6/2 = 3 ∈ ℕ.",
                "Use the 3-step classification checklist: (1) Is it Real (not √−k or k/0)? (2) Can it simplify to p/q (or is decimal terminating/repeating)? (3) Does it have no fractional part left (ℤ → check ≥ 0 for W → check ≥ 1 for ℕ)?"
              ],
              "gmatTraps": [
                "Thinking 0 is a Natural number—0 is Whole, Integer, Rational, and Real, NOT Natural.",
                "Classifying √(8/23) or √72 as rational because 8/23 is a fraction or 72 is an integer: √72 = 6√2 and √(8/23) do NOT simplify to integers/fractions, so both are IRRATIONAL!",
                "Classifying √9 or 22/7 as irrational: √9 = 3 (Natural/Integer/Rational) and 22/7 is a fraction p/q (Rational)."
              ],
              "tables": [
                {
                  "title": "Complete Real Number System Comparison Table",
                  "headers": [
                    "Category",
                    "Symbol",
                    "Includes",
                    "Classic Examples",
                    "Smallest / Largest"
                  ],
                  "rows": [
                    [
                      "Natural Numbers",
                      "ℕ",
                      "Counting integers starting at 1",
                      "1, 2, 3, 4, 72, 431",
                      "Smallest: 1 | Largest: None (∞)"
                    ],
                    [
                      "Whole Numbers",
                      "W",
                      "All Natural numbers + 0",
                      "0, 1, 2, 3, 72, 431",
                      "Smallest: 0 | Largest: None (∞)"
                    ],
                    [
                      "Integers",
                      "ℤ",
                      "Whole numbers + negative whole numbers",
                      "−562, −22, −3, −2, −1, 0, 1",
                      "No smallest (−∞) or largest (+∞)"
                    ],
                    [
                      "Rational Numbers",
                      "ℚ",
                      "Integers + fractions + terminating/repeating decimals (p/q, q ≠ 0)",
                      "1/2, 3/4, 3/5, −5, 1.375, 21.6̅, 3.56̅",
                      "Dense (no next/smallest)"
                    ],
                    [
                      "Irrational Numbers",
                      "ℝ \\ ℚ",
                      "Non-terminating, non-repeating decimals",
                      "√2, π, √72, √(8/23), e",
                      "Dense (disjoint from ℚ)"
                    ],
                    [
                      "Real Numbers",
                      "ℝ",
                      "All Rational + All Irrational numbers combined",
                      "Every point on the number line",
                      "Complete (−∞ to +∞)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Complete Multi-Category Classification Drill",
                  "steps": [
                    "Classify each number into ALL applicable sets from {ℕ, W, ℤ, ℚ, ℝ \\ ℚ, ℝ}: (a) 0, (b) −22, (c) √16, (d) √72, (e) 3.56̅, (f) √−9.",
                    "(a) 0: Not Natural, starts at Whole → W, ℤ, ℚ, ℝ.",
                    "(b) −22: Negative whole number → ℤ, ℚ, ℝ.",
                    "(c) √16 = 4: Simplifies to a counting number → ℕ, W, ℤ, ℚ, ℝ.",
                    "(d) √72 = 6√2: √2 is irrational → ℝ \\ ℚ, ℝ.",
                    "(e) 3.56̅: Repeating decimal (3 + 51/90 = 107/30) → ℚ, ℝ.",
                    "(f) √−9 = 3i: Negative under even root → Not Real (Imaginary)."
                  ],
                  "answer": "0: W,ℤ,ℚ,ℝ | −22: ℤ,ℚ,ℝ | √16: ℕ,W,ℤ,ℚ,ℝ | √72: Irrational,ℝ | 3.56̅: ℚ,ℝ | √−9: Not Real"
                },
                {
                  "title": "Always / Sometimes / Never Subset Check",
                  "steps": [
                    "Check: (1) Every integer is rational. (2) Every whole number is natural. (3) Some irrational numbers are integers.",
                    "(1) TRUE ALWAYS: any integer k = k/1 ∈ ℚ.",
                    "(2) SOMETIMES TRUE (false for 0): 0 ∈ W but 0 ∉ ℕ.",
                    "(3) NEVER TRUE: every integer is rational, and ℚ and ℝ \\ ℚ are disjoint."
                  ],
                  "answer": "(1) Always True | (2) False (counterexample: 0) | (3) Never True"
                }
              ]
            },
            {
              "id": "l2-pos-neg-integers",
              "noteAnchor": "note-l2-pos-neg-integers",
              "title": "Positive & Negative Integers (and GMAT Wording Traps)",
              "tags": [
                "Integers",
                "Non-Negative",
                "DS Wording"
              ],
              "summary": "Master positive integers (ℤ⁺), negative integers (ℤ⁻), neutral 0, and the critical GMAT distinctions between 'positive' vs. 'non-negative' and 'number' vs. 'integer'.",
              "shortNote": "ℤ = ℤ⁻ ∪ {0} ∪ ℤ⁺. 0 is an integer that is NEITHER positive NOR negative. • CRITICAL GMAT Wording: 'Positive' means > 0 (excludes 0); 'Non-negative' means ≥ 0 (INCLUDES 0!). • 'Positive number' allows 0.5, 3/4, π; only 'positive integer' restricts to {1, 2, 3, ...}.",
              "explanationHtml": "<p>The complete set of integers (<code>ℤ</code>) splits cleanly into three mutually exclusive parts:</p><ul><li><strong>Positive Integers (ℤ⁺):</strong> <code>{1, 2, 3, 4, ...}</code> (identical to Natural numbers <code>ℕ</code>). Smallest is <code>1</code>.</li><li><strong>Zero (0):</strong> The neutral integer at the origin—neither positive nor negative.</li><li><strong>Negative Integers (ℤ⁻):</strong> <code>{..., −4, −3, −2, −1}</code>. Largest negative integer is <code>−1</code>; there is no smallest.</li></ul><p><strong>Critical GMAT Distinctions:</strong></p><ul><li><strong>'Positive' (&gt; 0) vs. 'Non-negative' (≥ 0):</strong> 'Non-negative integer' includes <code>0</code> (<code>0, 1, 2, ...</code>). Similarly, 'non-positive integer' means <code>≤ 0</code> (<code>0, −1, −2, ...</code>).</li><li><strong>'Number' vs. 'Integer':</strong> In GMAT Quant, 'x is a positive number' means ANY real number <code>x &gt; 0</code> (including <code>0.25</code>, <code>3/4</code>, or <code>√2</code>), NEVER assume <code>x</code> is an integer unless explicitly stated!</li></ul>",
              "keyRules": [
                "Positive integers = {1, 2, 3, ...}; Non-negative integers = {0, 1, 2, 3, ...}.",
                "Negative integers = {..., −3, −2, −1}; Non-positive integers = {..., −2, −1, 0}.",
                "The smallest positive integer is 1; the largest negative integer is −1; the smallest non-negative integer is 0.",
                "Every integer a has a unique opposite (additive inverse) −a such that a + (−a) = 0."
              ],
              "tricksAndTips": [
                "Underline two words on every GMAT question stem: 'integer' and 'positive/non-negative'. Missing either word changes the entire solution set!",
                "When a Data Sufficiency statement says 'x is non-negative', IMMEDIATELY test x = 0 first—it often breaks claims like x² > 0 or xy > 0!"
              ],
              "gmatTraps": [
                "Assuming 'x > 0' means x ≥ 1: x could be 0.01 or 1/2 (non-integer)!",
                "Excluding 0 from 'non-negative integers' or 'non-positive integers' (both include 0!).",
                "Assuming 0 is positive or negative—0 has NO sign (+0 = −0 = 0)."
              ],
              "tables": [
                {
                  "title": "GMAT Sign & Wording Reference Table",
                  "headers": [
                    "Phrase in GMAT Prompt",
                    "Inequality / Set",
                    "Includes 0?",
                    "Allows 2.5 or 1/2?"
                  ],
                  "rows": [
                    [
                      "Positive integer",
                      "x ∈ {1, 2, 3, ...}",
                      "No ❌",
                      "No ❌"
                    ],
                    [
                      "Non-negative integer",
                      "x ∈ {0, 1, 2, 3, ...}",
                      "Yes ✅",
                      "No ❌"
                    ],
                    [
                      "Negative integer",
                      "x ∈ {−1, −2, −3, ...}",
                      "No ❌",
                      "No ❌"
                    ],
                    [
                      "Non-positive integer",
                      "x ∈ {0, −1, −2, ...}",
                      "Yes ✅",
                      "No ❌"
                    ],
                    [
                      "Positive number",
                      "x > 0 (all real > 0)",
                      "No ❌",
                      "Yes ✅"
                    ],
                    [
                      "Non-negative number",
                      "x ≥ 0 (all real ≥ 0)",
                      "Yes ✅",
                      "Yes ✅"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Non-Negative Integer Trap in Data Sufficiency",
                  "steps": [
                    "Question: If n is a non-negative integer and n < 4, is n³ > 0?",
                    "Because 'non-negative integer' means n ≥ 0, the allowed values are {0, 1, 2, 3}.",
                    "Test n = 1: 1³ = 1 > 0 (Yes). Test n = 0: 0³ = 0, which is NOT > 0 (No!).",
                    "Because 0 is allowed, n³ > 0 is NOT guaranteed."
                  ],
                  "answer": "Not guaranteed (counterexample: n = 0)"
                },
                {
                  "title": "Integer vs. Number in −2 < x ≤ 1",
                  "steps": [
                    "Count the solutions to −2 < x ≤ 1 if (a) x is an integer, vs. (b) x is a real number.",
                    "(a) Integer: {−1, 0, 1} → exactly 3 integers (sum = 0).",
                    "(b) Real number: infinitely many values (e.g., −1.9, −0.5, √0.5, 0.999, 1)."
                  ],
                  "answer": "(a) 3 integers {−1, 0, 1} | (b) Infinitely many numbers"
                }
              ]
            },
            {
              "id": "l2-even-odd",
              "noteAnchor": "note-l2-even-odd",
              "title": "Even & Odd Numbers (Parity Rules)",
              "tags": [
                "Parity",
                "Even & Odd",
                "Data Sufficiency"
              ],
              "summary": "Apply integer parity rules for +, −, ×, exponents, and division traps, remembering that 0 is even, negative integers have parity, and non-integers have NO parity.",
              "shortNote": "Even = 2n (ends in 0,2,4,6,8); Odd = 2n + 1 (ends in 1,3,5,7,9). 0 IS EVEN; negatives have parity; fractions/decimals do NOT. • E ± E = E, O ± O = E, E ± O = O (a + b and a − b ALWAYS share the same parity!). • Product is odd IFF every integer factor is odd. Division trap: E ÷ E can be even, odd, OR a fraction!",
              "explanationHtml": "<p><strong>Parity</strong> applies strictly to <strong>integers</strong>:</p><ul><li><strong>Even integers (2n):</strong> Divisible by <code>2</code> with remainder <code>0</code> (last digit <code>0, 2, 4, 6, 8</code>), including <code>0</code> and negative even integers (<code>..., −4, −2, 0, 2, 4, ...</code>).</li><li><strong>Odd integers (2n + 1):</strong> Leave remainder <code>1</code> (or <code>−1</code>) when divided by <code>2</code> (last digit <code>1, 3, 5, 7, 9</code>), including negatives (<code>..., −3, −1, 1, 3, ...</code>).</li><li><strong>No Parity for Non-Integers:</strong> Numbers like <code>2.4</code>, <code>1/2</code>, or <code>π</code> are <em>neither even nor odd</em>.</li></ul><p>Because integers alternate even, odd, even, odd on the number line, parity arithmetic lets you predict whether an expression is even or odd in seconds without plugging huge numbers.</p>",
              "keyRules": [
                "Zero (0) is an EVEN integer (0 = 2 × 0, and sits between −1 and +1).",
                "Addition & Subtraction share identical rules: Same parity (E ± E or O ± O) → Even; Opposite parity (E ± O) → Odd.",
                "Multiplication: Any even integer factor makes the entire integer product even; a product of integers is odd IFF ALL factors are odd.",
                "Positive integer powers preserve parity: n^k has the same parity as n for any integer k ≥ 1 (trap: n⁰ = 1 is ALWAYS odd, even when n is even!).",
                "Only integers have parity: if x is not constrained to integers, x = 1/2 and y = 4 give xy = 2 (even) even though 1/2 is neither even nor odd!"
              ],
              "tricksAndTips": [
                "Sum/Difference Twin Trick: For any integers a and b, (a + b) and (a − b) ALWAYS have the exact same parity! Notice (a + b) − (a − b) = 2b is always even.",
                "In GMAT algebraic expressions, drop even coefficients and positive powers: 4x + 6y is always even (for integer x, y); 3a² + 5b behaves just like a + b in parity!",
                "Quickly test parity DS statements with small integers (0, 1, 2, −1) AND check whether non-integers are permitted."
              ],
              "gmatTraps": [
                "Division Trap: Even ÷ Even can be Even (8÷2 = 4), Odd (6÷2 = 3), OR Non-Integer (6÷4 = 1.5)! Never deduce parity from division without proving the quotient is an integer.",
                "Exponent Zero Trap: If n is even, n^k is even ONLY for k ≥ 1; for k = 0, n⁰ = 1 (ODD!).",
                "Missing 'integer' constraint: If 'ab is even', a or b need not be even if fractions are allowed (e.g., 4 × 1/2 = 2)."
              ],
              "tables": [
                {
                  "title": "Parity Arithmetic Cheat Sheet (for Integers)",
                  "headers": [
                    "Operation",
                    "Even & Even",
                    "Odd & Odd",
                    "Even & Odd"
                  ],
                  "rows": [
                    [
                      "Addition (+)",
                      "Even (4 + 6 = 10)",
                      "Even (3 + 5 = 8)",
                      "Odd (4 + 5 = 9)"
                    ],
                    [
                      "Subtraction (−)",
                      "Even (8 − 2 = 6)",
                      "Even (9 − 3 = 6)",
                      "Odd (7 − 4 = 3)"
                    ],
                    [
                      "Multiplication (×)",
                      "Even (2 × 6 = 12)",
                      "Odd (3 × 5 = 15)",
                      "Even (4 × 3 = 12)"
                    ],
                    [
                      "Division (÷)",
                      "Even, Odd, or Non-Int (8/2=4, 6/2=3, 6/4=1.5)",
                      "Odd or Non-Int (15/3=5, 5/3)",
                      "Even or Non-Int (6/3=2, 4/3); O/E is NEVER integer!"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Predicting Parity of Polynomials",
                  "steps": [
                    "If a is an odd integer and b is an even integer, is 3a² + 5ab + b³ + 2 even or odd?",
                    "a is odd → a² is odd → 3 × (odd) = Odd.",
                    "b is even → 5ab is Even (contains an even factor b), and b³ is Even, and 2 is Even.",
                    "Sum: Odd + Even + Even + Even = Odd."
                  ],
                  "answer": "Odd"
                },
                {
                  "title": "GMAT Parity Data Sufficiency Trap",
                  "steps": [
                    "Question: If x is an integer, is x even? (1) x² + x is even. (2) 3x + 1 is odd.",
                    "Evaluate (1): Factor x² + x = x(x + 1), the product of two consecutive integers. One is always even and one is odd, so x(x + 1) is ALWAYS even whether x is even or odd → Insufficient!",
                    "Evaluate (2): 3x + 1 = Odd → 3x = Odd − 1 = Even. Since 3 is odd and x is an integer, x MUST be Even → Sufficient!"
                  ],
                  "answer": "Statement (2) ALONE is sufficient (Choice B)"
                }
              ]
            },
            {
              "id": "l2-prime-composite",
              "noteAnchor": "note-l2-prime-composite",
              "title": "Prime & Composite Numbers",
              "tags": [
                "Primes",
                "Composite",
                "Fake Primes",
                "6k ± 1"
              ],
              "summary": "Identify prime vs. composite numbers, know why 1 is neither and 2 is the only even prime, memorize the 25 primes up to 100, spot fake primes (51, 57, 87, 91), and test primality up to √n.",
              "shortNote": "Prime = natural > 1 with exactly 2 distinct factors (1 & itself). Composite = natural > 1 with > 2 factors. • 1 is NEITHER (only 1 factor); 2 is smallest & ONLY even prime; 4 is smallest composite; 9 is smallest odd composite. • 25 primes in 1–100 (decade counts: 4,4,2,2,3,2,2,3,2,1). Fake primes: 51=3×17, 57=3×19, 87=3×29, 91=7×13. • All primes > 3 have form 6k ± 1; to test if n is prime, check prime divisors p ≤ √n.",
              "explanationHtml": "<p>Every natural number greater than <code>1</code> is either <strong>prime</strong> or <strong>composite</strong>:</p><ul><li><strong>Prime Numbers:</strong> Have <strong>exactly 2 distinct positive factors</strong>: <code>1</code> and the number itself (<code>2, 3, 5, 7, 11, 13, 17, 19, 23, ...</code>).</li><li><strong>Composite Numbers:</strong> Have <strong>more than 2 positive factors</strong> (<code>4, 6, 8, 9, 10, 12, ...</code>)—built by multiplying primes together.</li><li><strong>Why 1 Is NEITHER Prime Nor Composite:</strong> <code>1</code> has only <em>one</em> positive factor (<code>1</code> itself), failing both definitions. Allowing <code>1</code> to be prime would destroy unique prime factorization (<code>6 = 2×3 = 1×2×3 = 1×1×2×3</code>).</li><li><strong>Why 2 Is the ONLY Even Prime:</strong> Every even integer <code>n &gt; 2</code> is divisible by <code>2</code>, giving it at least 3 factors (<code>1, 2, n</code>).</li><li><strong>6k ± 1 Insight:</strong> Every prime greater than <code>3</code> is <code>1</code> more or <code>1</code> less than a multiple of <code>6</code> (since <code>6k, 6k+2, 6k+4</code> divide by 2 and <code>6k+3</code> divides by 3). Note the converse is false: <code>25</code> and <code>35</code> are <code>6k ± 1</code> yet composite.</li></ul>",
              "keyRules": [
                "1 and 0 (and negative integers) are NEITHER prime nor composite.",
                "2 is the smallest prime AND the only even prime number.",
                "4 is the smallest composite number (1, 2, 4); 9 is the smallest ODD composite number (1, 3, 9).",
                "There are exactly 25 primes from 1 to 100 (and 74 composite numbers, plus 1 which is neither).",
                "Primality Test: n > 1 is prime iff no prime p ≤ √n divides n.",
                "Twin Primes & Prime Triplet: Twin primes are prime pairs differing by 2—(3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43). (3, 5, 7) is the ONLY prime triplet!",
                "Perfect Square Units-Digit Filter: No integer perfect square can EVER end in 2, 3, 7, or 8 (only 0, 1, 4, 5, 6, 9)."
              ],
              "tricksAndTips": [
                "Prime-Parity GMAT Super-Trick: Every prime EXCEPT 2 is odd! Therefore, if the sum or difference of two primes is ODD (e.g., p + q = 43), ONE of the primes MUST be 2!",
                "Memorize the 1–100 decade counts: 4, 4, 2, 2, 3, 2, 2, 3, 2, 1 (total = 25). Notice 91–100 has ONLY ONE prime: 97!",
                "To check primality of any 2- or 3-digit integer under 200, you only need to test divisibility by 2, 3, 5, 7, 11, and 13 (since 17² = 289 > 200)."
              ],
              "gmatTraps": [
                "Fake Primes Trap: 51 (3 × 17), 57 (3 × 19), 87 (3 × 29), and 91 (7 × 13) look prime at a glance—ALWAYS test 3 (digit sum) and 7 first! Also beware 119 (7 × 17), 121 (11²), and 143 (11 × 13).",
                "Thinking 1 is prime or 9 is the smallest composite number (4 is smallest composite; 9 is smallest ODD composite!).",
                "Assuming 6k ± 1 guarantees primality (e.g., 6(4) + 1 = 25 = 5² is composite)."
              ],
              "tables": [
                {
                  "title": "Prime vs. Composite Side-by-Side",
                  "headers": [
                    "Feature",
                    "Prime Numbers",
                    "Composite Numbers"
                  ],
                  "rows": [
                    [
                      "Positive Factors",
                      "Exactly 2 distinct (1 and itself)",
                      "3 or more factors"
                    ],
                    [
                      "Smallest Number",
                      "2 (only even prime)",
                      "4 (smallest odd composite is 9)"
                    ],
                    [
                      "Count in 1–100",
                      "25 primes",
                      "74 composites (1 is neither)"
                    ],
                    [
                      "Examples",
                      "2, 3, 5, 7, 11, 13, 17, 19, 23, 97",
                      "4, 6, 8, 9, 10, 12, 51, 57, 87, 91"
                    ]
                  ]
                },
                {
                  "title": "All 25 Prime Numbers Between 1 and 100 (Pattern: 4-4-2-2-3-2-2-3-2-1)",
                  "headers": [
                    "Decade",
                    "Primes",
                    "Count",
                    "Watch-Out Composites"
                  ],
                  "rows": [
                    [
                      "1 – 20",
                      "2, 3, 5, 7 | 11, 13, 17, 19",
                      "4 + 4 = 8",
                      "1 (neither), 9 (3²), 15 (3×5)"
                    ],
                    [
                      "21 – 40",
                      "23, 29 | 31, 37",
                      "2 + 2 = 4",
                      "21 (3×7), 27 (3³), 33 (3×11), 39 (3×13)"
                    ],
                    [
                      "41 – 60",
                      "41, 43, 47 | 53, 59",
                      "3 + 2 = 5",
                      "49 (7²), 51 (3×17), 57 (3×19)"
                    ],
                    [
                      "61 – 80",
                      "61, 67 | 71, 73, 79",
                      "2 + 3 = 5",
                      "63 (7×9), 69 (3×23), 77 (7×11)"
                    ],
                    [
                      "81 – 100",
                      "83, 89 | 97",
                      "2 + 1 = 3",
                      "81 (9²), 87 (3×29), 91 (7×13), 93 (3×31)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Testing Primality Up to √n (91 vs. 137)",
                  "steps": [
                    "Check 91: √91 ≈ 9.5, so test primes ≤ 9 (2, 3, 5, 7). 91 fails 2, 3, 5, then 91 ÷ 7 = 13 → 91 = 7 × 13 (Composite!).",
                    "Check 137: √137 ≈ 11.7, so test primes ≤ 11 (2, 3, 5, 7, 11).",
                    "2: odd ❌ | 3: 1+3+7=11 ❌ | 5: ends in 7 ❌ | 7: 137 = 140 − 3 ❌ | 11: (1+7) − 3 = 5 ❌.",
                    "None divide 137 → 137 is PRIME."
                  ],
                  "answer": "91 is Composite (7 × 13) | 137 is Prime"
                },
                {
                  "title": "GMAT Prime + Parity Trap",
                  "steps": [
                    "If p and q are prime numbers such that p + q = 43, find the value of pq.",
                    "Every prime other than 2 is odd. Two odd numbers always add to an EVEN sum.",
                    "Since 43 is ODD, one of p or q MUST be the only even prime, 2.",
                    "Let p = 2 → q = 43 − 2 = 41 (which is prime!). Product pq = 2 × 41 = 82."
                  ],
                  "answer": "pq = 82"
                }
              ]
            },
            {
              "id": "l2-coprime",
              "noteAnchor": "note-l2-coprime",
              "title": "Co-Prime (Relatively Prime) Numbers",
              "tags": [
                "Co-Prime",
                "HCF = 1",
                "Twin Primes"
              ],
              "summary": "Understand co-prime pairs (HCF = 1), recognize that composite pairs like (8, 15) can be co-prime, and distinguish primes, co-primes, and twin primes.",
              "shortNote": "Co-prime = two integers whose ONLY positive common factor is 1 (HCF = 1). • Individual numbers do NOT need to be prime: (8, 15) and (4, 9) are co-prime composite pairs! • Always co-prime: any 2 distinct primes, any 2 consecutive integers (n, n+1), and 1 with any integer.",
              "explanationHtml": "<p><strong>Co-prime numbers</strong> (also called <em>relatively prime</em> or <em>mutually prime</em>) are pairs of integers whose Highest Common Factor (HCF / GCD) is <code>1</code>—meaning they share no prime factors at all.</p><ul><li><strong>Three ways to form a co-prime pair:</strong><ol><li>Both prime: <code>(7, 11)</code> — common factor <code>1</code>.</li><li>One prime + one composite: <code>(7, 10)</code> — common factor <code>1</code>.</li><li><strong>Both composite:</strong> <code>(8, 15)</code> (factors of 8: <code>1,2,4,8</code>; factors of 15: <code>1,3,5,15</code>) — common factor <code>1</code> ✅.</li></ol></li><li><strong>Why it matters on GMAT:</strong> A fraction <code>p/q</code> is in lowest reduced terms iff <code>p</code> and <code>q</code> are co-prime; the LCM of two co-prime numbers is simply <code>a × b</code>; and composite divisibility rules REQUIRE splitting into co-prime factors!</li></ul>",
              "keyRules": [
                "Two integers a and b are co-prime iff HCF(a, b) = 1 (they share no common prime factor).",
                "Any two consecutive integers (n, n + 1) are ALWAYS co-prime (e.g., 14 and 15; 99 and 100).",
                "Any two consecutive odd integers (2n + 1, 2n + 3) are ALWAYS co-prime (e.g., 9 and 11).",
                "1 is co-prime with EVERY positive integer (HCF(1, n) = 1).",
                "Two even numbers can NEVER be co-prime because both share at least 2 as a factor."
              ],
              "tricksAndTips": [
                "Fast Co-Prime Check: Instead of listing all factors, factor the smaller number into primes and check whether any of those primes divide the larger number.",
                "Instant LCM: Whenever a and b are co-prime, LCM(a, b) = a × b (e.g., LCM(8, 15) = 120)."
              ],
              "gmatTraps": [
                "Believing co-prime numbers must themselves be prime—FALSE! (8, 15) and (4, 9) are both composite yet co-prime.",
                "Confusing Co-Prime pairs with Twin Primes (two primes differing by 2, like (3, 5), (11, 13), (17, 19)).",
                "Thinking two odd numbers are always co-prime: (9, 15) are both odd yet share factor 3 (HCF = 3, NOT co-prime!)."
              ],
              "tables": [
                {
                  "title": "Prime vs. Co-Prime vs. Twin Primes",
                  "headers": [
                    "Term",
                    "Applies To",
                    "Definition",
                    "Examples"
                  ],
                  "rows": [
                    [
                      "Prime Number",
                      "Single integer > 1",
                      "Has exactly 2 factors: 1 and itself",
                      "2, 7, 13, 29"
                    ],
                    [
                      "Co-Prime Numbers",
                      "Pair of integers",
                      "HCF = 1 (individual numbers can be composite)",
                      "(7, 11), (7, 10), (8, 15), (24, 25)"
                    ],
                    [
                      "Twin Primes",
                      "Pair of primes",
                      "Two prime numbers with a difference of 2",
                      "(3, 5), (5, 7), (11, 13), (17, 19)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Identifying Co-Prime Pairs Quickly",
                  "steps": [
                    "Test which pairs are co-prime: (a) (8, 15), (b) (14, 21), (c) (24, 25), (d) (1, 18).",
                    "(a) 8 = 2³, 15 = 3 × 5 → no shared prime factors → HCF = 1 → Co-prime ✅.",
                    "(b) 14 = 2 × 7, 21 = 3 × 7 → share prime factor 7 → HCF = 7 → NOT co-prime ❌.",
                    "(c) 24 and 25 are consecutive integers → always share only 1 → Co-prime ✅.",
                    "(d) HCF(1, 18) = 1 → Co-prime ✅."
                  ],
                  "answer": "Co-prime pairs: (8, 15), (24, 25), and (1, 18)"
                },
                {
                  "title": "Co-Prime LCM & Fraction Application",
                  "steps": [
                    "Find LCM(8, 15) and check if 8/15 is completely reduced.",
                    "Since 8 = 2³ and 15 = 3 × 5 are co-prime (HCF = 1), 8/15 cannot be reduced further.",
                    "And LCM(8, 15) = (8 × 15) / HCF = 120 / 1 = 120."
                  ],
                  "answer": "8/15 is in lowest form; LCM(8, 15) = 120"
                }
              ]
            },
            {
              "id": "l2-consecutive",
              "noteAnchor": "note-l2-consecutive",
              "title": "Consecutive Numbers & Consecutive Even / Odd Numbers",
              "tags": [
                "Consecutive Integers",
                "Mean = Median",
                "Product Parity"
              ],
              "summary": "Model consecutive integers (n, n+1, n+2) and consecutive even/odd integers (both x, x+2, x+4), use the middle-average trick, and apply consecutive-product divisibility.",
              "shortNote": "Consecutive integers: n, n+1, n+2 (+1 step). Consecutive Even AND Consecutive Odd BOTH jump by +2: x, x+2, x+4! • Middle-Average Trick: Mean = Median! For odd count k, Middle = Sum ÷ k. • Product of 2 consecutive integers is ALWAYS even (div by 2); product of k consecutive integers is ALWAYS divisible by k!",
              "explanationHtml": "<p><strong>Consecutive numbers</strong> follow each other in ascending order without skipping any valid term:</p><ul><li><strong>Consecutive Integers (step +1):</strong> <code>n, n + 1, n + 2, ...</code> (works for negatives and zero too, e.g., <code>−3, −2, −1, 0</code>).</li><li><strong>Consecutive Even Integers (step +2):</strong> <code>x, x + 2, x + 4, ...</code> where <code>x</code> is even (e.g., <code>−4, −2, 0, 2</code>).</li><li><strong>Consecutive Odd Integers (step +2):</strong> <code>x, x + 2, x + 4, ...</code> where <code>x</code> is odd (e.g., <code>−3, −1, 1, 3</code>).</li></ul><p><strong>Why GMAT loves consecutive sets:</strong> Any consecutive sequence is evenly spaced, so its arithmetic mean equals its median! Furthermore, among any <code>k</code> consecutive integers, exactly one is divisible by <code>k</code>, making their product divisible by <code>k!</code> (<code>2</code> consecutive → divisible by <code>2</code>; <code>3</code> consecutive → divisible by <code>6</code>).</p>",
              "keyRules": [
                "Both consecutive EVEN and consecutive ODD integers increase by +2 (use x, x + 2, x + 4 for both!).",
                "For any evenly spaced set (consecutive integers, evens, odds, or multiples), Mean = Median = (First + Last) / 2.",
                "Product of 2 consecutive integers n(n + 1) is ALWAYS even; product of 3 consecutive integers is ALWAYS divisible by 6.",
                "Consecutive integers are ALWAYS co-prime (HCF = 1); consecutive odds are ALWAYS co-prime (HCF = 1); consecutive evens always have HCF = 2."
              ],
              "tricksAndTips": [
                "Odd-Count Average Shortcut: Given the sum of 3, 5, or 7 consecutive integers (or evens/odds), divide Sum ÷ Count to get the EXACT middle term instantly!",
                "Even-Count Average Shortcut: For 4 consecutive integers summing to S, S ÷ 4 lands halfway between the 2nd and 3rd integers (e.g., 74 ÷ 4 = 18.5 → 17, 18, 19, 20)!",
                "Symmetric Algebra Trick: Writing 3 consecutive numbers as (m − 1, m, m + 1) or (m − 2, m, m + 2) cancels constants immediately when you add them (sum = 3m)!"
              ],
              "gmatTraps": [
                "Classic Algebra Mistake: Writing consecutive odd numbers as x, x + 1, x + 3! Adding +1 to an odd number makes it EVEN. Always use x, x + 2, x + 4 (or 2n + 1, 2n + 3, 2n + 5).",
                "Assuming consecutive integers must be positive (GMAT often tests negative/zero sets like −2, −1, 0, 1).",
                "Forgetting that 0 is part of consecutive even integers (e.g., −2, 0, 2) and yields product 0!"
              ],
              "tables": [
                {
                  "title": "Consecutive Integer Patterns Compared",
                  "headers": [
                    "Type",
                    "Step",
                    "Algebraic Form",
                    "Examples",
                    "HCF of Any Pair"
                  ],
                  "rows": [
                    [
                      "Consecutive Integers",
                      "+1",
                      "n, n + 1, n + 2",
                      "−2, −1, 0, 1, 2 | 22, 23",
                      "1 (always co-prime)"
                    ],
                    [
                      "Consecutive Even",
                      "+2",
                      "x, x + 2, x + 4 (x even) or 2n, 2n + 2",
                      "−4, −2, 0, 2 | 26, 28",
                      "2 (never co-prime)"
                    ],
                    [
                      "Consecutive Odd",
                      "+2",
                      "x, x + 2, x + 4 (x odd) or 2n + 1, 2n + 3",
                      "−5, −3, −1, 1 | 15, 17, 19",
                      "1 (always co-prime)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Middle-Average Shortcut (3 Consecutive Odds & 4 Consecutive Integers)",
                  "steps": [
                    "(a) Find 3 consecutive odd integers whose sum is 51.",
                    "Divide sum by count: Middle odd integer = 51 ÷ 3 = 17. Step −2 and +2 → 15, 17, 19 (Check: 15+17+19 = 51).",
                    "(b) Find 4 consecutive integers whose sum is 74.",
                    "Divide sum by count: Midpoint = 74 ÷ 4 = 18.5, which sits directly between 18 and 19 → 17, 18, 19, 20 (Check: 17+18+19+20 = 74)."
                  ],
                  "answer": "(a) 15, 17, 19 | (b) 17, 18, 19, 20"
                },
                {
                  "title": "Product Divisibility of Consecutive Integers",
                  "steps": [
                    "Show why n³ − n is always divisible by 6 for any integer n.",
                    "Factor completely: n³ − n = n(n² − 1) = (n − 1) × n × (n + 1).",
                    "This is the product of 3 consecutive integers!",
                    "Among any 3 consecutive integers, at least one is even (divisible by 2) and at least one is divisible by 3 → product is ALWAYS divisible by 2 × 3 = 6."
                  ],
                  "answer": "Always divisible by 6 (product of 3 consecutive integers)"
                }
              ]
            },
            {
              "id": "l2-rational-irrational-decimals",
              "noteAnchor": "note-l2-rational-irrational-decimals",
              "title": "Rational vs. Irrational Numbers & Terminating / Repeating Decimals",
              "tags": [
                "Rational vs Irrational",
                "Terminating Decimals",
                "Repeating Decimals"
              ],
              "summary": "Distinguish rational from irrational results (including π vs. 22/7 and mixing rules), test whether p/q terminates via 2^m × 5^n after reducing, and convert pure & mixed repeating decimals to fractions.",
              "shortNote": "Terminating Test: ALWAYS reduce p/q first! Terminates iff denominator q has ONLY primes 2 and/or 5 (2^m × 5^n). • Pure repeating: 0.27̅ (repeating '27' = 0.2̅7̅) = 27/99 = 3/11; 0.7̅ = 7/9. • Mixed repeating: 0.16̅ = (16 − 1)/90 = 15/90 = 1/6. Trap: π is irrational, 22/7 is rational; 0 × √2 = 0 (rational!).",
              "explanationHtml": "<p>Every decimal falls into one of three categories: <strong>terminating</strong> (ends, like <code>0.75</code>), <strong>non-terminating repeating</strong> (infinite cycle, like <code>0.3̅ = 1/3</code>), or <strong>non-terminating non-repeating</strong> (irrational, like <code>π = 3.14159...</code>). Both terminating and repeating decimals can be written as exact fractions <code>p/q</code> and are therefore <strong>rational</strong>.</p><ul><li><strong>GMAT Terminating Decimal Rule:</strong> Reduce <code>p/q</code> to lowest terms FIRST. If the reduced denominator has ONLY prime factors <code>2</code> and/or <code>5</code> (<code>2^m × 5^n</code>), the decimal terminates. Any other prime factor (<code>3, 7, 11, ...</code>) forces an infinite repeating tail.</li><li><strong>Pure Repeating Conversion:</strong> Place the <code>n</code>-digit repeating block over <code>n</code> nines, then reduce: <code>0.7̅ = 7/9</code>; <code>0.27̅</code> (repeating 27, i.e., <code>0.2727...</code>) <code>= 27/99 = 3/11</code>; <code>0.123̅</code> (repeating 123) <code>= 123/999 = 41/333</code>.</li><li><strong>Mixed Repeating Conversion:</strong> Take <code>(all digits after decimal − non-repeating digits)</code> over <code>(9s for repeating digits followed by 0s for non-repeating decimal digits)</code>: <code>0.16̅ = (16 − 1)/90 = 15/90 = 1/6</code>.</li></ul>",
              "keyRules": [
                "Reduce p/q to lowest terms BEFORE testing the denominator for 2^m × 5^n!",
                "Reduced denominator = 2^m × 5^n (m, n ≥ 0) ↔ Decimal terminates; number of decimal places = max(m, n).",
                "Non-zero rational (+, −, ×, ÷) irrational = ALWAYS irrational (e.g., 3 + √2, 5π).",
                "Irrational (+, −, ×, ÷) irrational CAN be rational (e.g., √2 × √2 = 2, √8 ÷ √2 = 2, (3 + √2) + (3 − √2) = 6)."
              ],
              "tricksAndTips": [
                "Number of Decimal Places Shortcut: For reduced p/(2^m × 5^n), the decimal has exactly max(m, n) digits after the decimal point! E.g., 7/20 = 7/(2² × 5¹) has max(2, 1) = 2 places (0.35).",
                "Multiply numerator & denominator by missing 2s or 5s to create a power of 10 in seconds: 3/8 = (3×125)/(8×125) = 375/1000 = 0.375.",
                "Memorize the repeating-decimal 9s formula: (full decimal string − non-repeating prefix) / (9s then 0s), e.g., 0.16̅ = (16 − 1)/90 = 15/90 = 1/6."
              ],
              "gmatTraps": [
                "Reduce-First Trap: 9/15 looks like it has a 3 in denominator 15 = 3×5, but reduced 9/15 = 3/5 = 0.6 TERMINATES! Similarly 21/140 = 3/20 = 0.15 terminates!",
                "π vs. 22/7 Trap: π is irrational, while 22/7 and 3.14 are rational approximations.",
                "Zero-Product Trap: 'Rational × Irrational = Irrational' FAILS when the rational number is 0 (0 × √2 = 0, which is rational!).",
                "Misreading mixed repeating decimals: 0.16̅ = 0.1666... = 1/6, NOT 16/99!"
              ],
              "tables": [
                {
                  "title": "Rational vs. Irrational & Decimal Conversion Reference",
                  "headers": [
                    "Type / Rule",
                    "Test or Formula",
                    "Example",
                    "Result / Form"
                  ],
                  "rows": [
                    [
                      "Terminating Decimal",
                      "Reduced denominator = 2^m × 5^n",
                      "7/20 = 7/(2² × 5¹)",
                      "0.35 (terminates in 2 places)"
                    ],
                    [
                      "Reduce-First Trap",
                      "Cancel common factors first!",
                      "9/15 → 3/5 (only 5 in den)",
                      "0.6 (terminates!)"
                    ],
                    [
                      "Repeating Decimal",
                      "Reduced den has prime ≠ 2, 5",
                      "5/12 = 5/(2² × 3)",
                      "0.416̅ (repeats)"
                    ],
                    [
                      "Pure Repeating → p/q",
                      "(k-digit block) / (k nines)",
                      "0.2727... (0.2̅7̅) = 27/99",
                      "3/11"
                    ],
                    [
                      "Mixed Repeating → p/q",
                      "(all − non-rep) / (9s then 0s)",
                      "0.16̅ = (16 − 1)/90",
                      "15/90 = 1/6"
                    ],
                    [
                      "Irrational Number",
                      "Non-terminating, non-repeating",
                      "π, √2, √72, √(8/23)",
                      "Cannot be p/q"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Testing Termination Without Dividing (Reduce-First Check)",
                  "steps": [
                    "Which of 9/15, 5/12, and 21/140 terminate as decimals?",
                    "9/15: Reduce by 3 → 3/5. Denominator 5 = 5¹ (only 2s/5s) → Terminates (0.6).",
                    "5/12: Already reduced. Denominator 12 = 2² × 3 (contains 3) → Repeats (0.416̅).",
                    "21/140: Reduce by 7 → 3/20 = 3/(2² × 5¹) → Terminates (0.15, max(2,1) = 2 decimal places)."
                  ],
                  "answer": "9/15 and 21/140 terminate; 5/12 repeats"
                },
                {
                  "title": "Converting Pure & Mixed Repeating Decimals to Fractions",
                  "steps": [
                    "(a) Convert 0.272727... (0.2̅7̅, also written 0.27̅ when both digits repeat) to p/q.",
                    "Let x = 0.2727... → 100x = 27.2727... → 99x = 27 → x = 27/99 = 3/11.",
                    "(b) Convert 0.16̅ (= 0.1666...) to p/q.",
                    "Shortcut: 1 repeating digit (one 9) + 1 non-repeating decimal digit (one 0) → denominator 90; numerator = 16 − 1 = 15 → 15/90 = 1/6.",
                    "(Check algebra: 100x − 10x = 16.6̅ − 1.6̅ = 15 → 90x = 15 → x = 1/6.)"
                  ],
                  "answer": "(a) 3/11 | (b) 1/6"
                }
              ]
            }
          ]
        },
        {
          "id": 3,
          "title": "Basic Mathematical Operations",
          "badge": "Arithmetic Core",
          "priorityTag": "Essential Skill",
          "overview": "Execute all four arithmetic operations on integers, fractions, and decimals accurately without a calculator, master signed-number arithmetic, apply algebraic properties cleanly, and avoid BODMAS/PEMDAS order-of-operations traps.",
          "shortSummary": [
            "Terms: Addends→Sum; Minuend−Subtrahend=Difference; Factors→Product; Dividend = Divisor×Quotient + Remainder (0 ≤ R < Divisor).",
            "Decimals: align dot for +/−; count total decimal places for ×; shift divisor right to integer for ÷. Fractions: cross-cancel before ×; Keep-Change-Flip for ÷.",
            "Signs: +/− compare sizes & keep-change-change; ×/÷ count minus signs (even count → +, odd count → −).",
            "Properties: Commutative & Associative work ONLY for + and × (FAIL for − and ÷!). Additive identity 0, inverse −a; Multiplicative identity 1, inverse 1/a (0 has NO reciprocal!).",
            "BODMAS/PEMDAS: Brackets (incl. fraction bars!) → Orders/Exponents → ÷ & × strictly LEFT-TO-RIGHT → + & − strictly LEFT-TO-RIGHT; −3² = −9 ≠ (−3)² = 9."
          ],
          "masteryTargets": [
            "Perform calculations accurately without depending on a calculator"
          ],
          "topics": [
            {
              "id": "l3-four-operations",
              "noteAnchor": "note-l3-four-operations",
              "title": "Addition, Subtraction, Multiplication & Division",
              "tags": [
                "Arithmetic",
                "Decimals",
                "Fractions",
                "Remainders"
              ],
              "summary": "Master exact arithmetic vocabulary (addend, minuend, subtrahend, factor, dividend, divisor, quotient, remainder) plus calculator-free rules for integers, decimals, and fractions.",
              "shortNote": "Division Identity: Dividend = Divisor × Quotient + Remainder (0 ≤ R < Divisor). • Decimals: align dot for +/−; count total decimal places for ×; shift both dots right so divisor is integer for ÷. • Fractions: common denominator for +/−; cross-cancel BEFORE multiplying; Keep-Change-Flip for ÷.",
              "explanationHtml": "<p>Calculator-free speed on GMAT Quant starts with knowing the exact terms and clean algorithms for all four operations:</p><ul><li><strong>Addition (+):</strong> <code>Addend + Addend = Sum</code> (<code>7 + 5 = 12</code>). Clue words: <em>total, sum, combined, increased by</em>.</li><li><strong>Subtraction (−):</strong> <code>Minuend − Subtrahend = Difference</code> (<code>15 − 6 = 9</code>). Clue words: <em>difference, fewer, remaining, less than</em>.</li><li><strong>Multiplication (×):</strong> <code>Factor × Factor = Product</code> (<code>4 × 3 = 12</code>). Clue words: <em>product, times, twice, per, 'of'</em>.</li><li><strong>Division (÷):</strong> <code>Dividend = Divisor × Quotient + Remainder</code>, where <code>0 ≤ Remainder &lt; Divisor</code> (<code>17 ÷ 5 = 3 R 2</code> because <code>5 × 3 + 2 = 17</code>). Clue words: <em>quotient, split equally, out of, ratio</em>.</li></ul><p><strong>Decimals &amp; Fractions Without a Calculator:</strong> For decimal <code>+</code>/<code>−</code>, align decimal points and pad trailing zeros. For decimal <code>×</code>, multiply as integers and count total decimal places (<code>1.2 × 0.3 = 0.36</code>). For decimal <code>÷</code>, shift both decimal points right equally until the divisor is a whole number (<code>4.8 ÷ 0.2 = 48 ÷ 2 = 24</code>). For fractions, cross-cancel common factors before multiplying, and use <strong>Keep, Change, Flip</strong> to divide (<code>(2/3) ÷ (4/5) = (2/3) × (5/4) = 5/6</code>).</p>",
              "keyRules": [
                "Euclidean Division Algorithm: Dividend = Divisor × Quotient + Remainder with 0 ≤ Remainder < Divisor (for positive divisor).",
                "Decimal Multiplication: Multiply integers first, count total decimal places across BOTH factors BEFORE dropping any trailing zeros.",
                "Decimal Division: Multiply numerator and denominator by the same power of 10 so the divisor becomes an integer.",
                "Fraction Division ('Keep, Change, Flip'): Dividing by a/b equals multiplying by its reciprocal b/a (a ≠ 0).",
                "Proper-Fraction Scaling Rule: For positive x and 0 < f < 1, multiplying shrinks (x·f < x) whereas dividing enlarges (x ÷ f > x)! (E.g., 12 ÷ 0.5 = 24)."
              ],
              "tricksAndTips": [
                "Always cross-cancel BEFORE multiplying fractions: (8/15) × (5/12) → divide 8 & 12 by 4 (2 & 3) and 5 & 15 by 5 (1 & 3) → 2/9 in 3 seconds!",
                "Bowtie Fraction Addition/Subtraction: a/b ± c/d = (ad ± bc)/(bd). Fast for small denominators, then reduce.",
                "Decimal × Leading-Zero Check: 0.04 × 0.05 → 4 × 5 = 20, need 2 + 2 = 4 decimal places → 0.0020 = 0.002."
              ],
              "gmatTraps": [
                "Word-Translation Trap: 'x is 5 less than y' means x = y − 5, NOT 5 − y! ('less than' reverses the order; 'is less than' is <).",
                "Dropping a trailing zero BEFORE counting decimal places in 0.04 × 0.05 (giving 0.02 instead of 0.002)!",
                "Decimal division shift mismatch: moving the divisor 2 places right and the dividend only 1 place right."
              ],
              "tables": [
                {
                  "title": "Four Operations: Terminology & Decimal/Fraction Execution",
                  "headers": [
                    "Operation",
                    "Equation Terms",
                    "Decimal Rule",
                    "Fraction Rule"
                  ],
                  "rows": [
                    [
                      "Addition (+)",
                      "Addends → Sum (7 + 5 = 12)",
                      "Align decimal points (12.50 + 3.42 = 15.92)",
                      "Common denominator: 1/2 + 1/3 = 5/6"
                    ],
                    [
                      "Subtraction (−)",
                      "Minuend − Subtrahend = Difference",
                      "Align dots & pad zeros (8.50 − 2.34 = 6.16)",
                      "Common denominator: 3/4 − 1/2 = 1/4"
                    ],
                    [
                      "Multiplication (×)",
                      "Factors → Product (4 × 3 = 12)",
                      "Multiply ints, sum decimal places (1.2×0.3 = 0.36)",
                      "Cross-cancel, then top×top / bot×bot"
                    ],
                    [
                      "Division (÷)",
                      "Dividend = Divisor×Quotient + Rem",
                      "Shift both dots until divisor is int (4.8÷0.2 = 24)",
                      "Keep, Change, Flip: (2/3)÷(4/5) = (2/3)×(5/4) = 5/6"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Decimal Multiplication & Division Speed Drill",
                  "steps": [
                    "Compute (a) 0.04 × 0.05 and (b) 0.48 ÷ 0.006 without a calculator.",
                    "(a) Multiply 4 × 5 = 20. Total decimal places = 2 (in 0.04) + 2 (in 0.05) = 4.",
                    "Place decimal 4 spots left on 20 → 0.0020 = 0.002.",
                    "(b) Divisor 0.006 has 3 decimal places. Shift BOTH numbers 3 places right (× 1,000): 480 ÷ 6 = 80."
                  ],
                  "answer": "(a) 0.002 | (b) 80"
                },
                {
                  "title": "Fraction Arithmetic with Cross-Cancellation",
                  "steps": [
                    "Simplify (3/4 + 1/6) ÷ (11/12).",
                    "Common denominator for 4 and 6 is 12: 3/4 = 9/12 and 1/6 = 2/12.",
                    "Add numerators: 9/12 + 2/12 = 11/12.",
                    "Keep, Change, Flip: (11/12) × (12/11) = 1."
                  ],
                  "answer": "1"
                }
              ]
            },
            {
              "id": "l3-signed-operations",
              "noteAnchor": "note-l3-signed-operations",
              "title": "Positive & Negative Number Operations",
              "tags": [
                "Sign Rules",
                "Double Negative",
                "Sign Counting"
              ],
              "summary": "Keep addition/subtraction sign rules completely separate from multiplication/division sign rules, apply Keep-Change-Change for subtraction, and count negative factors for instant sign prediction.",
              "shortNote": "+/− Rules: Same signs → add & keep sign; Different signs → subtract magnitudes & keep larger magnitude's sign. • Subtraction 'Keep-Change-Change': a − (−b) = a + b (double minus = plus!). • ×/÷ Rules: Same signs → (+), Different signs → (−). Chain trick: EVEN count of (−) signs → (+); ODD count → (−).",
              "explanationHtml": "<p>The #1 arithmetic mistake on timed exams is mixing up the sign rules for <strong>addition/subtraction</strong> with those for <strong>multiplication/division</strong>. Keep these two systems strictly separate:</p><ul><li><strong>Addition (+):</strong> Same signs → add magnitudes and keep the shared sign (<code>−5 + (−3) = −8</code>). Different signs → subtract smaller magnitude from larger and take the larger number's sign (<code>−9 + 4 = −5</code>).</li><li><strong>Subtraction (−) via Keep-Change-Change:</strong> Rewrite <code>a − b</code> as <code>a + (−b)</code>, and <code>a − (−b)</code> as <code>a + b</code> (<code>6 − (−4) = 10</code>; <code>−6 − (−4) = −2</code>).</li><li><strong>Multiplication &amp; Division (×, ÷):</strong> Do NOT compare magnitudes! Same signs always produce <strong>+</strong> (<code>−4 × −2 = +8</code>, <code>−12 ÷ −4 = +3</code>); opposite signs always produce <strong>−</strong> (<code>−6 × 3 = −18</code>).</li></ul>",
              "keyRules": [
                "Never apply 'two negatives make a positive' to addition: (−4) + (−2) = −6 (stays negative!), whereas (−4) × (−2) = +8.",
                "Subtracting a negative always turns into adding a positive: a − (−b) = a + b.",
                "For any non-zero product/quotient chain: an EVEN number of negative signs gives (+); an ODD number of negative signs gives (−).",
                "If any factor in a product is 0, the entire product equals 0 regardless of signs."
              ],
              "tricksAndTips": [
                "Sign-Counting Power Trick: In (−a)^k, an EVEN exponent kills the minus sign (positive if a ≠ 0), while an ODD exponent preserves the sign of (−a)!",
                "Think money for +/−: positive = cash in hand, negative = debt owed. (−5) + (−3) = owing 5 + owing 3 = owing 8 (−8)."
              ],
              "gmatTraps": [
                "Thinking −4 + (−2) = +6 (confusing + with ×!).",
                "Misreading −6 − (−4) as −6 − 4 = −10 instead of −6 + 4 = −2.",
                "In GMAT inequalities/DS, forgetting that if xy > 0, x and y have the SAME sign (both + OR both −!), not necessarily both positive."
              ],
              "tables": [
                {
                  "title": "Side-by-Side Sign Rule Contrast Using (−4) and (−2)",
                  "headers": [
                    "Operation",
                    "Expression",
                    "Rule Applied",
                    "Result"
                  ],
                  "rows": [
                    [
                      "Addition",
                      "−4 + (−2)",
                      "Same sign → add values, keep (−)",
                      "−6"
                    ],
                    [
                      "Subtraction",
                      "−4 − (−2)",
                      "Keep-Change-Change → −4 + 2",
                      "−2"
                    ],
                    [
                      "Multiplication",
                      "−4 × (−2)",
                      "Same signs (2 negatives) → (+)",
                      "+8"
                    ],
                    [
                      "Division",
                      "−4 ÷ (−2)",
                      "Same signs (2 negatives) → (+)",
                      "+2"
                    ],
                    [
                      "Mixed Signs (×/÷)",
                      "−12 ÷ 4 and 6 × (−3)",
                      "Opposite signs → (−)",
                      "−3 and −18"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Multi-Step Signed Expression",
                  "steps": [
                    "Evaluate −6 − (−4) + (−3)(−5) ÷ (−3).",
                    "Convert subtraction: −6 − (−4) = −6 + 4 = −2.",
                    "Evaluate multiplication & division left to right: (−3)(−5) = +15, then +15 ÷ (−3) = −5.",
                    "Combine: −2 + (−5) = −7."
                  ],
                  "answer": "−7"
                },
                {
                  "title": "Sign-Counting Exponential Chain",
                  "steps": [
                    "Find the sign and value of (−1)⁵ × (−2)⁴ × (−3)³.",
                    "(−1)⁵ = −1 (odd power → negative); (−2)⁴ = +16 (even power → positive); (−3)³ = −27 (odd power → negative).",
                    "Count negative factors: 2 negative factors (−1 and −27) → even count → POSITIVE result!",
                    "Multiply magnitudes: 1 × 16 × 27 = 432."
                  ],
                  "answer": "+432"
                }
              ]
            },
            {
              "id": "l3-number-properties",
              "noteAnchor": "note-l3-number-properties",
              "title": "Number Properties: Commutative, Associative, Distributive, Identity & Inverse",
              "tags": [
                "Algebra Properties",
                "Identity & Inverse",
                "Reciprocal Trap"
              ],
              "summary": "Compare which properties hold for + and × vs. fail for − and ÷, distribute and factor cleanly, and master additive/multiplicative identities and inverses (including 0's missing reciprocal).",
              "shortNote": "Commutative (order swaps: a+b=b+a, ab=ba) & Associative (brackets shift: (a+b)+c=a+(b+c)) hold ONLY for + & ×, NEVER − or ÷! • Distributive: a(b ± c) = ab ± ac; division distributes over numerator (a+b)/c = a/c + b/c, NEVER denominator! • Identity: + is 0 (a+0=a), × is 1 (a×1=a). Inverse: + is −a (sum=0), × is 1/a (product=1, a≠0). 0 has NO multiplicative inverse!",
              "explanationHtml": "<p>The <strong>properties of addition</strong> and <strong>properties of multiplication</strong> govern how algebraic expressions rearrange without changing value—and knowing precisely where subtraction and division break them prevents classic GMAT traps:</p><ul><li><strong>Commutative (Numbers MOVE):</strong> <code>a + b = b + a</code> and <code>a × b = b × a</code>. Fails for <code>−</code> (<code>10 − 4 ≠ 4 − 10</code>) and <code>÷</code> (<code>12 ÷ 4 ≠ 4 ÷ 12</code>).</li><li><strong>Associative (Parentheses MOVE):</strong> <code>(a + b) + c = a + (b + c)</code> and <code>(a × b) × c = a × (b × c)</code>. Fails for <code>−</code> and <code>÷</code>.</li><li><strong>Distributive:</strong> <code>a(b + c) = ab + ac</code> and <code>a(b − c) = ab − ac</code>. Works both forward (expanding brackets) and in reverse (factoring: <code>17×6 + 17×4 = 17(6+4) = 170</code>).</li><li><strong>Identity Elements:</strong> <code>0</code> is the <strong>additive identity</strong> (<code>a + 0 = a</code>); <code>1</code> is the <strong>multiplicative identity</strong> (<code>a × 1 = a</code>, powering equivalent fractions like <code>2/5 × 3/3 = 6/15</code>).</li><li><strong>Inverse Operations &amp; Inverse Numbers:</strong> Inverse operations undo each other (<code>+ ↔ −</code>, <code>× ↔ ÷</code>). The <strong>additive inverse</strong> of <code>a</code> is <code>−a</code> (<code>a + (−a) = 0</code>); the <strong>multiplicative inverse (reciprocal)</strong> of non-zero <code>a</code> is <code>1/a</code> (<code>a × 1/a = 1</code>). <strong>0 has NO multiplicative inverse!</strong></li></ul>",
              "keyRules": [
                "Commutative and Associative laws apply to Addition and Multiplication ONLY—NEVER to Subtraction or Division.",
                "Distributive Law allows factoring out common terms: ab + ac = a(b + c) and mental splitting: 8 × 99 = 8(100 − 1) = 792.",
                "Additive Identity = 0; Multiplicative Identity = 1; Zero Property = (a × 0 = 0).",
                "Every real number a has additive inverse −a, but ONLY non-zero numbers (a ≠ 0) have a multiplicative inverse (reciprocal) 1/a.",
                "1 and −1 are their own reciprocals; 0 is its own additive inverse and has NO reciprocal."
              ],
              "tricksAndTips": [
                "Friendly-Pair Regrouping (Commutative + Associative): Reorder & group pairs making 10 or 100: 25 × 17 × 4 = (25 × 4) × 17 = 1,700; 17 + 26 + 3 + 14 = (17 + 3) + (26 + 14) = 60.",
                "Reverse Distributive Factoring on GMAT: Never multiply huge products like 37 × 98 + 37 × 2 separately—factor out 37 → 37 × (98 + 2) = 3,700!",
                "Reciprocal of a negative fraction: Keep the minus sign! Reciprocal of −3/4 is −4/3 (since (−3/4)(−4/3) = +1)."
              ],
              "gmatTraps": [
                "Dividing both sides by a variable trap: Solving xy = xz by canceling x to get y = z FAILS when x = 0 (0 has no reciprocal!). Always move to one side and factor: x(y − z) = 0 → x = 0 OR y = z.",
                "Denominator Distribution Trap: (a + b)/c = a/c + b/c ✅, whereas c/(a + b) ≠ c/a + c/b ❌! E.g., 24/(4 + 8) = 2, NOT 24/4 + 24/8 = 9!",
                "Subtracting-negative distribution error: −2(y − 5) = −2y + 10 (NOT −2y − 10)."
              ],
              "tables": [
                {
                  "title": "Closure Property Across Number Sets (Closed = Always Stays Inside Set)",
                  "headers": [
                    "Number Set",
                    "Addition (+)",
                    "Subtraction (−)",
                    "Multiplication (×)",
                    "Division (÷ by non-zero)"
                  ],
                  "rows": [
                    [
                      "Natural (ℕ)",
                      "Closed ✅",
                      "Not Closed ❌ (3 − 5 = −2)",
                      "Closed ✅",
                      "Not Closed ❌ (5 ÷ 2 = 2.5)"
                    ],
                    [
                      "Whole (W)",
                      "Closed ✅",
                      "Not Closed ❌ (2 − 5 = −3)",
                      "Closed ✅",
                      "Not Closed ❌ (5 ÷ 2 = 2.5)"
                    ],
                    [
                      "Integers (ℤ)",
                      "Closed ✅",
                      "Closed ✅ (−3 − 5 = −8)",
                      "Closed ✅",
                      "Not Closed ❌ (5 ÷ 2 = 2.5)"
                    ],
                    [
                      "Rational (ℚ)",
                      "Closed ✅",
                      "Closed ✅",
                      "Closed ✅",
                      "Closed ✅ (q ≠ 0)"
                    ],
                    [
                      "Real (ℝ)",
                      "Closed ✅",
                      "Closed ✅",
                      "Closed ✅",
                      "Closed ✅ (q ≠ 0)"
                    ]
                  ]
                },
                {
                  "title": "Property Compatibility Across +, −, ×, ÷",
                  "headers": [
                    "Property",
                    "Addition (+)",
                    "Subtraction (−)",
                    "Multiplication (×)",
                    "Division (÷)"
                  ],
                  "rows": [
                    [
                      "Commutative",
                      "Yes ✅ (a + b = b + a)",
                      "No ❌ (10 − 4 ≠ 4 − 10)",
                      "Yes ✅ (a × b = b × a)",
                      "No ❌ (12 ÷ 4 ≠ 4 ÷ 12)"
                    ],
                    [
                      "Associative",
                      "Yes ✅ ((a+b)+c = a+(b+c))",
                      "No ❌ ((10−6)−2 ≠ 10−(6−2))",
                      "Yes ✅ ((ab)c = a(bc))",
                      "No ❌ ((24÷6)÷2 ≠ 24÷(6÷2))"
                    ],
                    [
                      "Two-Way Identity",
                      "Yes ✅ (0: a+0 = 0+a = a)",
                      "No ❌ (0 − 7 ≠ 7)",
                      "Yes ✅ (1: a×1 = 1×a = a)",
                      "No ❌ (1 ÷ 7 ≠ 7)"
                    ],
                    [
                      "Inverse Number",
                      "−a (gives 0; works for all a)",
                      "Inverse of +",
                      "1/a (gives 1; FAILS at a = 0!)",
                      "Inverse of ×"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Mental Math with Commutative, Associative & Distributive Properties",
                  "steps": [
                    "Compute (a) 25 × 17 × 4 and (b) 37 × 98 + 37 × 2 without writing long products.",
                    "(a) Commutative + Associative: reorder and group (25 × 4) × 17 = 100 × 17 = 1,700.",
                    "(b) Reverse Distributive Property: factor out 37 → 37 × (98 + 2) = 37 × 100 = 3,700."
                  ],
                  "answer": "(a) 1,700 | (b) 3,700"
                },
                {
                  "title": "GMAT Reciprocal & Fraction Distribution Trap",
                  "steps": [
                    "Compare (12 + 8)/4 vs. 24/(4 + 8) and find the multiplicative inverse of 0 and −3/5.",
                    "(12 + 8)/4 = 12/4 + 8/4 = 3 + 2 = 5 (numerator distributes ✅).",
                    "24/(4 + 8) = 24/12 = 2, whereas 24/4 + 24/8 = 6 + 3 = 9 (denominator NEVER distributes ❌!).",
                    "Multiplicative inverse of 0: DOES NOT EXIST (1/0 is undefined). Multiplicative inverse of −3/5 is −5/3."
                  ],
                  "answer": "5 vs. 2 | Reciprocal of 0: None; of −3/5: −5/3"
                }
              ]
            },
            {
              "id": "l3-bodmas",
              "noteAnchor": "note-l3-bodmas",
              "title": "Order of Operations (BODMAS / PEMDAS) & GMAT Traps",
              "tags": [
                "BODMAS",
                "PEMDAS",
                "Left-to-Right",
                "Exponent Sign Trap"
              ],
              "summary": "Follow the strict 4-tier BODMAS/PEMDAS hierarchy, enforce Left-to-Right tie-breaking for ÷/× and +/−, and avoid −3² vs. (−3)² and implied fraction-bar bracket traps.",
              "shortNote": "4 Tiers: (1) Brackets ( ), { }, [ ] & fraction bars/radicals → (2) Orders/Exponents → (3) ÷ & × LEFT-TO-RIGHT → (4) + & − LEFT-TO-RIGHT. • Tie-breaker: 18 ÷ 3 × 2 = 6 × 2 = 12 (NOT 3!); 10 − 4 + 3 = 6 + 3 = 9. • GMAT Exponent Trap: −3² = −(3²) = −9, whereas (−3)² = +9!",
              "explanationHtml": "<p><strong>BODMAS</strong> (Brackets, Orders, Division/Multiplication, Addition/Subtraction) and <strong>PEMDAS</strong> (Parentheses, Exponents, Multiplication/Division, Addition/Subtraction) define the exact same 4-tier universal priority:</p><ul><li><strong>Tier 1 — Brackets / Grouping:</strong> Solve innermost to outermost: <code>( )</code> → <code>{ }</code> → <code>[ ]</code>. Also treat horizontal <strong>fraction bars</strong>, <strong>vinculums</strong>, <strong>absolute value bars</strong>, and <strong>radicals</strong> as implied parentheses!</li><li><strong>Tier 2 — Orders / Exponents:</strong> Powers and roots (<code>x², 2³, √9</code>).</li><li><strong>Tier 3 — Division &amp; Multiplication (TIED!):</strong> Neither has priority over the other—work strictly <strong>Left → Right</strong>.</li><li><strong>Tier 4 — Addition &amp; Subtraction (TIED!):</strong> Work strictly <strong>Left → Right</strong>.</li></ul>",
              "keyRules": [
                "Division and Multiplication share EQUAL priority: evaluate whichever appears first from Left to Right.",
                "Addition and Subtraction share EQUAL priority: evaluate whichever appears first from Left to Right.",
                "Exponents apply ONLY to what immediately precedes them: −3² = −(3²) = −9, while (−3)² = (−3)(−3) = +9.",
                "A fraction bar acts as hidden brackets around the entire numerator and entire denominator: (8 + 4)/(2 + 4) = 12/6 = 2.",
                "A radical acts as hidden brackets: √(9 + 16) = √25 = 5 (NOT √9 + √16 = 7!)."
              ],
              "tricksAndTips": [
                "Think of the acronym as 4 levels stacked vertically, NOT 6 sequential steps: B/P → O/E → [D = M] → [A = S].",
                "Convert every subtraction and division mentally into + (−b) or × (1/b) when rearranging terms so you never break Left-to-Right order.",
                "For exponent towers like 2^(3²), work top-down: 3² = 9 → 2⁹ = 512 (distinct from (2³)² = 2⁶ = 64)."
              ],
              "gmatTraps": [
                "Left-to-Right Trap: Doing M before D in 18 ÷ 3 × 2 to get 18 ÷ 6 = 3 (WRONG—correct is (18 ÷ 3) × 2 = 12)!",
                "Doing A before S in 10 − 4 + 3 to get 10 − 7 = 3 (WRONG—correct is (10 − 4) + 3 = 9)!",
                "−x² Trap: On GMAT DS, −x² is ALWAYS ≤ 0 for any real x (because you square x FIRST, then negate it!).",
                "Splitting under a radical or fraction bar: √(a² + b²) ≠ a + b, and (8 + 4)/(2 + 4) ≠ 8 + 4/2 + 4."
              ],
              "tables": [
                {
                  "title": "BODMAS vs. PEMDAS 4-Tier Priority Table",
                  "headers": [
                    "Tier",
                    "BODMAS",
                    "PEMDAS",
                    "Rule & Common Trap"
                  ],
                  "rows": [
                    [
                      "1st",
                      "B – Brackets",
                      "P – Parentheses",
                      "Innermost ( ) → { } → [ ], plus fraction bars, | |, and √( )"
                    ],
                    [
                      "2nd",
                      "O – Orders",
                      "E – Exponents",
                      "Powers & roots; −3² = −9 ≠ (−3)² = 9"
                    ],
                    [
                      "3rd",
                      "D & M (Tied!)",
                      "M & D (Tied!)",
                      "Strictly LEFT → RIGHT: 18 ÷ 3 × 2 = 12"
                    ],
                    [
                      "4th",
                      "A & S (Tied!)",
                      "A & S (Tied!)",
                      "Strictly LEFT → RIGHT: 10 − 4 + 3 = 9"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Multi-Tier BODMAS Walkthrough",
                  "steps": [
                    "Simplify 20 − 3 × (2 + 4)² ÷ 6.",
                    "Brackets first: (2 + 4) = 6 → 20 − 3 × 6² ÷ 6.",
                    "Exponents second: 6² = 36 → 20 − 3 × 36 ÷ 6.",
                    "Multiplication & Division Left → Right: 3 × 36 = 108, then 108 ÷ 6 = 18 → 20 − 18.",
                    "Subtraction last: 20 − 18 = 2."
                  ],
                  "answer": "2"
                },
                {
                  "title": "Triple GMAT Trap: −3², (−3)², Fraction Bar & Left-to-Right",
                  "steps": [
                    "Evaluate −3² + (−3)² − (12 − 4) ÷ 2 × 2.",
                    "Brackets: (12 − 4) = 8; (−3)² stays grouped.",
                    "Exponents: −3² = −(3²) = −9, whereas (−3)² = +9 → −9 + 9 − 8 ÷ 2 × 2.",
                    "Division & Multiplication Left → Right: 8 ÷ 2 = 4, then 4 × 2 = 8 (NOT 8 ÷ 4 = 2!).",
                    "Addition & Subtraction Left → Right: −9 + 9 − 8 = −8."
                  ],
                  "answer": "−8"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": 2,
      "title": "Number Relationships",
      "subtitle": "Core foundation",
      "description": "Build high-yield GMAT Quant mastery over factors, multiples, prime factorization, factor counting, GCF/LCM identities and word problems, and all 14 divisibility shortcuts.",
      "levels": [
        {
          "id": 4,
          "title": "Factors and Multiples",
          "badge": "High-Priority GMAT",
          "priorityTag": "High-Priority GMAT Quant",
          "overview": "This is one of the highest-yield levels in GMAT Quant: distinguish factors from multiples, extract all factors rapidly up to √n, factor numbers into unique prime powers, count total/odd/even factors, and solve GCF (HCF), LCM, and remainder word problems without error.",
          "shortSummary": [
            "For 12: Factors = {1, 2, 3, 4, 6, 12} (few, ≤ 12); Multiples = {12, 24, 36, 48, 60, ...} (many, ≥ 12).",
            "Find factors in pairs up to √n; a positive integer has an ODD number of factors IFF it is a perfect square (e.g., 36 has 9 factors).",
            "Prime Factorization N = p₁^a × p₂^b × ... → Total positive factors = (a+1)(b+1)...; Odd factors = ignore 2^a.",
            "HCF = product of LOWEST powers of SHARED primes (divides |a − b|); LCM = product of HIGHEST powers of ALL primes.",
            "2-Number Identity ONLY: HCF(a, b) × LCM(a, b) = a × b (FAILS for 3 numbers!), and HCF always divides LCM evenly."
          ],
          "masteryTargets": [
            "Factor any integer rapidly into primes and solve GCF/LCM relationship & word problems without error"
          ],
          "topics": [
            {
              "id": "l4-factors-multiples",
              "noteAnchor": "note-l4-factors-multiples",
              "title": "Factors vs. Multiples, Factor-Pair Method & Divisibility",
              "tags": [
                "Factors vs Multiples",
                "Worked 12",
                "Perfect Square Insight"
              ],
              "summary": "Master factors vs. multiples (explicitly worked for 12), list every factor systematically up to √n, spot the perfect-square odd-factor-count rule (36), and use sum/difference divisibility.",
              "shortNote": "Factors are Few & ≤ n (12 → 1, 2, 3, 4, 6, 12); Multiples are Many & ≥ n (12 → 12, 24, 36, 48, 60...). • Factor-Pair Method: test 1, 2, 3... up to √n; stop when pairs meet/repeat. • GMAT Rule: Positive integer has an ODD number of factors IFF it is a perfect square (e.g., 36 has 9 factors).",
              "explanationHtml": "<p>Two positive integers <code>a</code> and <code>b</code> have a reciprocal relationship when <code>b</code> divides <code>a</code> with zero remainder: <code>b</code> is a <strong>factor (divisor)</strong> of <code>a</code>, and <code>a</code> is a <strong>multiple</strong> of <code>b</code>.</p><ul><li><strong>Worked Example for 12:</strong><br/>• <em>Factors of 12</em> (pairs multiplying to 12: <code>1×12</code>, <code>2×6</code>, <code>3×4</code>): <code>1, 2, 3, 4, 6, 12</code> (6 finite factors, all <code>≤ 12</code>).<br/>• <em>Multiples of 12</em> (<code>12×1, 12×2, 12×3...</code>): <code>12, 24, 36, 48, 60, ...</code> (infinitely many, all <code>≥ 12</code> for positive multiples).</li><li><strong>Factor-Pair (Rainbow) Method up to √n:</strong> Test <code>1, 2, 3, ...</code> in order and record both numbers in each pair <code>small × large = n</code>. Stop the moment your test integer meets or exceeds the right-hand side (which is guaranteed by <code>√n</code>).</li><li><strong>Perfect Square Odd-Factor Insight:</strong> Because factors pair up, nearly every integer has an <em>even</em> number of factors. Only a <strong>perfect square</strong> has a middle factor that pairs with itself (<code>36 = 6 × 6</code>), giving it an <strong>ODD number of positive factors</strong>!</li><li><strong>Core Divisibility Properties:</strong> Transitive (<code>d | a</code> and <code>a | n → d | n</code>), Sum &amp; Difference (if <code>d</code> divides both <code>x</code> and <code>y</code>, then <code>d</code> divides <code>x + y</code> and <code>x − y</code>), and Co-Prime Product.</li></ul>",
              "keyRules": [
                "1 is a factor of every integer; every non-zero integer is both a factor and a multiple of itself.",
                "0 is a multiple of every non-zero integer (0 = k × 0), whereas 0 is a factor of NOTHING (division by 0 is undefined).",
                "Every positive integer has a finite number of factors (≤ n) and infinitely many positive multiples (≥ n).",
                "A positive integer has an ODD number of positive factors IF AND ONLY IF it is a perfect square.",
                "A positive integer has EXACTLY 3 positive factors IF AND ONLY IF it is the square of a prime (4, 9, 25, 49, 121, ...)."
              ],
              "tricksAndTips": [
                "Memory Hook: 'Factors are Few (≤ n); Multiples are Many (≥ n).' Wait—remember '0 is a multiple of everything' in GMAT DS questions when 'positive' is omitted!",
                "Sum/Difference Divisibility Shortcut: Any common factor of two consecutive integers n and n + 1 must divide (n + 1) − n = 1, proving instantly that consecutive integers are co-prime!",
                "Up-to-√n Bound: To list all factors of 100, you only need to test integers 1 through 10 (√100 = 10)!"
              ],
              "gmatTraps": [
                "Counting the middle factor twice in a perfect square: for 36, 6 × 6 gives ONE factor 6, so 36 has 9 factors (1,2,3,4,6,9,12,18,36), NOT 10!",
                "Forgetting 0 is a multiple of k when a GMAT stem says 'x is a multiple of 5' without specifying 'positive' (0 = 5 × 0 is a multiple of 5!).",
                "Confusing 'factors of 12' (1,2,3,4,6,12) with 'multiples of 12' (12,24,36,48,60...)."
              ],
              "tables": [
                {
                  "title": "Factors vs. Multiples Side-by-Side (Worked for 12)",
                  "headers": [
                    "Feature",
                    "Factors of 12",
                    "Multiples of 12"
                  ],
                  "rows": [
                    [
                      "Meaning",
                      "Integers that divide 12 with remainder 0",
                      "Products 12 × k (k = 1, 2, 3, ...; or 0, −12...)"
                    ],
                    [
                      "Size (Positive)",
                      "Always ≤ 12 (smallest is 1, largest is 12)",
                      "Always ≥ 12 (smallest positive is 12)"
                    ],
                    [
                      "Count",
                      "Finite (limited)",
                      "Infinite (never ends)"
                    ],
                    [
                      "Complete List for 12",
                      "1, 2, 3, 4, 6, 12 (6 factors)",
                      "12, 24, 36, 48, 60, ..."
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Factoring 12, 24, and 36 (Perfect Square) via the Pair Method",
                  "steps": [
                    "For 12 (√12 ≈ 3.46, test up to 3): 1×12, 2×6, 3×4 → Factors of 12: 1, 2, 3, 4, 6, 12 (6 factors); Multiples: 12, 24, 36, 48, 60...",
                    "For 24 (√24 ≈ 4.9, test up to 4): 1×24, 2×12, 3×8, 4×6 → Factors of 24: 1, 2, 3, 4, 6, 8, 12, 24 (8 factors).",
                    "For 36 (√36 = 6, test up to 6): 1×36, 2×18, 3×12, 4×9, 5 ❌, 6×6 → meet in the middle! Write 6 once → 1, 2, 3, 4, 6, 9, 12, 18, 36 (9 factors — ODD!)."
                  ],
                  "answer": "Factors(12) = {1,2,3,4,6,12} | Factors(24) = 8 | Factors(36) = 9 (odd!)"
                },
                {
                  "title": "GMAT 'Odd Factor Count' & 'Exactly 3 Factors' Application",
                  "steps": [
                    "How many integers from 1 to 50 have (a) an odd number of positive factors, and (b) exactly 3 positive factors?",
                    "(a) Odd factor count ↔ perfect squares in [1, 50]: 1²=1, 2²=4, 3²=9, 4²=16, 5²=25, 6²=36, 7²=49 → 7 integers.",
                    "(b) Exactly 3 factors ↔ p² where p is prime (factors: 1, p, p²): 2²=4, 3²=9, 5²=25, 7²=49 → 4 integers."
                  ],
                  "answer": "(a) 7 integers | (b) 4 integers (4, 9, 25, 49)"
                }
              ]
            },
            {
              "id": "l4-prime-factorization",
              "noteAnchor": "note-l4-prime-factorization",
              "title": "Prime Factorization & Total Factors Formula",
              "tags": [
                "Prime Factorization",
                "Factor Count",
                "Perfect Square Exponents"
              ],
              "summary": "Decompose any composite integer into its unique prime powers via factor trees or repeated division, and use prime exponents to count total, odd, and even factors instantly.",
              "shortNote": "Unique Prime Factorization: N = p₁^a × p₂^b × p₃^c ... • Total Positive Factors = (a + 1)(b + 1)(c + 1)...; Odd Factors = ignore 2^a and multiply (odd exponents + 1); Even Factors = Total − Odd. • Perfect square ↔ ALL prime exponents are EVEN; Perfect cube ↔ ALL prime exponents are multiples of 3.",
              "explanationHtml": "<p>By the <strong>Fundamental Theorem of Arithmetic (Unique Prime Factorization)</strong>, every integer greater than <code>1</code> breaks down into one and only one product of prime numbers—its mathematical fingerprint.</p><ul><li><strong>Division (Ladder) Method:</strong> Repeatedly divide by the smallest prime (<code>2, 3, 5, 7, ...</code>) until you reach <code>1</code>: <code>60 → 30 → 15 → 5 → 1</code> gives <code>60 = 2² × 3¹ × 5¹</code>.</li><li><strong>Factor Tree Method:</strong> Split into any two factors (excluding <code>1</code>) and branch until every leaf is prime: <code>36 = 4 × 9 = (2 × 2) × (3 × 3) = 2² × 3²</code>.</li><li><strong>GMAT Total Factors Formula:</strong> For <code>N = p₁^a × p₂^b × p₃^c ...</code>, each factor chooses power <code>0..a</code> of <code>p₁</code> (<code>a + 1</code> choices), power <code>0..b</code> of <code>p₂</code> (<code>b + 1</code> choices), etc. Thus: <strong>Total Positive Factors = <code>(a + 1)(b + 1)(c + 1)...</code></strong></li></ul>",
              "keyRules": [
                "Never leave 1 or any composite number (like 4 or 15) inside a prime factorization.",
                "Always sort prime bases ascending and condense repeated primes into exponents (2² × 3 × 5).",
                "Total positive factors of p₁^a × p₂^b × ... = (a + 1)(b + 1)....",
                "N is a perfect square iff every exponent in its prime factorization is even; N is a perfect cube iff every exponent is divisible by 3.",
                "Distinct prime factors = number of unique prime bases (for 60 = 2² × 3¹ × 5¹, that's 3: {2, 3, 5}); total prime factors with multiplicity = sum of exponents (2 + 1 + 1 = 4)."
              ],
              "tricksAndTips": [
                "Trailing Zeros Shortcut: Every trailing zero comes from a pair of (2 × 5). Count min(exponent of 2, exponent of 5) to know trailing zeros instantly!",
                "Odd vs. Even Factors: To count ODD factors of 360 = 2³ × 3² × 5¹, drop 2³ and use (2 + 1)(1 + 1) = 6 odd factors; Even factors = 24 − 6 = 18 (or 3 × (2+1)(1+1) = 18).",
                "To verify your prime factorization, multiply the prime powers back together to confirm they equal the original number."
              ],
              "gmatTraps": [
                "Forgetting the '+1' in (a + 1)(b + 1): for 60 = 2² × 3¹ × 5¹, multiplying exponents 2×1×1 = 2 gives the WRONG count—you MUST add 1 (power 0 is allowed!) to get 3×2×2 = 12.",
                "Confusing 'number of distinct prime factors' (3 for 60) with 'total number of factors' (12 for 60) or 'sum of prime exponents' (4 for 60).",
                "Assuming 1 is a prime factor (1 is NOT prime!)."
              ],
              "tables": [
                {
                  "title": "High-Yield GMAT Formulas from N = 2^a × p₂^b × p₃^c",
                  "headers": [
                    "Quantity",
                    "Formula",
                    "Example for 360 = 2³ × 3² × 5¹"
                  ],
                  "rows": [
                    [
                      "Total Positive Factors",
                      "(a + 1)(b + 1)(c + 1)",
                      "(3+1)(2+1)(1+1) = 4 × 3 × 2 = 24"
                    ],
                    [
                      "Odd Positive Factors",
                      "(b + 1)(c + 1) (ignore 2^a)",
                      "(2+1)(1+1) = 3 × 2 = 6"
                    ],
                    [
                      "Even Positive Factors",
                      "a(b + 1)(c + 1) = Total − Odd",
                      "3 × 3 × 2 = 18 (24 − 6 = 18)"
                    ],
                    [
                      "Distinct Prime Factors",
                      "Count of distinct prime bases",
                      "3 distinct primes (2, 3, 5)"
                    ],
                    [
                      "Perfect Square Check",
                      "All exponents even (2k)",
                      "360 is NOT a square (2³ and 5¹ are odd powers)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Factoring 60 & Counting Total, Odd, and Even Factors of 360",
                  "steps": [
                    "Ladder for 60: 60 ÷ 2 = 30; 30 ÷ 2 = 15; 15 ÷ 3 = 5; 5 ÷ 5 = 1 → 60 = 2² × 3¹ × 5¹.",
                    "Total factors of 60 = (2 + 1)(1 + 1)(1 + 1) = 3 × 2 × 2 = 12 factors.",
                    "For 360 = 6 × 60 = 2³ × 3² × 5¹:",
                    "Total = (3+1)(2+1)(1+1) = 24 | Odd = (2+1)(1+1) = 6 | Even = 24 − 6 = 18."
                  ],
                  "answer": "60 has 12 factors | 360 has 24 total (6 odd, 18 even)"
                },
                {
                  "title": "Minimum Multiplier to Make a Perfect Square",
                  "steps": [
                    "Find the smallest positive integer k such that 360k is a perfect square.",
                    "Prime factorize 360 = 2³ × 3² × 5¹.",
                    "A perfect square requires ALL prime exponents to be EVEN.",
                    "3² is already even, while 2³ needs one 2 (to reach 2⁴) and 5¹ needs one 5 (to reach 5²).",
                    "Minimum k = 2 × 5 = 10 (Check: 360 × 10 = 3,600 = 60²)."
                  ],
                  "answer": "k = 10"
                }
              ]
            },
            {
              "id": "l4-common-hcf-lcm",
              "noteAnchor": "note-l4-common-hcf-lcm",
              "title": "Common Factors, Common Multiples, GCF (HCF) & LCM",
              "tags": [
                "HCF / GCF",
                "LCM",
                "Prime Powers",
                "Euclidean Method"
              ],
              "summary": "Find common factors and common multiples, and compute GCF (HCF) and LCM rapidly using listing, prime-power min/max exponents, common division ladders, and Euclidean division.",
              "shortNote": "HCF (GCF/GCD) = largest shared factor → take LOWEST exponent of primes present in ALL numbers. • LCM = smallest shared positive multiple → take HIGHEST exponent of EVERY prime present in ANY number. • Shortcuts: Co-prime → HCF = 1, LCM = ab; One divides the other → HCF = smaller, LCM = larger; HCF(a, b) always divides |a − b|.",
              "explanationHtml": "<p>Comparing factor and multiple lists across two or more integers reveals two critical landmarks:</p><ul><li><strong>Common Factors &amp; HCF (GCF / GCD):</strong> Shared divisors of all numbers (finite list, always includes <code>1</code>). The largest shared factor is the <strong>Greatest Common Factor (GCF / HCF)</strong>.</li><li><strong>Common Multiples &amp; LCM:</strong> Shared multiples of all numbers (infinite list; <em>every common multiple is a multiple of the LCM!</em>). The smallest positive shared multiple is the <strong>Least Common Multiple (LCM)</strong>.</li></ul><p><strong>Prime-Power Golden Rule:</strong> Factor each number into primes, then for <strong>HCF take the MINIMUM power of shared primes only</strong>, and for <strong>LCM take the MAXIMUM power of every prime appearing anywhere</strong>. For huge numbers without quick factorizations, use the <strong>Euclidean Division Method</strong> for HCF or the <strong>Common Ladder Method</strong> for LCM.</p>",
              "keyRules": [
                "HCF uses MIN exponent of SHARED primes (if a prime is missing from even one number, its min exponent is 0 → exclude it!).",
                "LCM uses MAX exponent of ALL primes appearing in ANY of the numbers.",
                "Every common factor divides the HCF; every common multiple is a multiple of the LCM.",
                "If a divides b evenly, then HCF(a, b) = a and LCM(a, b) = b.",
                "Euclidean Shortcut: HCF(a, b) always divides |a − b| (and any remainder r from a ÷ b)."
              ],
              "tricksAndTips": [
                "GMAT Difference-HCF Trick: To find HCF(1,001, 1,008), subtract them: 1,008 − 1,001 = 7! Since HCF must divide 7 and 7 divides 1,001 (7 × 143), HCF = 7 in 2 seconds!",
                "For consecutive integers (n, n + 1), HCF = 1; for consecutive evens (2k, 2k + 2), HCF = 2; for consecutive odds (2k + 1, 2k + 3), HCF = 1.",
                "To get the k-th common multiple of a and b, simply compute k × LCM(a, b)."
              ],
              "gmatTraps": [
                "Swapping min and max powers: taking MAX power for HCF or forgetting non-shared primes in LCM!",
                "In the LCM ladder for 3+ numbers (e.g., 12, 15, 20), forgetting to bring down a number unchanged when it doesn't divide evenly—or stopping before the bottom row is pairwise co-prime!",
                "Forgetting that in 3-number LCM ladder, you can divide if AT LEAST TWO numbers share a prime (whereas for 3-number HCF ladder, ALL three must divide!)."
              ],
              "tables": [
                {
                  "title": "HCF (GCF) vs. LCM via Prime Powers (Example: 24 and 36)",
                  "headers": [
                    "Method / Feature",
                    "HCF / GCF",
                    "LCM"
                  ],
                  "rows": [
                    [
                      "Prime Exponent Rule",
                      "MIN exponent of SHARED primes only",
                      "MAX exponent of ALL primes present"
                    ],
                    [
                      "24 = 2³ × 3¹ & 36 = 2² × 3²",
                      "2² × 3¹ = 4 × 3 = 12",
                      "2³ × 3² = 8 × 9 = 72"
                    ],
                    [
                      "Co-Prime Pair (8, 15)",
                      "HCF = 1",
                      "LCM = 8 × 15 = 120"
                    ],
                    [
                      "One Divides Other (15, 45)",
                      "HCF = 15 (smaller)",
                      "LCM = 45 (larger)"
                    ],
                    [
                      "All Common Values",
                      "Factors of HCF (1, 2, 3, 4, 6, 12)",
                      "Multiples of LCM (72, 144, 216, ...)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Prime Power (24 & 36) + Euclidean HCF (48 & 180)",
                  "steps": [
                    "Prime Powers for 24 & 36: 24 = 2³ × 3¹, 36 = 2² × 3².",
                    "HCF = min powers of shared primes = 2² × 3¹ = 12 | LCM = max powers = 2³ × 3² = 72.",
                    "Euclidean HCF for 48 and 180: 180 ÷ 48 = 3 remainder 36.",
                    "48 ÷ 36 = 1 remainder 12; then 36 ÷ 12 = 3 remainder 0 → Stop! Last non-zero divisor = 12."
                  ],
                  "answer": "HCF(24,36)=12, LCM(24,36)=72 | HCF(48,180)=12"
                },
                {
                  "title": "Common Division Ladder for LCM(12, 15, 20)",
                  "steps": [
                    "Write 12, 15, 20 in a row. Divide by 2 (divides 12 & 20): 6, 15, 10 (bring 15 down).",
                    "Divide by 2 again (divides 6 & 10): 3, 15, 5 (bring 15 down).",
                    "Divide by 3 (divides 3 & 15): 1, 5, 5 (bring 5 down).",
                    "Divide by 5 (divides 5 & 5): 1, 1, 1 → Stop! Multiply left divisors: 2 × 2 × 3 × 5 = 60."
                  ],
                  "answer": "LCM(12, 15, 20) = 60"
                }
              ]
            },
            {
              "id": "l4-hcf-lcm-relation",
              "noteAnchor": "note-l4-hcf-lcm-relation",
              "title": "HCF × LCM = Product & GMAT Word-Problem Applications",
              "tags": [
                "HCF × LCM = ab",
                "Word Problems",
                "Remainders",
                "3-Number Warning"
              ],
              "summary": "Use HCF × LCM = a × b for two integers (and know why it fails for 3+), translate tiling/grouping vs. cycles/track word problems, and solve HCF/LCM remainder problems cleanly.",
              "shortNote": "2-Number Identity: HCF(a, b) × LCM(a, b) = a × b (WARNINGS: FAILS for 3 numbers! Also HCF MUST divide LCM!). • HCF ≤ small ≤ large ≤ LCM; write a = H·x, b = H·y with HCF(x, y) = 1 → LCM = H·x·y. • Word Clues: HCF = greatest/largest split/tiles; LCM = earliest/simultaneous/bells/circular track. • Remainders: Greatest divisor leaving r₁, r₂ on A, B = HCF(A−r₁, B−r₂) (> max r); Smallest number leaving same r on a, b = LCM(a, b) + r.",
              "explanationHtml": "<p>For any <strong>two positive integers</strong> <code>a</code> and <code>b</code>:</p><p><code>HCF(a, b) × LCM(a, b) = a × b</code></p><p>Why? Because HCF captures the overlapping prime powers (minimum exponent) while LCM captures the remaining prime powers (maximum exponent); multiplying them sums every prime's min + max exponents, reconstructing <code>a × b</code> (e.g., for <code>12</code> and <code>18</code>: <code>6 × 36 = 216 = 12 × 18</code>).</p><ul><li><strong>Three-Number Warning:</strong> This product identity is strictly for <strong>two numbers only</strong>! For <code>2, 4, 6</code>: <code>HCF = 2</code> and <code>LCM = 12</code>, giving <code>2 × 12 = 24 ≠ 2 × 4 × 6 = 48</code>.</li><li><strong>Word-Problem Split:</strong> Use <strong>HCF</strong> when breaking larger quantities into the <em>largest equal groups/tiles/pieces</em> with nothing left over; use <strong>LCM</strong> when waiting for repeating cycles (<em>traffic lights, bells, circular-track runners</em>) to align again.</li><li><strong>GMAT Co-Prime Parameterization:</strong> If <code>HCF(a, b) = H</code>, write <code>a = Hx</code> and <code>b = Hy</code> where <code>HCF(x, y) = 1</code>. Then <code>LCM(a, b) = Hxy</code>!</li></ul>",
              "keyRules": [
                "HCF × LCM = Product of two numbers (HCF(a, b) × LCM(a, b) = a × b) holds for ANY two positive integers a, b (NEVER three!).",
                "HCF ALWAYS divides LCM evenly (LCM ÷ HCF must be an integer).",
                "For any positive integers: HCF ≤ smallest number ≤ largest number ≤ LCM.",
                "HCF & LCM of Reduced Fractions: HCF(a/b, c/d) = HCF(a, c) / LCM(b, d), and LCM(a/b, c/d) = LCM(a, c) / HCF(b, d) (ALWAYS reduce fractions first!).",
                "Zero Factor/Multiple Boundary: 0 is a multiple of EVERY non-zero integer (0 = k × 0), whereas 0 is NEVER a factor of any non-zero integer (k/0 is undefined).",
                "Remainder Tricks: Smallest number leaving common remainder r when divided by a, b is LCM(a, b) + r (or if a−r₁ = b−r₂ = k is constant, LCM(a, b) − k!).",
                "Greatest divisor dividing A, B with remainders r₁, r₂ is HCF(A − r₁, B − r₂), provided HCF > max(r₁, r₂)."
              ],
              "tricksAndTips": [
                "Rearranged Formulas: LCM = (a × b)/HCF | HCF = (a × b)/LCM | Unknown b = (HCF × LCM)/a.",
                "Instant Feasibility Check: Can two numbers have HCF = 6 and LCM = 40? NO—40 is not divisible by 6!",
                "Counting Valid Pairs (a, b): Given HCF = H and LCM = L, solve xy = L/H for CO-PRIME pairs (x, y) only! Each co-prime pair gives (Hx, Hy)."
              ],
              "gmatTraps": [
                "3-Number Product Trap: Applying HCF × LCM = a × b × c to three numbers (e.g., 2, 4, 6 → 2×12 = 24 ≠ 48)!",
                "Remainder > Divisor Trap: When subtracting remainders to find HCF(A − r₁, B − r₂), verify the resulting HCF is strictly GREATER than every remainder (otherwise no such divisor exists!).",
                "Forgetting the co-prime condition in a = Hx, b = Hy: if x and y share a factor, the actual HCF exceeds H!"
              ],
              "tables": [
                {
                  "title": "HCF vs. LCM Word-Problem Clues & Formulas",
                  "headers": [
                    "Concept",
                    "Clue Words / Formula",
                    "Worked Example"
                  ],
                  "rows": [
                    [
                      "Find Second Number b",
                      "b = (HCF × LCM) / a",
                      "HCF=4, LCM=48, a=12 → b = (4×48)/12 = 16"
                    ],
                    [
                      "HCF Word Problems",
                      "Greatest, largest, maximum, equal tiles/packs, cut evenly",
                      "12m × 8m room → largest square tile = HCF(12,8) = 4m"
                    ],
                    [
                      "LCM Word Problems",
                      "Earliest, smallest, next together, bells, lights, laps",
                      "15s & 20s lights at 8:00 AM → LCM = 60s → 8:01 AM"
                    ],
                    [
                      "LCM + Remainder",
                      "Smallest number leaving remainder r on a & b → LCM + r",
                      "Div by 6 & 8 leaving rem 5 → LCM(6,8) + 5 = 29"
                    ],
                    [
                      "HCF − Remainders",
                      "Greatest divisor of A, B with rem r₁, r₂ → HCF(A−r₁, B−r₂)",
                      "Divides 62 (R 2) & 79 (R 4) → HCF(60, 75) = 15 (> 4 ✅)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Classic Tiling (HCF) vs. Circular Track & Lights (LCM)",
                  "steps": [
                    "(a) A 12 m × 8 m floor must be paved with identical square tiles of largest possible side length without cutting. Side = HCF(12, 8) = 4 m (using (12÷4)×(8÷4) = 6 tiles).",
                    "(b) Two traffic lights turn green every 15 s and 20 s starting at 8:00 AM. Next green together = LCM(15, 20) = 60 s = 1 min → 8:01 AM.",
                    "(c) Runners take 12 min and 18 min per lap starting together. Meet at start again = LCM(12, 18) = 36 min."
                  ],
                  "answer": "(a) 4 m tile | (b) 8:01 AM | (c) 36 minutes"
                },
                {
                  "title": "Finding Unknown b, Remainder Trick & 3-Number Warning",
                  "steps": [
                    "(a) Two numbers have HCF = 4 and LCM = 48. If one is 12, find the other: b = (4 × 48) / 12 = 192 / 12 = 16 (Check: HCF(12,16)=4, LCM=48).",
                    "(b) Smallest positive integer leaving remainder 5 when divided by 6 and 8: LCM(6, 8) + 5 = 24 + 5 = 29.",
                    "(c) 3-Number Warning: For (2, 4, 6), HCF = 2 and LCM = 12 → HCF × LCM = 24, whereas 2 × 4 × 6 = 48 (not equal!)."
                  ],
                  "answer": "(a) 16 | (b) 29 | (c) 24 ≠ 48"
                }
              ]
            }
          ]
        },
        {
          "id": 5,
          "title": "Divisibility Rules",
          "badge": "Speed Toolkit",
          "priorityTag": "Rapid Mental Math",
          "overview": "Determine divisibility and remainders in seconds across all 14 divisors (2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 25, 100), split composite divisors strictly into co-prime pairs, and solve missing-digit and large-number problems without long division.",
          "shortSummary": [
            "Tail rules: 2 (even last digit), 5 (0 or 5), 10 (0), 4 (last 2 ÷ 4), 25 (00,25,50,75), 100 (00), 8 (last 3 ÷ 8). Remainders also depend ONLY on that tail!",
            "Digit-sum rules: 3 (sum ÷ 3) & 9 (sum ÷ 9); cast out 9s/pairs of 9 for 2-second checks; digit-sum remainder = number's remainder mod 3 or 9.",
            "7: double last digit & subtract from front (371 → 37 − 2 = 35 ✅). 11: alternating digit sum (Odd − Even) is 0 or multiple of 11 (9,185 → 17 − 6 = 11 ✅).",
            "Composite co-prime split (HCF = 1!): 6 = 2×3, 12 = 3×4 (NOT 2×6!), 15 = 3×5, 24 = 3×8 (NOT 4×6!), 36 = 4×9, 72 = 8×9; or compare prime-power exponents.",
            "Missing digits (0–9, leading ≠ 0): for 2 unknowns (54x2y ÷ 15), solve tail y FIRST! For primes like 7, 13, 19, split into friendly chunks (693 = 700 − 7)."
          ],
          "masteryTargets": [
            "Determine whether a number is divisible by another number quickly and accurately"
          ],
          "topics": [
            {
              "id": "l5-div-last-digits",
              "noteAnchor": "note-l5-div-last-digits",
              "title": "Divisibility Rules for 2, 4, 5, 8, 10, 25 & 100",
              "tags": [
                "Divisibility",
                "Last-Digit Rules",
                "Tail Remainders"
              ],
              "summary": "Test divisibility—and find exact remainders—for 2, 4, 5, 8, 10, 25, and 100 by inspecting only the last 1, 2, or 3 digits.",
              "shortNote": "Last 1 digit: 2 (even: 0,2,4,6,8), 5 (0 or 5), 10 (0). • Last 2 digits: 4 (div by 4 or 00), 25 (00, 25, 50, 75), 100 (00). • Last 3 digits: 8 (div by 8 or 000). Speed check for 8: even hundreds → check last 2; odd hundreds → (last 2 + 4) ÷ 8. • GMAT Remainder Bonus: Remainder mod 2, 4, 5, 8, 10, 25, or 100 = Remainder of the tail digits alone!",
              "explanationHtml": "<p>Because <code>10 = 2 × 5</code>, <code>100 = 4 × 25</code>, and <code>1,000 = 8 × 125</code>, every digit ahead of the tail represents a multiple of <code>10, 100, or 1,000</code> and is already divisible by the divisor. Thus, you can ignore the entire front of any huge integer:</p><ul><li><strong>Last 1 digit (2, 5, 10):</strong> Divisible by <code>2</code> if units digit is <code>0, 2, 4, 6, 8</code>; by <code>5</code> if units digit is <code>0</code> or <code>5</code>; by <code>10</code> if units digit is <code>0</code>.</li><li><strong>Last 2 digits (4, 25, 100):</strong> Divisible by <code>4</code> if last 2 digits divide by 4 (e.g., <code>5,316</code>: <code>16 ÷ 4 = 4</code> ✅); by <code>25</code> if ending in <code>00, 25, 50, 75</code>; by <code>100</code> if ending in <code>00</code>.</li><li><strong>Last 3 digits (8):</strong> Divisible by <code>8</code> if last 3 digits divide by 8 (e.g., <code>7,120</code>: <code>120 ÷ 8 = 15</code> ✅).</li></ul>",
              "keyRules": [
                "Divisible by 2 ↔ last digit is even (0, 2, 4, 6, 8). Example: 348 ✅ | 517 ❌.",
                "Divisible by 5 ↔ last digit is 0 or 5. Example: 765 ✅ | 482 ❌.",
                "Divisible by 10 ↔ last digit is 0. Example: 1,290 ✅ | 1,295 ❌.",
                "Divisible by 4 ↔ last 2 digits divisible by 4 (or 00). Example: 5,316 ✅ | 5,318 ❌.",
                "Divisible by 25 ↔ last 2 digits are 00, 25, 50, or 75. Example: 4,875 ✅ | 4,860 ❌.",
                "Divisible by 100 ↔ last 2 digits are 00. Example: 9,400 ✅ | 9,450 ❌.",
                "Divisible by 8 ↔ last 3 digits divisible by 8 (or 000). Example: 7,120 ✅ | 7,124 ❌."
              ],
              "tricksAndTips": [
                "2-Second Check for 8: Look at the hundreds digit. If EVEN, check if the last 2 digits divide by 8; if ODD, add 4 to the last 2 digits and check ÷ 8! (E.g., 7,120: hundreds digit 1 is odd → 20 + 4 = 24 ÷ 8 ✅!)",
                "2-Second Check for 4: If tens digit is EVEN, units must be 0, 4, or 8; if tens digit is ODD, units must be 2 or 6!",
                "Remainder Shortcut: To find 9,876,543 mod 8 or mod 25, only divide 543 by 8 (R 7) or 43 by 25 (R 18)!"
              ],
              "gmatTraps": [
                "Checking only the last 2 digits for 8: 7,124 ends in 24 (divisible by 4), yet 124 ÷ 8 = 15 R 4 (NOT divisible by 8!).",
                "Thinking a single- or two-digit number can't use the rule (just pad leading zeros mentally: 16 → 016 for 8).",
                "Assuming divisible by 4 implies divisible by 8 (true in reverse: ÷ 8 → ÷ 4 → ÷ 2)."
              ],
              "tables": [
                {
                  "title": "Complete Last-Digit Divisibility Rules (2, 4, 5, 8, 10, 25, 100)",
                  "headers": [
                    "Divisor",
                    "Tail Checked",
                    "Exact Rule",
                    "Yes ✅ vs. No ❌ Example"
                  ],
                  "rows": [
                    [
                      "2",
                      "Last 1 digit",
                      "Ends in 0, 2, 4, 6, or 8",
                      "348 ✅ | 517 ❌"
                    ],
                    [
                      "5",
                      "Last 1 digit",
                      "Ends in 0 or 5",
                      "765 ✅ | 482 ❌"
                    ],
                    [
                      "10",
                      "Last 1 digit",
                      "Ends in 0",
                      "1,290 ✅ | 1,295 ❌"
                    ],
                    [
                      "4",
                      "Last 2 digits",
                      "Last 2 digits divisible by 4 (or 00)",
                      "5,316 ✅ (16÷4=4) | 5,318 ❌"
                    ],
                    [
                      "25",
                      "Last 2 digits",
                      "Ends in 00, 25, 50, or 75",
                      "4,875 ✅ | 4,860 ❌"
                    ],
                    [
                      "100",
                      "Last 2 digits",
                      "Ends in 00",
                      "9,400 ✅ | 9,450 ❌"
                    ],
                    [
                      "8",
                      "Last 3 digits",
                      "Last 3 digits divisible by 8 (or 000)",
                      "7,120 ✅ (120÷8=15) | 7,124 ❌"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Testing 74,312 Against All 7 Tail Divisors",
                  "steps": [
                    "Check 2, 5, 10 (last digit 2): Even → ÷ 2 ✅; not 0 or 5 → ÷ 5 ❌, ÷ 10 ❌.",
                    "Check 4, 25, 100 (last 2 digits 12): 12 ÷ 4 = 3 → ÷ 4 ✅; not 00/25/50/75 → ÷ 25 ❌, ÷ 100 ❌.",
                    "Check 8 (last 3 digits 312): Hundreds digit 3 is odd → 12 + 4 = 16 ÷ 8 = 2 (or 312 ÷ 8 = 39) → ÷ 8 ✅."
                  ],
                  "answer": "Divisible by 2, 4, and 8; NOT divisible by 5, 10, 25, or 100"
                },
                {
                  "title": "GMAT Tail-Digit Remainder Trick",
                  "steps": [
                    "Find the remainder when 9,876,543 is divided by (a) 4, (b) 8, and (c) 25.",
                    "(a) Mod 4 → check last 2 digits 43: 43 = 4 × 10 + 3 → Remainder = 3.",
                    "(b) Mod 8 → check last 3 digits 543: 543 = 544 − 1 (or 8 × 67 + 7) → Remainder = 7.",
                    "(c) Mod 25 → check last 2 digits 43: 43 = 25 × 1 + 18 → Remainder = 18."
                  ],
                  "answer": "(a) 3 | (b) 7 | (c) 18"
                }
              ]
            },
            {
              "id": "l5-div-digit-sum",
              "noteAnchor": "note-l5-div-digit-sum",
              "title": "Divisibility Rules for 3 and 9 (Digit Sum & Casting Out 9s)",
              "tags": [
                "Divisibility by 3 & 9",
                "Casting Out 9s",
                "Digit Sum"
              ],
              "summary": "Check divisibility and remainders for 3 and 9 via digit sums, accelerate huge numbers with Casting-Out-9s, and avoid extending the digit-sum rule to 6 or 27.",
              "shortNote": "3: Sum of all digits divisible by 3 (471 → 4+7+1=12 ✅). 9: Sum of all digits divisible by 9 (6,588 → 6+5+8+8=27 ✅). • Casting-Out-9s: Cross out 0s, 9s, and pairs summing to 9 (e.g., 9,182,736 → all cancel → ÷ 9!). • GMAT Insight: Remainder mod 3 (or 9) = Remainder of digit sum mod 3 (or 9)! Reordering digits NEVER changes mod 3 or mod 9 remainder.",
              "explanationHtml": "<p>Because every power of ten leaves a remainder of <code>1</code> when divided by <code>9</code> or <code>3</code> (<code>10 = 9 + 1</code>, <code>100 = 99 + 1</code>, <code>1,000 = 999 + 1</code>), a number's remainder modulo <code>9</code> (or <code>3</code>) depends <strong>solely on the sum of its digits</strong>:</p><ul><li><strong>Rule for 3:</strong> Divisible by <code>3</code> iff the sum of all digits is divisible by <code>3</code> (<code>471 → 4+7+1 = 12</code> ✅; <code>472 → 13</code> ❌).</li><li><strong>Rule for 9:</strong> Divisible by <code>9</code> iff the sum of all digits is divisible by <code>9</code> (<code>6,588 → 6+5+8+8 = 27</code> ✅; <code>6,589 → 28</code> ❌).</li><li><strong>Casting-Out-9s Speed Trick:</strong> On long numbers like <code>9,182,736</code>, don't sum everything—cross out any <code>9</code> and any groups summing to <code>9</code> (<code>1+8</code>, <code>2+7</code>, <code>3+6</code>). Whatever remains determines the remainder mod <code>9</code>!</li></ul>",
              "keyRules": [
                "Divisible by 3 ↔ sum of digits is divisible by 3.",
                "Divisible by 9 ↔ sum of digits is divisible by 9.",
                "Remainder of N ÷ 9 equals the remainder of (digit sum of N) ÷ 9 (same for ÷ 3!).",
                "Any number divisible by 9 is ALWAYS divisible by 3, though the converse is false (e.g., 12 is divisible by 3, not 9).",
                "For any integer N and any scrambled permutation N' of its digits, N − N' is ALWAYS divisible by 9!"
              ],
              "tricksAndTips": [
                "Casting-Out-3s / 9s: When testing for 3, cross out 0, 3, 6, 9 immediately and cancel pairs like (1,2), (4,5), (7,8) whose sum is a multiple of 3!",
                "Recursive Digit Sum (Digital Root): If the digit sum is still large (e.g., 87), sum its digits again (8 + 7 = 15 → 1 + 5 = 6) until 1 digit remains!"
              ],
              "gmatTraps": [
                "27 / 6 Digit-Sum Trap: The digit-sum rule works ONLY for 3 and 9—NEVER for 6, 12, 18, or 27! Counterexample: 9,981 has digit sum 9+9+8+1 = 27, yet 9,981 ÷ 27 = 369 R 18 (NOT divisible by 27!).",
                "Assuming 'digit sum is divisible by 3' proves divisibility by 6 (you must ALSO check that the number is even!)."
              ],
              "tables": [
                {
                  "title": "Digit-Sum Rules: 3 vs. 9",
                  "headers": [
                    "Divisor",
                    "Rule",
                    "Remainder Property",
                    "Yes ✅ vs. No ❌ Example"
                  ],
                  "rows": [
                    [
                      "3",
                      "Sum of digits ÷ 3",
                      "N mod 3 = (digit sum) mod 3",
                      "471 ✅ (sum=12) | 472 ❌ (sum=13, R 1)"
                    ],
                    [
                      "9",
                      "Sum of digits ÷ 9",
                      "N mod 9 = (digit sum) mod 9",
                      "6,588 ✅ (sum=27) | 6,589 ❌ (sum=28, R 1)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Casting Out 9s on Huge Numbers in 2 Seconds",
                  "steps": [
                    "Test 9,182,736 and 4,715,829 for divisibility by 9 (and find 4,715,831 mod 9).",
                    "For 9,182,736: cancel 9, cancel (1+8), cancel (2+7), cancel (3+6) → 0 left → Divisible by 9 ✅.",
                    "For 4,715,829: cancel 9, cancel (4+5), cancel (7+2), cancel (1+8) → 0 left → Divisible by 9 ✅.",
                    "For 4,715,831: cancel (4+5), (1+8), (7+3+1 = 11 → 11 mod 9 = 2) → Remainder mod 9 is 2 ❌."
                  ],
                  "answer": "9,182,736 and 4,715,829 ÷ 9 ✅ | 4,715,831 leaves remainder 2"
                },
                {
                  "title": "GMAT Digit-Permutation Trap",
                  "steps": [
                    "Let N be a 5-digit integer and N' be formed by rearranging the digits of N. Must N − N' be divisible by 9?",
                    "Both N and N' have the exact same digits, so they have the exact same digit sum S.",
                    "Therefore N mod 9 = S mod 9 and N' mod 9 = S mod 9.",
                    "Subtracting cancels the remainder: (N − N') mod 9 = 0 → Always divisible by 9!"
                  ],
                  "answer": "Yes — ALWAYS divisible by 9 (and by 3)"
                }
              ]
            },
            {
              "id": "l5-div-7-11",
              "noteAnchor": "note-l5-div-7-11",
              "title": "Divisibility Rules for 7 and 11 (and the 1001 Super-Trick)",
              "tags": [
                "Divisibility by 7",
                "Divisibility by 11",
                "1001 = 7×11×13"
              ],
              "summary": "Apply the double-last-digit subtraction rule for 7, the alternating digit-sum rule for 11, and the GMAT 1001 = 7 × 11 × 13 three-digit block trick.",
              "shortNote": "Rule for 7: Remove last digit d, double it (2d), subtract from front (rest − 2d). Repeat until 0 or ±multiple of 7 (371 → 37 − 2 = 35 ✅). • Rule for 11: (Sum of odd-position digits) − (Sum of even-position digits) = 0 or ±multiple of 11 (9,185 → (9+8)−(1+5) = 11 ✅). • 1001 Super-Trick: 1,001 = 7 × 11 × 13! Any repeated 3-digit integer ABCABC (e.g., 418,418) is ALWAYS divisible by 7, 11, and 13!",
              "explanationHtml": "<p>Primes <code>7</code> and <code>11</code> have dedicated mental tests that bypass long division completely:</p><ul><li><strong>Rule for 7 (Double Last Digit &amp; Subtract):</strong> Peel off the last digit <code>d</code>, double it (<code>2d</code>), and subtract it from the truncated front part. Repeat until small. Divisible by <code>7</code> iff the result is <code>0</code> or a multiple of <code>7</code> (<code>371 → 37 − 2(1) = 35</code> ✅).</li><li><strong>Rule for 11 (Alternating Digit Sum):</strong> Add the digits in odd positions (1st, 3rd, 5th...) and add the digits in even positions (2nd, 4th, 6th...). If <code>(Odd Sum) − (Even Sum)</code> equals <code>0</code> or a multiple of <code>11</code> (<code>±11, ±22, ...</code>), the number is divisible by <code>11</code> (<code>9,185 → (9 + 8) − (1 + 5) = 17 − 6 = 11</code> ✅).</li><li><strong>GMAT 1001 = 7 × 11 × 13 Block Trick:</strong> Group a 4- to 6-digit number into 3-digit blocks from right to left and subtract: <code>Right Block − Left Block</code>. Because <code>1,001 = 7 × 11 × 13</code>, the original number is divisible by <code>7</code>, <code>11</code>, or <code>13</code> iff that small 3-digit difference is divisible by <code>7</code>, <code>11</code>, or <code>13</code>!</li></ul>",
              "keyRules": [
                "Divisible by 7 ↔ (front digits − 2 × last digit) is 0 or a multiple of 7 (including negative multiples like −7).",
                "Divisible by 11 ↔ (Odd-position sum − Even-position sum) is 0 or a multiple of 11 (0, ±11, ±22...).",
                "1,001 = 7 × 11 × 13: Any 6-digit repeated block ABCABC = ABC × 1,001 is ALWAYS divisible by 7, 11, and 13.",
                "Remember that 0 as a final difference IS divisible by 7 and by 11 (0 ÷ 7 = 0, 0 ÷ 11 = 0)."
              ],
              "tricksAndTips": [
                "Always stop the 7-test as soon as you recognize a 2-digit multiple (or add/subtract 7s cleanly—or use friendly chunks like 693 = 700 − 7!).",
                "To get the exact REMAINDER mod 11 (not just divisibility), ALWAYS compute alternating sum from RIGHT TO LEFT: (Units − Tens + Hundreds − Thousands + ...) mod 11!",
                "Two-digit multiple of 11 check: repeating digits like 22, 55, 88 are divisible by 11; 3-digit palindrome 'a(a+b)b' like 121, 143, 253 has middle = outer sum → divisible by 11!"
              ],
              "gmatTraps": [
                "Thinking a difference of 0 in the 11-rule (or 7-rule) fails—0 IS divisible by 11 and 7!",
                "Using |Odd − Even| for remainder mod 11: for 21, |2 − 1| = 1, which is WRONG because 21 = 11(1) + 10 (remainder 10)! Always compute right-to-left (Units − Tens + Hundreds − ...): 1 − 2 = −1 ≡ 10 (mod 11).",
                "Confusing the 7-rule with 'add 2× last digit' (subtract 2d for 7; note +5d also works, since 21 = 7×3, giving −2d + 7d = +5d!)."
              ],
              "tables": [
                {
                  "title": "Divisibility Rules for 7, 11, and 1,001 (7 × 11 × 13)",
                  "headers": [
                    "Divisor",
                    "Method",
                    "Worked Yes ✅",
                    "Worked No ❌"
                  ],
                  "rows": [
                    [
                      "7",
                      "Truncate last digit d: (rest − 2d) ÷ 7",
                      "371 → 37 − 2(1) = 35 ✅",
                      "519 → 51 − 2(9) = 33 ❌"
                    ],
                    [
                      "11",
                      "(Odd-pos sum − Even-pos sum) ÷ 11",
                      "9,185 → (9+8)−(1+5) = 11 ✅",
                      "4,192 → (4+9)−(1+2) = 10 ❌"
                    ],
                    [
                      "1,001 (7, 11, 13)",
                      "Right 3-digit block − Left 3-digit block",
                      "418,418 → 418 − 418 = 0 (all 3 ✅)",
                      "123,130 → 130 − 123 = 7 (÷7 ✅, ÷11/13 ❌)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Step-by-Step Rules for 7 (2,415) and 11 (135,795)",
                  "steps": [
                    "Test 2,415 for 7: remove 5 → 241 − 2(5) = 231. Repeat on 231: remove 1 → 23 − 2(1) = 21. Since 21 = 7 × 3, 2,415 is divisible by 7 ✅ (2,415 ÷ 7 = 345).",
                    "Test 135,795 for 11: Odd positions (1st, 3rd, 5th) = 1 + 5 + 9 = 15; Even positions (2nd, 4th, 6th) = 3 + 7 + 5 = 15.",
                    "Difference = 15 − 15 = 0 → Divisible by 11 ✅ (135,795 ÷ 11 = 12,345)."
                  ],
                  "answer": "2,415 ÷ 7 ✅ | 135,795 ÷ 11 ✅"
                },
                {
                  "title": "GMAT 1001 Block Trick on 6-Digit Numbers",
                  "steps": [
                    "Is 123,130 divisible by 7, 11, or 13?",
                    "Split into 3-digit blocks: 123 and 130. Subtract: 130 − 123 = 7.",
                    "Since 7 is divisible by 7, 123,130 is divisible by 7 ✅ (123,130 = 123 × 1,001 + 7).",
                    "Since 7 is NOT divisible by 11 or 13, 123,130 is divisible by NEITHER 11 nor 13 ❌."
                  ],
                  "answer": "Divisible by 7 only (NOT 11 or 13)"
                }
              ]
            },
            {
              "id": "l5-div-composite",
              "noteAnchor": "note-l5-div-composite",
              "title": "Divisibility for 6, 12, 15, Composite Numbers & Prime Factorization",
              "tags": [
                "6, 12, 15",
                "Co-Prime Splitting",
                "Prime Factorization Divisibility"
              ],
              "summary": "Master divisibility rules for 6, 12, 15 (and 14, 18, 24, 36, 45, 72), enforce the co-prime splitting law (24 = 3 × 8, NOT 4 × 6), and test exponential expressions using prime factorization.",
              "shortNote": "6 = 2 × 3 (even & sum ÷ 3); 12 = 3 × 4 (sum ÷ 3 & last 2 ÷ 4); 15 = 3 × 5 (sum ÷ 3 & ends in 0/5). • Co-Prime Law: Composite C = a × b works ONLY if HCF(a, b) = 1! Use 24 = 3×8 (NOT 4×6!), 36 = 4×9, 72 = 8×9. • Prime Factorization: A is divisible by B iff EVERY prime in B appears in A with exponent ≥ B's exponent.",
              "explanationHtml": "<p>To test divisibility by a <strong>composite number</strong> without doing long division, you have two GMAT superpowers:</p><ul><li><strong>1. Co-Prime Splitting Rule:</strong> If <code>C = a × b</code> where <strong><code>HCF(a, b) = 1</code> (co-prime)</strong>, then <code>N</code> is divisible by <code>C</code> iff <code>N</code> passes BOTH the rule for <code>a</code> and the rule for <code>b</code>:<br/>• <strong>6 (2 × 3):</strong> Even AND digit sum divisible by 3 (<code>234</code> ✅). <br/>• <strong>12 (3 × 4):</strong> Digit sum divisible by 3 AND last 2 digits divisible by 4 (<code>516</code> ✅). <br/>• <strong>15 (3 × 5):</strong> Digit sum divisible by 3 AND ends in <code>0</code> or <code>5</code> (<code>435</code> ✅).</li><li><strong>Why Factors MUST Be Co-Prime:</strong> Splitting <code>24</code> as <code>4 × 6</code> FAILS because <code>HCF(4, 6) = 2 ≠ 1</code>: <code>36</code> divides by both 4 and 6, yet 36 is NOT divisible by 24! Always choose <strong><code>24 = 3 × 8</code></strong> (<code>HCF = 1</code>).</li><li><strong>2. Prime Factorization Divisibility:</strong> <code>A</code> is divisible by <code>B</code> iff EVERY prime base in <code>B</code> is present inside <code>A</code> with an exponent at least as large (<code>exp_A(p) ≥ exp_B(p)</code>).</li></ul>",
              "keyRules": [
                "Divisible by 6 ↔ divisible by 2 and 3 (co-prime). Example: 234 ✅.",
                "Divisible by 12 ↔ divisible by 3 and 4 (co-prime). Example: 516 ✅.",
                "Divisible by 15 ↔ divisible by 3 and 5 (co-prime). Example: 435 ✅.",
                "Never split a composite divisor into non-co-prime factors (12 ≠ 2×6; 24 ≠ 4×6; 36 ≠ 6×6)—powers of a single prime (4, 8, 9, 25) must use direct power rules!",
                "In prime factorization form, A ÷ B is an integer iff every prime factor of B appears in A with exponent ≥ its exponent in B (subtract exponents for the quotient)."
              ],
              "tricksAndTips": [
                "Quick GMAT Co-Prime Pairs: 6 = 2×3 | 12 = 3×4 | 14 = 2×7 | 15 = 3×5 | 18 = 2×9 | 24 = 3×8 | 36 = 4×9 | 45 = 5×9 | 72 = 8×9 | 88 = 8×11.",
                "Exponential DS Shortcut: Asked 'Is 2⁴ × 3³ × 5² × 7 divisible by 36?', write 36 = 2² × 3², check 4 ≥ 2 and 3 ≥ 2 → YES in 3 seconds!",
                "Minimum Missing Multiplier: Compare prime powers of A vs B and collect only the deficit primes! E.g., 180 = 2²×3²×5 vs 24 = 2³×3¹ → short by one 2 → multiply 180 × 2 = 360!"
              ],
              "gmatTraps": [
                "Non-Co-Prime Trap #1: '18 is divisible by 2 and 6, so 18 is divisible by 12' — FALSE (2 and 6 share factor 2!).",
                "Non-Co-Prime Trap #2: '36 is divisible by 4 and 6, so 36 is divisible by 24' — FALSE (4 and 6 share factor 2; must check 3 and 8!).",
                "Thinking 18 = 3 × 6 works (it fails: 12 is divisible by 3 and 6, not 18! Always use 18 = 2 × 9).",
                "When comparing prime factorizations, ignoring a prime that appears in B but is missing completely (exponent 0) from A."
              ],
              "tables": [
                {
                  "title": "Composite Divisors & Mandatory Co-Prime Pairs",
                  "headers": [
                    "Composite Divisor",
                    "Co-Prime Split (HCF = 1)",
                    "DO NOT Use (HCF > 1)",
                    "Worked Example"
                  ],
                  "rows": [
                    [
                      "6",
                      "2 × 3",
                      "—",
                      "234: even & 2+3+4=9 (÷3) ✅"
                    ],
                    [
                      "12",
                      "3 × 4",
                      "2 × 6 (trap: 18!)",
                      "516: 5+1+6=12 (÷3) & 16 (÷4) ✅"
                    ],
                    [
                      "14",
                      "2 × 7",
                      "—",
                      "154: even & 15 − 8 = 7 ✅"
                    ],
                    [
                      "15",
                      "3 × 5",
                      "—",
                      "435: 4+3+5=12 (÷3) & ends in 5 ✅"
                    ],
                    [
                      "18",
                      "2 × 9",
                      "3 × 6 (trap: 12!)",
                      "576: even & 5+7+6=18 (÷9) ✅"
                    ],
                    [
                      "24",
                      "3 × 8",
                      "4 × 6 (trap: 36!)",
                      "1,104: 1+1+0+4=6 (÷3) & 104 (÷8) ✅"
                    ],
                    [
                      "36",
                      "4 × 9",
                      "6 × 6 or 2 × 18",
                      "936: 36 (÷4) & 9+3+6=18 (÷9) ✅"
                    ],
                    [
                      "45",
                      "5 × 9",
                      "3 × 15",
                      "675: ends in 5 & 6+7+5=18 (÷9) ✅"
                    ],
                    [
                      "72",
                      "8 × 9",
                      "6 × 12 or 4 × 18",
                      "4,320: 320 (÷8) & 4+3+2+0=9 (÷9) ✅"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Testing 4,320 Across 15, 24, 36, and 45 via Co-Prime Splits",
                  "steps": [
                    "Gather base checks on 4,320: ends in 0 (÷2, ÷5 ✅); 4+3+2+0 = 9 (÷3, ÷9 ✅); last 2 digits 20 (÷4 ✅); last 3 digits 320 (320÷8=40 ✅).",
                    "Divisible by 15 (3 × 5)? Passes 3 and 5 → ✅ (4,320 ÷ 15 = 288).",
                    "Divisible by 24 (3 × 8)? Passes 3 and 8 → ✅ (4,320 ÷ 24 = 180).",
                    "Divisible by 36 (4 × 9) and 45 (5 × 9)? Passes 4, 5, and 9 → Both ✅ (4,320 ÷ 36 = 120; 4,320 ÷ 45 = 96)."
                  ],
                  "answer": "4,320 is divisible by 15, 24, 36, and 45"
                },
                {
                  "title": "Prime Factorization Divisibility: 360 vs. 24 & 180 vs. 24",
                  "steps": [
                    "Factor 24 = 2³ × 3¹; 360 = 2³ × 3² × 5¹; 180 = 2² × 3² × 5¹.",
                    "Check 360 ÷ 24: prime 2 has 3 ≥ 3 ✅, prime 3 has 2 ≥ 1 ✅ → Divisible! Quotient = leftover 3¹ × 5¹ = 15.",
                    "Check 180 ÷ 24: prime 2 in 180 is only 2², whereas 24 requires 2³ (2 < 3) → NOT divisible ❌ (short by one factor of 2).",
                    "Bonus: Is 2⁴ × 3³ × 5² × 7 divisible by 36 (= 2² × 3²)? Since 4 ≥ 2 and 3 ≥ 2, YES ✅."
                  ],
                  "answer": "360 ÷ 24 = 15 ✅ | 180 not ÷ 24 ❌ | 2⁴×3³×5²×7 ÷ 36 ✅"
                }
              ]
            },
            {
              "id": "l5-div-missing-digits",
              "noteAnchor": "note-l5-div-missing-digits",
              "title": "Missing-Digit Problems & Divisibility Without Complete Division",
              "tags": [
                "Missing Digits",
                "Friendly Chunks",
                "No Long Division"
              ],
              "summary": "Solve 1- and 2-missing-digit problems (*, x, y) for 3, 4, 9, 11, and 15, and verify divisibility by tricky primes like 7, 13, 17, and 19 using the friendly-chunk split (693 = 700 − 7).",
              "shortNote": "Missing digit constraints: 0 ≤ d ≤ 9 (single digit!), and leading digit ≠ 0 (1 ≤ d ≤ 9). • 2 missing digits for composite divisors (54x2y ÷ 15): ALWAYS lock tail digit y FIRST (via 2, 4, 5, 8), then solve x (via 3, 9, 11)! • No-Long-Division Friendly-Chunk Trick: split around an obvious multiple: 693 = 700 − 7 (÷7 ✅); 1,326 = 1,300 + 26 (÷13 ✅).",
              "explanationHtml": "<p>Missing-digit questions test whether you can turn a divisibility rule into a tight constraint on digits <code>0–9</code>:</p><ul><li><strong>Single-Digit &amp; Leading-Digit Rules:</strong> Every missing symbol (<code>*</code>, <code>x</code>, <code>y</code>) represents an integer from <code>0</code> to <code>9</code> (never 10+ or negative). If it is the leftmost digit (like <code>*42</code>), <code>0</code> is banned (<code>1 ≤ * ≤ 9</code>).</li><li><strong>Two Missing Digits (Composite Divisors):</strong> Always split into co-primes and solve the <strong>last digit (y) FIRST</strong> using tail rules (<code>2, 4, 5, 8</code>), then plug each valid <code>y</code> into the digit-sum or alternating-sum rule (<code>3, 9, 11</code>) to find <code>x</code>!</li><li><strong>Friendly-Chunk Split (Without Complete Division):</strong> For prime divisors like <code>7, 13, 17, 19</code>, pull out an easy multiple (e.g., <code>100d</code> or <code>10d</code>): <code>693 = 700 − 7</code> (both divide by 7 ✅); <code>1,326 = 1,300 + 26</code> (both divide by 13 ✅).</li></ul>",
              "keyRules": [
                "Each missing digit variable (*, x, y) is an integer 0 ≤ d ≤ 9 (and 1 ≤ d ≤ 9 if it is the leading digit).",
                "For divisibility by 3: once you find the smallest valid digit, add +3 repeatedly (staying ≤ 9) to list ALL valid digits.",
                "For divisibility by 9: usually 1 unique digit works—UNLESS the known sum is already a multiple of 9, in which case BOTH 0 and 9 work!",
                "Two-unknown composite order: Solve tail digit y via 2/4/5/8 FIRST, then solve x via 3/9/11.",
                "Friendly-Chunk Rule: If M is an obvious multiple of d, then N is divisible by d iff (N − M) is divisible by d.",
                "Remainder Arithmetic (Mod Properties): (A + B) mod d = ((A mod d) + (B mod d)) mod d, and (A × B) mod d = ((A mod d) × (B mod d)) mod d — replace big numbers with their remainders BEFORE adding or multiplying!",
                "Algebraic Divisibility Law: For any positive integer n and distinct integers a, b, (aⁿ − bⁿ) is ALWAYS divisible by (a − b) (e.g., 17⁵ − 5⁵ is always divisible by 12)."
              ],
              "tricksAndTips": [
                "When asked for 'maximum' or 'minimum' possible value of a multi-digit number with two unknowns (e.g., 54x2y ÷ 15), always maximize the leftmost unknown x first—test both y = 0 and y = 5 before jumping to conclusions! (Wait: if x sits further left than y, check which y allows a bigger x!)",
                "Chunk Split for Remainders: What is 1,330 mod 13? 1,330 = 1,300 + 26 + 4 → Remainder = 4 in 2 seconds!",
                "Look slightly ABOVE the number too: 693 is 700 − 7 (÷ 7 ✅); 1,881 is 1,900 − 19 (÷ 19 ✅)!"
              ],
              "gmatTraps": [
                "2-Digit Choice Trap for 'Largest Number': Given 54x2y divisible by 15, if you pick y = 5 → x ∈ {2, 5, 8} → 54,825; if you picked y = 0 → x ∈ {1, 4, 7} → 54,720. Always test ALL valid tail digits when maximizing x!",
                "Forgetting 0 AND 9 both work for ÷ 9 when the known digits already sum to a multiple of 9 (e.g., 3x6 → 3+6 = 9 → x ∈ {0, 9}!).",
                "Allowing a negative or 2-digit answer (like x = 10 or x = −3) when solving 17 + x − 14 = 0 in the 11-rule (must set equal to 11 so x = 8!)."
              ],
              "tables": [
                {
                  "title": "Missing-Digit Worked Reference (3, 4, 9, 11, 15)",
                  "headers": [
                    "Divisor",
                    "Example",
                    "Rule Equation",
                    "All Valid Digits"
                  ],
                  "rows": [
                    [
                      "3",
                      "4*72",
                      "4 + * + 7 + 2 = 13 + * ≡ 0 (mod 3)",
                      "* ∈ {2, 5, 8} (smallest = 2)"
                    ],
                    [
                      "4",
                      "7,35*",
                      "Last 2 digits 5* divisible by 4",
                      "* ∈ {2, 6} (52, 56; largest = 6)"
                    ],
                    [
                      "9",
                      "68x5",
                      "6 + 8 + x + 5 = 19 + x = 27",
                      "x = 8 (unique; watch 0 & 9 if sum is 9k!)"
                    ],
                    [
                      "11",
                      "92x389",
                      "(9+x+8) − (2+3+9) = 3 + x = 11",
                      "x = 8 (928,389 ÷ 11 = 84,399)"
                    ],
                    [
                      "15 (3×5)",
                      "54x2y (largest)",
                      "y ∈ {0, 5}; with y=5, 16+x ÷ 3",
                      "y = 5, x = 8 → 54,825 (check y=0 → 54,720)"
                    ]
                  ]
                },
                {
                  "title": "4-Step Toolkit: Checking Divisibility Without Full Division",
                  "headers": [
                    "Step / Strategy",
                    "Target Divisors",
                    "Example"
                  ],
                  "rows": [
                    [
                      "1. Check Only the Tail",
                      "2, 4, 5, 8, 10, 25, 100",
                      "89,472 ÷ 4 → check 72 ÷ 4 = 18 ✅"
                    ],
                    [
                      "2. Digit Sum / Cast Out 9s",
                      "3, 9, 11",
                      "72,945 ÷ 9 → cast out (7+2), 9, (4+5) → 0 ✅"
                    ],
                    [
                      "3. Split Into Co-Primes",
                      "6, 12, 15, 18, 24, 36, 45, 72",
                      "4,320 ÷ 15 → ends in 0 (÷5) & sum=9 (÷3) ✅"
                    ],
                    [
                      "4. Friendly Chunks (±)",
                      "7, 13, 17, 19, 23, ...",
                      "693 = 700 − 7 (÷7 ✅); 1,326 = 1,300 + 26 (÷13 ✅)"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Two Missing Digits (54x2y ÷ 15) & Rule of 11 (92x389)",
                  "steps": [
                    "(a) Find x and y so that 54x2y is the LARGEST integer divisible by 15.",
                    "Split 15 = 3 × 5 (co-prime). Rule for 5 forces y = 0 or y = 5.",
                    "Case y = 0: 5+4+2+0 = 11 → x ∈ {1, 4, 7} → largest is 54,720.",
                    "Case y = 5: 5+4+2+5 = 16 → x ∈ {2, 5, 8} → largest is 54,825 (wins!).",
                    "(b) For 92x389 ÷ 11: Odd positions (9 + x + 8 = 17 + x); Even positions (2 + 3 + 9 = 14); Diff = 3 + x. Since 0 ≤ x ≤ 9, set 3 + x = 11 → x = 8."
                  ],
                  "answer": "(a) x = 8, y = 5 (54,825) | (b) x = 8"
                },
                {
                  "title": "Friendly-Chunk Split Without Performing Complete Division",
                  "steps": [
                    "Check without long division: (a) 693 ÷ 7, (b) 749 ÷ 7, (c) 1,326 ÷ 13, (d) 1,881 ÷ 19.",
                    "(a) 693 = 700 − 7. Both 700 and 7 divide by 7 → Divisible ✅ (quotient = 100 − 1 = 99).",
                    "(b) 749 = 700 + 49. Both 700 and 49 divide by 7 → Divisible ✅ (quotient = 100 + 7 = 107).",
                    "(c) 1,326 = 1,300 + 26. Both 1,300 (13×100) and 26 (13×2) divide by 13 → Divisible ✅ (quotient = 102).",
                    "(d) 1,881 = 1,900 − 19. Both divide by 19 → Divisible ✅ (quotient = 99)."
                  ],
                  "answer": "All four are divisible (quotients: 99, 107, 102, 99)"
                }
              ]
            }
          ]
        },
        {
          "id": 6,
          "title": "Prime Numbers & Prime Factorization (Deep GMAT Toolkit)",
          "badge": "Level 6",
          "priorityTag": "Completes All Level 6 Mastery",
          "overview": "Go beyond basic primes to master Factor Trees, the Fundamental Theorem of Arithmetic, Total/Odd/Even/Sum/Product of Factors formulas, Common Prime Factors, and high-yield GMAT applications like perfect-power completion, trailing zeros, and prime powers in n!.",
          "shortSummary": [
            "Unique Prime Factorization: 1 is NOT prime so every integer n > 1 breaks down into one unique prime product N = p₁ᵃ · p₂ᵇ · p₃ᶜ.",
            "Factor Count: Total = (a+1)(b+1)... | Odd = skip 2ᵃ, multiply remaining (b+1)... | Even = Total − Odd.",
            "Sum of Factors = (1 + p₁ + ... + p₁ᵃ)(1 + p₂ + ... + p₂ᵇ)... | Product of Factors = N^(Total Factors / 2).",
            "Co-Primes share ZERO prime bases | Trailing Zeros of n! = pairs of (2 × 5) = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + ..."
          ],
          "masteryTargets": [
            "Build factor trees and prove why 1 is excluded by Unique Prime Factorization.",
            "Compute Total, Odd, Even, Sum, and Product of all positive factors of any composite integer N.",
            "Use common prime factors to test co-primality and find minimum multipliers for perfect squares/cubes.",
            "Count trailing zeros and highest prime powers inside factorials (n!) using Legendre's formula."
          ],
          "topics": [
            {
              "id": "l6-prime-trees-unique",
              "noteAnchor": "note-l6-prime-trees-unique",
              "title": "Factor Trees, Unique Prime Factorization & Common Prime Factors",
              "tags": [
                "Factor Trees",
                "Unique Factorization",
                "Common Primes",
                "Co-Prime Test"
              ],
              "summary": "Build factor trees and division ladders accurately, understand the Fundamental Theorem of Arithmetic (why 1 cannot be prime), extract common prime factors, and test co-primality via prime bases.",
              "shortNote": "Factor Trees branch until every leaf is prime (any initial split gives the SAME final primes!). • Fundamental Theorem: Every integer n > 1 has ONE unique prime factorization (1 is excluded so 6 ≠ 1×2×3 = 1×1×2×3). • Common Prime Factors = prime bases appearing in BOTH factorizations; Co-Prime ↔ ZERO shared prime bases!",
              "explanationHtml": "<p>Every composite integer <code>n &gt; 1</code> can be factored down to its prime 'atoms' in two ways—and no matter which split you choose first, the final prime signature is identical:</p><ul><li><strong>Factor Trees:</strong> Split <code>N</code> into any two non-1 factors (e.g., <code>36 → 4 × 9</code> or <code>36 → 6 × 6</code>), circle prime branches, and continue splitting composite branches until every leaf is prime (both trees end at <code>2² × 3²</code>).</li><li><strong>Unique Prime Factorization (Fundamental Theorem of Arithmetic):</strong> Every integer greater than <code>1</code> has <em>one and only one</em> representation as a product of primes (ignoring order). This is the deep reason why <code>1</code> is NOT prime: if <code>1</code> were prime, <code>12</code> would have infinitely many factorizations (<code>1 × 2² × 3</code>, <code>1² × 2² × 3</code>, etc.).</li><li><strong>Common Prime Factors &amp; Co-Primes:</strong> Comparing prime factorizations reveals shared prime bases immediately. For example, <code>60 = 2² × 3 × 5</code> and <code>84 = 2² × 3 × 7</code> share common prime factors <code>2</code> and <code>3</code>. Two numbers are <strong>co-prime</strong> if and only if their prime factorizations have <strong>NO common prime bases</strong> (e.g., <code>8 = 2³</code> and <code>15 = 3 × 5</code>).</li></ul>",
              "keyRules": [
                "Different factor trees for the same number (e.g., 60 = 6 × 10 vs. 60 = 4 × 15) ALWAYS end with the exact same prime leaves (2² × 3 × 5).",
                "Never leave 1 or a composite factor inside a prime factorization.",
                "Distinct Prime Factors vs. Total Prime Factors (with multiplicity): 60 = 2² × 3¹ × 5¹ has 3 DISTINCT prime factors {2, 3, 5}, and 2 + 1 + 1 = 4 total prime factors counted with multiplicity.",
                "A and B are co-prime iff their sets of distinct prime factors are completely disjoint."
              ],
              "tricksAndTips": [
                "Fast Mental Factor-Tree Trick for Trailing Zeros: Pull out 10s first! E.g., 3,600 = 36 × 100 = (2² × 3²) × (2² × 5²) = 2⁴ × 3² × 5² in 3 seconds!",
                "GMAT Distinct-Prime Clue: Multiplying a number N by a prime already in N does NOT increase its number of distinct prime factors (e.g., 12 and 24 both have distinct primes {2, 3}); multiplying by a NEW prime increases it by 1."
              ],
              "gmatTraps": [
                "Confusing 'number of DISTINCT prime factors' with 'total number of factors' or 'sum of exponents': 72 = 2³ × 3² has only 2 distinct prime factors (2 and 3), 5 prime factors with multiplicity, and 12 total positive factors!",
                "Thinking 1 is a common prime factor of co-prime numbers (1 is NOT a prime factor—co-primes have 0 common prime factors, and HCF = 1)."
              ],
              "tables": [
                {
                  "title": "Common Prime Factors & Co-Primality via Prime Bases",
                  "headers": [
                    "Pair (A, B)",
                    "Prime Factorizations",
                    "Common Prime Factors",
                    "Co-Prime?"
                  ],
                  "rows": [
                    [
                      "(60, 84)",
                      "60 = 2²×3×5 | 84 = 2²×3×7",
                      "2 and 3 (HCF = 2²×3 = 12)",
                      "No ❌"
                    ],
                    [
                      "(8, 15)",
                      "8 = 2³ | 15 = 3×5",
                      "None (empty set)",
                      "Yes ✅ (HCF = 1)"
                    ],
                    [
                      "(28, 45)",
                      "28 = 2²×7 | 45 = 3²×5",
                      "None (empty set)",
                      "Yes ✅ (HCF = 1)"
                    ],
                    [
                      "(72, 108)",
                      "72 = 2³×3² | 108 = 2²×3³",
                      "2 and 3 (HCF = 2²×3² = 36)",
                      "No ❌"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Two Different Factor Trees → Identical Unique Prime Signature (360)",
                  "steps": [
                    "Tree A (pull out 10): 360 = 36 × 10 → 36 = 4 × 9 = (2×2)×(3×3) and 10 = 2 × 5 → 2³ × 3² × 5.",
                    "Tree B (split 18 × 20): 360 = 18 × 20 → 18 = 2×3×3 and 20 = 2×2×5 → 2³ × 3² × 5.",
                    "Distinct prime factors = {2, 3, 5} (count = 3); sum of exponents = 3 + 2 + 1 = 6."
                  ],
                  "answer": "2³ × 3² × 5¹ (3 distinct primes)"
                },
                {
                  "title": "GMAT DS Distinct-Prime-Factors Trap (2N vs. 3N)",
                  "steps": [
                    "Suppose positive integer N has exactly 3 distinct prime factors. How many distinct prime factors does 6N have?",
                    "Case 1: N = 2 × 3 × 5 = 30 (already contains both 2 and 3) → 6N = 180 = 2² × 3² × 5 still has 3 distinct primes.",
                    "Case 2: N = 5 × 7 × 11 = 385 (contains neither 2 nor 3) → 6N has 5 distinct primes {2, 3, 5, 7, 11}.",
                    "Therefore, without knowing whether 2 or 3 already divides N, the count for 6N could be 3, 4, or 5!"
                  ],
                  "answer": "Could be 3, 4, or 5 distinct prime factors"
                }
              ]
            },
            {
              "id": "l6-factor-count-sum-product",
              "noteAnchor": "note-l6-factor-count-sum-product",
              "title": "Number, Sum & Product of Factors (Complete Formula Suite)",
              "tags": [
                "Number of Factors",
                "Sum of Factors",
                "Product of Factors",
                "Odd / Even Factors"
              ],
              "summary": "Calculate total positive factors, odd vs. even factors, factors divisible by k, the Sum of all positive factors, and the Product of all positive factors using N = p₁ᵃ · p₂ᵇ · p₃ᶜ.",
              "shortNote": "For N = p₁ᵃ · p₂ᵇ · p₃ᶜ: • Total Factors d(N) = (a+1)(b+1)(c+1). • Odd Factors = ignore 2ᵃ and multiply (b+1)(c+1); Even Factors = Total − Odd (or a(b+1)(c+1)). • Sum of Factors = (1 + p₁ + ... + p₁ᵃ)(1 + p₂ + ... + p₂ᵇ)... • Product of Factors = N^(d(N)/2)!",
              "explanationHtml": "<p>Given the prime factorization <code>N = p₁ᵃ · p₂ᵇ · p₃ᶜ</code>, you can compute every factor metric in seconds without ever listing factors:</p><ul><li><strong>Total Number of Factors <code>d(N)</code>:</strong> Multiply <code>(a + 1)(b + 1)(c + 1)</code>. Each factor chooses exponent <code>0..a</code> for <code>p₁</code>, <code>0..b</code> for <code>p₂</code>, etc.</li><li><strong>Odd vs. Even Factors:</strong> An odd factor cannot contain any <code>2</code>, so ignore <code>2ᵃ</code> and multiply the remaining <code>(exponent + 1)</code> terms! Even factors = <code>Total − Odd</code> (equivalently, fix at least one <code>2</code>: <code>a(b + 1)(c + 1)</code>).</li><li><strong>Sum of All Positive Factors:</strong> Multiply the geometric sums of each prime's powers from exponent <code>0</code> up to its max:<br/><code>Sum = (1 + p₁ + p₁² + ... + p₁ᵃ) × (1 + p₂ + ... + p₂ᵇ) × ...</code></li><li><strong>Product of All Positive Factors:</strong> Factors pair up from opposite ends (<code>1 × N</code>, <code>f × (N/f)</code>) to multiply to <code>N</code>! With <code>d(N)</code> factors there are <code>d(N)/2</code> pairs, so:<br/><code>Product of all factors = N^(d(N) / 2)</code>.</li></ul>",
              "keyRules": [
                "Total Factors d(N) = (a + 1)(b + 1)... (Odd ↔ all exponents a, b... are even ↔ N is a perfect square).",
                "Odd Factors of N = product of (exponent + 1) for all ODD primes only; Even Factors = Total − Odd.",
                "Factors divisible by k: Factor k out of N (compute N/k), and find total factors of (N/k)! (0 if k doesn't divide N).",
                "Sum of Factors = Π (1 + pᵢ + pᵢ² + ... + pᵢ^(aᵢ)) = Π ((pᵢ^(aᵢ+1) − 1) / (pᵢ − 1)).",
                "Product of Factors = N^(d(N) / 2) — even when d(N) is odd (perfect square N = m² gives (m²)^(d/2) = m^d, always an integer!)."
              ],
              "tricksAndTips": [
                "Verify Sum of Factors on 12: 12 = 2² × 3¹ → Sum = (1 + 2 + 4)(1 + 3) = 7 × 4 = 28! Check: 1 + 2 + 3 + 4 + 6 + 12 = 28 ✅.",
                "Verify Product of Factors on 12: d(12) = 6 → Product = 12^(6/2) = 12³ = 1,728! Check: (1×12)(2×6)(3×4) = 12 × 12 × 12 = 1,728 ✅.",
                "Number with Exactly 3 Factors = p² (square of a prime: 4, 9, 25, 49...); Exactly 4 Factors = p³ or p·q (8, 6, 10, 14, 15...)."
              ],
              "gmatTraps": [
                "In Sum of Factors, forgetting the + 1 (p⁰ = 1) inside each bracket! Always start every bracket at 1 + p + p² + ...",
                "In Product of Factors when N is a perfect square (e.g., 36 has d(36) = 9 factors): don't panic at 36^(9/2)—write 36 = 6², so (6²)^(9/2) = 6⁹!",
                "Computing 'Number of even factors' by taking (a + 1) instead of a (exponent 0 on 2 gives an odd factor, not even!)."
              ],
              "tables": [
                {
                  "title": "Complete Factor Formula Suite Applied to 12 and 36",
                  "headers": [
                    "Metric",
                    "Formula (N = p₁ᵃ · p₂ᵇ...)",
                    "N = 12 (2² × 3¹)",
                    "N = 36 (2² × 3²)"
                  ],
                  "rows": [
                    [
                      "Total Factors d(N)",
                      "(a+1)(b+1)...",
                      "(2+1)(1+1) = 6",
                      "(2+1)(2+1) = 9 (odd!)"
                    ],
                    [
                      "Odd Factors",
                      "Product of (b+1)... (skip 2ᵃ)",
                      "(1+1) = 2 {1, 3}",
                      "(2+1) = 3 {1, 3, 9}"
                    ],
                    [
                      "Even Factors",
                      "Total − Odd (or a(b+1)...)",
                      "6 − 2 = 4 {2, 4, 6, 12}",
                      "9 − 3 = 6"
                    ],
                    [
                      "Sum of Factors",
                      "(1+p₁+...+p₁ᵃ)(1+p₂+...+p₂ᵇ)...",
                      "(1+2+4)(1+3) = 7×4 = 28",
                      "(1+2+4)(1+3+9) = 7×13 = 91"
                    ],
                    [
                      "Product of Factors",
                      "N^(d(N)/2)",
                      "12^(6/2) = 12³ = 1,728",
                      "36^(9/2) = (6²)^(9/2) = 6⁹"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Total, Odd, Even, Sum & Product of Factors for 72",
                  "steps": [
                    "Prime factorize: 72 = 8 × 9 = 2³ × 3².",
                    "Total factors d(72) = (3 + 1)(2 + 1) = 4 × 3 = 12.",
                    "Odd factors (drop 2³) = (2 + 1) = 3 {1, 3, 9}; Even factors = 12 − 3 = 9.",
                    "Sum of factors = (1 + 2 + 4 + 8)(1 + 3 + 9) = 15 × 13 = 195.",
                    "Product of factors = 72^(12/2) = 72⁶."
                  ],
                  "answer": "Total: 12 | Odd: 3 | Even: 9 | Sum: 195 | Product: 72⁶"
                },
                {
                  "title": "Factors Divisible by 6 for N = 72",
                  "steps": [
                    "To force every factor to be a multiple of 6, pull 6 = 2¹ × 3¹ out of 72 = 2³ × 3².",
                    "Remaining quotient = 72 ÷ 6 = 12 = 2² × 3¹.",
                    "Every factor of 12 multiplied by 6 gives a distinct factor of 72 divisible by 6!",
                    "Count = d(12) = (2 + 1)(1 + 1) = 6 factors ({6, 12, 18, 24, 36, 72})."
                  ],
                  "answer": "6 factors divisible by 6"
                }
              ]
            },
            {
              "id": "l6-prime-applications",
              "noteAnchor": "note-l6-prime-applications",
              "title": "GMAT Applications: Perfect Powers, Trailing Zeros & Prime Powers in n!",
              "tags": [
                "Perfect Square / Cube",
                "Trailing Zeros",
                "Factorial Powers (n!)"
              ],
              "summary": "Use prime exponents to find the smallest multiplier/divisor for perfect squares & cubes, count trailing zeros via (2 × 5) pairs, and find the highest power of a prime p dividing n! (Legendre's formula).",
              "shortNote": "Perfect Square: ALL prime exponents must be EVEN (multiples of 2); Perfect Cube: ALL prime exponents multiples of 3! • Trailing Zeros = count of 10s = pairs of (2 × 5) → usually limited by 5s! • Highest power of prime p in n! (Legendre): ⌊n/p⌋ + ⌊n/p²⌋ + ⌊n/p³⌋ + ... (for composite k in n!, test its limiting prime factor!).",
              "explanationHtml": "<p>High-scoring GMAT Quant problems regularly turn prime factorization into three classic puzzles:</p><ul><li><strong>1. Making a Perfect Square or Perfect Cube:</strong> Factor <code>N</code> into primes. Every prime exponent in a <strong>perfect square</strong> must be a multiple of <code>2</code> (even), and in a <strong>perfect cube</strong> a multiple of <code>3</code>. To find the smallest positive integer <code>k</code> such that <code>N × k</code> (or <code>N / k</code>) is a perfect square/cube, supply (or strip) the exact missing prime powers!</li><li><strong>2. Counting Trailing Zeros:</strong> Every trailing zero comes from one factor of <code>10 = 2 × 5</code>. The number of trailing zeros in any product is <code>min(exponent of 2, exponent of 5)</code>. In factorials <code>n!</code>, factors of <code>2</code> always vastly outnumber <code>5</code>s, so <strong>trailing zeros of <code>n!</code> simply equals the exponent of <code>5</code></strong>!</li><li><strong>3. Highest Power of Prime <code>p</code> in <code>n!</code> (Legendre's Formula):</strong> Add integer quotients of <code>n</code> divided by increasing powers of <code>p</code>:<br/><code>exp_p(n!) = ⌊n/p⌋ + ⌊n/p²⌋ + ⌊n/p³⌋ + ...</code> (stop once <code>pᵏ &gt; n</code>).</li></ul>",
              "keyRules": [
                "N is a perfect k-th power iff EVERY prime exponent in N is divisible by k.",
                "Trailing zeros of a product = min(power of 2, power of 5).",
                "Legendre's Formula: Highest power of prime p dividing n! is ⌊n/p⌋ + ⌊n/p²⌋ + ⌊n/p³⌋ + ...",
                "To find the highest power of a COMPOSITE divisor d in n! (like 12 = 2² × 3 or 6 = 2 × 3), compute Legendre for each prime factor of d and take the limiting quotient!"
              ],
              "tricksAndTips": [
                "Successive-Division Shortcut for Legendre: Divide n by p repeatedly using integer division and sum all quotients! E.g., 5s in 130!: 130÷5 = 26, 26÷5 = 5, 5÷5 = 1 → 26 + 5 + 1 = 32 trailing zeros!",
                "Dividing to Make a Perfect Square (Smallest Integer k): For 720 = 2⁴ × 3² × 5¹, 2⁴ and 3² already have even exponents; only 5¹ is odd → smallest k to MULTIPLY or DIVIDE 720 to get a perfect square is 5!",
                "For highest power of 12 = 2² × 3 in 20!: compare ⌊exp₂(20!)/2⌋ = ⌊18/2⌋ = 9 vs. exp₃(20!) = 8 → bottleneck is 8!"
              ],
              "gmatTraps": [
                "Factorial Trailing Zero Jump Trap: Asking 'How many trailing zeros does 25! have?' and answering 25 ÷ 5 = 5 (forgetting 25 = 5² contributes an EXTRA 5 → 5 + 1 = 6 zeros!).",
                "Applying Legendre's Formula directly to a COMPOSITE number (e.g., doing ⌊20/6⌋ for powers of 6 in 20! gives 3 instead of 8—you MUST factor 6 = 2 × 3 and check the limiting prime 3!).",
                "In 'smallest k such that 180k is a perfect cube', forgetting you must bump exponents UP to 3 (180 = 2²×3²×5¹ needs 2¹×3¹×5² = 150, NOT 2×3×5 = 30!)."
              ],
              "tables": [
                {
                  "title": "Prime Factorization Applications Reference",
                  "headers": [
                    "GMAT Goal",
                    "Prime Exponent Rule",
                    "Worked Example"
                  ],
                  "rows": [
                    [
                      "Smallest k so N×k is Square",
                      "Supply 1 copy of each prime with ODD exponent",
                      "180 = 2²×3²×5¹ → k = 5 (180×5 = 900 = 30²)"
                    ],
                    [
                      "Smallest k so N×k is Cube",
                      "Bump every exponent to next multiple of 3",
                      "180 = 2²×3²×5¹ → k = 2¹×3¹×5² = 150"
                    ],
                    [
                      "Trailing Zeros in Product",
                      "min(power of 2, power of 5)",
                      "2⁷ × 5⁴ × 3⁵ → min(7, 4) = 4 zeros"
                    ],
                    [
                      "Trailing Zeros in n!",
                      "⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + ...",
                      "50! → ⌊50/5⌋ + ⌊50/25⌋ = 10 + 2 = 12 zeros"
                    ],
                    [
                      "Power of Composite d in n!",
                      "Find each prime pⁱ in d → min ⌊exp_p(n!) / i⌋",
                      "12 = 2²×3 in 20!: min(⌊18/2⌋, 8) = min(9, 8) = 8"
                    ]
                  ]
                }
              ],
              "examples": [
                {
                  "title": "Smallest Multiplier for a Perfect Cube & Trailing Zeros in 50!",
                  "steps": [
                    "(a) Find the smallest positive integer k so that 360k is a perfect cube.",
                    "Factor 360 = 2³ × 3² × 5¹. To make all exponents multiples of 3, 2³ is already ready; 3² needs 3¹; 5¹ needs 5².",
                    "Smallest k = 3¹ × 5² = 3 × 25 = 75 (Check: 360 × 75 = 27,000 = 30³ ✅).",
                    "(b) How many trailing zeros does 50! have? Count powers of 5: ⌊50/5⌋ + ⌊50/25⌋ = 10 + 2 = 12 zeros."
                  ],
                  "answer": "(a) k = 75 | (b) 12 trailing zeros"
                },
                {
                  "title": "Highest Power of 12 Dividing 20!",
                  "steps": [
                    "Factor 12 = 2² × 3¹ (composite divisor → test each prime in 12!).",
                    "Count 2s in 20!: ⌊20/2⌋ + ⌊20/4⌋ + ⌊20/8⌋ + ⌊20/16⌋ = 10 + 5 + 2 + 1 = 18 → supplies ⌊18/2⌋ = 9 pairs of 2².",
                    "Count 3s in 20!: ⌊20/3⌋ + ⌊20/9⌋ = 6 + 2 = 8 factors of 3¹.",
                    "Limiting factor is min(9, 8) = 8 → highest power is 12⁸!"
                  ],
                  "answer": "k = 8 (12⁸ divides 20!)"
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};
