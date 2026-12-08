"""Dynamic parameterized GMAT Quant Numbers question generators across all 6 Levels & 28 topics."""

from __future__ import annotations

import math
import random
from typing import Any, Dict, List, Optional, Tuple


_DIFFICULTY_LABELS = {1: "Foundation", 3: "600-Level", 5: "700+ Trap"}


def _pack_options(correct_val: Any, wrongs: List[Any], *, fmt=str) -> Tuple[List[str], int]:
    corr_str = fmt(correct_val)
    seen = {corr_str}
    clean_wrongs: List[str] = []
    for w in wrongs:
        ws = fmt(w)
        if ws not in seen:
            seen.add(ws)
            clean_wrongs.append(ws)
        if len(clean_wrongs) == 4:
            break
    offset = 1
    while len(clean_wrongs) < 4:
        if isinstance(correct_val, int):
            cand = str(correct_val + (offset if offset % 2 == 1 else -offset))
        elif isinstance(correct_val, float):
            cand = fmt(round(correct_val + offset * 0.25, 2))
        else:
            cand = f"{corr_str} ({offset})"
        if cand not in seen:
            seen.add(cand)
            clean_wrongs.append(cand)
        offset += 1
    choices = [corr_str, *clean_wrongs]
    random.shuffle(choices)
    letters = ["A", "B", "C", "D", "E"]
    return [f"{letters[i]}) {choices[i]}" for i in range(5)], choices.index(corr_str)


def _diff_label(difficulty: int) -> str:
    if difficulty <= 1:
        return "Foundation"
    if difficulty >= 5:
        return "700+ Trap"
    return "600-Level"


def _make_q(
    *,
    stage: int,
    level: int,
    topic_id: str,
    topic_tag: str,
    difficulty: int,
    prompt: str,
    options: List[str],
    correct_idx: int,
    explanation: str,
    q_type: str = "PS",
) -> Dict[str, Any]:
    return {
        "question_text": prompt,
        "options": options,
        "correct_option_index": correct_idx,
        "explanation": explanation,
        "difficulty": difficulty,
        "difficulty_label": _diff_label(difficulty),
        "subvariant": topic_id,
        "target_topic_id": topic_id,
        "note_anchor": f"note-{topic_id}",
        "stage": stage,
        "level": level,
        "topic_tag": topic_tag,
        "question_type": q_type,
        "trap_map": {},
        "pattern_name": f"numbers_l{level}",
    }


def _gcd(a: int, b: int) -> int:
    return math.gcd(abs(a), abs(b))


def _lcm(a: int, b: int) -> int:
    return abs(a * b) // _gcd(a, b)


