(function () {
  "use strict";

  const STORAGE_KEY = "aptitude_english_basics_state_v1";
  const VOCAB_LOCAL_STORAGE_KEY = "aptitude_english_vocab_local_v1";
  const VOWEL_SET = new Set(["A", "E", "I", "O", "U"]);
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const LETTER_DATA = {
    A: { ex: "apple, acorn", article: "an apple" },
    B: { ex: "book, ball", article: "a book" },
    C: { ex: "cat, city", article: "a cat" },
    D: { ex: "desk, day", article: "a desk" },
    E: { ex: "egg, eagle", article: "an egg" },
    F: { ex: "fact, fast", article: "a fact" },
    G: { ex: "goal, gem", article: "a goal" },
    H: { ex: "hat / hour (silent h)", article: "a hat · an hour" },
    I: { ex: "igloo, idea", article: "an idea" },
    J: { ex: "jump, joy", article: "a joy" },
    K: { ex: "key, kind", article: "a key" },
    L: { ex: "lamp, leaf", article: "a lamp" },
    M: { ex: "map, moon", article: "a map" },
    N: { ex: "note, name", article: "a note" },
    O: { ex: "octopus, open", article: "an orange" },
    P: { ex: "pen, page", article: "a pen" },
    Q: { ex: "quiz, queen", article: "a quiz" },
    R: { ex: "road, rule", article: "a rule" },
    S: { ex: "star, sun", article: "a star" },
    T: { ex: "time, tree", article: "a tree" },
    U: { ex: "umbrella / university", article: "an umbrella · a university" },
    V: { ex: "verb, voice", article: "a verb" },
    W: { ex: "word, wind", article: "a word" },
    X: { ex: "box, x-ray", article: "an x-ray" },
    Y: { ex: "yes (consonant), sky (vowel)", article: "a year" },
    Z: { ex: "zero, zone", article: "a zero" }
  };

  let basicsRoot = null;
  let vocabRoot = null;

  const state = {
    activeTab: "study", // "study" | "alphabet" | "practice"
    activeLevelId: 1,
    studyMode: "full", // "full" | "short"
    masteryExpanded: false,
    expandedTopics: {},
    expandedDrills: {},
    inlineQuestionsByTopic: {},
    seenPromptSigs: [],
    drillAnswers: {},
    masteryChecked: {},
    topicStatus: {},
    guideDismissed: false,
    alphabetFilter: "all",
    selectedLetter: "A",
    wordAnalyzerText: "university",
    tutor: {
      open: false,
      scope: "basics",
      loading: false,
      topicId: "e1-vowels",
      topicTitle: "English Basics",
      noteContext: "",
      draft: "",
      messages: []
    },
    vocab: {
      words: [],
      loaded: false,
      loading: false,
      autofilling: false,
      packing: false,
      saving: false,
      track: "foundation", // "foundation" | "gmat" | "all"
      composerTrack: "auto", // "auto" | "foundation" | "gmat"
      filter: "all",
      search: "",
      mode: "list", // "list" | "flashcards" | "quiz" | "sdr"
      quizType: "meaning", // "meaning" | "blank" | "synonym"
      formOpen: false,
      statusMessage: "",
      statusTone: "info",
      expandedIds: {},
      draft: {
        id: "",
        word: "",
        track: "foundation",
        partOfSpeech: "verb",
        level: "Basic",
        category: "Everyday Foundation",
        simpleMeaning: "",
        memoryTip: "",
        exampleEveryday: "",
        exampleGmat: "",
        synonyms: "",
        antonyms: ""
      },
      flash: { deck: [], idx: 0, flipped: false },
      quiz: { questions: [], idx: 0, answers: [], done: false },
      sdr: { queue: [], idx: 0, revealed: false, done: false, reviewedCount: 0, againCount: 0, goodCount: 0, easyCount: 0, practiceEarly: false, question: null, userAnswer: "", feedback: "" }
    },
    quiz: { phase: "setup", questions: [], currentIndex: 0, answers: [] },
    quizReturnContext: null
  };

  function getAuthHeaders() {
    if (typeof window.getAptitudeAuthHeaders === "function") {
      return window.getAptitudeAuthHeaders();
    }
    return {};
  }

  function speakText(text) {
    try {
      if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return;
      window.speechSynthesis.cancel();
      const u = new window.SpeechSynthesisUtterance(String(text || ""));
      u.lang = "en-US";
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function loadPersistedState() {
    try {
      const raw = window.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (["study", "alphabet", "practice"].includes(parsed.activeTab)) {
          state.activeTab = parsed.activeTab;
        }
        if (parsed.studyMode === "full" || parsed.studyMode === "short") {
          state.studyMode = parsed.studyMode;
        }
        if (parsed.masteryChecked && typeof parsed.masteryChecked === "object") {
          state.masteryChecked = parsed.masteryChecked;
        }
        if (parsed.topicStatus && typeof parsed.topicStatus === "object") {
          state.topicStatus = parsed.topicStatus;
        }
        if (typeof parsed.guideDismissed === "boolean") {
          state.guideDismissed = parsed.guideDismissed;
        }
        if (["foundation", "gmat", "all"].includes(parsed.vocabTrack)) {
          state.vocab.track = parsed.vocabTrack;
        }
      }
    } catch {}
  }

  function savePersistedState() {
    try {
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify({
        activeTab: state.activeTab,
        studyMode: state.studyMode,
        masteryChecked: state.masteryChecked,
        topicStatus: state.topicStatus,
        guideDismissed: state.guideDismissed,
        vocabTrack: state.vocab.track
      }));
    } catch {}
  }

  function saveLocalVocabBackup(words) {
    try {
      window.localStorage?.setItem(VOCAB_LOCAL_STORAGE_KEY, JSON.stringify(words || []));
    } catch {}
  }

  function loadLocalVocabBackup() {
    try {
      const raw = window.localStorage?.getItem(VOCAB_LOCAL_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegExp(val) {
    return String(val ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function formatTutorReplyHtml(raw) {
    const lines = String(raw ?? "").replace(/\r\n/g, "\n").split("\n");
    const formatInline = (txt) => escapeHtml(txt)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    const out = [];
    let inList = false;
    for (const line of lines) {
      const trimmed = line.trim();
      const bullet = trimmed.match(/^(?:[-*\u2022]|\d+[.)])\s+(.+)$/);
      if (bullet) {
        if (!inList) {
          out.push('<ul class="eng-tutor-list">');
          inList = true;
        }
        out.push(`<li>${formatInline(bullet[1])}</li>`);
      } else {
        if (inList) {
          out.push("</ul>");
          inList = false;
        }
        if (!trimmed) {
          out.push('<div class="eng-tutor-spacer"></div>');
        } else {
          out.push(`<p class="eng-tutor-line">${formatInline(trimmed)}</p>`);
        }
      }
    }
    if (inList) out.push("</ul>");
    return `<div class="eng-tutor-rich">${out.join("")}</div>`;
  }

  function getData() {
    return window.ENGLISH_BASICS_DATA || { meta: {}, stages: [] };
  }

  function getQuestions(topicId = "", count = 6, forceFresh = false) {
    if (typeof window.generateEnglishBasicsQuestions === "function") {
      if (forceFresh || !Array.isArray(window.ENGLISH_BASICS_QUESTIONS) || !window.ENGLISH_BASICS_QUESTIONS.length) {
        const avoided = new Set((state.seenPromptSigs || []).slice(-40));
        const generated = window.generateEnglishBasicsQuestions({ topicId, count, avoidPrompts: avoided });
        if (!topicId) window.ENGLISH_BASICS_QUESTIONS = generated;
        generated.forEach((q) => {
          const sig = `${q.prompt}::${q.options?.[q.correctAnswer] || ""}`;
          if (!state.seenPromptSigs.includes(sig)) state.seenPromptSigs.push(sig);
        });
        if (state.seenPromptSigs.length > 60) {
          state.seenPromptSigs = state.seenPromptSigs.slice(-40);
        }
        return generated;
      }
    }
    return Array.isArray(window.ENGLISH_BASICS_QUESTIONS) ? window.ENGLISH_BASICS_QUESTIONS : [];
  }

  function getInlineTopicQuestions(topicId, forceRefresh = false) {
    if (!forceRefresh && Array.isArray(state.inlineQuestionsByTopic[topicId]) && state.inlineQuestionsByTopic[topicId].length) {
      return state.inlineQuestionsByTopic[topicId];
    }
    const qs = typeof window.generateEnglishBasicsQuestions === "function"
      ? getQuestions(topicId, 3, true)
      : getQuestions().filter((q) => q.topicId === topicId);
    state.inlineQuestionsByTopic[topicId] = qs;
    return qs;
  }

  function getActiveLevelEntry() {
    const stages = getData().stages || [];
    for (const s of stages) {
      for (const lvl of (s.levels || [])) {
        if (Number(lvl.id) === Number(state.activeLevelId)) {
          return { stage: s, level: lvl };
        }
      }
    }
    const firstStage = stages[0];
    const firstLevel = firstStage?.levels?.[0];
    return firstStage && firstLevel ? { stage: firstStage, level: firstLevel } : null;
  }

  function getMasteryStats(level) {
    const targets = Array.isArray(level?.masteryTargets) ? level.masteryTargets : [];
    const checked = targets.filter((_, i) => state.masteryChecked[`e-l${level.id}-${i}`]).length;
    return { checked, total: targets.length };
  }

  function parseOption(opt, idx) {
    const raw = String(opt || "").trim();
    const fallback = String.fromCharCode(65 + idx);
    const m = raw.match(/^([A-E])\)\s*(.+)$/);
    return m ? { letter: m[1], text: m[2] } : { letter: fallback, text: raw };
  }

  function getLetterRole(ch) {
    if (VOWEL_SET.has(ch)) return "vowel";
    if (ch === "Y") return "semi";
    return "consonant";
  }

  function analyzeEnglishWord(rawWord) {
    const clean = String(rawWord || "").trim();
    const lettersOnly = clean.replace(/[^a-zA-Z]/g, "");
    const letters = [];
    let vowels = 0;
    let semis = 0;
    let consonants = 0;
    for (let i = 0; i < lettersOnly.length; i += 1) {
      const ch = lettersOnly[i].toUpperCase();
      let role = "cons";
      let roleLabel = "Consonant";
      if (VOWEL_SET.has(ch)) {
        role = "vowel";
        roleLabel = "Vowel";
        vowels += 1;
      } else if (ch === "Y") {
        const actsAsVowel = i > 0;
        role = "semi";
        roleLabel = actsAsVowel ? "Y (Vowel sound)" : "Y (Consonant sound)";
        semis += 1;
      } else {
        consonants += 1;
      }
      letters.push({ ch, raw: lettersOnly[i], role, roleLabel });
    }

    const lower = lettersOnly.toLowerCase();
    let article = "";
    let articleWhy = "";
    if (lower) {
      const silentH = /^(hour|honest|honor|honour|heir|heiress|herb(?:al)?$)/.test(lower);
      const consonantYooOrW = /^(uni(?:t|on|que|ty|vers|form|corn)|use(?:d|ful|r|less)?|usual|utensil|ukulele|euro|one|once)/.test(lower);
      if (silentH) {
        article = "an";
        articleWhy = `Silent '${lettersOnly[0]}' — starts with an open vowel sound, not a consonant sound.`;
      } else if (consonantYooOrW) {
        article = "a";
        articleWhy = lower.startsWith("one") || lower.startsWith("once")
          ? "Spelled with vowel 'o', but pronounced with a consonant '/w/' sound ('wun')."
          : "Spelled with vowel 'u'/'e', but starts with a consonant '/yu/' ('yoo') sound.";
      } else if (/^[aeiou]/.test(lower)) {
        article = "an";
        articleWhy = `Starts with a vowel sound ('${lettersOnly[0].toUpperCase()}').`;
      } else {
        article = "a";
        articleWhy = `Starts with a consonant sound ('${lettersOnly[0].toUpperCase()}').`;
      }
    }
    let syllables = 0;
    if (lower) {
      let cleaned = lower.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
      cleaned = cleaned.replace(/^y/, "");
      const matches = cleaned.match(/[aeiouy]{1,2}/g);
      syllables = Math.max(1, matches ? matches.length : 1);
    }
    return { clean, lettersOnly, letters, vowels, semis, consonants, syllables, article, articleWhy };
  }

  function renderWordBreakdownHtml(rawWord) {
    const info = analyzeEnglishWord(rawWord);
    if (!info.letters.length) {
      return `<div class="eng-breakdown-empty">Type any English word above (for example <strong>university</strong>, <strong>hour</strong>, <strong>apple</strong>, or <strong>sky</strong>) to inspect its vowels, consonants, syllables, and <strong>a / an</strong> sound rule.</div>`;
    }
    return `
      <div class="eng-breakdown-metrics">
        <span class="num-pill num-pill-accent">${info.vowels} Vowel${info.vowels === 1 ? "" : "s"}</span>
        <span class="num-pill num-pill-stage">${info.consonants} Consonant${info.consonants === 1 ? "" : "s"}</span>
        ${info.semis ? `<span class="eng-semi-pill">${info.semis} Semi-vowel (Y)</span>` : ""}
        <span class="eng-semi-pill">${info.syllables} Syllable${info.syllables === 1 ? "" : "s"}</span>
        <span class="eng-article-pill">Article: <strong>"${escapeHtml(info.article)} ${escapeHtml(info.lettersOnly.toLowerCase())}"</strong></span>
        <button type="button" class="eng-speak-mini-btn" data-engb-action="speak-word" data-speak-text="${escapeHtml(info.article)} ${escapeHtml(info.lettersOnly)}" title="Hear phrase">🔊 Hear phrase</button>
      </div>
      <div class="eng-letter-strip" style="margin:12px 0 10px;">
        ${info.letters.map((item) => `
          <button type="button" class="eng-letter-badge is-${item.role}" data-engb-action="select-letter" data-letter="${escapeHtml(item.ch)}" title="${escapeHtml(item.roleLabel)} — click to spotlight ${escapeHtml(item.ch)}">
            <span>${escapeHtml(item.raw)}</span><small>${item.role === "vowel" ? "V" : item.role === "semi" ? "Y" : "C"}</small>
          </button>
        `).join("")}
      </div>
      <div class="eng-tip-box" style="margin:0;">
        <strong>Why "${escapeHtml(info.article)}"?</strong> ${escapeHtml(info.articleWhy)}
      </div>
    `;
  }

  function getWordTrack(item) {
    if (!item) return "foundation";
    const t = String(item.track || "").trim().toLowerCase();
    if (t === "gmat" || t === "foundation") return t;
    const lvl = String(item.level || "").toLowerCase();
    const cat = String(item.category || "").toLowerCase();
    if (lvl.includes("gmat") || lvl.includes("700") || cat.includes("argument") || cat.includes("tone") || cat.includes("precision")) {
      return "gmat";
    }
    return "foundation";
  }

  function resetVocabDraft() {
    const defaultTrack = state.vocab.track === "gmat" ? "gmat" : "foundation";
    state.vocab.draft = {
      id: "",
      word: "",
      track: defaultTrack,
      partOfSpeech: "verb",
      level: defaultTrack === "gmat" ? "GMAT Bridge" : "Basic",
      category: defaultTrack === "gmat" ? "Argument & Logic" : "Everyday Foundation",
      simpleMeaning: "",
      memoryTip: "",
      exampleEveryday: "",
      exampleGmat: "",
      synonyms: "",
      antonyms: ""
    };
  }

  async function askTutorQuestion(questionText) {
    const q = String(questionText || state.tutor.draft || "").trim();
    if (!q || state.tutor.loading) return;
    state.tutor.messages.push({ role: "user", content: q });
    state.tutor.draft = "";
    state.tutor.loading = true;
    render();

    try {
      const resp = await fetch("/api/learning/doubt-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          question: q,
          topicId: state.tutor.topicId || "e1-vowels",
          topicTitle: state.tutor.topicTitle || "English Basics",
          levelTitle: "English Basics & Vocabulary",
          noteContext: state.tutor.noteContext || "",
          history: state.tutor.messages.slice(-6)
        })
      });
      const data = await resp.json();
      state.tutor.messages.push({
        role: "assistant",
        content: data?.reply || "Focus on the basic rule and test it in one short sentence."
      });
    } catch {
      state.tutor.messages.push({
        role: "assistant",
        content: "Offline tip: Listen to the spoken first sound (vowel vs. consonant) and test the word in a short everyday sentence."
      });
    } finally {
      state.tutor.loading = false;
      render();
    }
  }

  async function loadVocabFromApi(force = false) {
    if (state.vocab.loading || (state.vocab.loaded && !force)) return;
    state.vocab.loading = true;
    try {
      const resp = await fetch("/api/english-basics/vocab", {
        headers: { ...getAuthHeaders() }
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (Array.isArray(data?.words)) {
        state.vocab.words = data.words;
        saveLocalVocabBackup(data.words);
      }
      state.vocab.loaded = true;
    } catch {
      const backup = loadLocalVocabBackup();
      if (backup.length) state.vocab.words = backup;
      state.vocab.loaded = true;
    } finally {
      state.vocab.loading = false;
      render();
    }
  }

  async function autofillVocabWord(wordInput, autoSave = false) {
    const word = String(wordInput || state.vocab.draft.word || "").trim();
    if (!word) {
      state.vocab.statusMessage = "Type a word first before auto-filling.";
      state.vocab.statusTone = "error";
      render();
      return;
    }
    state.vocab.autofilling = true;
    state.vocab.statusMessage = `Looking up "${word}"...`;
    state.vocab.statusTone = "info";
    render();

    try {
      const preferredTrack =
        state.vocab.composerTrack === "foundation" || state.vocab.composerTrack === "gmat"
          ? state.vocab.composerTrack
          : state.vocab.track === "all"
            ? "auto"
            : state.vocab.track;
      const resp = await fetch("/api/english-basics/vocab/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ word, preferredTrack })
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      const resolvedTrack = getWordTrack({
        track: data.track || (preferredTrack !== "auto" ? preferredTrack : ""),
        level: data.level,
        category: data.category
      });
      state.vocab.draft = {
        ...state.vocab.draft,
        word: data.word || word,
        track: resolvedTrack,
        partOfSpeech: data.partOfSpeech || "word",
        level: data.level || (resolvedTrack === "gmat" ? "GMAT Bridge" : "Basic"),
        category: data.category || (resolvedTrack === "gmat" ? "Argument & Logic" : "Everyday Foundation"),
        simpleMeaning: data.simpleMeaning || "",
        memoryTip: data.memoryTip || "",
        exampleEveryday: data.exampleEveryday || "",
        exampleGmat: data.exampleGmat || "",
        synonyms: Array.isArray(data.synonyms) ? data.synonyms.join(", ") : "",
        antonyms: Array.isArray(data.antonyms) ? data.antonyms.join(", ") : ""
      };
      if (autoSave && data.simpleMeaning) {
        if (state.vocab.track !== "all") state.vocab.track = resolvedTrack;
        await saveVocabDraft();
        return;
      }
      state.vocab.formOpen = true;
      state.vocab.statusMessage = data.simpleMeaning
        ? `Auto-filled "${state.vocab.draft.word}" (${data.source === "groq-ai" ? "AI" : "Dictionary"}). Review & click Save Word.`
        : `Ready to type your own meaning for "${state.vocab.draft.word}".`;
      state.vocab.statusTone = "info";
    } catch (err) {
      state.vocab.formOpen = true;
      state.vocab.draft.word = word;
      state.vocab.statusMessage = `Could not reach auto-fill (${err.message}). Enter the meaning manually and save.`;
      state.vocab.statusTone = "error";
    } finally {
      state.vocab.autofilling = false;
      render();
    }
  }

  async function saveVocabDraft() {
    const d = state.vocab.draft;
    const cleanWord = String(d.word || "").trim();
    if (!cleanWord) {
      state.vocab.statusMessage = "Please enter a word.";
      state.vocab.statusTone = "error";
      render();
      return;
    }
    const payload = {
      id: d.id || undefined,
      word: cleanWord,
      track: getWordTrack({ track: d.track, level: d.level, category: d.category }),
      partOfSpeech: String(d.partOfSpeech || "word").trim(),
      level: String(d.level || "Basic").trim(),
      category: String(d.category || "Everyday Foundation").trim(),
      simpleMeaning: String(d.simpleMeaning || "").trim(),
      memoryTip: String(d.memoryTip || "").trim(),
      exampleEveryday: String(d.exampleEveryday || "").trim(),
      exampleGmat: String(d.exampleGmat || "").trim(),
      synonyms: String(d.synonyms || "").split(",").map((s) => s.trim()).filter(Boolean),
      antonyms: String(d.antonyms || "").split(",").map((s) => s.trim()).filter(Boolean)
    };

    state.vocab.saving = true;
    render();
    try {
      const resp = await fetch("/api/english-basics/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(payload)
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (Array.isArray(data?.words)) {
        state.vocab.words = data.words;
        saveLocalVocabBackup(data.words);
      }
      resetVocabDraft();
      state.vocab.formOpen = false;
      state.vocab.statusMessage = `Saved "${cleanWord}" to your Vocabulary Vault.`;
      state.vocab.statusTone = "info";
    } catch {
      const existing = state.vocab.words.slice();
      const entry = {
        ...payload,
        id: payload.id || `vocab-local-${Date.now()}`,
        mastered: false,
        source: "personal"
      };
      const idx = existing.findIndex((w) => w.word.toLowerCase() === cleanWord.toLowerCase());
      if (idx >= 0) existing[idx] = { ...existing[idx], ...entry };
      else existing.unshift(entry);
      state.vocab.words = existing;
      saveLocalVocabBackup(existing);
      resetVocabDraft();
      state.vocab.formOpen = false;
      state.vocab.statusMessage = `Saved "${cleanWord}" locally.`;
      state.vocab.statusTone = "info";
    } finally {
      state.vocab.saving = false;
      render();
    }
  }

  async function toggleWordMastered(wordId) {
    const item = state.vocab.words.find((w) => w.id === wordId);
    if (!item) return;
    const nextVal = !Boolean(item.mastered);
    item.mastered = nextVal;
    saveLocalVocabBackup(state.vocab.words);
    render();
    try {
      const resp = await fetch(`/api/english-basics/vocab/${encodeURIComponent(wordId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ mastered: nextVal })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data?.words)) {
          state.vocab.words = data.words;
          saveLocalVocabBackup(data.words);
          render();
        }
      }
    } catch {}
  }

  async function deleteVocabWord(wordId) {
    state.vocab.words = state.vocab.words.filter((w) => w.id !== wordId);
    saveLocalVocabBackup(state.vocab.words);
    render();
    try {
      const resp = await fetch(`/api/english-basics/vocab/${encodeURIComponent(wordId)}`, {
        method: "DELETE",
        headers: { ...getAuthHeaders() }
      });
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data?.words)) {
          state.vocab.words = data.words;
          saveLocalVocabBackup(data.words);
          render();
        }
      }
    } catch {}
  }

  async function switchWordTrack(wordId) {
    const item = state.vocab.words.find((w) => w.id === wordId);
    if (!item) return;
    const nextTrack = getWordTrack(item) === "gmat" ? "foundation" : "gmat";
    const nextLevel = nextTrack === "gmat" ? "GMAT Bridge" : "Basic";
    item.track = nextTrack;
    if (nextTrack === "gmat" && item.level === "Basic") item.level = nextLevel;
    saveLocalVocabBackup(state.vocab.words);
    render();
    try {
      const resp = await fetch(`/api/english-basics/vocab/${encodeURIComponent(wordId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ track: nextTrack, level: item.level })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data?.words)) {
          state.vocab.words = data.words;
          saveLocalVocabBackup(data.words);
          render();
        }
      }
    } catch {}
  }

  async function loadVocabPack(trackOverride) {
    if (state.vocab.packing) return;
    const targetTrack = trackOverride || (state.vocab.track === "gmat" ? "gmat" : "foundation");
    state.vocab.packing = true;
    state.vocab.statusMessage = `Adding 5 curated ${targetTrack === "gmat" ? "GMAT-Specific" : "Foundation"} words...`;
    state.vocab.statusTone = "info";
    render();
    try {
      const resp = await fetch("/api/english-basics/vocab/pack", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ track: targetTrack, count: 5 })
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (Array.isArray(data?.words)) {
        state.vocab.words = data.words;
        saveLocalVocabBackup(data.words);
      }
      const nAdded = Array.isArray(data?.added) ? data.added.length : 0;
      state.vocab.statusMessage = nAdded
        ? `Added ${nAdded} new ${targetTrack === "gmat" ? "GMAT-Specific" : "Foundation"} words to your vault.`
        : `All curated ${targetTrack === "gmat" ? "GMAT-Specific" : "Foundation"} words are already in your vault!`;
      state.vocab.statusTone = "info";
    } catch {
      state.vocab.statusMessage = "Could not load curated word pack right now.";
      state.vocab.statusTone = "error";
    } finally {
      state.vocab.packing = false;
      render();
    }
  }

  function getTrackVocabWords(trackOverride) {
    const tr = trackOverride || state.vocab.track || "foundation";
    const words = state.vocab.words || [];
    if (tr === "all") return words;
    return words.filter((w) => getWordTrack(w) === tr);
  }

  const SDR_INTERVAL_DAYS = [1, 2, 3, 5, 7, 14, 30, 60];

  function getLocalDayIso(offsetDays = 0) {
    const dt = new Date();
    dt.setHours(0, 0, 0, 0);
    dt.setDate(dt.getDate() + Number(offsetDays || 0));
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getSdrStage(word) {
    const raw = Number(word?.sdrStage ?? 0);
    if (!Number.isFinite(raw) || raw < 0) return 0;
    return Math.min(Math.floor(raw), SDR_INTERVAL_DAYS.length - 1);
  }

  function getSdrStepLabel(stage) {
    const idx = Math.max(0, Math.min(Math.floor(Number(stage) || 0), SDR_INTERVAL_DAYS.length - 1));
    return `Day ${SDR_INTERVAL_DAYS[idx]}`;
  }

  function isWordDueForSdr(word) {
    if (!word) return false;
    const due = String(word.sdrNextReviewAt || "").trim();
    if (!due) return true;
    return due <= getLocalDayIso(0);
  }

  function daysUntilSdrDue(word) {
    const due = String(word?.sdrNextReviewAt || "").trim();
    if (!due) return 0;
    const today = getLocalDayIso(0);
    if (due <= today) return 0;
    const t0 = new Date(`${today}T00:00:00`).getTime();
    const t1 = new Date(`${due}T00:00:00`).getTime();
    return Math.max(1, Math.round((t1 - t0) / 86400000));
  }

  function formatSdrStatusText(word) {
    const stage = getSdrStage(word);
    const stepLabel = getSdrStepLabel(stage);
    const dueIn = daysUntilSdrDue(word);
    return dueIn === 0 ? `SDR ${stepLabel} · Due` : `SDR ${stepLabel} · In ${dueIn}d`;
  }

  function previewNextSdr(stage, grade) {
    const cur = Math.max(0, Math.min(stage, SDR_INTERVAL_DAYS.length - 1));
    if (grade === "again") {
      return {
        nextStage: 0,
        intervalDays: 1,
        nextDate: getLocalDayIso(1),
        buttonSub: "Reset · Day 1 (+1d)"
      };
    }
    if (grade === "easy") {
      const nextStage = Math.min(cur + 2, SDR_INTERVAL_DAYS.length - 1);
      const jumpDays = SDR_INTERVAL_DAYS[Math.min(cur + 1, SDR_INTERVAL_DAYS.length - 1)];
      return {
        nextStage,
        intervalDays: jumpDays,
        nextDate: getLocalDayIso(jumpDays),
        buttonSub: `${getSdrStepLabel(nextStage)} (+${jumpDays}d)`
      };
    }
    const intervalDays = SDR_INTERVAL_DAYS[cur];
    const nextStage = Math.min(cur + 1, SDR_INTERVAL_DAYS.length - 1);
    return {
      nextStage,
      intervalDays,
      nextDate: getLocalDayIso(intervalDays),
      buttonSub: `${getSdrStepLabel(nextStage)} (+${intervalDays}d)`
    };
  }

  function startVocabSdr(practiceEarly = false) {
    const trackWords = getTrackVocabWords();
    const dueWords = trackWords.filter(isWordDueForSdr).sort((a, b) => getSdrStage(a) - getSdrStage(b));
    let queue = dueWords.slice();
    if (!queue.length && practiceEarly) {
      queue = trackWords
        .slice()
        .sort((a, b) => String(a.sdrNextReviewAt || "").localeCompare(String(b.sdrNextReviewAt || "")))
        .slice(0, 10);
    }
    state.vocab.sdr = {
      queue: dueWords,
      idx: 0,
      revealed: false,
      done: false,
      reviewedCount: 0,
      againCount: 0,
      goodCount: 0,
      easyCount: 0,
      practiceEarly: Boolean(practiceEarly),
      question: dueWords.length ? buildSdrQuestion(dueWords[0]) : null,
      userAnswer: "",
      feedback: ""
    };
    state.vocab.mode = "sdr";
    render();
  }

  function buildSdrQuestion(card) {
    const types = ["spell-from-meaning", "meaning-from-word", "synonym-match"];
    const type = types[Math.floor(Math.random() * types.length)];
    if (type === "spell-from-meaning") {
      return { type, prompt: `Type the word for: ${card.simpleMeaning || card.definition || ""}`, answer: String(card.word || "").toLowerCase().trim() };
    }
    if (type === "meaning-from-word") {
      return { type, prompt: `Type the meaning of: ${card.word}`, answer: String(card.simpleMeaning || card.definition || "").toLowerCase().trim() };
    }
    const syns = (card.synonyms || []).filter(Boolean);
    if (syns.length) {
      return { type, prompt: `Give one synonym of: ${card.word}`, answer: syns.map((s) => String(s).toLowerCase().trim()) };
    }
    return { type: "spell-from-meaning", prompt: `Type the word for: ${card.simpleMeaning || card.definition || ""}`, answer: String(card.word || "").toLowerCase().trim() };
  }

  async function gradeVocabSdrWord(grade) {
    const sdr = state.vocab.sdr;
    const card = sdr.queue[sdr.idx];
    if (!card) return;
    const word = state.vocab.words.find((w) => w.id === card.id) || card;
    const curStage = getSdrStage(word);
    const plan = previewNextSdr(curStage, grade);
    const nextCount = Number(word.sdrReviewCount || 0) + 1;
    const nextMastered = grade === "again" ? false : (Boolean(word.mastered) || plan.nextStage >= 4);
    const patch = {
      sdrStage: plan.nextStage,
      sdrIntervalDays: plan.intervalDays,
      sdrNextReviewAt: plan.nextDate,
      sdrLastReviewedAt: new Date().toISOString(),
      sdrReviewCount: nextCount,
      sdrLastGrade: grade,
      mastered: nextMastered
    };
    Object.assign(word, patch);
    saveLocalVocabBackup(state.vocab.words);

    sdr.reviewedCount += 1;
    if (grade === "again") {
      sdr.againCount += 1;
      if (!card._requeued) {
        sdr.queue.push({ ...word, _requeued: true });
      }
    } else if (grade === "easy") {
      sdr.easyCount += 1;
    } else {
      sdr.goodCount += 1;
    }

    if (sdr.idx < sdr.queue.length - 1) {
      sdr.idx += 1;
      sdr.revealed = false;
      const nextCard = state.vocab.words.find((w) => w.id === sdr.queue[sdr.idx].id) || sdr.queue[sdr.idx];
      sdr.question = buildSdrQuestion(nextCard);
      sdr.userAnswer = "";
      sdr.feedback = "";
    } else {
      sdr.done = true;
    }
    render();

    try {
      const resp = await fetch(`/api/english-basics/vocab/${encodeURIComponent(word.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(patch)
      });
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data?.words)) {
          state.vocab.words = data.words;
          saveLocalVocabBackup(data.words);
        }
      }
    } catch {}
  }

  function getFilteredVocabWords() {
    const filter = state.vocab.filter;
    const query = state.vocab.search.trim().toLowerCase();
    return getTrackVocabWords().filter((w) => {
      if (filter === "personal" && w.source !== "personal") return false;
      if (filter === "due" && !isWordDueForSdr(w)) return false;
      if (filter === "review" && w.mastered) return false;
      if (filter === "mastered" && !w.mastered) return false;
      if (query) {
        const hay = `${w.word} ${w.simpleMeaning} ${w.category} ${(w.synonyms || []).join(" ")}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function startVocabFlashcards(onlyReview = false) {
    const trackWords = getFilteredVocabWords();
    let deck = trackWords.length ? trackWords.slice() : getTrackVocabWords().slice();
    if (onlyReview) {
      const unmastered = deck.filter((w) => !w.mastered);
      if (unmastered.length) deck = unmastered;
    }
    if (!deck.length) {
      deck = (state.vocab.words || []).slice();
    }
    if (!deck.length) return;
    state.vocab.flash = { deck, idx: 0, flipped: false };
    state.vocab.mode = "flashcards";
    render();
  }

  function buildBlankPrompt(item) {
    const sent = String(item.exampleGmat || item.exampleEveryday || "").trim();
    if (!sent) return "";
    const stem = escapeRegExp(item.word.trim());
    const re = new RegExp(`\\b${stem}(?:s|es|d|ed|ing)?\\b`, "i");
    if (!re.test(sent)) return "";
    return sent.replace(re, "________");
  }

  function startVocabQuiz(quizTypeOverride, retryMissedOnly = false) {
    const quizType = quizTypeOverride || state.vocab.quizType || "meaning";
    state.vocab.quizType = quizType;
    const all = state.vocab.words.filter((w) => w.simpleMeaning);
    const trackPool = getFilteredVocabWords().filter((w) => w.simpleMeaning);
    let source = trackPool.length >= 2 ? trackPool : getTrackVocabWords().filter((w) => w.simpleMeaning);
    if (!source.length) source = all;

    if (retryMissedOnly && state.vocab.quiz.questions.length) {
      const missedIds = new Set(
        state.vocab.quiz.questions
          .filter((_, idx) => state.vocab.quiz.answers[idx] && state.vocab.quiz.answers[idx].isCorrect === false)
          .map((q) => q.id)
      );
      const missedPool = all.filter((w) => missedIds.has(w.id));
      if (missedPool.length) source = missedPool;
    }

    if (all.length < 4 || !source.length) {
      state.vocab.statusMessage = "Add at least 4 words with meanings to run a quiz.";
      state.vocab.statusTone = "error";
      state.vocab.mode = "list";
      render();
      return;
    }

    const questions = source.slice().sort(() => Math.random() - 0.5).slice(0, 10).map((item) => {
      const track = getWordTrack(item);
      const blanked = quizType === "blank" ? buildBlankPrompt(item) : "";
      if (quizType === "blank" && blanked) {
        const wrongWords = all
          .filter((other) => other.id !== item.id && other.word)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)
          .map((d) => d.word);
        const options = [item.word, ...wrongWords].sort(() => Math.random() - 0.5);
        return {
          id: item.id,
          word: item.word,
          track,
          partOfSpeech: item.partOfSpeech,
          level: item.level,
          mode: "blank",
          promptText: `Complete the sentence with the best word:\n"${blanked}"`,
          options,
          correctIndex: options.indexOf(item.word),
          meaning: item.simpleMeaning,
          example: item.exampleGmat || item.exampleEveryday || "",
          memoryTip: item.memoryTip || ""
        };
      }

      if (quizType === "synonym" && Array.isArray(item.synonyms) && item.synonyms.length) {
        const targetSyn = item.synonyms[0];
        const synDistractors = all
          .filter((other) => other.id !== item.id && Array.isArray(other.synonyms) && other.synonyms.length)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)
          .map((other) => other.synonyms[0]);
        if (synDistractors.length === 3) {
          const options = [targetSyn, ...synDistractors].sort(() => Math.random() - 0.5);
          return {
            id: item.id,
            word: item.word,
            track,
            partOfSpeech: item.partOfSpeech,
            level: item.level,
            mode: "synonym",
            promptText: `Which word is closest in meaning (synonym) to "${item.word}"?`,
            options,
            correctIndex: options.indexOf(targetSyn),
            meaning: item.simpleMeaning,
            example: item.exampleGmat || item.exampleEveryday || "",
            memoryTip: item.memoryTip || ""
          };
        }
      }

      const distractors = all
        .filter((other) => other.id !== item.id && other.simpleMeaning)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((d) => d.simpleMeaning);
      const options = [item.simpleMeaning, ...distractors].sort(() => Math.random() - 0.5);
      return {
        id: item.id,
        word: item.word,
        track,
        partOfSpeech: item.partOfSpeech,
        level: item.level,
        mode: "meaning",
        promptText: `What is the meaning of "${item.word}"?`,
        options,
        correctIndex: options.indexOf(item.simpleMeaning),
        meaning: item.simpleMeaning,
        example: item.exampleGmat || item.exampleEveryday || "",
        memoryTip: item.memoryTip || ""
      };
    });

    state.vocab.quiz = {
      questions,
      idx: 0,
      answers: questions.map(() => ({ selectedIdx: null, isCorrect: null })),
      done: false
    };
    state.vocab.mode = "quiz";
    render();
  }

  function renderTutorPanel() {
    if (!state.tutor.open) return "";
    return `
      <section class="eng-tutor-panel" aria-label="English AI Tutor">
        <div class="eng-tutor-head">
          <div>
            <span class="num-pill num-pill-accent">English &amp; Vocabulary Tutor</span>
            <h3 style="margin:6px 0 0;font-size:16px;">Ask about: ${escapeHtml(state.tutor.topicTitle)}</h3>
          </div>
          <button type="button" class="num-btn num-btn-sm" data-engb-action="tutor-close">Close</button>
        </div>

        <div class="num-chip-group">
          ${[
            "Explain this simply",
            "Give an everyday & GMAT example",
            "Common beginner traps here?"
          ].map((chip) => `
            <button type="button" class="num-filter-chip" data-engb-action="tutor-chip" data-prompt="${escapeHtml(chip)}">${escapeHtml(chip)}</button>
          `).join("")}
        </div>

        <div class="eng-tutor-messages">
          ${
            state.tutor.messages.length
              ? state.tutor.messages.map((m) => `
                <div class="eng-tutor-msg is-${m.role}">
                  <strong>${m.role === "user" ? "You" : "Tutor"}</strong>
                  ${m.role === "user"
                    ? `<div style="white-space:pre-line;">${escapeHtml(m.content)}</div>`
                    : formatTutorReplyHtml(m.content)}
                </div>
              `).join("")
              : `<div class="eng-tutor-empty">Ask any doubt about Vowels, Consonants, 'a vs an', or any word in your vault.</div>`
          }
          ${state.tutor.loading ? `<div class="eng-tutor-empty">Thinking...</div>` : ""}
        </div>

        <div class="engv-composer-row">
          <input type="text" id="engTutorInput" class="engv-input" placeholder="Ask your English or vocabulary doubt..." value="${escapeHtml(state.tutor.draft)}">
          <button type="button" class="num-btn num-btn-primary" data-engb-action="tutor-send" ${state.tutor.loading ? "disabled" : ""}>Send &rarr;</button>
        </div>
      </section>
    `;
  }

  function renderVocabView() {
    const v = state.vocab;
    const allWords = v.words || [];
    const foundationWords = allWords.filter((w) => getWordTrack(w) === "foundation");
    const gmatWords = allWords.filter((w) => getWordTrack(w) === "gmat");
    const trackWords = getTrackVocabWords();
    const filtered = getFilteredVocabWords();
    const personalCount = trackWords.filter((w) => w.source === "personal").length;
    const trackTitle = v.track === "gmat"
      ? "Part 2 · GMAT-Specific Words"
      : v.track === "all"
        ? "All Words Combined"
        : "Part 1 · Foundation Words";

    const trackSwitcherHtml = `
      <div class="engv-track-switcher" role="tablist" aria-label="Vocabulary learning tracks">
        <button type="button" class="engv-track-card ${v.track === "foundation" ? "is-active" : ""}" data-engb-action="vocab-track" data-track="foundation">
          <div class="engv-track-head">
            <span class="engv-track-badge is-foundation">Part 1 · Foundation</span>
            <strong>${foundationWords.filter((w) => w.mastered).length}/${foundationWords.length}</strong>
          </div>
          <p>Everyday words needed anywhere — clear reading, work emails &amp; base comprehension.</p>
        </button>
        <button type="button" class="engv-track-card ${v.track === "gmat" ? "is-active is-gmat" : ""}" data-engb-action="vocab-track" data-track="gmat">
          <div class="engv-track-head">
            <span class="engv-track-badge is-gmat">Part 2 · GMAT Specific</span>
            <strong>${gmatWords.filter((w) => w.mastered).length}/${gmatWords.length}</strong>
          </div>
          <p>High-yield CR logic verbs, RC author tone &amp; precision trap vocabulary.</p>
        </button>
        <button type="button" class="engv-track-card is-all ${v.track === "all" ? "is-active" : ""}" data-engb-action="vocab-track" data-track="all">
          <div class="engv-track-head">
            <span class="engv-track-badge">All</span>
            <strong>${allWords.length}</strong>
          </div>
          <p>Mixed review across both tracks.</p>
        </button>
      </div>
    `;

    if (v.mode === "sdr") {
      const sdr = v.sdr;
      const dueRemaining = trackWords.filter(isWordDueForSdr).length;
      if (!sdr.queue.length) {
        const upcoming = trackWords
          .filter((w) => w.sdrNextReviewAt)
          .sort((a, b) => String(a.sdrNextReviewAt).localeCompare(String(b.sdrNextReviewAt)));
        const nextDueLabel = upcoming[0] ? formatSdrStatusText(upcoming[0]) : "All words scheduled";
        return `
          <div class="engv-studio">
            ${trackSwitcherHtml}
            <div class="engv-focus-stage">
              <section class="num-practice-launcher">
                <span class="num-pill num-pill-accent">Spaced Distance Revision (SDR)</span>
                <h3 style="margin:10px 0 6px;font-size:21px;">All caught up on ${escapeHtml(trackTitle)}!</h3>
                <p style="margin:0 0 12px;color:#475569;">Words follow the SDR memory schedule: <strong>Day 1 &rarr; Day 2 &rarr; Day 3 &rarr; Day 5 &rarr; Day 7 &rarr; Day 14 &rarr; Day 30</strong>. Next scheduled check: <strong>${escapeHtml(nextDueLabel)}</strong>.</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${trackWords.length ? `<button type="button" class="num-btn num-btn-primary" data-engb-action="vocab-start-sdr-early">Practice Upcoming Words Early</button>` : ""}
                  <button type="button" class="num-btn" data-engb-action="vocab-mode" data-engb-mode="list">Back to Word Vault</button>
                </div>
              </section>
            </div>
          </div>
        `;
      }

      if (sdr.done) {
        return `
          <div class="engv-studio">
            ${trackSwitcherHtml}
            <div class="engv-focus-stage">
              <section class="num-practice-launcher">
                <span class="num-pill num-pill-accent">SDR Session Complete</span>
                <h3 style="margin:10px 0 6px;font-size:22px;">Reviewed ${sdr.reviewedCount} Revision Cards</h3>
                <p style="margin:0 0 12px;color:#475569;">Good: <strong>${sdr.goodCount}</strong> &bull; Easy Jumps: <strong>${sdr.easyCount}</strong> &bull; Reset to Day 1: <strong>${sdr.againCount}</strong> &bull; Remaining due today: <strong>${dueRemaining}</strong></p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="num-btn num-btn-primary" data-engb-action="vocab-start-sdr">Check Remaining Due (${dueRemaining})</button>
                  <button type="button" class="num-btn" data-engb-action="vocab-mode" data-engb-mode="list">Back to Word Vault</button>
                </div>
              </section>
            </div>
          </div>
        `;
      }

      const rawCard = sdr.queue[sdr.idx];
      const card = state.vocab.words.find((w) => w.id === rawCard.id) || rawCard;
      const curStage = getSdrStage(card);
      const cardTrack = getWordTrack(card);
      const againPlan = previewNextSdr(curStage, "again");
      const goodPlan = previewNextSdr(curStage, "good");
      const easyPlan = previewNextSdr(curStage, "easy");
      const pct = Math.round(((sdr.idx) / sdr.queue.length) * 100);

      return `
        <div class="engv-studio">
          ${trackSwitcherHtml}
          <div class="engv-focus-stage">
            <div class="engv-sdr-ladder" aria-label="SDR spaced repetition schedule">
              ${SDR_INTERVAL_DAYS.map((dayNum, stageIdx) => `
                <span class="engv-sdr-step ${stageIdx === curStage ? "is-active" : stageIdx < curStage ? "is-done" : ""}">D${dayNum}</span>
              `).join("")}
            </div>

            <div class="num-progress-bar" style="margin:10px 0 12px;">
              <div class="num-progress-fill" style="width:${pct}%"></div>
            </div>

            <div class="engv-flip-card ${sdr.revealed ? "is-flipped" : ""}">
              <div class="engv-card-head">
                <span class="num-pill num-pill-stage">Revision ${sdr.idx + 1} / ${sdr.queue.length} &middot; ${escapeHtml(getSdrStepLabel(curStage))}</span>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                  <button type="button" class="num-btn num-btn-sm" data-engb-action="speak-word" data-speak-text="${escapeHtml(card.word)}">🔊 Hear</button>
                  <span class="engv-level-badge ${cardTrack === "gmat" ? "is-gmat" : ""}">${cardTrack === "gmat" ? "GMAT Specific" : "Foundation"}</span>
                </div>
              </div>

              <div class="engv-flip-center">
                <h3 class="engv-flip-word">${escapeHtml(card.word)}</h3>
                <span class="engv-pos-tag">${escapeHtml(card.partOfSpeech || "word")} &middot; Reviewed ${Number(card.sdrReviewCount || 0)}x</span>
                ${
                  sdr.revealed
                    ? `
                  <p class="eng-flashcard-meaning">${escapeHtml(card.simpleMeaning || "No meaning added yet.")}</p>
                  <div class="engv-flip-back">
                    ${card.memoryTip ? `<div class="eng-tip-box"><strong>Memory Tip:</strong> ${escapeHtml(card.memoryTip)}</div>` : ""}
                    ${card.exampleEveryday ? `<p style="margin:0;font-size:13.5px;color:#334155;"><strong>Everyday:</strong> ${escapeHtml(card.exampleEveryday)}</p>` : ""}
                    ${card.exampleGmat ? `<p style="margin:0;font-size:13.5px;color:#1e3a8a;"><strong>GMAT Context:</strong> ${escapeHtml(card.exampleGmat)}</p>` : ""}
                    ${(card.synonyms || []).length ? `<div class="eng-syn-row"><strong>Synonyms:</strong> ${card.synonyms.map((s) => `<span class="eng-syn-chip is-syn">${escapeHtml(s)}</span>`).join("")}</div>` : ""}
                  </div>
                `
                    : `<p class="eng-flashcard-hint">${escapeHtml((sdr.question && sdr.question.prompt) || "Try to recall...")}</p>`
                }
              </div>

              ${
                !sdr.revealed
                  ? `
                <div class="num-q-actions" style="justify-content:space-between;">
                  <button type="button" class="num-btn" data-engb-action="vocab-mode" data-engb-mode="list">Exit</button>
                  <div style="display:flex;gap:8px;align-items:center;">
                    <input type="text" id="sdr-answer-input" placeholder="Your answer" style="padding:6px 10px;" value="${escapeHtml(sdr.userAnswer || "")}" />
                    <button type="button" class="num-btn num-btn-primary" data-engb-action="vocab-sdr-submit">Submit</button>
                  </div>
                </div>
                ${sdr.feedback ? `<p style="margin:8px 0 0;color:${sdr.feedback === "Correct" ? "#16a34a" : "#dc2626"};font-weight:600;">${escapeHtml(sdr.feedback)}</p>` : ""}`
              `
                  : `
                <div class="engv-sdr-grade-row" role="group" aria-label="Grade recall for Spaced Distance Revision">
                  <button type="button" class="engv-sdr-grade-btn is-again" data-engb-action="vocab-sdr-grade" data-grade="again">
                    <strong>Forgot / Again</strong>
                    <span>${escapeHtml(againPlan.buttonSub)}</span>
                  </button>
                  <button type="button" class="engv-sdr-grade-btn is-good" data-engb-action="vocab-sdr-grade" data-grade="good">
                    <strong>Recalled (Good)</strong>
                    <span>${escapeHtml(goodPlan.buttonSub)}</span>
                  </button>
                  <button type="button" class="engv-sdr-grade-btn is-easy" data-engb-action="vocab-sdr-grade" data-grade="easy">
                    <strong>Instant (Easy)</strong>
                    <span>${escapeHtml(easyPlan.buttonSub)}</span>
                  </button>
                </div>
              `
              }
            </div>
          </div>
        </div>
      `;
    }

    if (v.mode === "flashcards") {
      const deck = v.flash.deck;
      const card = deck[v.flash.idx];
      if (!card) {
        return `<div class="engv-studio">${trackSwitcherHtml}<div class="num-empty-state">No words in this track yet — add a word or load a starter pack.</div></div>`;
      }
      const cardTrack = getWordTrack(card);
      return `
        <div class="engv-studio">
          ${trackSwitcherHtml}
          <div class="engv-focus-stage">
            <div class="engv-flip-card ${v.flash.flipped ? "is-flipped" : ""}" data-engb-action="vocab-flip-card" role="button" tabindex="0">
              <div class="engv-card-head">
                <span class="num-pill num-pill-stage">Card ${v.flash.idx + 1} of ${deck.length} · ${cardTrack === "gmat" ? "GMAT Specific" : "Foundation"}</span>
                <div style="display:flex;gap:8px;align-items:center;">
                  <button type="button" class="num-btn num-btn-sm" data-engb-action="speak-word" data-speak-text="${escapeHtml(card.word)}">🔊 Hear</button>
                  <span class="engv-level-badge ${cardTrack === "gmat" ? "is-gmat" : ""}">${escapeHtml(card.level || "Basic")} · ${escapeHtml(card.partOfSpeech || "word")}</span>
                </div>
              </div>

              <div class="engv-flip-center">
                <h3 class="engv-flip-word">${escapeHtml(card.word)}</h3>
                ${
                  v.flash.flipped
                    ? `
                  <p class="eng-flashcard-meaning">${escapeHtml(card.simpleMeaning || "No meaning added yet.")}</p>
                  <div class="engv-flip-back">
                    ${card.memoryTip ? `<div class="eng-tip-box"><strong>Memory Tip:</strong> ${escapeHtml(card.memoryTip)}</div>` : ""}
                    ${card.exampleEveryday ? `<p style="margin:0;font-size:13.5px;color:#334155;"><strong>Everyday:</strong> ${escapeHtml(card.exampleEveryday)}</p>` : ""}
                    ${card.exampleGmat ? `<p style="margin:0;font-size:13.5px;color:#1e3a8a;"><strong>GMAT Context:</strong> ${escapeHtml(card.exampleGmat)}</p>` : ""}
                    ${(card.synonyms || []).length ? `<div class="eng-syn-row"><strong>Synonyms:</strong> ${card.synonyms.map((s) => `<span class="eng-syn-chip is-syn">${escapeHtml(s)}</span>`).join("")}</div>` : ""}
                  </div>
                `
                    : `<p class="eng-flashcard-hint">Tap card anywhere to reveal meaning &amp; examples</p>`
                }
              </div>

              <div class="num-q-actions">
                <button type="button" class="num-btn" data-engb-action="vocab-flash-prev" ${v.flash.idx === 0 ? "disabled" : ""}>&larr; Prev</button>
                <button type="button" class="engv-master-pill ${card.mastered ? "is-mastered" : ""}" data-engb-action="vocab-toggle-mastered" data-word-id="${escapeHtml(card.id)}">
                  ${card.mastered ? "✓ Mastered" : "Mark Mastered"}
                </button>
                <button type="button" class="num-btn num-btn-primary" data-engb-action="vocab-flash-next">
                  ${v.flash.idx < deck.length - 1 ? "Next Card →" : "Restart →"}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (v.mode === "quiz") {
      const qz = v.quiz;
      if (qz.done) {
        const correct = qz.answers.filter((a) => a.isCorrect === true).length;
        const missed = qz.questions.filter((_, idx) => qz.answers[idx] && qz.answers[idx].isCorrect === false);
        const pctScore = qz.questions.length ? Math.round((correct / qz.questions.length) * 100) : 0;
        return `
          <div class="engv-studio">
            ${trackSwitcherHtml}
            <div class="engv-focus-stage">
              <section class="num-practice-launcher">
                <span class="num-pill num-pill-accent">${escapeHtml(trackTitle)}</span>
                <h3 style="margin:8px 0 6px;font-size:22px;">Vocabulary Quiz Score: ${correct} / ${qz.questions.length} (${pctScore}%)</h3>
                <p style="margin:0 0 14px;color:#475569;">${missed.length ? `Missed words: ${missed.map((m) => m.word).join(", ")}` : "Clean sweep! Every word answered correctly."}</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="num-btn num-btn-primary" data-engb-action="vocab-start-quiz">Quiz Again</button>
                  ${missed.length ? `<button type="button" class="num-btn num-btn-blue" data-engb-action="vocab-retry-missed">Retry Missed (${missed.length})</button>` : ""}
                  <button type="button" class="num-btn" data-engb-action="vocab-start-quiz-type" data-quiz-type="${v.quizType === "meaning" ? "blank" : "meaning"}">
                    Try ${v.quizType === "meaning" ? "Fill-in-Blank Quiz" : "Meaning Quiz"}
                  </button>
                  <button type="button" class="num-btn" data-engb-action="vocab-mode" data-engb-mode="list">Back to Word Vault</button>
                </div>
              </section>
            </div>
          </div>
        `;
      }

      const q = qz.questions[qz.idx];
      const ans = qz.answers[qz.idx];
      const resolved = ans.selectedIdx !== null;
      const pct = Math.round(((qz.idx + (resolved ? 1 : 0)) / qz.questions.length) * 100);
      return `
        <div class="engv-studio">
          ${trackSwitcherHtml}
          <div class="engv-focus-stage">
            <div class="num-progress-bar" style="margin-bottom:12px;">
              <div class="num-progress-fill" style="width:${pct}%"></div>
            </div>
            <section class="num-quiz-card">
              <div class="num-q-meta-row" style="justify-content:space-between;">
                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                  <span class="num-pill num-pill-stage">Word ${qz.idx + 1} / ${qz.questions.length}</span>
                  <span class="engv-level-badge ${q.track === "gmat" ? "is-gmat" : ""}">${q.track === "gmat" ? "GMAT Specific" : "Foundation"} · ${escapeHtml(q.partOfSpeech || "word")}</span>
                  ${q.mode === "meaning" ? `<button type="button" class="eng-speak-mini-btn" data-engb-action="speak-word" data-speak-text="${escapeHtml(q.word)}">🔊</button>` : ""}
                </div>
                <div class="num-segmented-toggle">
                  <button type="button" class="num-segmented-btn ${v.quizType === "meaning" ? "is-active" : ""}" data-engb-action="vocab-start-quiz-type" data-quiz-type="meaning">Meaning</button>
                  <button type="button" class="num-segmented-btn ${v.quizType === "blank" ? "is-active" : ""}" data-engb-action="vocab-start-quiz-type" data-quiz-type="blank">Fill-in-Blank</button>
                  <button type="button" class="num-segmented-btn ${v.quizType === "synonym" ? "is-active" : ""}" data-engb-action="vocab-start-quiz-type" data-quiz-type="synonym">Synonym</button>
                </div>
              </div>
              <p class="num-quiz-prompt" style="white-space:pre-line;">${escapeHtml(q.promptText)}</p>
              <div class="num-options-list">
                ${q.options.map((opt, optIdx) => {
                  const letter = String.fromCharCode(65 + optIdx);
                  let cls = "";
                  if (resolved) {
                    if (optIdx === q.correctIndex) cls = "is-correct";
                    else if (optIdx === ans.selectedIdx) cls = "is-wrong";
                  }
                  return `
                    <div class="num-option-row">
                      <button type="button" class="num-option-btn ${cls}" data-engb-action="vocab-quiz-select" data-option-idx="${optIdx}" ${resolved ? "disabled" : ""}>
                        <span class="num-option-letter">${letter}</span>
                        <span>${escapeHtml(opt)}</span>
                      </button>
                    </div>
                  `;
                }).join("")}
              </div>
              <div class="num-q-actions">
                <button type="button" class="num-btn" data-engb-action="vocab-mode" data-engb-mode="list">Exit</button>
                <button type="button" class="num-btn num-btn-primary" data-engb-action="vocab-quiz-next" ${resolved ? "" : "disabled"}>
                  ${qz.idx < qz.questions.length - 1 ? "Next Word →" : "Finish Quiz →"}
                </button>
              </div>
              <div class="num-q-feedback ${resolved ? (ans.isCorrect ? "is-correct" : "is-wrong") : ""}" ${resolved ? "" : "hidden"}>
                <span class="num-q-feedback-status">
                  ${resolved ? (ans.isCorrect ? `✓ Correct (${escapeHtml(q.word)})` : `✕ Incorrect — Answer: ${escapeHtml(q.options[q.correctIndex])}`) : ""}
                </span>
                ${q.meaning ? `<div><strong>Meaning:</strong> ${escapeHtml(q.meaning)}</div>` : ""}
                ${q.example ? `<div style="margin-top:4px;"><strong>Example:</strong> ${escapeHtml(q.example)}</div>` : ""}
                ${q.memoryTip ? `<div style="margin-top:4px;"><strong>Memory Tip:</strong> ${escapeHtml(q.memoryTip)}</div>` : ""}
                ${resolved && !ans.isCorrect ? `
                  <div class="num-learn-it-row">
                    <button type="button" class="num-btn num-btn-sm num-btn-blue" data-engb-action="vocab-explain-wrong">💬 Why was my pick wrong?</button>
                  </div>
                ` : ""}
              </div>
            </section>
          </div>
        </div>
      `;
    }

    return `
      <div class="engv-studio">
        ${trackSwitcherHtml}

        <section class="engv-composer">
          <div class="engv-composer-top">
            <span class="eng-composer-label">Add any word to <strong>${escapeHtml(trackTitle)}</strong> (Auto-Fill writes simple meaning, memory trick &amp; GMAT sentence):</span>
            <div class="engv-composer-track-pills">
              ${[
                ["auto", "Auto-Classify"],
                ["foundation", "Save to Foundation"],
                ["gmat", "Save to GMAT"]
              ].map(([k, lbl]) => `
                <button type="button" class="num-filter-chip ${v.composerTrack === k ? "is-active" : ""}" data-engb-action="vocab-composer-track" data-track="${k}">${lbl}</button>
              `).join("")}
            </div>
          </div>

          <div class="engv-composer-row">
            <input
              type="text"
              id="engVocabQuickInput"
              class="engv-input"
              placeholder="${v.track === "gmat" ? "Type a GMAT word (e.g., spurious, tenuous, substantiate)..." : "Type an everyday word (e.g., subtle, reluctant, clarify)..."}"
              value="${escapeHtml(v.draft.word)}"
            >
            <button type="button" class="num-btn num-btn-primary" data-engb-action="vocab-autofill-save" ${v.autofilling || v.saving ? "disabled" : ""}>
              ${v.autofilling ? "Looking up..." : "✨ Auto-Fill & Save"}
            </button>
            <button type="button" class="num-btn num-btn-blue" data-engb-action="vocab-autofill-edit" ${v.autofilling ? "disabled" : ""}>
              Review First
            </button>
            <button type="button" class="num-btn" data-engb-action="vocab-toggle-form">
              ${v.formOpen ? "Close Form" : "+ Manual"}
            </button>
          </div>

          ${v.statusMessage ? `<div class="eng-vocab-status ${v.statusTone === "error" ? "is-error" : "is-info"}" style="margin-top:2px;">${escapeHtml(v.statusMessage)}</div>` : ""}

          ${
            v.formOpen
              ? `
            <div class="eng-vocab-form-grid">
              <label><span>Word</span><input type="text" data-vocab-field="word" value="${escapeHtml(v.draft.word)}"></label>
              <label><span>Vocabulary Track</span>
                <select data-vocab-field="track">
                  <option value="foundation" ${v.draft.track !== "gmat" ? "selected" : ""}>Part 1 · Foundation (Everyday)</option>
                  <option value="gmat" ${v.draft.track === "gmat" ? "selected" : ""}>Part 2 · GMAT Specific</option>
                </select>
              </label>
              <label><span>Part of Speech</span>
                <select data-vocab-field="partOfSpeech">
                  ${["verb", "noun", "adjective", "adverb", "phrase", "word"].map((pos) => `<option value="${pos}" ${v.draft.partOfSpeech === pos ? "selected" : ""}>${pos}</option>`).join("")}
                </select>
              </label>
              <label><span>Difficulty Level</span>
                <select data-vocab-field="level">
                  ${["Basic", "GMAT Bridge", "GMAT 700+"].map((lvl) => `<option value="${lvl}" ${v.draft.level === lvl ? "selected" : ""}>${lvl}</option>`).join("")}
                </select>
              </label>
              <label><span>Category</span>
                <select data-vocab-field="category">
                  ${["Everyday Foundation", "Argument & Logic", "Tone & Attitude", "Precision & Scope"].map((cat) => `<option value="${cat}" ${v.draft.category === cat ? "selected" : ""}>${cat}</option>`).join("")}
                </select>
              </label>
              <label class="is-wide"><span>Simple Meaning (Plain English)</span><textarea rows="2" data-vocab-field="simpleMeaning">${escapeHtml(v.draft.simpleMeaning)}</textarea></label>
              <label class="is-wide"><span>Memory Tip / Root</span><input type="text" data-vocab-field="memoryTip" value="${escapeHtml(v.draft.memoryTip)}"></label>
              <label><span>Everyday Sentence</span><input type="text" data-vocab-field="exampleEveryday" value="${escapeHtml(v.draft.exampleEveryday)}"></label>
              <label><span>GMAT-Style Sentence</span><input type="text" data-vocab-field="exampleGmat" value="${escapeHtml(v.draft.exampleGmat)}"></label>
              <label><span>Synonyms (comma separated)</span><input type="text" data-vocab-field="synonyms" value="${escapeHtml(v.draft.synonyms)}"></label>
              <label><span>Antonyms (comma separated)</span><input type="text" data-vocab-field="antonyms" value="${escapeHtml(v.draft.antonyms)}"></label>
              <div class="is-wide" style="display:flex;gap:8px;justify-content:flex-end;">
                <button type="button" class="num-btn" data-engb-action="vocab-cancel-form">Cancel</button>
                <button type="button" class="num-btn num-btn-primary" data-engb-action="vocab-save-form" ${v.saving ? "disabled" : ""}>
                  ${v.saving ? "Saving..." : v.draft.id ? "Update Word" : "Save Word"}
                </button>
              </div>
            </div>
          `
              : ""
          }
        </section>

        <div class="engv-toolbar">
          <div class="num-chip-group">
            ${[
              ["all", `Track (${trackWords.length})`],
              ["due", `Due SDR (${trackWords.filter(isWordDueForSdr).length})`],
              ["personal", `Your Added (${personalCount})`],
              ["review", "To Review"],
              ["mastered", "Mastered"]
            ].map(([key, label]) => `
              <button type="button" class="num-filter-chip ${v.filter === key ? "is-active" : ""}" data-engb-action="vocab-filter" data-filter="${key}">${escapeHtml(label)}</button>
            `).join("")}
            ${v.track !== "all" ? `
              <button type="button" class="num-btn num-btn-sm" data-engb-action="vocab-load-pack" data-track="${v.track}" ${v.packing ? "disabled" : ""}>
                ${v.packing ? "Adding..." : `+ Add 5 ${v.track === "gmat" ? "GMAT" : "Foundation"} Words`}
              </button>
            ` : ""}
          </div>
          <input type="search" id="engVocabSearch" class="engv-search" placeholder="Search word or meaning..." value="${escapeHtml(v.search)}">
        </div>

        ${
          filtered.length
            ? `
          <div class="engv-cards-grid">
            ${filtered.map((item) => {
              const expanded = Boolean(v.expandedIds[item.id]);
              const itemTrack = getWordTrack(item);
              const isGmat = itemTrack === "gmat";
              return `
                <article class="engv-word-card ${isGmat ? "is-gmat" : ""} ${item.mastered ? "is-mastered" : ""}">
                  <div>
                    <div class="engv-card-head">
                      <div>
                        <div class="engv-word-title">
                          <h3>${escapeHtml(item.word)}</h3>
                          <span class="engv-pos-tag">${escapeHtml(item.partOfSpeech || "word")}</span>
                          <button type="button" class="eng-speak-mini-btn" data-engb-action="speak-word" data-speak-text="${escapeHtml(item.word)}" title="Hear pronunciation" aria-label="Hear ${escapeHtml(item.word)}">🔊</button>
                        </div>
                        <div class="engv-meta-line">
                          <span class="engv-level-badge ${isGmat ? "is-gmat" : ""}">${isGmat ? "GMAT Specific" : "Foundation"}</span>
                          <span class="engv-sdr-pill ${isWordDueForSdr(item) ? "is-due" : ""}">${escapeHtml(formatSdrStatusText(item))}</span>
                          <span>${escapeHtml(item.level || "Basic")} · ${escapeHtml(item.category || "Vocabulary")}</span>
                          ${item.source === "personal" ? `<span class="engv-personal-tag">Yours</span>` : ""}
                        </div>
                      </div>
                      <button type="button" class="engv-master-pill ${item.mastered ? "is-mastered" : ""}" data-engb-action="vocab-toggle-mastered" data-word-id="${escapeHtml(item.id)}">
                        ${item.mastered ? "✓ Mastered" : "Review"}
                      </button>
                    </div>

                    <p class="engv-meaning-text" style="margin-top:10px;">${escapeHtml(item.simpleMeaning || "No meaning added yet — click Edit.")}</p>

                    ${
                      expanded
                        ? `
                      <div class="eng-vocab-details" style="margin-top:10px;">
                        ${item.memoryTip ? `<div class="eng-callout-box"><strong>Memory Tip:</strong> ${escapeHtml(item.memoryTip)}</div>` : ""}
                        ${item.exampleEveryday ? `<p><strong>Everyday:</strong> ${escapeHtml(item.exampleEveryday)}</p>` : ""}
                        ${item.exampleGmat ? `<p><strong>GMAT Context:</strong> ${escapeHtml(item.exampleGmat)}</p>` : ""}
                        ${(item.synonyms || []).length ? `<div class="eng-syn-row"><strong>Synonyms:</strong> ${item.synonyms.map((s) => `<span class="eng-syn-chip is-syn">${escapeHtml(s)}</span>`).join("")}</div>` : ""}
                        ${(item.antonyms || []).length ? `<div class="eng-syn-row"><strong>Antonyms:</strong> ${item.antonyms.map((a) => `<span class="eng-syn-chip is-ant">${escapeHtml(a)}</span>`).join("")}</div>` : ""}
                      </div>
                    `
                        : ""
                    }
                  </div>

                  <div class="engv-card-footer">
                    <button type="button" class="engv-ghost-btn" data-engb-action="vocab-toggle-details" data-word-id="${escapeHtml(item.id)}">
                      ${expanded ? "Hide ▴" : "Examples & Tip ▾"}
                    </button>
                    <div class="engv-link-actions">
                      <button type="button" class="engv-ghost-btn" data-engb-action="vocab-switch-track" data-word-id="${escapeHtml(item.id)}" title="Move between Foundation and GMAT Specific">${isGmat ? "-> Foundation" : "-> GMAT"}</button>
                      <button type="button" class="engv-ghost-btn" data-engb-action="vocab-ask-word" data-word-id="${escapeHtml(item.id)}">Tutor</button>
                      <button type="button" class="engv-ghost-btn" data-engb-action="vocab-edit-word" data-word-id="${escapeHtml(item.id)}">Edit</button>
                      <button type="button" class="engv-ghost-btn is-danger" data-engb-action="vocab-delete-word" data-word-id="${escapeHtml(item.id)}">Delete</button>
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        `
            : `<div class="num-empty-state">No words match this filter yet. Type any word above and click <strong>Auto-Fill &amp; Save</strong>, or click <strong>+ Add 5 Words</strong>!</div>`
        }
      </div>
    `;
  }

  function renderAlphabetMapView() {
    const filter = state.alphabetFilter;
    const sel = state.selectedLetter || "A";
    const selRole = getLetterRole(sel);
    const info = LETTER_DATA[sel] || { ex: "", article: "" };
    const roleLabel = selRole === "vowel" ? "Core Vowel" : selRole === "semi" ? "Semi-Vowel (Vowel or Consonant)" : "Consonant";

    return `
      <div class="engs-alpha-layout">
        <section class="engs-alpha-panel">
          <div class="num-level-header-top" style="margin-bottom:10px;">
            <div>
              <span class="num-pill num-pill-accent">Interactive 26 Letters</span>
              <h2 class="num-level-title" style="margin-top:6px;">Alphabet Map</h2>
            </div>
            <div class="num-chip-group">
              <button type="button" class="num-filter-chip ${filter === "all" ? "is-active" : ""}" data-engb-action="alpha-filter" data-filter="all">All (26)</button>
              <button type="button" class="num-filter-chip ${filter === "vowel" ? "is-active" : ""}" data-engb-action="alpha-filter" data-filter="vowel">Vowels (5)</button>
              <button type="button" class="num-filter-chip ${filter === "semi" ? "is-active" : ""}" data-engb-action="alpha-filter" data-filter="semi">Semi (Y)</button>
              <button type="button" class="num-filter-chip ${filter === "consonant" ? "is-active" : ""}" data-engb-action="alpha-filter" data-filter="consonant">Consonants (21)</button>
            </div>
          </div>

          <div class="eng-alpha-grid" role="group" aria-label="English alphabet tiles">
            ${ALPHABET.map((ch) => {
              const role = getLetterRole(ch);
              const dimmed = filter !== "all" && role !== filter;
              const active = ch === sel;
              return `
                <button
                  type="button"
                  class="eng-alpha-tile is-${role} ${dimmed ? "is-dimmed" : ""} ${active ? "is-selected" : ""}"
                  data-engb-action="select-letter"
                  data-letter="${ch}"
                >
                  <strong>${ch}</strong>
                  <span>${ch.toLowerCase()}</span>
                </button>
              `;
            }).join("")}
          </div>
        </section>

        <aside class="engs-alpha-spotlight" aria-label="Letter spotlight">
          <div class="engs-glyph-hero">
            <div class="engs-glyph-box is-${selRole}">${escapeHtml(sel)}<small>${escapeHtml(sel.toLowerCase())}</small></div>
            <button type="button" class="num-btn num-btn-sm num-btn-blue" data-engb-action="speak-word" data-speak-text="${escapeHtml(sel)}. ${escapeHtml(info.ex)}">🔊 Pronounce</button>
          </div>
          <div>
            <span class="num-pill num-pill-accent">${escapeHtml(roleLabel)}</span>
            <p style="margin:10px 0 6px;font-size:14px;color:#1e293b;"><strong>Words:</strong> ${escapeHtml(info.ex)}</p>
            <p style="margin:0;font-size:14px;color:#0f766e;"><strong>Article ('a' / 'an'):</strong> ${escapeHtml(info.article)}</p>
          </div>
          <div class="eng-tip-box">
            ${selRole === "vowel"
              ? "Standard vowels (A, E, I, O, U) keep airflow open and form the core sound of syllables."
              : selRole === "semi"
                ? "Y acts like a consonant at the start of 'yes', and like a vowel sound in 'sky' or 'happy'."
                : "Consonants shape airflow using your lips, teeth, or tongue. Watch for silent consonants like H in 'hour'!"}
          </div>
        </aside>
      </div>

      <section class="eng-word-analyzer" aria-label="Word sound and letter breakdown">
        <div class="eng-analyzer-head">
          <div>
            <span class="num-pill num-pill-accent">Sound-First Tester</span>
            <h3 style="margin:6px 0 2px;font-size:17px;">Word Vowels, Consonants &amp; "a vs an" Breakdown</h3>
            <p style="margin:0;font-size:13px;color:#475569;">Type any word or tap a trap word to see every vowel, consonant, semi-vowel (Y), and which article to use.</p>
          </div>
          <div class="num-chip-group">
            ${["apple", "university", "hour", "sky", "honest", "umbrella"].map((sample) => `
              <button type="button" class="num-filter-chip" data-engb-action="analyze-sample" data-sample="${sample}">${sample}</button>
            `).join("")}
          </div>
        </div>
        <div class="engv-composer-row" style="margin-top:10px;">
          <input
            type="text"
            id="engWordAnalyzerInput"
            class="engv-input"
            placeholder="Try typing any word (e.g., university, hour, echo, sky)..."
            value="${escapeHtml(state.wordAnalyzerText || "")}"
          >
        </div>
        <div id="engWordBreakdownResult" style="margin-top:10px;">
          ${renderWordBreakdownHtml(state.wordAnalyzerText || "")}
        </div>
      </section>
    `;
  }

  function renderInlineTopicDrill(topic) {
    const qs = getInlineTopicQuestions(topic.id);
    if (!qs.length) return "";
    const open = Boolean(state.expandedDrills[topic.id]);
    const solved = qs.filter((q) => state.drillAnswers[`${topic.id}::${q.id}`]?.selectedIdx !== undefined).length;
    const correct = qs.filter((q) => {
      const a = state.drillAnswers[`${topic.id}::${q.id}`];
      return a && a.selectedIdx === Number(q.correctAnswer);
    }).length;

    return `
      <div class="num-topic-drill">
        <button type="button" class="num-drill-toggle" data-engb-action="toggle-drill" data-topic-id="${escapeHtml(topic.id)}">
          <span>Quick Practice Check (${qs.length} Qs)</span>
          <span class="num-drill-toggle-meta">${correct}/${qs.length} correct (${solved} done) ${open ? "▾" : "▸"}</span>
        </button>
        ${
          open
            ? `
          <div class="num-drill-list">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <span style="font-size:12px;color:#475569;font-weight:600;">Fresh dynamic questions generated every round</span>
              <button type="button" class="num-btn num-btn-sm" data-engb-action="refresh-inline-drill" data-topic-id="${escapeHtml(topic.id)}">↻ New Questions</button>
            </div>
            ${qs.map((q, qIdx) => {
              const key = `${topic.id}::${q.id}`;
              const a = state.drillAnswers[key];
              const resolved = a && a.selectedIdx !== undefined;
              const isCorrect = resolved && a.selectedIdx === Number(q.correctAnswer);
              const corrParsed = parseOption(q.options[q.correctAnswer], q.correctAnswer);
              return `
                <div class="num-drill-card">
                  <div class="num-q-meta-row">
                    <span class="num-pill">Q${qIdx + 1}</span>
                    <span class="num-badge num-badge-foundation">${escapeHtml(q.difficulty || "Foundation")}</span>
                  </div>
                  <p class="num-q-prompt">${escapeHtml(q.prompt)}</p>
                  <div class="num-options-list">
                    ${q.options.map((opt, optIdx) => {
                      const p = parseOption(opt, optIdx);
                      let cls = "";
                      if (resolved) {
                        if (optIdx === Number(q.correctAnswer)) cls = "is-correct";
                        else if (optIdx === a.selectedIdx) cls = "is-wrong";
                      }
                      return `
                        <div class="num-option-row">
                          <button type="button" class="num-option-btn ${cls}" data-engb-action="drill-select" data-scope-key="${escapeHtml(key)}" data-option-idx="${optIdx}" ${resolved ? "disabled" : ""}>
                            <span class="num-option-letter">${escapeHtml(p.letter)}</span>
                            <span>${escapeHtml(p.text)}</span>
                          </button>
                        </div>
                      `;
                    }).join("")}
                  </div>
                  <div class="num-q-feedback ${resolved ? (isCorrect ? "is-correct" : "is-wrong") : ""}" ${resolved ? "" : "hidden"}>
                    <span class="num-q-feedback-status">${resolved ? (isCorrect ? `✓ Correct (${escapeHtml(corrParsed.letter)}) ${escapeHtml(corrParsed.text)}` : `✕ Incorrect — Correct Option: ${escapeHtml(corrParsed.letter)}) ${escapeHtml(corrParsed.text)}`) : ""}</span>
                    <div>${escapeHtml(q.explanation || "")}</div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  function renderTopicCard(topic, idx, level) {
    const collapsed = !state.expandedTopics[topic.id];
    const topicMark = state.topicStatus[topic.id] || "";
    return `
      <article class="num-topic-card ${collapsed ? "is-collapsed" : ""}" id="engb-note-${escapeHtml(topic.id)}">
        <div class="num-topic-header">
          <button type="button" class="num-topic-toggle" data-engb-action="toggle-topic" data-topic-id="${escapeHtml(topic.id)}" aria-expanded="${collapsed ? "false" : "true"}" style="flex:1;display:flex;align-items:center;justify-content:space-between;gap:10px;border:none;background:transparent;padding:0;text-align:left;cursor:pointer;font-family:inherit;">
            <div class="num-topic-title-wrap">
              <span class="num-topic-num">${escapeHtml(level.id)}.${idx + 1}</span>
              <div>
                <h3 class="num-topic-title">${escapeHtml(topic.title)}</h3>
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  ${topic.tag ? `<span class="num-pill num-pill-accent">${escapeHtml(topic.tag)}</span>` : ""}
                  ${topicMark === "clear" ? `<span class="eng-status-pill is-clear">Got It ✓</span>` : topicMark === "review" ? `<span class="eng-status-pill is-review">Needs Revision ★</span>` : ""}
                </div>
              </div>
            </div>
            <span class="num-chevron" aria-hidden="true" style="font-size:15px;color:#475569;font-weight:800;">${collapsed ? "▸" : "▾"}</span>
          </button>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="num-btn num-btn-sm ${topicMark === "review" ? "num-btn-blue" : ""}" data-engb-action="set-topic-status" data-topic-id="${escapeHtml(topic.id)}">
              ${topicMark === "clear" ? "✓ Got It" : topicMark === "review" ? "★ Reviewing" : "Mark Status"}
            </button>
            <button type="button" class="num-btn num-btn-sm" data-engb-action="tutor-topic" data-topic-id="${escapeHtml(topic.id)}">Ask Tutor</button>
            <button
              type="button"
              class="num-btn num-btn-sm"
              data-engb-action="toggle-topic"
              data-topic-id="${escapeHtml(topic.id)}"
            >${collapsed ? "Expand" : "Collapse"}</button>
          </div>
        </div>

        ${
          collapsed
            ? ""
            : `
          <div class="num-topic-body">
            ${
              state.studyMode === "short"
                ? `<div class="num-short-note-box"><ul>${(topic.shortNotes || []).map((n) => `<li>${escapeHtml(n)}</li>`).join("")}</ul></div>`
                : topic.fullNotesHtml || ""
            }
            ${renderInlineTopicDrill(topic)}
          </div>
        `
        }
      </article>
    `;
  }

  function renderStudyView() {
    const entry = getActiveLevelEntry();
    if (!entry) return `<div class="num-empty-state">No English Basics topics loaded yet.</div>`;

    const { stage, level } = entry;
    const mastery = getMasteryStats(level);
    const masteryPct = mastery.total ? Math.round((mastery.checked / mastery.total) * 100) : 0;
    const topics = Array.isArray(level.topics) ? level.topics : [];

    const returnBanner = state.quizReturnContext
      ? `
        <div class="num-return-banner">
          <div class="num-return-banner-info">
            <strong>Practice Paused (Question ${state.quiz.currentIndex + 1} of ${state.quiz.questions.length})</strong>
          </div>
          <div class="num-return-banner-actions">
            <button type="button" class="num-return-btn" data-engb-action="return-quiz">&larr; Back to Practice</button>
          </div>
        </div>
      `
      : "";

    return `
      ${returnBanner}
      <div class="num-study-grid">
        <aside class="num-sidebar" aria-label="English Basics levels">
          <div class="num-sidebar-card">
            <div class="num-stage-group">
              <div class="num-stage-heading">
                <strong>${escapeHtml(stage.title)}</strong>
                <span>${escapeHtml(stage.subtitle || "")}</span>
              </div>
              <div class="num-level-nav-list">
                <button type="button" class="num-level-nav-btn is-active" data-engb-action="select-level" data-level-id="${level.id}">
                  <div class="num-level-nav-top">
                    <span class="num-level-badge">Level ${escapeHtml(level.id)}</span>
                    <span class="num-level-nav-meta">${mastery.checked}/${mastery.total} targets</span>
                  </div>
                  <span class="num-level-nav-title">${escapeHtml(level.title)}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="num-sidebar-card">
            <h3 class="num-topic-jump-title">Topics</h3>
            <div class="num-topic-jump-list">
              ${topics.map((t, i) => `
                <button type="button" class="num-topic-jump-btn" data-engb-action="jump-topic" data-topic-id="${escapeHtml(t.id)}">
                  ${level.id}.${i + 1} ${escapeHtml(t.title)}
                </button>
              `).join("")}
            </div>
          </div>

          <div class="num-sidebar-card num-sidebar-cta">
            <strong style="font-size:14px;">Quick Check</strong>
            <p>${getQuestions().length} starter questions on Vowels &amp; Consonants.</p>
            <button type="button" class="num-btn num-btn-primary" style="width:100%;" data-engb-action="start-quiz">Start Practice &rarr;</button>
          </div>
        </aside>

        <div class="num-main">
          <section class="num-level-header">
            <div class="num-level-header-top">
              <div>
                <div class="num-level-breadcrumbs">
                  <span class="num-pill num-pill-stage">${escapeHtml(stage.title)}</span>
                  <span class="num-pill num-pill-accent">${escapeHtml(level.badge || "Level 1")}</span>
                </div>
                <h2 class="num-level-title">Level ${escapeHtml(level.id)}: ${escapeHtml(level.title)}</h2>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                <div class="num-segmented-toggle" role="group" aria-label="Study mode">
                  <button type="button" class="num-segmented-btn ${state.studyMode === "full" ? "is-active" : ""}" data-engb-action="set-mode" data-engb-mode="full">Full Notes</button>
                  <button type="button" class="num-segmented-btn ${state.studyMode === "short" ? "is-active" : ""}" data-engb-action="set-mode" data-engb-mode="short">Short Notes</button>
                </div>
                <button type="button" class="num-btn num-btn-sm" data-engb-action="expand-all-topics">Expand All</button>
                <button type="button" class="num-btn num-btn-sm" data-engb-action="collapse-all-topics">Collapse All</button>
              </div>
            </div>
            ${level.overview ? `<p class="num-level-overview">${escapeHtml(level.overview)}</p>` : ""}
          </section>

          <section class="engs-mastery-strip">
            <div class="engs-mastery-top">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <strong style="font-size:14px;">Mastery Targets</strong>
                <span class="num-pill num-pill-accent">${mastery.checked} / ${mastery.total} Mastered (${masteryPct}%)</span>
              </div>
              <button type="button" class="num-btn num-btn-sm" data-engb-action="toggle-mastery-panel">
                ${state.masteryExpanded ? "Hide Checklist ▴" : "Check Off Targets ▾"}
              </button>
            </div>
            <div class="num-progress-bar">
              <div class="num-progress-fill" style="width:${masteryPct}%"></div>
            </div>
            ${
              state.masteryExpanded
                ? `
              <div class="engs-mastery-grid">
                ${(level.masteryTargets || []).map((target, idx) => {
                  const key = `e-l${level.id}-${idx}`;
                  const checked = Boolean(state.masteryChecked[key]);
                  return `
                    <label class="num-mastery-item ${checked ? "is-checked" : ""}">
                      <input type="checkbox" data-engb-mastery="${escapeHtml(key)}" ${checked ? "checked" : ""}>
                      <span>${escapeHtml(target)}</span>
                    </label>
                  `;
                }).join("")}
              </div>
            `
                : ""
            }
          </section>

          <div class="num-topics-stack">
            ${topics.map((t, i) => renderTopicCard(t, i, level)).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function startQuiz(topicId = "", retryList = null) {
    const list = Array.isArray(retryList) && retryList.length
      ? retryList
      : getQuestions(topicId, 6, true);
    if (!list.length) return;
    state.quiz = {
      phase: "active",
      questions: list,
      currentIndex: 0,
      answers: list.map(() => ({ selectedIdx: null, isCorrect: null }))
    };
    state.quizReturnContext = null;
    state.activeTab = "practice";
    savePersistedState();
    render();
  }

  function renderPracticeView() {
    if (state.quiz.phase === "active" && state.quiz.questions.length) {
      const idx = state.quiz.currentIndex;
      const q = state.quiz.questions[idx];
      const ans = state.quiz.answers[idx];
      const isResolved = ans.selectedIdx !== null;
      const correctParsed = parseOption(q.options[q.correctAnswer], q.correctAnswer);
      const solved = state.quiz.answers.filter((a) => a.selectedIdx !== null).length;
      const correct = state.quiz.answers.filter((a) => a.isCorrect === true).length;

      return `
        <div class="engv-focus-stage">
          <div class="num-quiz-hud" style="margin-bottom:12px;">
            <div class="num-hud-card"><span>Progress</span><strong>${idx + 1} / ${state.quiz.questions.length}</strong></div>
            <div class="num-hud-card"><span>Score</span><strong>${correct} / ${solved}</strong></div>
            <div class="num-hud-card"><span>Difficulty</span><strong>${escapeHtml(q.difficulty || "Foundation")}</strong></div>
          </div>

          <section class="num-quiz-card">
            <div class="num-q-meta-row">
              <span class="num-pill num-pill-stage">Stage 1 · Level 1</span>
              <span class="num-badge num-badge-foundation">${escapeHtml(q.difficulty || "Foundation")}</span>
              ${q.topicTag ? `<span class="num-badge num-badge-topic">${escapeHtml(q.topicTag)}</span>` : ""}
            </div>
            <p class="num-quiz-prompt">${escapeHtml(q.prompt)}</p>

            <div class="num-options-list">
              ${q.options.map((opt, optIdx) => {
                const parsed = parseOption(opt, optIdx);
                let cls = "";
                if (isResolved) {
                  if (optIdx === Number(q.correctAnswer)) cls = "is-correct";
                  else if (optIdx === ans.selectedIdx) cls = "is-wrong";
                }
                return `
                  <div class="num-option-row">
                    <button
                      type="button"
                      class="num-option-btn ${cls}"
                      data-engb-action="quiz-select"
                      data-option-idx="${optIdx}"
                      ${isResolved ? "disabled" : ""}
                    >
                      <span class="num-option-letter">${escapeHtml(parsed.letter)}</span>
                      <span>${escapeHtml(parsed.text)}</span>
                    </button>
                  </div>
                `;
              }).join("")}
            </div>

            <div class="num-q-actions">
              <button type="button" class="num-btn" data-engb-action="quiz-reset">Exit</button>
              <button type="button" class="num-btn num-btn-primary" data-engb-action="${idx < state.quiz.questions.length - 1 ? "quiz-next" : "quiz-finish"}" ${isResolved ? "" : "disabled"}>
                ${idx < state.quiz.questions.length - 1 ? "Next Question →" : "View Summary →"}
              </button>
            </div>

            <div class="num-q-feedback ${isResolved ? (ans.isCorrect ? "is-correct" : "is-wrong") : ""}" ${isResolved ? "" : "hidden"}>
              <span class="num-q-feedback-status">
                ${isResolved ? (ans.isCorrect ? `✓ Correct (${escapeHtml(correctParsed.letter)}) ${escapeHtml(correctParsed.text)}` : `✕ Incorrect — Correct Option: ${escapeHtml(correctParsed.letter)}) ${escapeHtml(correctParsed.text)}`) : ""}
              </span>
              <div>${escapeHtml(q.explanation || "")}</div>
              ${isResolved && !ans.isCorrect ? `
                <div class="num-learn-it-row">
                  <button type="button" class="num-learn-it-btn" data-engb-action="learn-it" data-topic-id="${escapeHtml(q.topicId)}">Review Study Note &rarr;</button>
                  <button type="button" class="num-btn num-btn-sm num-btn-blue" data-engb-action="practice-explain-wrong">💬 Explain why my option is wrong</button>
                </div>
              ` : ""}
            </div>
          </section>
        </div>
      `;
    }

    if (state.quiz.phase === "summary") {
      const total = state.quiz.questions.length;
      const correct = state.quiz.answers.filter((a) => a.isCorrect === true).length;
      const missed = state.quiz.questions.filter((_, i) => state.quiz.answers[i] && state.quiz.answers[i].isCorrect === false);
      const pct = total ? Math.round((correct / total) * 100) : 0;
      return `
        <div class="engv-focus-stage">
          <section class="num-practice-launcher">
            <h2>English Basics Summary: ${correct} / ${total} (${pct}%)</h2>
            <p>${missed.length ? `You missed ${missed.length} question(s). Review the notes below or retry only the missed ones.` : "Awesome! 100% accuracy on this foundational check."}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
              <button type="button" class="num-btn num-btn-primary" data-engb-action="start-quiz">Practice Again &rarr;</button>
              ${missed.length ? `<button type="button" class="num-btn num-btn-blue" data-engb-action="retry-missed-quiz">Retry Missed Only (${missed.length})</button>` : ""}
              <button type="button" class="num-btn" data-engb-action="switch-tab" data-tab="study">Back to Study Notes</button>
            </div>
          </section>
        </div>
      `;
    }

    return `
      <div class="engv-focus-stage">
        <section class="num-practice-launcher">
          <div class="num-launcher-head">
            <div>
              <h2>English Basics Practice</h2>
              <p>${getQuestions().length} starter questions covering Vowels &amp; Consonants.</p>
            </div>
            <button type="button" class="num-btn num-btn-primary" data-engb-action="start-quiz">Start Quiz (${getQuestions().length} Qs) &rarr;</button>
          </div>
        </section>
      </div>
    `;
  }

  function renderBasicsShell() {
    const data = getData();
    const entry = getActiveLevelEntry();
    const mastery = entry ? getMasteryStats(entry.level) : { checked: 0, total: 0 };
    let bodyHtml = "";
    if (state.activeTab === "alphabet") bodyHtml = renderAlphabetMapView();
    else if (state.activeTab === "practice") bodyHtml = renderPracticeView();
    else bodyHtml = renderStudyView();

    return `
      <div class="engs-shell">
        <header class="engs-hero">
          <div class="engs-hero-top">
            <div>
              <span class="engs-kicker">English Foundations</span>
              <h2 class="engs-hero-title">${escapeHtml(data.meta?.title || "English Basics — Study Notes")}</h2>
              <p class="engs-hero-subtitle">${escapeHtml(data.meta?.subtitle || "")}</p>
            </div>
            <div class="engs-hero-metrics">
              <div class="engs-metric-pill"><strong>${mastery.checked}/${mastery.total}</strong><span>Mastered</span></div>
              <div class="engs-metric-pill"><strong>${getQuestions().length}</strong><span>Starter Qs</span></div>
            </div>
          </div>

          <div class="engs-hero-nav">
            <div class="engs-tab-bar" role="tablist" aria-label="English Basics views">
              <button type="button" class="engs-tab-btn ${state.activeTab === "study" ? "is-active" : ""}" data-engb-action="switch-tab" data-tab="study">Study Notes</button>
              <button type="button" class="engs-tab-btn ${state.activeTab === "alphabet" ? "is-active" : ""}" data-engb-action="switch-tab" data-tab="alphabet">Alphabet &amp; Sounds</button>
              <button type="button" class="engs-tab-btn ${state.activeTab === "practice" ? "is-active" : ""}" data-engb-action="switch-tab" data-tab="practice">Practice (${getQuestions().length})</button>
            </div>
            <button type="button" class="num-btn num-btn-sm num-btn-blue" data-engb-action="tutor-open" data-tutor-scope="basics">💬 Ask Tutor</button>
          </div>
          ${!state.guideDismissed ? `
            <div class="eng-beginner-guide">
              <div>
                <strong>Beginner GMAT Path:</strong>
                <span>1) Read Core Sound Notes &rarr; 2) Test tricky words (<em>hour, university</em>) in Alphabet &amp; Sounds &rarr; 3) Take the 6-Q Check</span>
              </div>
              <button type="button" class="engv-ghost-btn" data-engb-action="dismiss-guide" aria-label="Dismiss starter guide">✕</button>
            </div>
          ` : ""}
        </header>
        ${state.tutor.scope === "basics" ? renderTutorPanel() : ""}
        ${bodyHtml}
      </div>
    `;
  }

  function renderVocabShell() {
    const v = state.vocab;
    const words = v.words || [];
    const foundWords = words.filter((w) => getWordTrack(w) === "foundation");
    const gmatWords = words.filter((w) => getWordTrack(w) === "gmat");
    const trackWords = getTrackVocabWords();
    const activeName = v.track === "gmat" ? "GMAT Specific" : v.track === "all" ? "All" : "Foundation";

    return `
      <div class="engs-shell">
        <header class="engs-hero">
          <div class="engs-hero-top">
            <div>
              <span class="engs-kicker">2-Part Word Studio · Built for GMAT Beginners</span>
              <h2 class="engs-hero-title">Vocabulary Vault</h2>
              <p class="engs-hero-subtitle">Master everyday <strong>Foundation</strong> words you need anywhere first, then level up to high-ROI <strong>GMAT-Specific</strong> words.</p>
            </div>
            <div class="engs-hero-metrics">
              <div class="engs-metric-pill"><strong>${foundWords.filter((w) => w.mastered).length}/${foundWords.length}</strong><span>Foundation</span></div>
              <div class="engs-metric-pill"><strong>${gmatWords.filter((w) => w.mastered).length}/${gmatWords.length}</strong><span>GMAT</span></div>
            </div>
          </div>

          <div class="engs-hero-nav">
            <div class="engs-tab-bar" role="tablist" aria-label="Vocabulary views">
              <button type="button" class="engs-tab-btn ${v.mode === "list" ? "is-active" : ""}" data-engb-action="vocab-mode" data-engb-mode="list">Vault (${trackWords.length})</button>
              <button type="button" class="engs-tab-btn is-sdr ${v.mode === "sdr" ? "is-active" : ""}" data-engb-action="vocab-start-sdr" ${words.length ? "" : "disabled"}>🔄 Revision (${trackWords.filter(isWordDueForSdr).length} Due)</button>
              <button type="button" class="engs-tab-btn ${v.mode === "flashcards" ? "is-active" : ""}" data-engb-action="vocab-start-flashcards" ${words.length ? "" : "disabled"}>Flip Cards</button>
              <button type="button" class="engs-tab-btn ${v.mode === "quiz" && v.quizType === "meaning" ? "is-active" : ""}" data-engb-action="vocab-start-quiz-type" data-quiz-type="meaning">Meaning</button>
              <button type="button" class="engs-tab-btn ${v.mode === "quiz" && v.quizType === "blank" ? "is-active" : ""}" data-engb-action="vocab-start-quiz-type" data-quiz-type="blank">Fill Blank</button>
              <button type="button" class="engs-tab-btn ${v.mode === "quiz" && v.quizType === "synonym" ? "is-active" : ""}" data-engb-action="vocab-start-quiz-type" data-quiz-type="synonym">Synonyms</button>
            </div>
            <button type="button" class="num-btn num-btn-sm num-btn-blue" data-engb-action="tutor-open" data-tutor-scope="vocab">💬 Ask Tutor</button>
          </div>
        </header>
        ${state.tutor.scope === "vocab" ? renderTutorPanel() : ""}
        ${renderVocabView()}
      </div>
    `;
  }

  function render() {
    if (basicsRoot) basicsRoot.innerHTML = renderBasicsShell();
    if (vocabRoot) vocabRoot.innerHTML = renderVocabShell();
  }

  function bindEvents(container) {
    if (container.dataset.engbBound === "true") return;
    container.dataset.engbBound = "true";

    container.addEventListener("input", (event) => {
      const target = event.target;
      if (!target) return;
      if (target.id === "engWordAnalyzerInput") {
        state.wordAnalyzerText = target.value;
        const resultEl = container.querySelector("#engWordBreakdownResult");
        if (resultEl) resultEl.innerHTML = renderWordBreakdownHtml(target.value);
        return;
      }
      if (target.id === "engVocabQuickInput") {
        state.vocab.draft.word = target.value;
        return;
      }
      if (target.id === "engTutorInput") {
        state.tutor.draft = target.value;
        return;
      }
      if (target.id === "engVocabSearch") {
        state.vocab.search = target.value;
        render();
        const searchEl = container.querySelector("#engVocabSearch");
        if (searchEl) {
          searchEl.focus?.();
          searchEl.setSelectionRange?.(state.vocab.search.length, state.vocab.search.length);
        }
        return;
      }
      const field = target.getAttribute?.("data-vocab-field");
      if (field && Object.prototype.hasOwnProperty.call(state.vocab.draft, field)) {
        state.vocab.draft[field] = target.value;
      }
    });

    container.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && event.target?.id === "engTutorInput") {
        event.preventDefault();
        void askTutorQuestion(event.target.value);
      } else if (event.key === "Enter" && event.target?.id === "engVocabQuickInput") {
        event.preventDefault();
        void autofillVocabWord(event.target.value, true);
      } else if (event.key === " " && state.vocab.mode === "flashcards" && !["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(event.target?.tagName || "")) {
        event.preventDefault();
        state.vocab.flash.flipped = !state.vocab.flash.flipped;
        render();
      }
    });

    container.addEventListener("change", (event) => {
      const target = event.target;
      const key = target?.getAttribute?.("data-engb-mastery");
      if (key) {
        if (target.checked) state.masteryChecked[key] = true;
        else delete state.masteryChecked[key];
        savePersistedState();
        render();
        return;
      }
      const field = target?.getAttribute?.("data-vocab-field");
      if (field && Object.prototype.hasOwnProperty.call(state.vocab.draft, field)) {
        state.vocab.draft[field] = target.value;
      }
    });

    container.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-engb-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-engb-action");

      if (action === "switch-tab") {
        state.activeTab = btn.getAttribute("data-tab") || "study";
        savePersistedState();
        render();
      } else if (action === "set-mode") {
        state.studyMode = btn.getAttribute("data-engb-mode") === "short" ? "short" : "full";
        savePersistedState();
        render();
      } else if (action === "toggle-mastery-panel") {
        state.masteryExpanded = !state.masteryExpanded;
        render();
      } else if (action === "toggle-topic") {
        const tid = btn.getAttribute("data-topic-id");
        if (tid) {
          if (state.expandedTopics[tid]) delete state.expandedTopics[tid];
          else state.expandedTopics[tid] = true;
          render();
        }
      } else if (action === "expand-all-topics") {
        const entry = getActiveLevelEntry();
        (entry?.level?.topics || []).forEach((t) => { state.expandedTopics[t.id] = true; });
        render();
      } else if (action === "collapse-all-topics") {
        state.expandedTopics = {};
        render();
      } else if (action === "toggle-drill") {
        const tid = btn.getAttribute("data-topic-id");
        if (tid) {
          state.expandedDrills[tid] = !state.expandedDrills[tid];
          render();
        }
      } else if (action === "refresh-inline-drill") {
        const tid = btn.getAttribute("data-topic-id");
        if (tid) {
          state.expandedDrills[tid] = true;
          getInlineTopicQuestions(tid, true);
          render();
        }
      } else if (action === "drill-select") {
        const key = btn.getAttribute("data-scope-key");
        const optIdx = Number(btn.getAttribute("data-option-idx"));
        if (key && !Number.isNaN(optIdx) && !state.drillAnswers[key]) {
          state.drillAnswers[key] = { selectedIdx: optIdx };
          render();
        }
      } else if (action === "jump-topic") {
        const tid = btn.getAttribute("data-topic-id");
        if (tid) {
          state.expandedTopics[tid] = true;
          render();
          container.querySelector(`#engb-note-${tid}`)?.scrollIntoView?.({ behavior: "smooth", block: "start" });
        }
      } else if (action === "alpha-filter") {
        state.alphabetFilter = btn.getAttribute("data-filter") || "all";
        render();
      } else if (action === "select-letter") {
        state.selectedLetter = btn.getAttribute("data-letter") || "A";
        render();
      } else if (action === "analyze-sample") {
        state.wordAnalyzerText = btn.getAttribute("data-sample") || "";
        const inp = container.querySelector("#engWordAnalyzerInput");
        if (inp) inp.value = state.wordAnalyzerText;
        const resultEl = container.querySelector("#engWordBreakdownResult");
        if (resultEl) {
          resultEl.innerHTML = renderWordBreakdownHtml(state.wordAnalyzerText);
        } else {
          render();
        }
      } else if (action === "speak-word") {
        speakText(btn.getAttribute("data-speak-text") || "");
      } else if (action === "tutor-open") {
        const reqScope = btn.getAttribute("data-tutor-scope") || "basics";
        if (state.tutor.open && state.tutor.scope === reqScope) {
          state.tutor.open = false;
        } else {
          state.tutor.open = true;
          state.tutor.scope = reqScope;
          state.tutor.topicId = reqScope === "vocab" ? "vocab-general" : "e1-vowels";
          state.tutor.topicTitle = reqScope === "vocab" ? "Vocabulary & Usage" : "English Basics";
        }
        render();
      } else if (action === "tutor-close") {
        state.tutor.open = false;
        render();
      } else if (action === "tutor-topic") {
        const tid = btn.getAttribute("data-topic-id") || "";
        const entry = getActiveLevelEntry();
        const topic = (entry?.level?.topics || []).find((t) => t.id === tid);
        state.tutor.open = true;
        state.tutor.scope = "basics";
        state.tutor.topicId = tid || "e1-vowels";
        state.tutor.topicTitle = topic?.title || "English Basics";
        state.tutor.noteContext = topic ? (topic.shortNotes || []).join("\n") : "";
        render();
      } else if (action === "vocab-ask-word") {
        const wid = btn.getAttribute("data-word-id");
        const item = state.vocab.words.find((w) => w.id === wid);
        if (item) {
          state.tutor.open = true;
          state.tutor.scope = "vocab";
          state.tutor.topicId = `vocab-${item.word}`;
          state.tutor.topicTitle = `Word: ${item.word}`;
          state.tutor.noteContext = `${item.word} (${item.partOfSpeech}): ${item.simpleMeaning}\nExample: ${item.exampleEveryday || item.exampleGmat || ""}`;
          render();
        }
      } else if (action === "tutor-chip") {
        void askTutorQuestion(btn.getAttribute("data-prompt") || "");
      } else if (action === "tutor-send") {
        const inputEl = container.querySelector("#engTutorInput");
        void askTutorQuestion(inputEl ? inputEl.value : state.tutor.draft);
      } else if (action === "dismiss-guide") {
        state.guideDismissed = true;
        savePersistedState();
        render();
      } else if (action === "set-topic-status") {
        const tid = btn.getAttribute("data-topic-id");
        if (tid) {
          const cur = state.topicStatus[tid] || "";
          const next = cur === "" ? "clear" : cur === "clear" ? "review" : "";
          if (next) state.topicStatus[tid] = next;
          else delete state.topicStatus[tid];
          savePersistedState();
          render();
        }
      } else if (action === "start-quiz") {
        startQuiz();
      } else if (action === "retry-missed-quiz") {
        const missedQs = state.quiz.questions.filter((_, i) => state.quiz.answers[i] && state.quiz.answers[i].isCorrect === false);
        if (missedQs.length) startQuiz("", missedQs);
      } else if (action === "practice-explain-wrong") {
        const idx = state.quiz.currentIndex;
        const q = state.quiz.questions[idx];
        const ans = state.quiz.answers[idx];
        if (q && ans && ans.selectedIdx !== null) {
          state.tutor.open = true;
          state.tutor.scope = "basics";
          state.tutor.topicId = q.topicId || "e1-vowels";
          state.tutor.topicTitle = "Mistake Breakdown";
          state.tutor.noteContext = `${q.prompt}\nOptions: ${q.options.join(" | ")}`;
          const picked = q.options[ans.selectedIdx];
          const correctOpt = q.options[q.correctAnswer];
          void askTutorQuestion(`For "${q.prompt}", I picked "${picked}" instead of "${correctOpt}". Explain why mine is wrong and how to remember the right rule simply.`);
        }
      } else if (action === "practice-topic") {
        startQuiz(btn.getAttribute("data-topic-id") || "");
      } else if (action === "quiz-select") {
        const optIdx = Number(btn.getAttribute("data-option-idx"));
        const q = state.quiz.questions[state.quiz.currentIndex];
        const ans = state.quiz.answers[state.quiz.currentIndex];
        if (q && ans && ans.selectedIdx === null && !Number.isNaN(optIdx)) {
          ans.selectedIdx = optIdx;
          ans.isCorrect = optIdx === Number(q.correctAnswer);
          render();
        }
      } else if (action === "quiz-next") {
        if (state.quiz.currentIndex < state.quiz.questions.length - 1) {
          state.quiz.currentIndex += 1;
          render();
        }
      } else if (action === "quiz-finish") {
        state.quiz.phase = "summary";
        render();
      } else if (action === "quiz-reset") {
        state.quiz.phase = "setup";
        render();
      } else if (action === "learn-it") {
        const tid = btn.getAttribute("data-topic-id") || "";
        state.quizReturnContext = { topicId: tid };
        state.activeTab = "study";
        if (tid) state.expandedTopics[tid] = true;
        render();
        if (tid) container.querySelector(`#engb-note-${tid}`)?.scrollIntoView?.({ behavior: "smooth", block: "start" });
      } else if (action === "return-quiz") {
        state.quizReturnContext = null;
        state.activeTab = "practice";
        render();
      } else if (action === "vocab-autofill-save") {
        const inputEl = container.querySelector("#engVocabQuickInput");
        void autofillVocabWord(inputEl ? inputEl.value : state.vocab.draft.word, true);
      } else if (action === "vocab-autofill-edit") {
        const inputEl = container.querySelector("#engVocabQuickInput");
        void autofillVocabWord(inputEl ? inputEl.value : state.vocab.draft.word, false);
      } else if (action === "vocab-toggle-form") {
        state.vocab.formOpen = !state.vocab.formOpen;
        if (!state.vocab.formOpen) state.vocab.draft.id = "";
        render();
      } else if (action === "vocab-cancel-form") {
        resetVocabDraft();
        state.vocab.formOpen = false;
        render();
      } else if (action === "vocab-save-form") {
        void saveVocabDraft();
      } else if (action === "vocab-track") {
        const nextTrack = btn.getAttribute("data-track") || "foundation";
        state.vocab.track = nextTrack;
        state.vocab.filter = "all";
        savePersistedState();
        if (state.vocab.mode === "flashcards") {
          startVocabFlashcards();
        } else if (state.vocab.mode === "quiz") {
          startVocabQuiz(state.vocab.quizType);
        } else if (state.vocab.mode === "sdr") {
          startVocabSdr();
        } else {
          render();
        }
      } else if (action === "vocab-composer-track") {
        state.vocab.composerTrack = btn.getAttribute("data-track") || "auto";
        render();
      } else if (action === "vocab-load-pack") {
        void loadVocabPack(btn.getAttribute("data-track") || undefined);
      } else if (action === "vocab-switch-track") {
        const wid = btn.getAttribute("data-word-id");
        if (wid) void switchWordTrack(wid);
      } else if (action === "vocab-retry-missed") {
        startVocabQuiz(state.vocab.quizType, true);
      } else if (action === "vocab-explain-wrong") {
        const qz = state.vocab.quiz;
        const q = qz.questions[qz.idx];
        const ans = qz.answers[qz.idx];
        if (q && ans && ans.selectedIdx !== null) {
          state.tutor.open = true;
          state.tutor.scope = "vocab";
          state.tutor.topicId = `vocab-${q.word}`;
          state.tutor.topicTitle = `Word: ${q.word}`;
          state.tutor.noteContext = `${q.word}: ${q.meaning}`;
          const picked = q.options[ans.selectedIdx];
          const right = q.options[q.correctIndex];
          void askTutorQuestion(`I confused "${picked}" with "${right}" for the word "${q.word}". Help me remember the difference simply!`);
        }
      } else if (action === "vocab-filter") {
        state.vocab.filter = btn.getAttribute("data-filter") || "all";
        render();
      } else if (action === "vocab-mode") {
        state.vocab.mode = btn.getAttribute("data-engb-mode") || "list";
        render();
      } else if (action === "vocab-start-sdr") {
        startVocabSdr(false);
      } else if (action === "vocab-start-sdr-early") {
        startVocabSdr(true);
      } else if (action === "vocab-sdr-reveal") {
        state.vocab.sdr.revealed = true;
        render();
      } else if (action === "vocab-sdr-submit") {
        const input = document.getElementById("sdr-answer-input");
        const sdr = state.vocab.sdr;
        const card = state.vocab.words.find((w) => w.id === sdr.queue[sdr.idx].id) || sdr.queue[sdr.idx];
        const ans = String((input && input.value) || "").trim().toLowerCase();
        const q = sdr.question;
        let correct = false;
        if (q) {
          const expected = Array.isArray(q.answer) ? q.answer : [q.answer];
          correct = expected.some((e) => String(e).toLowerCase().trim() === ans);
        }
        sdr.userAnswer = ans;
        sdr.feedback = correct ? "Correct" : "Wrong";
        void gradeVocabSdrWord(correct ? "easy" : "again");
      } else if (action === "vocab-sdr-grade") {
        const grade = btn.getAttribute("data-grade") || "good";
        void gradeVocabSdrWord(grade);
      } else if (action === "vocab-start-flashcards") {
        startVocabFlashcards();
      } else if (action === "vocab-flip-card") {
        state.vocab.flash.flipped = !state.vocab.flash.flipped;
        render();
      } else if (action === "vocab-flash-prev") {
        if (state.vocab.flash.idx > 0) {
          state.vocab.flash.idx -= 1;
          state.vocab.flash.flipped = false;
          render();
        }
      } else if (action === "vocab-flash-next") {
        const deck = state.vocab.flash.deck;
        if (deck.length) {
          state.vocab.flash.idx = (state.vocab.flash.idx + 1) % deck.length;
          state.vocab.flash.flipped = false;
          render();
        }
      } else if (action === "vocab-start-quiz") {
        startVocabQuiz();
      } else if (action === "vocab-start-quiz-type") {
        startVocabQuiz(btn.getAttribute("data-quiz-type") || "meaning");
      } else if (action === "vocab-quiz-select") {
        const optIdx = Number(btn.getAttribute("data-option-idx"));
        const qz = state.vocab.quiz;
        const ans = qz.answers[qz.idx];
        const q = qz.questions[qz.idx];
        if (q && ans && ans.selectedIdx === null && !Number.isNaN(optIdx)) {
          ans.selectedIdx = optIdx;
          ans.isCorrect = optIdx === q.correctIndex;
          render();
        }
      } else if (action === "vocab-quiz-next") {
        const qz = state.vocab.quiz;
        if (qz.idx < qz.questions.length - 1) {
          qz.idx += 1;
        } else {
          qz.done = true;
        }
        render();
      } else if (action === "vocab-toggle-mastered") {
        const wid = btn.getAttribute("data-word-id");
        if (wid) void toggleWordMastered(wid);
      } else if (action === "vocab-toggle-details") {
        const wid = btn.getAttribute("data-word-id");
        if (wid) {
          state.vocab.expandedIds[wid] = !state.vocab.expandedIds[wid];
          render();
        }
      } else if (action === "vocab-edit-word") {
        const wid = btn.getAttribute("data-word-id");
        const item = state.vocab.words.find((w) => w.id === wid);
        if (item) {
          state.vocab.draft = {
            id: item.id,
            word: item.word || "",
            track: getWordTrack(item),
            partOfSpeech: item.partOfSpeech || "word",
            level: item.level || "Basic",
            category: item.category || "Everyday Foundation",
            simpleMeaning: item.simpleMeaning || "",
            memoryTip: item.memoryTip || "",
            exampleEveryday: item.exampleEveryday || "",
            exampleGmat: item.exampleGmat || "",
            synonyms: Array.isArray(item.synonyms) ? item.synonyms.join(", ") : "",
            antonyms: Array.isArray(item.antonyms) ? item.antonyms.join(", ") : ""
          };
          state.vocab.formOpen = true;
          state.vocab.mode = "list";
          render();
        }
      } else if (action === "vocab-delete-word") {
        const wid = btn.getAttribute("data-word-id");
        if (wid) void deleteVocabWord(wid);
      }
    });
  }

  loadPersistedState();

  window.EnglishBasicsApp = {
    init(target) {
      const container = typeof target === "string" ? document.querySelector(target) : target;
      if (!container) return null;
      basicsRoot = container;
      bindEvents(container);
      render();
      return window.EnglishBasicsApp;
    }
  };

  window.EnglishVocabApp = {
    init(target) {
      const container = typeof target === "string" ? document.querySelector(target) : target;
      if (!container) return null;
      vocabRoot = container;
      bindEvents(container);
      if (!state.vocab.loaded) {
        void loadVocabFromApi();
      }
      render();
      return window.EnglishVocabApp;
    }
  };
})();
