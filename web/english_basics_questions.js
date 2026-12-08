/** Dynamic English Basics Question Generator (Non-Repeating Varied Question Templates) */
(function () {
  "use strict";

  const VOWELS = new Set(["A", "E", "I", "O", "U"]);

  const ARTICLE_CORRECT = [
    { phrase: "an hour", rule: "'hour' starts with a silent 'h', so the spoken first sound is a vowel sound" },
    { phrase: "an honest mistake", rule: "'honest' starts with a silent 'h', leaving an open vowel sound" },
    { phrase: "an honor", rule: "'honor' starts with a silent 'h', so it begins with a vowel sound" },
    { phrase: "an umbrella", rule: "'umbrella' starts with a short /ʌ/ vowel sound" },
    { phrase: "an outcome", rule: "'outcome' starts with an open vowel sound" },
    { phrase: "an essay", rule: "'essay' starts with an /e/ vowel sound" },
    { phrase: "an island", rule: "'island' starts with a long /aɪ/ vowel sound" },
    { phrase: "a university", rule: "'university' begins with a /yu/ ('yoo') consonant glide despite starting with 'u'" },
    { phrase: "a uniform", rule: "'uniform' starts with a consonant /yu/ ('yoo') sound" },
    { phrase: "a unique idea", rule: "'unique' starts with a /yu/ consonant sound, so it takes 'a'" },
    { phrase: "a European city", rule: "'European' starts with a /yu/ consonant sound" },
    { phrase: "a one-time rule", rule: "'one' begins with a /w/ ('wun') consonant sound" },
    { phrase: "a unit", rule: "'unit' begins with a /yu/ consonant sound" },
    { phrase: "a budget", rule: "'budget' begins with the consonant sound /b/" }
  ];

  const ARTICLE_WRONG = [
    { phrase: "a apple", fix: "an apple" },
    { phrase: "an university", fix: "a university" },
    { phrase: "a hour", fix: "an hour" },
    { phrase: "a orange", fix: "an orange" },
    { phrase: "a umbrella", fix: "an umbrella" },
    { phrase: "an uniform", fix: "a uniform" },
    { phrase: "a honest answer", fix: "an honest answer" },
    { phrase: "an European plan", fix: "a European plan" },
    { phrase: "a island", fix: "an island" },
    { phrase: "a essay", fix: "an essay" },
    { phrase: "an one-year gap", fix: "a one-year gap" },
    { phrase: "a engine", fix: "an engine" }
  ];

  const Y_CONSONANT_WORDS = ["yes", "yellow", "young", "yard", "year", "yield", "yesterday", "youth"];
  const Y_VOWEL_WORDS = ["sky", "fly", "try", "rhythm", "gym", "myth", "study", "policy", "summary", "theory", "happy", "city"];

  const TWO_CONS_START = ["star", "plan", "crisp", "strong", "brisk", "graph", "strict", "bridge", "frame", "cloud", "trend", "growth", "sprint", "prompt", "draft", "strategy"];
  const SINGLE_CONS_OR_VOWEL = ["cat", "dog", "map", "desk", "book", "river", "logic", "model", "panel", "apple", "open", "under", "issue", "order"];

  const COUNT_WORDS = ["strategy", "policy", "evidence", "cluster", "economy", "summary", "clarity", "factor", "process", "argument", "pattern", "insight", "balance", "method"];

  const CONSONANT_LETTERS = "BCDFGHJKLMNPQRSTVWXZ".split("");
  const NON_VOWEL_TRAPS = ["Y", "W", "H", "R", "L"];

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickMany(arr, n) {
    return shuffle(arr).slice(0, n);
  }

  function packOptions(correctText, wrongTexts) {
    const uniqWrongs = Array.from(new Set(wrongTexts.filter((x) => x && x !== correctText))).slice(0, 4);
    const raw = shuffle([correctText, ...uniqWrongs]);
    const letters = ["A", "B", "C", "D", "E"];
    return {
      options: raw.map((txt, idx) => `${letters[idx]}) ${txt}`),
      correctAnswer: raw.indexOf(correctText)
    };
  }

  function countVowelsAndConsonants(word) {
    let vowels = 0;
    let consonants = 0;
    for (const rawCh of word.toUpperCase()) {
      if (VOWELS.has(rawCh)) vowels += 1;
      else if (/[A-Z]/.test(rawCh)) consonants += 1;
    }
    return { vowels, consonants };
  }

  function genVowelGroupQuestion(seed) {
    const stemVariants = [
      "Which group contains ONLY the 5 standard English vowels?",
      "Select the list that includes all 5 core English vowels and no consonants.",
      "Which set shows ONLY the standard vowel letters (A, E, I, O, U)?"
    ];
    const traps = [
      `A, E, I, O, ${pickOne(["Y", "W"])}`,
      `A, E, O, U, ${pickOne(["Y", "H"])}`,
      `E, I, O, U, ${pickOne(["Y", "R"])}`,
      `A, I, O, U, ${pickOne(["W", "L"])}`,
      `A, E, I, U, ${pickOne(["Y", "N"])}`
    ];
    const packed = packOptions("A, E, I, O, U", traps);
    return {
      id: `eng-dyn-vset-${seed}`,
      stage: 1,
      level: 1,
      topicId: "e1-vowels",
      topicTag: "Vowels",
      questionType: "CL",
      difficulty: "Foundation",
      prompt: pickOne(stemVariants),
      ...packed,
      explanation: "English has exactly 5 standard vowels: A, E, I, O, and U. Letters like Y, W, H, R, and L are not core vowels (Y is a semi-vowel)."
    };
  }

  function genSemiVowelYQuestion(seed) {
    const askVowelRole = Math.random() < 0.65;
    if (askVowelRole) {
      const target = pickOne(Y_VOWEL_WORDS);
      const wrongs = pickMany(Y_CONSONANT_WORDS, 4);
      const packed = packOptions(target, wrongs);
      return {
        id: `eng-dyn-yv-${seed}`,
        stage: 1,
        level: 1,
        topicId: "e1-vowels",
        topicTag: "Semi-Vowel Y",
        questionType: "CL",
        difficulty: "Foundation",
        prompt: "In which of the following words does the letter Y act as a VOWEL sound?",
        ...packed,
        explanation: `In "${target}", Y creates a vowel sound inside or at the end of the word. In ${wrongs.join(", ")}, Y starts the word as a consonant glide.`
      };
    }
    const target = pickOne(Y_CONSONANT_WORDS);
    const wrongs = pickMany(Y_VOWEL_WORDS, 4);
    const packed = packOptions(target, wrongs);
    return {
      id: `eng-dyn-yc-${seed}`,
      stage: 1,
      level: 1,
      topicId: "e1-vowels",
      topicTag: "Semi-Vowel Y",
      questionType: "CL",
      difficulty: "Foundation",
      prompt: "In which word is the letter Y acting as a CONSONANT sound?",
      ...packed,
      explanation: `At the beginning of "${target}", Y glides like a consonant sound (/j/). In the other words, Y serves as a vowel sound.`
    };
  }

  function genArticleSoundQuestion(seed) {
    const askCorrect = Math.random() < 0.65;
    if (askCorrect) {
      const right = pickOne(ARTICLE_CORRECT);
      const wrongs = pickMany(ARTICLE_WRONG, 4).map((w) => w.phrase);
      const packed = packOptions(right.phrase, wrongs);
      return {
        id: `eng-dyn-art-${seed}`,
        stage: 1,
        level: 1,
        topicId: "e1-vowels",
        topicTag: "Vowel Sounds",
        questionType: "PS",
        difficulty: "Foundation",
        prompt: "Which phrase uses the correct article ('a' or 'an') based on starting spoken SOUND?",
        ...packed,
        explanation: `"${right.phrase}" is correct because ${right.rule}. Always choose 'a' vs. 'an' from spoken sound, not just first letter!`
      };
    }
    const wrong = pickOne(ARTICLE_WRONG);
    const rights = pickMany(ARTICLE_CORRECT, 4).map((r) => r.phrase);
    const packed = packOptions(wrong.phrase, rights);
    return {
      id: `eng-dyn-artw-${seed}`,
      stage: 1,
      level: 1,
      topicId: "e1-vowels",
      topicTag: "Sound Trap",
      questionType: "PS",
      difficulty: "Foundation",
      prompt: "Which phrase uses the WRONG article ('a' or 'an') for its starting spoken sound?",
      ...packed,
      explanation: `"${wrong.phrase}" uses the wrong article — it should be "${wrong.fix}" based on its spoken first sound.`
    };
  }

  function genConsonantOnlyListQuestion(seed) {
    const rightLetters = pickMany(CONSONANT_LETTERS, 4);
    const rightStr = rightLetters.join(", ");
    const vList = Array.from(VOWELS);
    const traps = shuffle(vList).slice(0, 4).map((v) => {
      const trio = pickMany(CONSONANT_LETTERS, 3);
      return shuffle([...trio, v]).join(", ");
    });
    const packed = packOptions(rightStr, traps);
    return {
      id: `eng-dyn-conslist-${seed}`,
      stage: 1,
      level: 1,
      topicId: "e1-consonants",
      topicTag: "Consonants",
      questionType: "CL",
      difficulty: "Foundation",
      prompt: "Which list contains ONLY consonant letters (zero core vowels A, E, I, O, U)?",
      ...packed,
      explanation: `${rightStr} are all consonant letters. Every other choice sneaks in one core vowel (A, E, I, O, or U).`
    };
  }

  function genDoubleConsonantStartQuestion(seed) {
    const target = pickOne(TWO_CONS_START);
    const wrongs = pickMany(SINGLE_CONS_OR_VOWEL, 4);
    const packed = packOptions(target, wrongs);
    return {
      id: `eng-dyn-cluster-${seed}`,
      stage: 1,
      level: 1,
      topicId: "e1-consonants",
      topicTag: "Consonant Clusters",
      questionType: "CL",
      difficulty: "Foundation",
      prompt: "Which word begins with TWO consecutive consonant letters before its first vowel?",
      ...packed,
      explanation: `"${target}" begins with two consonants (${target[0].toUpperCase()} + ${target[1].toUpperCase()}) before its first vowel. The other options start with either one consonant or a vowel.`
    };
  }

  function genWordCountsQuestion(seed) {
    const word = pickOne(COUNT_WORDS);
    const askVowels = Math.random() < 0.5;
    const counts = countVowelsAndConsonants(word);
    const answerVal = askVowels ? counts.vowels : counts.consonants;
    const candidateWrong = [answerVal - 2, answerVal - 1, answerVal + 1, answerVal + 2, answerVal + 3]
      .filter((n) => n >= 0 && n <= word.length && n !== answerVal);
    const wrongs = candidateWrong.slice(0, 4).map(String);
    while (wrongs.length < 4) {
      wrongs.push(String(answerVal + wrongs.length + 3));
    }
    const packed = packOptions(String(answerVal), wrongs);
    return {
      id: `eng-dyn-cnt-${seed}`,
      stage: 1,
      level: 1,
      topicId: "e1-consonants",
      topicTag: askVowels ? "Vowel Count" : "Consonant Count",
      questionType: "PS",
      difficulty: "Foundation",
      prompt: askVowels
        ? `How many standard vowel letters (A, E, I, O, U) appear in the word "${word}"?`
        : `How many consonant letters (counting non-AEIOU letters) appear in the word "${word}"?`,
      ...packed,
      explanation: `Breaking down "${word}" (${word.length} letters total): ${counts.vowels} standard vowel(s) (A, E, I, O, U) and ${counts.consonants} other consonant letter(s).`
    };
  }

  function generateEnglishBasicsQuestions({ topicId = "", count = 6, avoidPrompts = null } = {}) {
    const allGenerators = [
      { topic: "e1-vowels", fn: genVowelGroupQuestion },
      { topic: "e1-vowels", fn: genSemiVowelYQuestion },
      { topic: "e1-vowels", fn: genArticleSoundQuestion },
      { topic: "e1-consonants", fn: genConsonantOnlyListQuestion },
      { topic: "e1-consonants", fn: genDoubleConsonantStartQuestion },
      { topic: "e1-consonants", fn: genWordCountsQuestion }
    ];
    const filtered = topicId
      ? allGenerators.filter((g) => g.topic === topicId)
      : allGenerators;
    const pool = filtered.length ? filtered : allGenerators;
    const avoided = avoidPrompts instanceof Set ? avoidPrompts : new Set(Array.isArray(avoidPrompts) ? avoidPrompts : []);

    const out = [];
    const localPrompts = new Set();
    let safety = 0;
    while (out.length < count && safety < count * 12) {
      safety += 1;
      const gen = pool[(out.length + safety - 1) % pool.length];
      const seed = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}-${safety}`;
      const q = gen.fn(seed);
      const sig = q.prompt + "::" + q.options[q.correctAnswer];
      if ((avoided.has(sig) || localPrompts.has(sig)) && safety < count * 8) {
        continue;
      }
      localPrompts.add(sig);
      out.push(q);
    }
    return shuffle(out);
  }

  window.generateEnglishBasicsQuestions = generateEnglishBasicsQuestions;
  window.ENGLISH_BASICS_QUESTIONS = generateEnglishBasicsQuestions({ count: 6 });
})();