# ---------------- LEVEL 1 ---------------- #
def _gen_l1_digits(difficulty: int) -> Dict[str, Any]:
    length = 6 if difficulty <= 1 else 7
    digits = [random.randint(1, 9)] + [random.randint(0, 9) for _ in range(length - 1)]
    # Ensure at least one repeated digit
    digits[random.randint(1, length - 1)] = digits[0]
    num_str = f"{int(''.join(map(str, digits))):,}"
    distinct = len(set(digits))
    ans = length - distinct if difficulty <= 3 else (length * distinct if distinct < length else length + distinct)
    if difficulty <= 3:
        prompt = f"Consider the integer {num_str}. Let d be the total number of digits used to write this integer, and let u be the number of distinct digits appearing in it. What is d − u?"
        wrongs = [distinct, length, max(0, ans - 1), ans + 1, ans + 2]
        expl = f"Total digits d = {length}. Distinct digits appearing = {sorted(set(digits))}, so u = {distinct}. Thus d − u = {length} − {distinct} = {ans}."
    else:
        prompt = f"A positive two-digit integer has tens digit a and units digit b. Reversing its digits yields a number {9 * (diff := random.randint(2, 6))} greater than the original. How many such positive two-digit integers exist?"
        # b - a = diff, a >= 1, b <= 9 => a in [1, 9 - diff] => count = 9 - diff
        ans = 9 - diff
        wrongs = [10 - diff, ans - 1, ans + 2, 9, diff]
        expl = f"(10b + a) − (10a + b) = 9(b − a) = {9 * diff} => b − a = {diff}. With 1 ≤ a ≤ 9 and b = a + {diff} ≤ 9, a can be 1..{ans}, giving {ans} integers."
    opts, idx = _pack_options(ans, wrongs)
    return _make_q(stage=1, level=1, topic_id="l1-intro-digits", topic_tag="Digits vs Numbers", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l1_place_face(difficulty: int) -> Dict[str, Any]:
    pool = random.sample(range(1, 10), 5)
    pos = random.choice([1, 2, 3])  # thousands, hundreds, tens
    mult = 10 ** (4 - pos)
    digit = pool[pos]
    num_val = int("".join(map(str, pool)))
    ans = digit * mult - digit
    prompt = f"In the integer {num_val:,}, what is the positive difference between the place value and the face value of the digit {digit}?"
    wrongs = [digit * mult, digit * mult + digit, digit * (mult // 10) - digit, ans + 9, digit]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"Place value of {digit} is {digit} × {mult:,} = {digit * mult:,}; face value is {digit}. Difference = {digit * mult:,} − {digit} = {ans:,}."
    return _make_q(stage=1, level=1, topic_id="l1-place-face-expanded", topic_tag="Place Value & Expanded Form", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l1_comparing(difficulty: int) -> Dict[str, Any]:
    a = random.randint(2, 5)
    b = random.randint(a + 2, 9)
    val = f"{a}/{b}"
    # Construct fractions around a/b
    x = round(a / b, 4)
    opts_raw = [f"{a}/{b}", f"{a}/{b + 2}", f"{a}/{max(a + 1, b - 1)}", f"{round(x / 2, 2)}", f"{round(x * 1.35, 2)}"]
    nums = [a / b, a / (b + 2), a / max(a + 1, b - 1), round(x / 2, 2), round(x * 1.35, 2)]
    max_i = max(range(len(nums)), key=lambda i: nums[i])
    correct = opts_raw[max_i]
    wrongs = [o for i, o in enumerate(opts_raw) if i != max_i]
    opts, idx = _pack_options(correct, wrongs)
    prompt = "Which of the following numbers has the GREATEST value?"
    expl = f"Evaluating decimals: " + ", ".join(f"{opts_raw[i]} ≈ {nums[i]:.3f}" for i in range(5)) + f". Hence {correct} is greatest."
    return _make_q(stage=1, level=1, topic_id="l1-comparing-ordering", topic_tag="Comparing & Ordering Numbers", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l1_number_line(difficulty: int) -> Dict[str, Any]:
    den = random.choice([3, 4, 5])
    if difficulty <= 1:
        a = random.randint(-12, -3)
        b = random.randint(4, 15)
        ans = round((a + b) / 2, 1)
        ans = int(ans) if ans == int(ans) else ans
        prompt = f"On a number line, Point P is at {a} and Point Q is at {b}. What is the coordinate of the midpoint M of segment PQ?"
        wrongs = [(b - a) / 2, a + b, abs(a - b), (a - b) / 2, ans + 1 if isinstance(ans, int) else round(ans + 1, 1)]
        opts, idx = _pack_options(ans, wrongs)
        expl = f"Midpoint = ({a} + {b}) / 2 = {a + b} / 2 = {ans}."
    else:
        x_exprs = [("1 / x", f"1 / (1/{den}) = {den}"), ("√x", f"√(1/{den}) ≈ {math.sqrt(1/den):.2f}"), ("x", f"1/{den} ≈ {1/den:.2f}"), ("x^2", f"1/{den**2} ≈ {1/(den**2):.3f}"), ("2x", f"2/{den} ≈ {2/den:.2f}")]
        prompt = f"If x = 1/{den}, which of the following expressions has the GREATEST value?"
        opts, idx = _pack_options("1 / x", ["√x", "x", "x^2", "2x"])
        expl = f"For 0 < x < 1 (here x = 1/{den}), dividing 1 by a small positive fraction flips it above 1: 1/x = {den}, whereas all the other values remain smaller (check: {x_exprs[1][1]})."
    return _make_q(stage=1, level=1, topic_id="l1-number-line-signs", topic_tag="Number Line & 0 < x < 1", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l1_abs(difficulty: int) -> Dict[str, Any]:
    center = random.randint(-8, 12)
    dist = random.randint(3, 14)
    if difficulty <= 1:
        prompt = f"What is the distance between {center} and {center - dist} on the number line?"
        ans = dist
        wrongs = [dist + 2, abs(2 * center - dist), max(1, dist - 2), dist + abs(center), -dist]
        expl = f"Distance = |{center} − ({center - dist})| = |{dist}| = {dist}."
    else:
        ans = 2 * center
        prompt = f"What is the SUM of all real solutions to |x − ({center})| = {dist}?" if center < 0 else f"What is the SUM of all real solutions to |x − {center}| = {dist}?"
        wrongs = [2 * dist, center, 0, center + dist, center - dist]
        expl = f"x = {center} + {dist} = {center + dist} or x = {center} − {dist} = {center - dist}. Their sum = ({center + dist}) + ({center - dist}) = {ans}."
    opts, idx = _pack_options(ans, wrongs)
    return _make_q(stage=1, level=1, topic_id="l1-absolute-value", topic_tag="Absolute Value & Distance", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


# ---------------- LEVEL 2 ---------------- #
def _gen_l2_number_system(difficulty: int) -> Dict[str, Any]:
    non_sq = random.choice([2, 3, 5, 6, 7, 10, 11, 13, 14, 15])
    sq1, sq2, sq3 = random.sample([4, 9, 16, 25, 36, 49, 64, 81], 3)
    target = f"√{non_sq}"
    wrongs = [f"√{sq1}", f"√{sq2}", f"√{sq3}", f"{random.randint(1,7)}/{random.randint(8,15)}"]
    opts, idx = _pack_options(target, wrongs)
    prompt = "Which of the following numbers is IRRATIONAL?"
    expl = f"{non_sq} is not a perfect square, so √{non_sq} has a non-terminating, non-repeating decimal expansion (irrational). All other roots evaluate to integers ({int(math.sqrt(sq1))}, {int(math.sqrt(sq2))}, {int(math.sqrt(sq3))})."
    return _make_q(stage=1, level=2, topic_id="l2-number-system", topic_tag="Complete Number System", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl, q_type="CL")


def _gen_l2_rational_decimals(difficulty: int) -> Dict[str, Any]:
    good_den = random.choice([8, 16, 20, 25, 40, 50, 80])
    good_num = random.choice([n for n in range(1, good_den) if _gcd(n, good_den) == 1])
    bad_dens = random.sample([3, 6, 7, 9, 11, 12, 14, 15], 4)
    target = f"{good_num}/{good_den}"
    wrongs = []
    for bd in bad_dens:
        bn = next(n for n in range(1, bd) if _gcd(n, bd) == 1)
        wrongs.append(f"{bn}/{bd}")
    opts, idx = _pack_options(target, wrongs)
    prompt = "When expressed as a decimal, which of the following reduced fractions produces a TERMINATING decimal?"
    expl = f"A reduced fraction p/q terminates iff q has ONLY prime factors 2 and/or 5. Denominator {good_den} has only factors of 2 and 5, whereas {bad_dens} contain primes like 3, 7, or 11."
    return _make_q(stage=1, level=2, topic_id="l2-rational-irrational-decimals", topic_tag="Rational, Irrational & Decimals", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl, q_type="CL")


def _gen_l2_pos_neg(difficulty: int) -> Dict[str, Any]:
    bound = random.randint(4, 11)
    # Sum or count of non-negative integers <= bound
    ask_count = random.random() < 0.5
    if ask_count:
        ans = bound + 1  # 0..bound
        prompt = f"How many non-negative integers x satisfy x ≤ {bound}?"
        wrongs = [bound, bound - 1, bound + 2, 2 * bound + 1]
        expl = f"Non-negative integers include 0 and positive integers: 0, 1, ..., {bound}. Total count = {bound} − 0 + 1 = {ans} (watch out: 0 counts as non-negative!)."
    else:
        # Product of all integers from -k to +bound (always 0!)
        k = random.randint(2, 6)
        ans = 0
        prompt = f"What is the product of all integers x such that −{k} ≤ x ≤ {bound}?"
        wrongs = [k * bound, -k * bound, 1, k + bound]
        expl = f"Zero is included in the range [−{k}, {bound}], and multiplying any product by 0 equals 0."
    opts, idx = _pack_options(ans, wrongs)
    return _make_q(stage=1, level=2, topic_id="l2-pos-neg-integers", topic_tag="Positive, Negative & Non-Negative", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l2_even_odd(difficulty: int) -> Dict[str, Any]:
    k = random.choice([2, 4, 6])
    odd_c = random.choice([1, 3, 5, 7])
    prompt = f"If n is an odd integer, which of the following expressions MUST be an EVEN integer?"
    right = f"n^2 + {odd_c}"
    wrongs = [f"{k}n + {odd_c}", f"n^2 + {k}", f"n({odd_c}) + {k}", f"3n + {k}"]
    opts, idx = _pack_options(right, wrongs)
    expl = f"Since n is odd, n^2 is odd. Odd + {odd_c} (odd) = EVEN. All other expressions add an even term to an odd product or odd to even, remaining odd."
    return _make_q(stage=1, level=2, topic_id="l2-even-odd", topic_tag="Even & Odd Parity", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l2_prime(difficulty: int) -> Dict[str, Any]:
    primes = [13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]
    composites = [27, 39, 51, 57, 63, 69, 87, 91, 93, 95, 111, 117, 121]
    if random.random() < 0.55:
        p = random.choice(primes)
        cs = random.sample(composites, 4)
        opts, idx = _pack_options(p, cs)
        prompt = "Which of the following integers is a PRIME number?"
        expl = f"{p} has no positive divisors other than 1 and {p}. Each other number is composite (e.g., 51 = 3×17, 91 = 7×13, 87 = 3×29)."
    else:
        lo, hi = random.choice([(1, 15), (10, 30), (20, 45), (30, 55)])
        plist = [x for x in range(max(2, lo), hi + 1) if all(x % d != 0 for d in range(2, int(math.sqrt(x)) + 1))]
        ans = len(plist)
        opts, idx = _pack_options(ans, [ans - 1, ans + 1, ans + 2, max(1, ans - 2)])
        prompt = f"How many prime numbers lie strictly between {lo} and {hi} (exclusive of {lo} and {hi} if composite, or check all integers from {lo} to {hi} inclusive)?"
        prompt = f"How many prime numbers are in the inclusive range from {lo} to {hi}?"
        expl = f"The primes between {lo} and {hi} inclusive are {plist}, for a total of {ans} primes."
    return _make_q(stage=1, level=2, topic_id="l2-prime-composite", topic_tag="Prime & Composite Numbers", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l2_coprime(difficulty: int) -> Dict[str, Any]:
    coprime_pairs = [(8, 15), (9, 14), (10, 21), (12, 25), (14, 27), (15, 28), (16, 25), (21, 32)]
    non_coprime = [(12, 18), (14, 21), (15, 25), (18, 27), (21, 35), (24, 32), (26, 39), (33, 44)]
    c_pair = random.choice(coprime_pairs)
    bad_pairs = random.sample(non_coprime, 4)
    opts, idx = _pack_options(f"{c_pair[0]} and {c_pair[1]}", [f"{a} and {b}" for a, b in bad_pairs])
    prompt = "Which pair of integers is CO-PRIME (relatively prime, meaning HCF/GCF = 1)?"
    expl = f"HCF({c_pair[0]}, {c_pair[1]}) = 1, so they share no common factor greater than 1. All other pairs share a prime factor (such as 2, 3, 5, 7, 11, or 13)."
    return _make_q(stage=1, level=2, topic_id="l2-coprime", topic_tag="Co-Prime Numbers", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl, q_type="CL")


def _gen_l2_consecutive(difficulty: int) -> Dict[str, Any]:
    count = random.choice([3, 5])
    step = 1 if difficulty <= 1 else 2
    mid = random.randint(12, 48)
    if step == 2 and mid % 2 != 0:
        mid += 1
    total = count * mid
    ans = mid + step * (count // 2)  # largest
    kind = "consecutive integers" if step == 1 else "consecutive even integers"
    prompt = f"The sum of {count} {kind} is {total}. What is the LARGEST of these integers?"
    wrongs = [mid, mid - step * (count // 2), ans + step, ans - 1, total // 2]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"For {count} evenly spaced {kind}, the average equals the middle term: {total} ÷ {count} = {mid}. Adding the step gives largest = {ans}."
    return _make_q(stage=1, level=2, topic_id="l2-consecutive", topic_tag="Consecutive Integers", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


# ---------------- LEVEL 3 ---------------- #
def _gen_l3_ops(difficulty: int) -> Dict[str, Any]:
    q = random.randint(6, 19)
    d = random.randint(4, 12)
    r = random.randint(1, d - 1)
    n = d * q + r
    r2 = random.randint(1, d - 1)
    n2 = d * random.randint(3, 9) + r2
    ans = (r + r2) % d
    prompt = f"When positive integer A = {n} and B = {n2} are divided by {d}, what is the remainder when (A + B) is divided by {d}?"
    wrongs = [r + r2 if r + r2 != ans else ans + 1, r, r2, max(0, d - ans) if d - ans != ans else ans + 2]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"{n} mod {d} = {r} and {n2} mod {d} = {r2}. Sum of remainders = {r + r2}; dividing by {d} gives remainder {ans}."
    return _make_q(stage=1, level=3, topic_id="l3-four-operations", topic_tag="Four Operations & Remainders", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l3_bodmas(difficulty: int) -> Dict[str, Any]:
    d = random.randint(2, 7)
    q = random.randint(3, 9)
    a = d * q
    b = random.randint(2, 6)
    c = random.randint(4, 15)
    ans = c + q * b - random.randint(1, 5)
    sub = c + q * b - ans
    prompt = f"Evaluate according to BODMAS / PEMDAS: {c} + {a} ÷ {d} × {b} − {sub}"
    # Common left-to-right trap: ((c + a) / d) * b - sub
    wrongs = [ans + b, ans - b, int((c + a) // max(1, d)) * b - sub, q + c - sub, ans + 3]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"Divide/Multiply left-to-right first: {a} ÷ {d} = {q}, then {q} × {b} = {q * b}. Finally {c} + {q * b} − {sub} = {ans}."
    return _make_q(stage=1, level=3, topic_id="l3-bodmas", topic_tag="Order of Operations (BODMAS)", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l3_signed(difficulty: int) -> Dict[str, Any]:
    a = random.randint(2, 6)
    b = random.randint(2, 7)
    c = random.randint(2, 6)
    ans = ((-a) ** 2) - (-b) * c
    prompt = f"What is the value of (−{a})^2 − (−{b}) × {c}?"
    wrongs = [-(a ** 2) + b * c, (a ** 2) - b * c, -(a ** 2) - b * c, ans + 2 * b]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"(−{a})^2 = +{a**2}. Subtracting (−{b}) × {c} = −({-b*c}) = +{b*c}. Total = {a**2} + {b*c} = {ans}."
    return _make_q(stage=1, level=3, topic_id="l3-signed-operations", topic_tag="Signed Number Operations", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l3_props(difficulty: int) -> Dict[str, Any]:
    a = random.randint(14, 39)
    b = random.randint(11, 29)
    c = random.randint(71, 89)
    target = 100 - c  # Wait make b+c nicely round if possible! Better: distributive check
    b1 = random.randint(18, 46)
    c1 = 100 - b1
    ans = a * 100
    prompt = f"Using the distributive property, evaluate quickly: {a} × {b1} + {a} × {c1}"
    wrongs = [ans + a, ans - a, a * (b1 + c1 - 10), (a + 10) * 100, a * 10]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"Factor out {a}: {a} × ({b1} + {c1}) = {a} × 100 = {ans}."
    return _make_q(stage=1, level=3, topic_id="l3-number-properties", topic_tag="Properties & Distributive Shortcut", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


# ---------------- LEVEL 4 ---------------- #
def _gen_l4_factors(difficulty: int) -> Dict[str, Any]:
    squares = [16, 25, 36, 49, 64, 81, 100, 144, 196]
    nonsq = [12, 18, 24, 32, 45, 48, 50, 72, 96, 120]
    target = random.choice(squares)
    wrongs = random.sample(nonsq, 4)
    opts, idx = _pack_options(target, wrongs)
    prompt = "Which of the following integers has an ODD total number of positive divisors (factors)?"
    expl = f"Only perfect squares have an odd number of positive factors! {target} = {int(math.sqrt(target))}^2 is the only perfect square among the choices."
    return _make_q(stage=2, level=4, topic_id="l4-factors-multiples", topic_tag="Factors & Factor Count Parity", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl, q_type="CL")


def _gen_l4_prime_fact(difficulty: int) -> Dict[str, Any]:
    a = random.randint(2, 4)
    b = random.randint(1, 3)
    c = random.randint(1, 2) if difficulty >= 3 else 0
    n = (2 ** a) * (3 ** b) * (5 ** c)
    ans = (a + 1) * (b + 1) * (c + 1)
    prompt = f"How many positive factors (divisors) does the integer {n:,} have?"
    wrongs = [a + b + c, a * b * max(1, c), ans - 2, ans + 2, ans * 2]
    opts, idx = _pack_options(ans, wrongs)
    pf = f"2^{a} × 3^{b}" + (f" × 5^{c}" if c else "")
    expl = f"Prime factorization: {n:,} = {pf}. Total factors = ({a}+1) × ({b}+1)" + (f" × ({c}+1)" if c else "") + f" = {ans}."
    return _make_q(stage=2, level=4, topic_id="l4-prime-factorization", topic_tag="Prime Factorization & Factor Count", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l4_hcf_lcm(difficulty: int) -> Dict[str, Any]:
    g = random.choice([4, 6, 8, 9, 12, 15])
    m1, m2 = random.choice([(2, 3), (3, 4), (3, 5), (4, 5), (5, 6), (2, 5)])
    a, b = g * m1, g * m2
    ask_lcm = random.random() < 0.5
    ans = _lcm(a, b) if ask_lcm else g
    prompt = f"What is the {'LCM (Least Common Multiple)' if ask_lcm else 'HCF / GCF (Greatest Common Factor)'} of {a} and {b}?"
    wrongs = [g if ask_lcm else _lcm(a, b), a + b, abs(a - b), ans * 2, max(1, ans // 2)]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"{a} = {g}×{m1}, {b} = {g}×{m2}. So HCF = {g} and LCM = {g}×{m1}×{m2} = {_lcm(a, b)}."
    return _make_q(stage=2, level=4, topic_id="l4-common-hcf-lcm", topic_tag="HCF (GCF) & LCM", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l4_relation(difficulty: int) -> Dict[str, Any]:
    g = random.choice([6, 8, 9, 12, 15, 18])
    m1, m2 = random.choice([(3, 4), (3, 5), (4, 7), (5, 6), (2, 7)])
    a, b = g * m1, g * m2
    l_val = g * m1 * m2
    ans = b
    prompt = f"The HCF (GCF) of two positive integers is {g} and their LCM is {l_val}. If one of the integers is {a}, what is the other integer?"
    wrongs = [g * m1, l_val // m1, g + m2, ans + g, max(1, ans - g)]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"Using HCF × LCM = A × B: {g} × {l_val} = {a} × B => B = ({g} × {l_val}) ÷ {a} = {ans}."
    return _make_q(stage=2, level=4, topic_id="l4-hcf-lcm-relation", topic_tag="HCF × LCM & Applications", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


# ---------------- LEVEL 5 ---------------- #
def _gen_l5_last_digits(difficulty: int) -> Dict[str, Any]:
    div = random.choice([4, 8])
    base = random.randint(100, 999) * 1000 + random.randint(100, 998)
    if base % div == 0:
        base += 1
    ans = base % div
    prompt = f"What is the remainder when {base:,} is divided by {div}?"
    wrongs = [n for n in range(div) if n != ans][:4]
    opts, idx = _pack_options(ans, wrongs)
    last_n = 2 if div == 4 else 3
    expl = f"For divisibility by {div}, check only the last {last_n} digits ({str(base)[-last_n:]}). {int(str(base)[-last_n:])} ÷ {div} leaves remainder {ans}."
    return _make_q(stage=2, level=5, topic_id="l5-div-last-digits", topic_tag="Last-Digit Divisibility", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l5_digit_sum(difficulty: int) -> Dict[str, Any]:
    prefix = [random.randint(1, 9), random.randint(0, 9), random.randint(1, 9)]
    suffix = [random.randint(0, 9), random.randint(1, 9)]
    partial = sum(prefix) + sum(suffix)
    ans = (9 - (partial % 9)) % 9
    if ans == 0 and random.random() < 0.5:
        ans = 9
    num_disp = f"{prefix[0]}{prefix[1]}K{prefix[2]}{suffix[0]}{suffix[1]}"
    # Build all valid single digits for 9 divisibility
    prompt = f"If the 6-digit integer {num_disp} is divisible by 9 and K is a non-zero digit, what is the value of digit K?" if ans != 0 else f"If the 6-digit integer {num_disp} is divisible by 9, what is the SMALLEST non-negative digit value for K?"
    if ans == 9:
        prompt = f"If the 6-digit integer {num_disp} is divisible by 9 and K > 0, what is digit K?"
    wrongs = [d for d in range(1, 10) if d != ans and (partial + d) % 9 != 0][:4]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"Sum of known digits = {'+'.join(map(str, prefix + suffix))} = {partial}. For {partial} + K to be a multiple of 9, K = {ans}."
    return _make_q(stage=2, level=5, topic_id="l5-div-digit-sum", topic_tag="Digit-Sum Divisibility (3 & 9)", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l5_composite(difficulty: int) -> Dict[str, Any]:
    div, rule_txt = random.choice([
        (12, "both 3 (digit sum) and 4 (last two digits)"),
        (15, "both 3 (digit sum) and 5 (ends in 0 or 5)"),
        (18, "both 2 (even) and 9 (digit sum)"),
        (36, "both 4 (last two digits) and 9 (digit sum)"),
    ])
    good = random.randint(25, 180) * div
    wrongs = []
    for delta in (2, 3, 5, 7, 10, 11):
        cand = good + delta
        if cand % div != 0:
            wrongs.append(cand)
    opts, idx = _pack_options(good, wrongs[:4], fmt=lambda x: f"{x:,}")
    prompt = f"Which of the following integers is divisible by {div}?"
    expl = f"To be divisible by {div}, a number must satisfy {rule_txt}. Only {good:,} meets both tests ({good:,} ÷ {div} = {good // div:,})."
    return _make_q(stage=2, level=5, topic_id="l5-div-composite", topic_tag="Composite Divisibility", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl, q_type="CL")


def _gen_l5_7_11(difficulty: int) -> Dict[str, Any]:
    good = random.randint(110, 890) * 11
    wrongs = [good + d for d in (2, 3, 5, 7) if (good + d) % 11 != 0]
    opts, idx = _pack_options(good, wrongs[:4], fmt=lambda x: f"{x:,}")
    s_good = str(good)
    alt = sum(int(ch) for ch in s_good[::2]) - sum(int(ch) for ch in s_good[1::2])
    prompt = "Which of the following integers is divisible by 11?"
    expl = f"Using alternating digit sum on {good:,}: difference = {alt}, which is a multiple of 11 ({good:,} = 11 × {good // 11:,})."
    return _make_q(stage=2, level=5, topic_id="l5-div-7-11", topic_tag="Divisibility by 7 & 11", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl, q_type="CL")


def _gen_l5_missing_digits(difficulty: int) -> Dict[str, Any]:
    # 5-digit number a b x c y divisible by 8 (or 4) & 9 -> ask x + y or y
    y = random.choice([0, 2, 4, 6, 8])
    # Choose last 3 digits 4 c y divisible by 8
    c = next(cc for cc in range(1, 10) if (400 + 10 * cc + y) % 8 == 0)
    a, b = random.randint(1, 7), random.randint(1, 8)
    s = a + b + 4 + c + y
    x = (9 - (s % 9)) % 9
    prompt = f"If the 6-digit number {a}{b}x4{c}{y} is divisible by 72, what is the value of digit x (assuming x = 0..8)?"
    if x == 0:
        # shift b by +1? no, recalculate cleanly
        prompt = f"If the 6-digit number {a}{b}x4{c}{y} is divisible by 72 (and 0 ≤ x ≤ 8), what is digit x?"
    wrongs = [d for d in range(0, 9) if d != x][:4]
    opts, idx = _pack_options(x, wrongs)
    expl = f"72 = 8 × 9 (co-prime). Since 4{c}{y} is divisible by 8, the number is divisible by 8. Sum of digits = {s} + x must be divisible by 9 => x = {x}."
    return _make_q(stage=2, level=5, topic_id="l5-div-missing-digits", topic_tag="Missing Digits & Shortcut Divisibility", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


# ---------------- LEVEL 6 ---------------- #
def _gen_l6_trees(difficulty: int) -> Dict[str, Any]:
    n1 = random.choice([36, 48, 60, 72, 84, 90, 108, 120, 144])
    n2 = random.choice([24, 30, 42, 54, 75, 80, 96])
    g = _gcd(n1, n2)
    # Sum or product of distinct prime factors common to n1 and n2
    common_primes = [p for p in [2, 3, 5, 7, 11] if g % p == 0]
    ans = sum(common_primes) if common_primes else 1
    prompt = f"What is the SUM of all distinct prime factors shared by both {n1} and {n2}?"
    wrongs = [g, ans + 2, ans + 5, len(common_primes), max(1, ans - 1)]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"Common divisors divide HCF({n1}, {n2}) = {g}. The distinct prime factors of {g} are {common_primes}, whose sum is {ans}."
    return _make_q(stage=2, level=6, topic_id="l6-prime-trees-unique", topic_tag="Factor Trees & Common Prime Factors", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l6_factor_sum_prod(difficulty: int) -> Dict[str, Any]:
    p1, p2 = 2, 3
    a = random.randint(2, 3)
    b = random.randint(1, 2)
    n = (p1 ** a) * (p2 ** b)
    sum_factors = sum(p1 ** i for i in range(a + 1)) * sum(p2 ** j for j in range(b + 1))
    odd_factors = b + 1
    if difficulty <= 3:
        ans = odd_factors
        prompt = f"How many ODD positive factors does {n} have?"
        total_f = (a + 1) * (b + 1)
        wrongs = [total_f, total_f - odd_factors, b, a + b, odd_factors + 2]
        expl = f"{n} = 2^{a} × 3^{b}. Odd factors exclude 2 entirely, leaving ({b}+1) = {odd_factors} odd factor(s)."
    else:
        ans = sum_factors
        prompt = f"What is the SUM of all positive factors of {n}?"
        wrongs = [sum_factors - n, sum_factors + n, (a + 1) * (b + 1), sum_factors - 4]
        expl = f"{n} = 2^{a} × 3^{b}. Sum of factors = (1+2+...+2^{a}) × (1+3+...+3^{b}) = {sum_factors}."
    opts, idx = _pack_options(ans, wrongs)
    return _make_q(stage=2, level=6, topic_id="l6-factor-count-sum-product", topic_tag="Sum & Count of Factors", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


def _gen_l6_prime_apps(difficulty: int) -> Dict[str, Any]:
    n = random.randint(28, 145)
    # Highest power of p dividing n!
    p = random.choice([2, 3, 5])
    power = 0
    pk = p
    terms = []
    while pk <= n:
        cnt = n // pk
        power += cnt
        terms.append(f"⌊{n}/{pk}⌋={cnt}")
        pk *= p
    ans = power
    prompt = f"What is the highest power of {p} that divides {n}! (i.e., largest integer k such that {p}^k divides {n}!){' — equivalent to trailing zeros in ' + str(n) + '!' if p == 5 else ''}?"
    wrongs = [n // p, ans + 2, max(1, ans - 2), ans + 1, ans - 1]
    opts, idx = _pack_options(ans, wrongs)
    expl = f"Legendre's formula for {n}! with prime {p}: " + " + ".join(terms) + f" = {ans}."
    return _make_q(stage=2, level=6, topic_id="l6-prime-applications", topic_tag="Factorial & Prime Power Applications", difficulty=difficulty, prompt=prompt, options=opts, correct_idx=idx, explanation=expl)


_TOPIC_GENERATORS = {
    "l1-intro-digits": _gen_l1_digits,
    "l1-place-face-expanded": _gen_l1_place_face,
    "l1-comparing-ordering": _gen_l1_comparing,
    "l1-number-line-signs": _gen_l1_number_line,
    "l1-absolute-value": _gen_l1_abs,
    "l2-number-system": _gen_l2_number_system,
    "l2-rational-irrational-decimals": _gen_l2_rational_decimals,
    "l2-pos-neg-integers": _gen_l2_pos_neg,
    "l2-even-odd": _gen_l2_even_odd,
    "l2-prime-composite": _gen_l2_prime,
    "l2-coprime": _gen_l2_coprime,
    "l2-consecutive": _gen_l2_consecutive,
    "l3-four-operations": _gen_l3_ops,
    "l3-bodmas": _gen_l3_bodmas,
    "l3-signed-operations": _gen_l3_signed,
    "l3-number-properties": _gen_l3_props,
    "l4-factors-multiples": _gen_l4_factors,
    "l4-prime-factorization": _gen_l4_prime_fact,
    "l4-common-hcf-lcm": _gen_l4_hcf_lcm,
    "l4-hcf-lcm-relation": _gen_l4_relation,
    "l5-div-last-digits": _gen_l5_last_digits,
    "l5-div-digit-sum": _gen_l5_digit_sum,
    "l5-div-composite": _gen_l5_composite,
    "l5-div-7-11": _gen_l5_7_11,
    "l5-div-missing-digits": _gen_l5_missing_digits,
    "l6-prime-trees-unique": _gen_l6_trees,
    "l6-factor-count-sum-product": _gen_l6_factor_sum_prod,
    "l6-prime-applications": _gen_l6_prime_apps,
}

_LEVEL_TOPICS = {
    1: ["l1-intro-digits", "l1-place-face-expanded", "l1-comparing-ordering", "l1-number-line-signs", "l1-absolute-value"],
    2: ["l2-number-system", "l2-rational-irrational-decimals", "l2-pos-neg-integers", "l2-even-odd", "l2-prime-composite", "l2-coprime", "l2-consecutive"],
    3: ["l3-four-operations", "l3-bodmas", "l3-signed-operations", "l3-number-properties"],
    4: ["l4-factors-multiples", "l4-prime-factorization", "l4-common-hcf-lcm", "l4-hcf-lcm-relation"],
    5: ["l5-div-last-digits", "l5-div-digit-sum", "l5-div-composite", "l5-div-7-11", "l5-div-missing-digits"],
    6: ["l6-prime-trees-unique", "l6-factor-count-sum-product", "l6-prime-applications"],
}


def generate_dynamic_number_question(
    *,
    level: Optional[int] = None,
    topic_id: Optional[str] = None,
    difficulty: int = 2,
    avoid_questions: Optional[List[str]] = None,
) -> Optional[Dict[str, Any]]:
    diff_tier = 1 if difficulty <= 1 else (5 if difficulty >= 5 else 3)
    tid = topic_id if (topic_id and topic_id in _TOPIC_GENERATORS) else None
    if not tid:
        if level and level in _LEVEL_TOPICS:
            tid = random.choice(_LEVEL_TOPICS[level])
        else:
            tid = random.choice(list(_TOPIC_GENERATORS.keys()))

    gen = _TOPIC_GENERATORS[tid]
    avoid = {" ".join(str(q).lower().split()) for q in (avoid_questions or []) if q}
    for _ in range(12):
        q = gen(diff_tier)
        sig = " ".join(q["question_text"].lower().split())
        if sig not in avoid:
            return q
    return gen(diff_tier)
