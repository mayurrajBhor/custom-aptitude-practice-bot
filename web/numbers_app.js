(function () {
  "use strict";

  const STORAGE_KEY = "aptitude_numbers_state_v1";

  const FALLBACK_RNS_SETS = {
    real: {
      id: "real",
      label: "Real Numbers",
      symbol: "ℝ",
      definition: "All Rational and Irrational numbers combined—every point on the continuous number line.",
      examples: ["-562", "-3", "0", "3/5", "1.375", "21.6̅", "√2", "π"],
      rule: "Every real number is either Rational (ℚ) or Irrational (ℝ \\ ℚ), never both.",
      trap: "Expressions like √(-1) or 1/0 are NOT real numbers. On the GMAT, 'number' usually means real number unless 'integer' is stated."
    },
    rational: {
      id: "rational",
      label: "Rational Numbers",
      symbol: "ℚ",
      definition: "Any number expressible as p/q where p and q are integers and q ≠ 0. Includes terminating and repeating decimals.",
      examples: ["3/5", "1.375", "21.6̅", "3.56̅", "-3", "0", "72"],
      rule: "All integers are rational (since n = n/1). A reduced fraction p/q terminates iff q has only prime factors 2 and 5.",
      trap: "22/7 is rational (an approximation of π), whereas π itself is irrational! Repeating decimals like 21.6̅ are ALWAYS rational."
    },
    integers: {
      id: "integers",
      label: "Integers",
      symbol: "ℤ",
      definition: "All whole numbers and their negative counterparts: {..., -3, -2, -1, 0, 1, 2, 3, ...}.",
      examples: ["-562", "-22", "-3", "0", "72", "431"],
      rule: "Integers have no fractional or decimal parts. Zero is an even integer, neither positive nor negative.",
      trap: "GMAT 'number' ≠ 'integer'! If x is a 'number', test fractions like 1/2 or -1/2; if x is 'non-negative integer', include 0."
    },
    whole: {
      id: "whole",
      label: "Whole Numbers",
      symbol: "W",
      definition: "Zero together with all positive counting numbers: {0, 1, 2, 3, ...}.",
      examples: ["0", "1", "2", "72", "431"],
      rule: "Every Natural number is a Whole number; Whole adds only 0 to the Natural numbers.",
      trap: "0 is the smallest whole number, whereas 1 is the smallest natural number. Negative integers are NOT whole numbers."
    },
    natural: {
      id: "natural",
      label: "Natural Numbers",
      symbol: "ℕ",
      definition: "Positive counting numbers starting from 1: {1, 2, 3, ...}.",
      examples: ["1", "2", "3", "72", "431"],
      rule: "Closed under addition and multiplication; every natural number is also whole, integer, rational, and real.",
      trap: "0 is NOT a natural number in standard GMAT/Indian curriculum conventions (unless explicitly specified)."
    },
    irrational: {
      id: "irrational",
      label: "Irrational Numbers",
      symbol: "ℝ \\ ℚ",
      definition: "Real numbers that cannot be written as p/q with integers p, q. Their decimal expansions are non-terminating and non-repeating.",
      examples: ["√2", "π", "√72", "√(8/23)"],
      rule: "Square roots of non-perfect-square positive integers (and non-square reduced fractions) are irrational.",
      trap: "√72 = 6√2 is irrational, while √36 = 6 is rational! Also, two irrationals can sum or multiply to a rational (e.g., √2 × √8 = 4)."
    }
  };

  const RNS_HIERARCHY = {
    natural: "Natural (ℕ) ⊂ Whole (W) ⊂ Integers (ℤ) ⊂ Rational (ℚ) ⊂ Real (ℝ)",
    whole: "Whole (W) ⊂ Integers (ℤ) ⊂ Rational (ℚ) ⊂ Real (ℝ)",
    integers: "Integers (ℤ) ⊂ Rational (ℚ) ⊂ Real (ℝ)",
    rational: "Rational (ℚ) ⊂ Real (ℝ)  |  Disjoint from Irrational",
    irrational: "Irrational (ℝ \\ ℚ) ⊂ Real (ℝ)  |  Disjoint from Rational",
    real: "Real (ℝ) = Rational (ℚ) ∪ Irrational (ℝ \\ ℚ)"
  };

  const QUESTION_TYPE_LABELS = {
    PS: "Problem Solving",
    DS: "Data Sufficiency",
    RN: "Roman Numeral",
    CL: "Classification"
  };

  const DIFFICULTY_TIERS = ["Foundation", "600-Level", "700+ Trap"];

  function getDifficultyTierIndex(difficulty) {
    const val = String(difficulty || "").toLowerCase();
    if (val.includes("700") || val.includes("trap") || val === "hard") return 2;
    if (val.includes("600") || val === "medium") return 1;
    return 0;
  }

  function formatCorrectOptionText(q) {
    const idx = Number(q?.correctAnswer);
    const options = Array.isArray(q?.options) ? q.options : [];
    const letter = Number.isInteger(idx) && idx >= 0 ? String.fromCharCode(65 + idx) : "";
    const parsed = options[idx] !== undefined ? parseOptionText(options[idx], idx) : null;
    if (parsed && parsed.text) {
      return `${parsed.letter}) ${parsed.text}`;
    }
    return letter;
  }

  function renderStructuredPromptBlock(promptText, qType, promptClass) {
    const raw = String(promptText || "").trim();
    const type = String(qType || "PS").toUpperCase();
    if (type === "DS") {
      const m = raw.match(/([\s\S]*?)\n+\s*Statement\s*\(1\)\s*:\s*([\s\S]*?)\n+\s*Statement\s*\(2\)\s*:\s*([\s\S]*)$/i);
      if (m) {
        return `
          <p class="${promptClass}">${formatMultiline(m[1].trim())}</p>
          <div class="num-struct-grid">
            <div class="num-struct-card">
              <span class="num-struct-label">Statement (1)</span>
              <div class="num-struct-text">${formatMultiline(m[2].trim())}</div>
            </div>
            <div class="num-struct-card">
              <span class="num-struct-label">Statement (2)</span>
              <div class="num-struct-text">${formatMultiline(m[3].trim())}</div>
            </div>
          </div>
        `;
      }
    }
    if (type === "RN") {
      const idx1 = raw.search(/\n+\s*I\.\s+/);
      if (idx1 !== -1) {
        const stem = raw.slice(0, idx1).trim();
        const items = raw
          .slice(idx1)
          .trim()
          .split(/\n+/)
          .map((l) => l.trim())
          .filter(Boolean)
          .map((line) => {
            const rm = line.match(/^(I{1,3})\.\s*(.+)$/);
            return rm ? { numeral: rm[1], text: rm[2].trim() } : { numeral: "•", text: line };
          });
        return `
          <p class="${promptClass}">${formatMultiline(stem)}</p>
          <div class="num-struct-list">
            ${items
              .map(
                (item) => `
              <div class="num-struct-card">
                <span class="num-struct-label">Statement ${escapeHtml(item.numeral)}</span>
                <div class="num-struct-text">${formatMultiline(item.text)}</div>
              </div>
            `
              )
              .join("")}
          </div>
        `;
      }
    }
    return `<p class="${promptClass}">${formatMultiline(raw)}</p>`;
  }

  const DOUBT_STARTER_CHIPS = [
    "Explain this simply",
    "Give a GMAT trap example",
    "Walk through an example"
  ];

  const boundContainers = new WeakSet();
  let mountedRoot = null;
  let floatingPortal = null;
  let globalKeydownBound = false;
  let selectionChangeTimerId = null;
  let quizTimerId = null;
  let highlightTimerId = null;
  let pendingSelectionContext = null;

  const state = {
    activeTab: "study", // "study" | "diagram" | "practice"
    activeLevelId: 1,
    globalStudyMode: "full", // "full" | "short"
    levelStudyModes: {}, // { [levelId]: "full" | "short" }
    expandedTopics: {}, // { [topicId]: true } — collapsed cleanly by default on Learning page
    peekFullTopics: {}, // { [topicId]: true }
    expandedDrills: {}, // { [topicId]: true }
    drillAnswers: {}, // { [`${topicId}::${qId}`]: { selectedIdx, revealed, eliminated: [] } }
    topicDynamicPools: {}, // { [topicId]: [...] } — fresh generated questions per topic drill
    seenDynamicPrompts: [], // rolling recent prompts so refreshes don't repeat questions
    masteryChecked: {}, // { [`l${levelId}-${idx}`]: true }
    activeDiagramSet: "natural",
    highlightedTopicId: "",
    doubt: {
      open: false,
      loading: false,
      contextKey: "",
      topicId: "",
      topicTitle: "",
      levelTitle: "",
      selectedText: "",
      noteContext: "",
      draft: "",
      messages: []
    },
    quizFilters: {
      stage: "all",
      level: "all",
      questionType: "all",
      difficulty: "all",
      count: "10",
      topicId: ""
    },
    quiz: {
      phase: "setup", // "setup" | "active" | "summary"
      questions: [],
      currentIndex: 0,
      answers: [],
      streak: 0,
      bestStreak: 0,
      startedAt: 0,
      questionStartedAt: 0,
      totalElapsedSec: 0,
      reviewFilter: "all", // "all" | "missed" | "correct"
      adaptiveMode: false,
      plannedTotal: 0,
      currentTier: 0,
      tierStreak: 0,
      reserveBuckets: [[], [], []]
    },
    quizReturnContext: null
  };

  /* ========================================================================
     Persistence & Data Helpers
     ======================================================================== */

  function loadPersistedState() {
    try {
      const raw = window.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      if (parsed.activeTab === "study" || parsed.activeTab === "diagram" || parsed.activeTab === "practice") {
        state.activeTab = parsed.activeTab;
      }
      if (Number.isInteger(parsed.activeLevelId) && parsed.activeLevelId >= 1 && parsed.activeLevelId <= 6) {
        state.activeLevelId = parsed.activeLevelId;
      }
      if (parsed.globalStudyMode === "full" || parsed.globalStudyMode === "short") {
        state.globalStudyMode = parsed.globalStudyMode;
      }
      if (parsed.levelStudyModes && typeof parsed.levelStudyModes === "object") {
        state.levelStudyModes = parsed.levelStudyModes;
      }
      if (parsed.masteryChecked && typeof parsed.masteryChecked === "object") {
        state.masteryChecked = parsed.masteryChecked;
      }
      if (parsed.activeDiagramSet && FALLBACK_RNS_SETS[parsed.activeDiagramSet]) {
        state.activeDiagramSet = parsed.activeDiagramSet;
      }
    } catch {
      // Ignore storage failures cleanly
    }
  }

  function savePersistedState() {
    try {
      window.localStorage?.setItem(
        STORAGE_KEY,
        JSON.stringify({
          activeTab: state.activeTab,
          activeLevelId: state.activeLevelId,
          globalStudyMode: state.globalStudyMode,
          levelStudyModes: state.levelStudyModes,
          masteryChecked: state.masteryChecked,
          activeDiagramSet: state.activeDiagramSet
        })
      );
    } catch {
      // Ignore storage failures cleanly
    }
  }

  function getData() {
    return window.NUMBERS_DATA && typeof window.NUMBERS_DATA === "object" ? window.NUMBERS_DATA : null;
  }

  function getStages() {
    const data = getData();
    return Array.isArray(data?.stages) ? data.stages : [];
  }

  function getAllLevels() {
    const out = [];
    for (const stage of getStages()) {
      const levels = Array.isArray(stage?.levels) ? stage.levels : [];
      for (const level of levels) {
        out.push({ stage, level });
      }
    }
    return out;
  }

  function findLevelEntry(levelId) {
    const entries = getAllLevels();
    if (!entries.length) return null;
    const match = entries.find((item) => Number(item.level?.id) === Number(levelId));
    return match || entries[0];
  }

  function getQuestions() {
    return Array.isArray(window.NUMBERS_QUESTIONS) ? window.NUMBERS_QUESTIONS : [];
  }

  function getRealNumberSets() {
    const rawSets = getData()?.realNumberSystem?.sets;
    const merged = {};
    for (const key of Object.keys(FALLBACK_RNS_SETS)) {
      const incoming = rawSets && typeof rawSets[key] === "object" ? rawSets[key] : null;
      merged[key] = incoming ? { ...FALLBACK_RNS_SETS[key], ...incoming } : { ...FALLBACK_RNS_SETS[key] };
    }
    return merged;
  }

  function getEffectiveLevelMode(levelId) {
    const override = state.levelStudyModes?.[String(levelId)];
    if (override === "full" || override === "short") return override;
    return state.globalStudyMode;
  }

  /* ========================================================================
     Defensive HTML & Formatting Helpers
     ======================================================================== */

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMultiline(value) {
    return escapeHtml(value).replace(/\r\n|\r|\n/g, "<br>");
  }

  function sanitizeRichHtml(rawHtml) {
    const raw = String(rawHtml || "");
    if (!raw) return "";
    if (typeof document === "undefined") return escapeHtml(raw);
    const tpl = document.createElement("template");
    tpl.innerHTML = raw;
    const blockedTags = new Set([
      "SCRIPT",
      "STYLE",
      "IFRAME",
      "OBJECT",
      "EMBED",
      "LINK",
      "META",
      "FORM",
      "INPUT",
      "BUTTON",
      "TEXTAREA"
    ]);
    const walk = (parent) => {
      const children = Array.from(parent.children || []);
      for (const el of children) {
        if (blockedTags.has(el.tagName)) {
          el.remove();
          continue;
        }
        for (const attr of Array.from(el.attributes || [])) {
          const name = attr.name.toLowerCase();
          const val = String(attr.value || "").trim().toLowerCase();
          if (name.startsWith("on") || ((name === "href" || name === "src") && val.startsWith("javascript:"))) {
            el.removeAttribute(attr.name);
          }
        }
        walk(el);
      }
    };
    walk(tpl.content);
    return tpl.innerHTML;
  }

  function parseOptionText(opt, idx) {
    const letter = String.fromCharCode(65 + idx);
    const raw = String(opt ?? "");
    const stripped = raw.replace(/^(?:[A-E]\s*\)\s*|[A-E][\.\:]\s+)/i, "");
    return { letter, text: stripped };
  }

  function formatDuration(totalSec) {
    const s = Math.max(0, Math.floor(Number(totalSec) || 0));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function getTypeBadgeClass(qType) {
    const code = String(qType || "PS").toUpperCase();
    if (code === "DS") return "num-badge-type-ds";
    if (code === "RN") return "num-badge-type-rn";
    if (code === "CL") return "num-badge-type-cl";
    return "num-badge-type-ps";
  }

  function getDifficultyBadgeClass(diff) {
    const d = String(diff || "").toLowerCase();
    if (d.includes("700")) return "num-badge-diff-700";
    if (d.includes("600")) return "num-badge-diff-600";
    return "num-badge-diff-foundation";
  }

  function getMasteryStatsForLevel(level) {
    const targets = Array.isArray(level?.masteryTargets) ? level.masteryTargets : [];
    let checked = 0;
    targets.forEach((_, idx) => {
      if (state.masteryChecked[`l${level.id}-${idx}`]) checked += 1;
    });
    return { total: targets.length, checked };
  }

  function getOverallMasteryStats() {
    let total = 0;
    let checked = 0;
    for (const { level } of getAllLevels()) {
      const stats = getMasteryStatsForLevel(level);
      total += stats.total;
      checked += stats.checked;
    }
    return { total, checked };
  }

  function recordSeenPrompts(list) {
    if (!Array.isArray(list)) return;
    for (const q of list) {
      const p = String(q?.prompt || "").trim();
      if (p && !state.seenDynamicPrompts.includes(p)) {
        state.seenDynamicPrompts.push(p);
      }
    }
    if (state.seenDynamicPrompts.length > 120) {
      state.seenDynamicPrompts = state.seenDynamicPrompts.slice(-120);
    }
  }

  function getQuestionsForTopic(topicId, levelId) {
    if (topicId && typeof window.generateDynamicNumbersQuestions === "function") {
      if (!Array.isArray(state.topicDynamicPools[topicId]) || !state.topicDynamicPools[topicId].length) {
        const tiers = ["Foundation", "600-Level", "700+ Trap"];
        const fresh = tiers.flatMap((tier) =>
          window.generateDynamicNumbersQuestions({
            topicId,
            level: levelId || "all",
            difficulty: tier,
            count: 1,
            avoidPrompts: state.seenDynamicPrompts
          })
        );
        if (fresh.length) {
          recordSeenPrompts(fresh);
          state.topicDynamicPools[topicId] = fresh;
        }
      }
      if (Array.isArray(state.topicDynamicPools[topicId]) && state.topicDynamicPools[topicId].length) {
        return { questions: state.topicDynamicPools[topicId], isFallback: false };
      }
    }
    const all = getQuestions();
    const direct = all.filter((q) => q && q.topicId === topicId);
    if (direct.length > 0) {
      return { questions: direct, isFallback: false };
    }
    if (levelId) {
      const fallback = all.filter((q) => q && Number(q.level) === Number(levelId)).slice(0, 4);
      return { questions: fallback, isFallback: fallback.length > 0 };
    }
    return { questions: [], isFallback: false };
  }

  function shuffleArray(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /* ========================================================================
     Interactive Real Number System SVG + Detail Renderer
     ======================================================================== */

  function renderRnsDetailHtml(setKey) {
    const sets = getRealNumberSets();
    const active = sets[setKey] || sets.natural || FALLBACK_RNS_SETS.natural;
    const examples = Array.isArray(active.examples) ? active.examples : [];
    const hierarchy = RNS_HIERARCHY[active.id] || RNS_HIERARCHY.real;

    return `
      <div class="num-rns-detail-head">
        <h4 class="num-rns-detail-title">${escapeHtml(active.label)}</h4>
        <span class="num-rns-symbol-badge">${escapeHtml(active.symbol)}</span>
      </div>
      <div class="num-rns-hierarchy">${escapeHtml(hierarchy)}</div>
      <p class="num-rns-detail-def">${escapeHtml(active.definition)}</p>
      <div>
        <span class="num-filter-label" style="margin-bottom:6px;">Classic Examples</span>
        <div class="num-rns-examples-row">
          ${examples.map((ex) => `<span class="num-rns-example-chip">${escapeHtml(ex)}</span>`).join("")}
        </div>
      </div>
      <div class="num-rns-rule-box">
        <strong>Key Rule:</strong> ${escapeHtml(active.rule)}
      </div>
      <div class="num-rns-trap-box">
        <strong>GMAT Trap:</strong> ${escapeHtml(active.trap)}
      </div>
    `;
  }

  function renderRealNumberSystemCard(contextTitle) {
    const data = getData();
    const rnsMeta = data?.realNumberSystem || {};
    const title = rnsMeta.title || "Interactive Real Number System Map";
    const subtitle =
      rnsMeta.subtitle ||
      "Click, hover, or focus any region in the Venn diagram to inspect definitions, examples, rules, and GMAT traps.";
    const activeSet = state.activeDiagramSet || "natural";
    const isDoubtSelected = state.doubt.contextKey === "rns-diagram";
    const sets = getRealNumberSets();
    const chipOrder = [
      { key: "natural", short: "Natural (ℕ)" },
      { key: "whole", short: "Whole (W)" },
      { key: "integers", short: "Integers (ℤ)" },
      { key: "rational", short: "Rational (ℚ)" },
      { key: "irrational", short: "Irrational (ℝ \\ ℚ)" },
      { key: "real", short: "Real (ℝ)" }
    ];

    const isActive = (k) => (activeSet === k ? "is-active" : "");

    return `
      <section class="num-rns-card ${isDoubtSelected ? "is-doubt-selected" : ""}" data-rns-card="true" data-doubt-id="rns-diagram" aria-label="Interactive Real Number System Diagram">
        <div class="num-rns-header">
          <div>
            <h3>${escapeHtml(contextTitle || title)}</h3>
            <p>${escapeHtml(subtitle)}</p>
          </div>
          <button
            type="button"
            class="num-ask-doubt-btn"
            data-num-action="ask-doubt-rns"
            title="Ask AI about the Real Number System"
          >💬 Ask Doubt</button>
        </div>

        <div class="num-rns-chips" role="tablist" aria-label="Number sets">
          ${chipOrder
            .map(
              (item) => `
              <button
                type="button"
                class="num-rns-chip ${isActive(item.key)}"
                data-rns-set="${item.key}"
                aria-pressed="${activeSet === item.key ? "true" : "false"}"
              >${escapeHtml(item.short)}</button>
            `
            )
            .join("")}
        </div>

        <div class="num-rns-layout">
          <div class="num-rns-diagram-wrap">
            <svg
              class="num-rns-svg"
              viewBox="0 0 760 400"
              role="img"
              aria-label="Nested Venn diagram of the Real Number System"
            >
              <g
                class="num-rns-region ${isActive("real")}"
                data-rns-set="real"
                role="button"
                tabindex="0"
                aria-label="Real Numbers (ℝ)"
                aria-pressed="${activeSet === "real" ? "true" : "false"}"
              >
                <rect class="num-rns-shape num-rns-shape-real" x="10" y="10" width="740" height="380" rx="22"></rect>
                <text class="num-rns-svg-title" x="28" y="38">REAL NUMBER SYSTEM (ℝ)</text>
                <text class="num-rns-svg-sub" x="732" y="38" text-anchor="end">ℝ = Rational (ℚ) ∪ Irrational (ℝ \ ℚ)</text>
              </g>

              <g
                class="num-rns-region ${isActive("rational")}"
                data-rns-set="rational"
                role="button"
                tabindex="0"
                aria-label="Rational Numbers (ℚ)"
                aria-pressed="${activeSet === "rational" ? "true" : "false"}"
              >
                <ellipse class="num-rns-shape num-rns-shape-rational" cx="265" cy="215" rx="240" ry="156"></ellipse>
                <text class="num-rns-svg-label" x="265" y="85">${escapeHtml(sets.rational?.label || "RATIONAL")} (${escapeHtml(sets.rational?.symbol || "ℚ")})</text>
                <text class="num-rns-svg-examples" x="265" y="105">3/5,  1.375,  21.6̅,  3.56̅</text>
              </g>

              <g
                class="num-rns-region ${isActive("integers")}"
                data-rns-set="integers"
                role="button"
                tabindex="0"
                aria-label="Integers (ℤ)"
                aria-pressed="${activeSet === "integers" ? "true" : "false"}"
              >
                <ellipse class="num-rns-shape num-rns-shape-integers" cx="265" cy="235" rx="202" ry="120"></ellipse>
                <text class="num-rns-svg-label" x="265" y="139">${escapeHtml(sets.integers?.label || "INTEGERS")} (${escapeHtml(sets.integers?.symbol || "ℤ")})</text>
                <text class="num-rns-svg-examples" x="265" y="159">-3,  -22,  -562</text>
              </g>

              <g
                class="num-rns-region ${isActive("whole")}"
                data-rns-set="whole"
                role="button"
                tabindex="0"
                aria-label="Whole Numbers (W)"
                aria-pressed="${activeSet === "whole" ? "true" : "false"}"
              >
                <ellipse class="num-rns-shape num-rns-shape-whole" cx="265" cy="256" rx="158" ry="86"></ellipse>
                <text class="num-rns-svg-label" x="265" y="193">${escapeHtml(sets.whole?.label || "WHOLE NUMBERS")} (${escapeHtml(sets.whole?.symbol || "W")})</text>
                <text class="num-rns-svg-examples" x="265" y="213">0</text>
              </g>

              <g
                class="num-rns-region ${isActive("natural")}"
                data-rns-set="natural"
                role="button"
                tabindex="0"
                aria-label="Natural Numbers (ℕ)"
                aria-pressed="${activeSet === "natural" ? "true" : "false"}"
              >
                <ellipse class="num-rns-shape num-rns-shape-natural" cx="265" cy="278" rx="112" ry="50"></ellipse>
                <text class="num-rns-svg-label" x="265" y="268">${escapeHtml(sets.natural?.label || "NATURAL")} (${escapeHtml(sets.natural?.symbol || "ℕ")})</text>
                <text class="num-rns-svg-examples" x="265" y="290">1, 2, 3, 72, 431</text>
              </g>

              <g
                class="num-rns-region ${isActive("irrational")}"
                data-rns-set="irrational"
                role="button"
                tabindex="0"
                aria-label="Irrational Numbers"
                aria-pressed="${activeSet === "irrational" ? "true" : "false"}"
              >
                <circle class="num-rns-shape num-rns-shape-irrational" cx="626" cy="215" r="102"></circle>
                <text class="num-rns-svg-label" x="626" y="188">IRRATIONAL</text>
                <text class="num-rns-svg-sub" x="626" y="207" text-anchor="middle">(ℝ \ ℚ)</text>
                <text class="num-rns-svg-examples" x="626" y="236">√2,   π</text>
                <text class="num-rns-svg-examples" x="626" y="258">√72,  √(8/23)</text>
              </g>
              <text class="num-rns-svg-sub" x="626" y="346" text-anchor="middle">Non-terminating, non-repeating</text>
            </svg>
          </div>

          <aside class="num-rns-detail" data-rns-detail-panel aria-live="polite">
            ${renderRnsDetailHtml(activeSet)}
          </aside>
        </div>
      </section>
    `;
  }

  function updateDiagramSelection(rootEl, setKey) {
    if (!rootEl || !FALLBACK_RNS_SETS[setKey]) return;
    state.activeDiagramSet = setKey;
    savePersistedState();

    rootEl.querySelectorAll("[data-rns-set]").forEach((el) => {
      const match = el.getAttribute("data-rns-set") === setKey;
      el.classList.toggle("is-active", match);
      if (el.hasAttribute("aria-pressed")) {
        el.setAttribute("aria-pressed", match ? "true" : "false");
      }
    });

    const detailHtml = renderRnsDetailHtml(setKey);
    rootEl.querySelectorAll("[data-rns-detail-panel]").forEach((panel) => {
      panel.innerHTML = detailHtml;
    });
  }

  /* ========================================================================
     Inline Topic Drill Renderer
     ======================================================================== */

  function renderQuestionCard(q, context) {
    // context: { scopeKey, indexLabel, answerState, showEliminate, showTopicTag }
    const ans = context.answerState || { selectedIdx: null, revealed: false, eliminated: [] };
    const options = Array.isArray(q.options) ? q.options : [];
    const correctIdx = Number(q.correctAnswer);
    const isResolved = ans.selectedIdx !== null || ans.revealed;
    const isCorrect = ans.selectedIdx !== null && Number(ans.selectedIdx) === correctIdx;
    const qType = String(q.questionType || "PS").toUpperCase();
    const diff = String(q.difficulty || "Foundation");

    const feedbackClass = !isResolved
      ? ""
      : ans.selectedIdx !== null
        ? isCorrect
          ? "is-correct"
          : "is-wrong"
        : "is-revealed";

    const feedbackHeading = !isResolved
      ? ""
      : ans.selectedIdx !== null
        ? isCorrect
          ? `✓ Correct (${formatCorrectOptionText(q)})`
          : `✕ Incorrect — Correct Option: ${formatCorrectOptionText(q)}`
        : `Answer Revealed: ${formatCorrectOptionText(q)}`;

    return `
      <div class="num-drill-card" data-question-id="${escapeHtml(q.id)}">
        <div class="num-q-meta-row">
          ${context.indexLabel ? `<span class="num-pill">${escapeHtml(context.indexLabel)}</span>` : ""}
          <span class="num-badge ${getTypeBadgeClass(qType)}" title="${escapeHtml(QUESTION_TYPE_LABELS[qType] || qType)}">${escapeHtml(qType)}</span>
          <span class="num-badge ${getDifficultyBadgeClass(diff)}">${escapeHtml(diff)}</span>
          ${context.showTopicTag && q.topicTag ? `<span class="num-badge num-badge-topic">${escapeHtml(q.topicTag)}</span>` : ""}
        </div>

        ${renderStructuredPromptBlock(q.prompt, qType, "num-q-prompt")}

        <div class="num-options-list" role="group" aria-label="Answer options">
          ${options
            .map((opt, idx) => {
              const parsed = parseOptionText(opt, idx);
              const isSelected = ans.selectedIdx === idx;
              const isEliminated = Array.isArray(ans.eliminated) && ans.eliminated.includes(idx);
              let stateCls = "";
              if (isResolved) {
                if (idx === correctIdx) stateCls = "is-correct";
                else if (isSelected) stateCls = "is-wrong";
              } else if (isEliminated) {
                stateCls = "is-eliminated";
              }
              return `
                <div class="num-option-row">
                  <button
                    type="button"
                    class="num-option-btn ${stateCls}"
                    data-num-action="${escapeHtml(context.selectAction)}"
                    data-scope-key="${escapeHtml(context.scopeKey)}"
                    data-option-idx="${idx}"
                    ${isResolved ? "disabled" : ""}
                  >
                    <span class="num-option-letter">${escapeHtml(parsed.letter)}</span>
                    <span>${escapeHtml(parsed.text)}</span>
                  </button>
                  ${
                    context.showEliminate && !isResolved
                      ? `<button
                          type="button"
                          class="num-elim-btn ${isEliminated ? "is-active" : ""}"
                          data-num-action="${escapeHtml(context.elimAction)}"
                          data-scope-key="${escapeHtml(context.scopeKey)}"
                          data-option-idx="${idx}"
                          title="Cross out option ${escapeHtml(parsed.letter)}"
                          aria-label="Cross out option ${escapeHtml(parsed.letter)}"
                        >&times;</button>`
                      : ""
                  }
                </div>
              `;
            })
            .join("")}
        </div>

        ${
          !isResolved
            ? `
            <div class="num-q-actions">
              <button
                type="button"
                class="num-btn num-btn-sm"
                data-num-action="${escapeHtml(context.revealAction)}"
                data-scope-key="${escapeHtml(context.scopeKey)}"
              >Reveal Answer</button>
            </div>
          `
            : ""
        }

        <div class="num-q-feedback ${feedbackClass}" ${isResolved ? "" : "hidden"}>
          <span class="num-q-feedback-status">${escapeHtml(feedbackHeading)}</span>
          <div>${formatMultiline(q.explanation || "No explanation available.")}</div>
        </div>
      </div>
    `;
  }

  function renderTopicDrill(topic, level) {
    const { questions, isFallback } = getQuestionsForTopic(topic.id, level.id);
    const expanded = Boolean(state.expandedDrills[topic.id]);
    let solvedCount = 0;
    let correctCount = 0;

    questions.forEach((q) => {
      const key = `${topic.id}::${q.id}`;
      const ans = state.drillAnswers[key];
      if (ans && (ans.selectedIdx !== null || ans.revealed)) {
        solvedCount += 1;
        if (ans.selectedIdx !== null && Number(ans.selectedIdx) === Number(q.correctAnswer)) {
          correctCount += 1;
        }
      }
    });

    const titleText = isFallback
      ? `Level ${level.id} Practice Drill (${questions.length} Questions)`
      : `Topic Drill (${questions.length} ${questions.length === 1 ? "Question" : "Questions"})`;

    return `
      <div class="num-topic-drill">
        <button
          type="button"
          class="num-drill-toggle"
          data-num-action="toggle-drill"
          data-topic-id="${escapeHtml(topic.id)}"
          aria-expanded="${expanded ? "true" : "false"}"
        >
          <span>&#9998; ${escapeHtml(titleText)}</span>
          <span class="num-drill-toggle-meta">
            ${questions.length ? `${correctCount}/${questions.length} correct (${solvedCount} done)` : "0 questions"}
            <span>${expanded ? "▾" : "▸"}</span>
          </span>
        </button>

        ${
          expanded
            ? `
            <div class="num-drill-body">
              ${
                questions.length
                  ? `
                  <div class="num-drill-toolbar">
                    <span class="num-mode-label">Answers stay hidden until you select or reveal</span>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      <button
                        type="button"
                        class="num-btn num-btn-sm"
                        data-num-action="refresh-topic-drill"
                        data-topic-id="${escapeHtml(topic.id)}"
                        data-level-id="${escapeHtml(level.id)}"
                      >&#8635; New Questions</button>
                      <button
                        type="button"
                        class="num-btn num-btn-sm"
                        data-num-action="reset-topic-drill"
                        data-topic-id="${escapeHtml(topic.id)}"
                      >Reset Drill</button>
                      <button
                        type="button"
                        class="num-btn num-btn-sm num-btn-blue"
                        data-num-action="practice-topic"
                        data-topic-id="${escapeHtml(topic.id)}"
                        data-level-id="${escapeHtml(level.id)}"
                      >Focus Quiz on Topic &rarr;</button>
                    </div>
                  </div>
                  ${questions
                    .map((q, idx) => {
                      const scopeKey = `${topic.id}::${q.id}`;
                      return renderQuestionCard(q, {
                        scopeKey,
                        indexLabel: `Q${idx + 1} of ${questions.length}`,
                        answerState: state.drillAnswers[scopeKey],
                        showEliminate: true,
                        showTopicTag: false,
                        selectAction: "drill-select",
                        elimAction: "drill-eliminate",
                        revealAction: "drill-reveal"
                      });
                    })
                    .join("")}
                `
                  : `<div class="num-empty-state">Questions for this topic are loading or unavailable.</div>`
              }
            </div>
          `
            : ""
        }
      </div>
    `;
  }

  /* ========================================================================
     Topic Card & Study View Renderers
     ======================================================================== */

  function renderTablesHtml(tables) {
    if (!Array.isArray(tables) || !tables.length) return "";
    return tables
      .map((tbl) => {
        const headers = Array.isArray(tbl?.headers) ? tbl.headers : [];
        const rows = Array.isArray(tbl?.rows) ? tbl.rows : [];
        return `
          <div class="num-table-block">
            ${tbl?.title ? `<h4 class="num-table-title">${escapeHtml(tbl.title)}</h4>` : ""}
            <div class="num-table-scroll">
              <table class="num-table">
                ${
                  headers.length
                    ? `<thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>`
                    : ""
                }
                <tbody>
                  ${rows
                    .map(
                      (row) =>
                        `<tr>${(Array.isArray(row) ? row : []).map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderCalloutList(title, items, className) {
    if (!Array.isArray(items) || !items.length) return "";
    return `
      <div class="num-callout ${className}">
        <h4>${escapeHtml(title)}</h4>
        <ul class="num-callout-list">
          ${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  function renderExamplesHtml(examples) {
    if (!Array.isArray(examples) || !examples.length) return "";
    return `
      <div class="num-examples-section">
        <h4>Worked Examples</h4>
        <div class="num-examples-grid">
          ${examples
            .map((ex) => {
              const steps = Array.isArray(ex?.steps) ? ex.steps : [];
              return `
                <article class="num-example-card">
                  <h5 class="num-example-title">${escapeHtml(ex?.title || "Example")}</h5>
                  ${
                    steps.length
                      ? `<ol class="num-example-steps">${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>`
                      : ""
                  }
                  ${ex?.answer !== undefined && ex?.answer !== "" ? `<div class="num-example-answer">Answer: ${escapeHtml(ex.answer)}</div>` : ""}
                </article>
              `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function renderTopicCard(topic, idx, stage, level, mode) {
    const isCollapsed = !state.expandedTopics[topic.id];
    const isHighlighted = state.highlightedTopicId === topic.id;
    const isDoubtSelected = state.doubt.contextKey === `topic:${topic.id}`;
    const isShort = mode === "short" && !state.peekFullTopics[topic.id];
    const { questions } = getQuestionsForTopic(topic.id, level.id);
    const tags = Array.isArray(topic.tags) ? topic.tags : [];

    let bodyContent = "";
    if (isShort) {
      const topRules = Array.isArray(topic.keyRules) ? topic.keyRules.slice(0, 3) : [];
      const topTraps = Array.isArray(topic.gmatTraps) ? topic.gmatTraps.slice(0, 2) : [];
      bodyContent = `
        <div class="num-short-note-box">
          <strong>Rapid Note:</strong>
          <span>${escapeHtml(topic.shortNote || topic.summary || "")}</span>
        </div>
        ${
          topRules.length || topTraps.length
            ? `
            <div class="num-callouts-grid">
              ${renderCalloutList("Key Rules", topRules, "num-callout-rules")}
              ${renderCalloutList("Watch Out (GMAT Traps)", topTraps, "num-callout-traps")}
            </div>
          `
            : ""
        }
        <div style="display:flex;justify-content:flex-end;">
          <button
            type="button"
            class="num-btn num-btn-sm"
            data-num-action="peek-full-topic"
            data-topic-id="${escapeHtml(topic.id)}"
          >Open Full Explanation &amp; Examples</button>
        </div>
      `;
    } else {
      bodyContent = `
        ${topic.summary ? `<p class="num-topic-summary">${escapeHtml(topic.summary)}</p>` : ""}
        ${
          topic.shortNote
            ? `
            <div class="num-short-note-box">
              <strong>Takeaway:</strong>
              <span>${escapeHtml(topic.shortNote)}</span>
            </div>
          `
            : ""
        }
        ${topic.explanationHtml ? `<div class="num-explanation">${sanitizeRichHtml(topic.explanationHtml)}</div>` : ""}
        ${renderTablesHtml(topic.tables)}
        <div class="num-callouts-grid">
          ${renderCalloutList("Key Rules", topic.keyRules, "num-callout-rules")}
          ${renderCalloutList("Tricks & Shortcuts", topic.tricksAndTips, "num-callout-tricks")}
          ${renderCalloutList("GMAT Traps", topic.gmatTraps, "num-callout-traps")}
        </div>
        ${renderExamplesHtml(topic.examples)}
        ${
          mode === "short" && state.peekFullTopics[topic.id]
            ? `
            <div style="display:flex;justify-content:flex-end;">
              <button
                type="button"
                class="num-btn num-btn-sm"
                data-num-action="unpeek-full-topic"
                data-topic-id="${escapeHtml(topic.id)}"
              >Back to Short Note View</button>
            </div>
          `
            : ""
        }
      `;
    }

    const rnsEmbedded =
      topic.id === "l2-number-system" && !isShort
        ? renderRealNumberSystemCard("Visual Map: The Real Number System")
        : "";

    return `
      <article
        class="num-topic-card ${isCollapsed ? "is-collapsed" : ""}${isHighlighted ? " is-learn-highlighted" : ""}${isDoubtSelected ? " is-doubt-selected" : ""}"
        id="note-${escapeHtml(topic.id)}"
        data-note-anchor="note-${escapeHtml(topic.id)}"
        data-topic-id="${escapeHtml(topic.id)}"
        data-doubt-id="topic:${escapeHtml(topic.id)}"
      >
        <div class="num-topic-header">
          <button
            type="button"
            class="num-topic-toggle"
            data-num-action="toggle-topic"
            data-topic-id="${escapeHtml(topic.id)}"
            aria-expanded="${isCollapsed ? "false" : "true"}"
          >
            <div class="num-topic-toggle-left">
              <span class="num-topic-index">${escapeHtml(level.id)}.${idx + 1}</span>
              <div class="num-topic-title-wrap">
                <h3 class="num-topic-title">${escapeHtml(topic.title)}</h3>
                ${
                  tags.length
                    ? `<div class="num-topic-tags">${tags.map((t) => `<span class="num-tag">${escapeHtml(t)}</span>`).join("")}</div>`
                    : ""
                }
              </div>
            </div>
            <div class="num-topic-toggle-right">
              <span class="num-drill-count-badge">${questions.length} Qs</span>
              <span class="num-chevron" aria-hidden="true">▾</span>
            </div>
          </button>
          <div class="num-topic-header-actions">
            <button
              type="button"
              class="num-ask-doubt-btn"
              data-num-action="ask-doubt-topic"
              data-topic-id="${escapeHtml(topic.id)}"
              data-level-id="${escapeHtml(level.id)}"
              title="Ask AI about ${escapeHtml(topic.title)}"
            >💬 Ask Doubt</button>
          </div>
        </div>

        ${
          isCollapsed
            ? ""
            : `
            <div class="num-topic-body">
              ${rnsEmbedded}
              ${bodyContent}
              ${renderTopicDrill(topic, level)}
            </div>
          `
        }
      </article>
    `;
  }

  function renderStudyView() {
    const stages = getStages();
    const activeEntry = findLevelEntry(state.activeLevelId);
    if (!stages.length || !activeEntry) {
      return `
        <div class="num-empty-state">
          <h3>Curriculum Data Unavailable</h3>
          <p>Ensure <code>numbers_data.js</code> is loaded, then click refresh.</p>
          <button type="button" class="num-btn num-btn-primary" data-num-action="refresh">Reload Numbers Workspace</button>
        </div>
      `;
    }

    const { stage, level } = activeEntry;
    const topics = Array.isArray(level.topics) ? level.topics : [];
    const mode = getEffectiveLevelMode(level.id);
    const hasLevelOverride = Boolean(state.levelStudyModes[String(level.id)]);
    const mastery = getMasteryStatsForLevel(level);
    const masteryPct = mastery.total ? Math.round((mastery.checked / mastery.total) * 100) : 0;
    const levelQuestionCount = getQuestions().filter((q) => Number(q.level) === Number(level.id)).length;

    const mobilePillsHtml = `
      <nav class="num-mobile-pills" aria-label="Stage and level navigation">
        ${stages
          .map((s) =>
            (s.levels || [])
              .map(
                (lvl) => `
              <button
                type="button"
                class="num-mobile-pill ${Number(lvl.id) === Number(level.id) ? "is-active" : ""}"
                data-num-action="select-level"
                data-level-id="${lvl.id}"
              >
                <span class="num-mobile-pill-stage">S${s.id}</span>
                <span>L${lvl.id}: ${escapeHtml(lvl.title)}</span>
              </button>
            `
              )
              .join("")
          )
          .join("")}
      </nav>
    `;

    const sidebarHtml = `
      <aside class="num-sidebar" aria-label="Curriculum levels">
        <div class="num-sidebar-card">
          ${stages
            .map(
              (s) => `
              <div class="num-stage-group">
                <div class="num-stage-heading">
                  <strong>Stage ${escapeHtml(s.id)}: ${escapeHtml(s.title)}</strong>
                  <span>${escapeHtml(s.subtitle || s.description || "")}</span>
                </div>
                <div class="num-level-nav-list">
                  ${(s.levels || [])
                    .map((lvl) => {
                      const m = getMasteryStatsForLevel(lvl);
                      const isCurrent = Number(lvl.id) === Number(level.id);
                      const tCount = Array.isArray(lvl.topics) ? lvl.topics.length : 0;
                      return `
                        <button
                          type="button"
                          class="num-level-nav-btn ${isCurrent ? "is-active" : ""}"
                          data-num-action="select-level"
                          data-level-id="${lvl.id}"
                        >
                          <div class="num-level-nav-top">
                            <span class="num-level-badge">Level ${escapeHtml(lvl.id)}</span>
                            <span class="num-level-nav-meta">${m.checked}/${m.total} targets · ${tCount} topics</span>
                          </div>
                          <span class="num-level-nav-title">${escapeHtml(lvl.title)}</span>
                          ${lvl.priorityTag ? `<span class="num-level-nav-priority">${escapeHtml(lvl.priorityTag)}</span>` : ""}
                        </button>
                      `;
                    })
                    .join("")}
                </div>
              </div>
            `
            )
            .join("")}
        </div>

        <div class="num-sidebar-card">
          <h3 class="num-topic-jump-title">Topics in Level ${escapeHtml(level.id)}</h3>
          <div class="num-topic-jump-list">
            ${topics
              .map(
                (t, i) => `
                <button
                  type="button"
                  class="num-topic-jump-btn"
                  data-num-action="jump-topic"
                  data-topic-id="${escapeHtml(t.id)}"
                >${level.id}.${i + 1} ${escapeHtml(t.title)}</button>
              `
              )
              .join("")}
          </div>
        </div>

        <div class="num-sidebar-card num-sidebar-cta">
          <strong style="font-size:14px;">Test Level ${escapeHtml(level.id)} Under GMAT Pace</strong>
          <p>${levelQuestionCount} curated questions ready for mixed PS, DS, RN, and Classification drills.</p>
          <button
            type="button"
            class="num-btn num-btn-primary"
            style="width:100%;"
            data-num-action="practice-level"
            data-level-id="${level.id}"
          >Practice Level ${escapeHtml(level.id)} &rarr;</button>
        </div>
      </aside>
    `;

    const isLevelDoubtSelected = state.doubt.contextKey === `level:${level.id}`;

    const mainHtml = `
      <div class="num-main">
        <section
          class="num-level-header ${isLevelDoubtSelected ? "is-doubt-selected" : ""}"
          data-level-overview-card="${escapeHtml(level.id)}"
          data-doubt-id="level:${escapeHtml(level.id)}"
        >
          <div class="num-level-header-top">
            <div>
              <div class="num-level-breadcrumbs">
                <span class="num-pill num-pill-stage">Stage ${escapeHtml(stage.id)}: ${escapeHtml(stage.title)}</span>
                <span class="num-pill num-pill-accent">${escapeHtml(level.badge || `Level ${level.id}`)}</span>
                ${level.priorityTag ? `<span class="num-pill num-pill-priority">${escapeHtml(level.priorityTag)}</span>` : ""}
              </div>
              <h2 class="num-level-title">Level ${escapeHtml(level.id)}: ${escapeHtml(level.title)}</h2>
            </div>
            <button
              type="button"
              class="num-ask-doubt-btn"
              data-num-action="ask-doubt-level"
              data-level-id="${escapeHtml(level.id)}"
              title="Ask AI about Level ${escapeHtml(level.id)}: ${escapeHtml(level.title)}"
            >💬 Ask Doubt</button>
          </div>
          ${level.overview ? `<p class="num-level-overview">${escapeHtml(level.overview)}</p>` : ""}

          <div class="num-level-toolbar">
            <div class="num-level-toolbar-left">
              <span class="num-mode-label">Level View${hasLevelOverride ? " (Custom)" : ""}:</span>
              <div class="num-segmented-toggle" role="group" aria-label="Per-level study mode">
                <button
                  type="button"
                  class="num-segmented-btn ${mode === "full" ? "is-active" : ""}"
                  data-num-action="set-level-mode"
                  data-level-id="${level.id}"
                  data-mode="full"
                >Full Study Notes</button>
                <button
                  type="button"
                  class="num-segmented-btn ${mode === "short" ? "is-active" : ""}"
                  data-num-action="set-level-mode"
                  data-level-id="${level.id}"
                  data-mode="short"
                >Short Revision Notes</button>
              </div>
            </div>

            <div class="num-level-toolbar-right">
              <button type="button" class="num-btn num-btn-sm" data-num-action="expand-all" data-level-id="${level.id}">Expand All</button>
              <button type="button" class="num-btn num-btn-sm" data-num-action="collapse-all" data-level-id="${level.id}">Collapse All</button>
              <button type="button" class="num-btn num-btn-sm num-btn-blue" data-num-action="practice-level" data-level-id="${level.id}">Practice Level ${escapeHtml(level.id)} (${levelQuestionCount})</button>
            </div>
          </div>
        </section>

        ${
          Array.isArray(level.shortSummary) && level.shortSummary.length
            ? `
            <section class="num-short-summary-card" aria-label="Rapid revision summary">
              <div class="num-short-summary-head">
                <h3>${mode === "short" ? "⚡ Rapid Revision Summary — Level " + escapeHtml(level.id) : "📌 Level " + escapeHtml(level.id) + " Cheat Sheet"}</h3>
                <span class="num-pill num-pill-accent">${level.shortSummary.length} Core Takeaways</span>
              </div>
              <ul class="num-short-summary-list">
                ${level.shortSummary.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
              </ul>
            </section>
          `
            : ""
        }

        ${
          Array.isArray(level.masteryTargets) && level.masteryTargets.length
            ? `
            <section class="num-mastery-card" aria-label="Mastery targets">
              <div class="num-mastery-head">
                <h3>🎯 Mastery Targets</h3>
                <span class="num-mastery-count" data-mastery-count="${level.id}">${mastery.checked} / ${mastery.total} Mastered (${masteryPct}%)</span>
              </div>
              <div class="num-progress-bar">
                <div class="num-progress-fill" data-mastery-fill="${level.id}" style="width:${masteryPct}%"></div>
              </div>
              <div class="num-mastery-list">
                ${level.masteryTargets
                  .map((target, idx) => {
                    const key = `l${level.id}-${idx}`;
                    const checked = Boolean(state.masteryChecked[key]);
                    return `
                      <label class="num-mastery-item ${checked ? "is-checked" : ""}">
                        <input
                          type="checkbox"
                          data-num-action="toggle-mastery"
                          data-mastery-key="${escapeHtml(key)}"
                          data-level-id="${level.id}"
                          ${checked ? "checked" : ""}
                        >
                        <span>${escapeHtml(target)}</span>
                      </label>
                    `;
                  })
                  .join("")}
              </div>
            </section>
          `
            : ""
        }

        <div class="num-topics-stack">
          ${topics.map((topic, idx) => renderTopicCard(topic, idx, stage, level, mode)).join("")}
        </div>
      </div>
    `;

    const quizReturnHtml =
      state.quizReturnContext && (state.quiz.phase === "active" || state.quiz.phase === "summary")
        ? `
        <div class="num-return-banner" role="region" aria-label="Return to quiz">
          <div class="num-return-banner-info">
            <strong>${
              state.quiz.phase === "active"
                ? `Random Practice Active — Question ${state.quiz.currentIndex + 1} of ${state.quiz.adaptiveMode ? state.quiz.plannedTotal : state.quiz.questions.length}`
                : "Random Practice Summary Open"
            }</strong>
            ${state.quizReturnContext.topicTag ? `<span>· Reviewing ${escapeHtml(state.quizReturnContext.topicTag)}</span>` : ""}
          </div>
          <div class="num-return-banner-actions">
            <button type="button" class="num-return-btn" data-num-action="return-to-quiz">&larr; Back to Random Practice</button>
            <button type="button" class="num-return-dismiss" data-num-action="dismiss-quiz-return">Dismiss</button>
          </div>
        </div>
      `
        : "";

    return `
      ${quizReturnHtml}
      ${mobilePillsHtml}
      <div class="num-study-grid">
        ${sidebarHtml}
        ${mainHtml}
      </div>
    `;
  }

  /* ========================================================================
     Random Practice Mode Engine (Setup, Runner, Summary)
     ======================================================================== */

  function getFilteredQuestions(filters = state.quizFilters) {
    const all = getQuestions();
    return all.filter((q) => {
      if (!q) return false;
      if (filters.topicId && q.topicId !== filters.topicId) return false;
      if (filters.stage !== "all" && Number(q.stage) !== Number(filters.stage)) return false;
      if (filters.level !== "all" && Number(q.level) !== Number(filters.level)) return false;
      if (filters.questionType !== "all" && String(q.questionType || "").toUpperCase() !== filters.questionType) return false;
      if (filters.difficulty !== "all" && String(q.difficulty || "") !== filters.difficulty) return false;
      return true;
    });
  }

  function createBlankQuizAnswer() {
    return {
      selectedIdx: null,
      revealed: false,
      eliminated: [],
      isCorrect: null,
      timeSpentSec: 0
    };
  }

  function pickNextAdaptiveQuestion(quiz) {
    const buckets = Array.isArray(quiz?.reserveBuckets) ? quiz.reserveBuckets : [[], [], []];
    const target = Math.max(0, Math.min(2, Number(quiz?.currentTier || 0)));
    if (Array.isArray(buckets[target]) && buckets[target].length) {
      return buckets[target].pop();
    }
    const candidates = [0, 1, 2]
      .filter((tierIdx) => Array.isArray(buckets[tierIdx]) && buckets[tierIdx].length)
      .sort((a, b) => {
        const diff = Math.abs(a - target) - Math.abs(b - target);
        return diff !== 0 ? diff : a - b;
      });
    if (!candidates.length) return null;
    quiz.currentTier = candidates[0];
    return buckets[candidates[0]].pop();
  }

  function buildDynamicQuizPool(filters = state.quizFilters) {
    if (typeof window.generateDynamicNumbersQuestions !== "function") {
      return getFilteredQuestions(filters);
    }
    const requestedCount = filters.count === "all" ? 12 : Math.max(5, Math.min(Number(filters.count) || 10, 24));
    let pool = [];
    if (!filters.difficulty || filters.difficulty === "all") {
      const perTier = Math.max(3, Math.ceil(requestedCount / 3));
      for (const tier of ["Foundation", "600-Level", "700+ Trap"]) {
        const batch = window.generateDynamicNumbersQuestions({
          stage: filters.stage || "all",
          level: filters.level || "all",
          topicId: filters.topicId || "",
          difficulty: tier,
          questionType: filters.questionType || "all",
          count: perTier,
          avoidPrompts: [...state.seenDynamicPrompts, ...pool.map((q) => q.prompt)]
        });
        pool.push(...batch);
      }
    } else {
      pool = window.generateDynamicNumbersQuestions({
        stage: filters.stage || "all",
        level: filters.level || "all",
        topicId: filters.topicId || "",
        difficulty: filters.difficulty,
        questionType: filters.questionType || "all",
        count: requestedCount,
        avoidPrompts: state.seenDynamicPrompts
      });
    }
    if (pool.length) {
      recordSeenPrompts(pool);
      return pool;
    }
    return getFilteredQuestions(filters);
  }

  function startQuizSession(customQuestions) {
    stopQuizTimer();
    state.quizReturnContext = null;
    const pool = Array.isArray(customQuestions) ? customQuestions : buildDynamicQuizPool();
    if (!pool.length) return;

    const now = Date.now();
    const useAdaptive = !Array.isArray(customQuestions) && state.quizFilters.difficulty === "all";

    if (useAdaptive) {
      const buckets = [[], [], []];
      pool.forEach((q) => {
        buckets[getDifficultyTierIndex(q.difficulty)].push(q);
      });
      buckets[0] = shuffleArray(buckets[0]);
      buckets[1] = shuffleArray(buckets[1]);
      buckets[2] = shuffleArray(buckets[2]);

      const limit = state.quizFilters.count === "all"
        ? pool.length
        : Math.min(Number(state.quizFilters.count) || 10, pool.length);
      const startTier = buckets[0].length ? 0 : buckets[1].length ? 1 : 2;
      const firstQ = buckets[startTier].pop();
      if (!firstQ) return;

      state.quiz = {
        phase: "active",
        questions: [firstQ],
        currentIndex: 0,
        answers: [createBlankQuizAnswer()],
        streak: 0,
        bestStreak: 0,
        startedAt: now,
        questionStartedAt: now,
        totalElapsedSec: 0,
        reviewFilter: "all",
        adaptiveMode: true,
        plannedTotal: limit,
        currentTier: startTier,
        tierStreak: 0,
        reserveBuckets: buckets
      };
    } else {
      const shuffled = Array.isArray(customQuestions)
        ? shuffleArray(pool).sort((a, b) => getDifficultyTierIndex(a.difficulty) - getDifficultyTierIndex(b.difficulty))
        : shuffleArray(pool);
      const limit = state.quizFilters.count === "all" ? shuffled.length : Number(state.quizFilters.count) || 10;
      const selected = Array.isArray(customQuestions) ? shuffled : shuffled.slice(0, Math.min(limit, shuffled.length));

      state.quiz = {
        phase: "active",
        questions: selected,
        currentIndex: 0,
        answers: selected.map(() => createBlankQuizAnswer()),
        streak: 0,
        bestStreak: 0,
        startedAt: now,
        questionStartedAt: now,
        totalElapsedSec: 0,
        reviewFilter: "all",
        adaptiveMode: false,
        plannedTotal: selected.length,
        currentTier: getDifficultyTierIndex(selected[0]?.difficulty),
        tierStreak: 0,
        reserveBuckets: [[], [], []]
      };
    }

    startQuizTimer();
    render();
  }

  function startQuizTimer() {
    stopQuizTimer();
    quizTimerId = window.setInterval(() => {
      if (state.quiz.phase !== "active" || !mountedRoot || !document.body.contains(mountedRoot)) {
        stopQuizTimer();
        return;
      }
      state.quiz.totalElapsedSec = Math.floor((Date.now() - state.quiz.startedAt) / 1000);
      const timerEl = mountedRoot.querySelector("[data-num-quiz-timer]");
      if (timerEl) {
        timerEl.textContent = formatDuration(state.quiz.totalElapsedSec);
      }
    }, 1000);
  }

  function stopQuizTimer() {
    if (quizTimerId !== null) {
      window.clearInterval(quizTimerId);
      quizTimerId = null;
    }
  }

  function finalizeQuestionTiming(idx) {
    const ans = state.quiz.answers[idx];
    if (!ans) return;
    if (state.quiz.questionStartedAt > 0) {
      const delta = Math.max(0, Math.round((Date.now() - state.quiz.questionStartedAt) / 1000));
      ans.timeSpentSec += delta;
    }
    state.quiz.questionStartedAt = Date.now();
  }

  function renderPracticeLauncher() {
    const f = state.quizFilters;
    const matching = getFilteredQuestions(f);
    const plannedCount = f.count === "all" ? matching.length : Math.min(Number(f.count) || 10, matching.length);
    const allTotal = getQuestions().length;

    const filterGroup = (label, filterKey, options) => `
      <div class="num-filter-group">
        <span class="num-filter-label">${escapeHtml(label)}</span>
        <div class="num-chip-group">
          ${options
            .map(
              (opt) => `
              <button
                type="button"
                class="num-filter-chip ${String(f[filterKey]) === String(opt.value) ? "is-active" : ""}"
                data-num-action="set-quiz-filter"
                data-filter-key="${escapeHtml(filterKey)}"
                data-filter-value="${escapeHtml(opt.value)}"
              >${escapeHtml(opt.label)}</button>
            `
            )
            .join("")}
        </div>
      </div>
    `;

    return `
      <section class="num-practice-launcher">
        <div class="num-launcher-head">
          <div>
            <h2>⚡ Random Practice Mode</h2>
            <p>Customize stage, level, GMAT question format, and difficulty to launch a shuffled practice drill.</p>
          </div>
          <button type="button" class="num-btn num-btn-sm" data-num-action="reset-quiz-filters">Reset Filters</button>
        </div>

        ${
          f.topicId
            ? `
            <div class="num-short-note-box" style="margin-top:0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <div><strong>Focused Topic Filter:</strong> <code>${escapeHtml(f.topicId)}</code></div>
              <button type="button" class="num-btn num-btn-sm" data-num-action="clear-topic-filter">Clear Topic Filter</button>
            </div>
          `
            : ""
        }

        <div>
          <span class="num-filter-label">Quick Presets</span>
          <div class="num-presets-row">
            <button type="button" class="num-btn num-btn-sm" data-num-action="apply-preset" data-preset="warmup">Foundation Warmup (10Q)</button>
            <button type="button" class="num-btn num-btn-sm" data-num-action="apply-preset" data-preset="600">600-Level Mix (10Q)</button>
            <button type="button" class="num-btn num-btn-sm" data-num-action="apply-preset" data-preset="700">700+ Trap Gauntlet</button>
            <button type="button" class="num-btn num-btn-sm" data-num-action="apply-preset" data-preset="ds">Data Sufficiency Focus</button>
            <button type="button" class="num-btn num-btn-sm" data-num-action="apply-preset" data-preset="divisibility">Level 5 Divisibility Sprint</button>
          </div>
        </div>

        <div class="num-filter-grid">
          ${filterGroup("Stage", "stage", [
            { value: "all", label: "All Stages" },
            { value: "1", label: "Stage 1" },
            { value: "2", label: "Stage 2" }
          ])}
          ${filterGroup("Level", "level", [
            { value: "all", label: "All Levels" },
            ...getAllLevels().map(({ level }) => ({
              value: String(level.id),
              label: `Level ${level.id}`
            }))
          ])}
          ${filterGroup("Question Type", "questionType", [
            { value: "all", label: "All Types" },
            { value: "PS", label: "PS (Problem Solving)" },
            { value: "DS", label: "DS (Data Sufficiency)" },
            { value: "RN", label: "RN (Roman Numeral)" },
            { value: "CL", label: "CL (Classification)" }
          ])}
          ${filterGroup("Difficulty", "difficulty", [
            { value: "all", label: "All Levels" },
            { value: "Foundation", label: "Foundation" },
            { value: "600-Level", label: "600-Level" },
            { value: "700+ Trap", label: "700+ Trap" }
          ])}
          ${filterGroup("Question Count", "count", [
            { value: "5", label: "5 Qs" },
            { value: "10", label: "10 Qs" },
            { value: "20", label: "20 Qs" },
            { value: "all", label: "All Matching" }
          ])}
        </div>

        <div class="num-launcher-footer">
          <div class="num-match-summary">
            <strong>${matching.length} matching ${matching.length === 1 ? "question" : "questions"} available (out of ${allTotal})</strong>
            <span>${
              matching.length
                ? f.difficulty === "all"
                  ? `Adaptive low-to-high progression across ${plannedCount} ${plannedCount === 1 ? "question" : "questions"}: starts at Foundation and ramps up through 600-Level → 700+ Trap.`
                  : `Session will deal ${plannedCount} shuffled ${plannedCount === 1 ? "question" : "questions"} at ${f.difficulty} difficulty.`
                : "No questions match this exact filter combination. Try loosening one filter."
            }</span>
          </div>
          <button
            type="button"
            class="num-btn num-btn-primary"
            data-num-action="start-quiz"
            ${matching.length === 0 ? "disabled" : ""}
          >${f.difficulty === "all" ? `Start Adaptive Quiz (${plannedCount} Qs)` : `Start Shuffled Quiz (${plannedCount} Qs)`} &rarr;</button>
        </div>
      </section>
    `;
  }

  function renderActiveQuizRunner() {
    const qList = state.quiz.questions;
    const idx = Math.min(state.quiz.currentIndex, Math.max(0, qList.length - 1));
    const currentQ = qList[idx];
    const currentAns = state.quiz.answers[idx] || { selectedIdx: null, revealed: false, eliminated: [] };

    if (!currentQ) {
      state.quiz.phase = "setup";
      return renderPracticeLauncher();
    }

    let answeredCount = 0;
    let correctCount = 0;
    state.quiz.answers.forEach((a) => {
      if (a && (a.selectedIdx !== null || a.revealed)) {
        answeredCount += 1;
        if (a.isCorrect) correctCount += 1;
      }
    });
    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    const isResolved = currentAns.selectedIdx !== null || currentAns.revealed;
    const totalPlanned = state.quiz.adaptiveMode ? Math.max(qList.length, Number(state.quiz.plannedTotal || qList.length)) : qList.length;
    const isLast = idx >= totalPlanned - 1;
    const progressPct = Math.round(((idx + (isResolved ? 1 : 0)) / totalPlanned) * 100);
    const activeTierLabel = currentQ.difficulty || DIFFICULTY_TIERS[state.quiz.currentTier] || "Foundation";

    return `
      <div class="num-quiz-runner">
        <div class="num-quiz-hud" aria-label="Quiz metrics">
          <div class="num-hud-card">
            <span>Progress</span>
            <strong>${idx + 1} / ${totalPlanned}</strong>
          </div>
          <div class="num-hud-card">
            <span>Score</span>
            <strong>${correctCount} / ${answeredCount}</strong>
          </div>
          <div class="num-hud-card">
            <span>Accuracy</span>
            <strong>${accuracy}%</strong>
          </div>
          <div class="num-hud-card">
            <span>Streak</span>
            <strong>${state.quiz.streak}x (Best ${state.quiz.bestStreak}x)</strong>
          </div>
          <div class="num-hud-card">
            <span>${state.quiz.adaptiveMode ? "Adaptive Level" : "Difficulty"}</span>
            <strong>${escapeHtml(activeTierLabel)}</strong>
          </div>
          <div class="num-hud-card">
            <span>Elapsed</span>
            <strong data-num-quiz-timer>${formatDuration(state.quiz.totalElapsedSec)}</strong>
          </div>
        </div>

        <div class="num-progress-bar">
          <div class="num-progress-fill" style="width:${progressPct}%"></div>
        </div>

        <section class="num-quiz-card">
          <div class="num-q-meta-row">
            <span class="num-pill num-pill-stage">Stage ${escapeHtml(currentQ.stage)} · Level ${escapeHtml(currentQ.level)}</span>
            <span class="num-badge ${getTypeBadgeClass(currentQ.questionType)}">${escapeHtml(currentQ.questionType)} · ${escapeHtml(QUESTION_TYPE_LABELS[currentQ.questionType] || "")}</span>
            <span class="num-badge ${getDifficultyBadgeClass(currentQ.difficulty)}">${escapeHtml(currentQ.difficulty)}</span>
            ${currentQ.topicTag ? `<span class="num-badge num-badge-topic">${escapeHtml(currentQ.topicTag)}</span>` : ""}
          </div>

          ${renderStructuredPromptBlock(currentQ.prompt, currentQ.questionType, "num-quiz-prompt")}

          <div class="num-options-list" role="group" aria-label="Quiz answer choices">
            ${(Array.isArray(currentQ.options) ? currentQ.options : [])
              .map((opt, optIdx) => {
                const parsed = parseOptionText(opt, optIdx);
                const isSelected = currentAns.selectedIdx === optIdx;
                const isEliminated = Array.isArray(currentAns.eliminated) && currentAns.eliminated.includes(optIdx);
                const correctIdx = Number(currentQ.correctAnswer);
                let cls = "";
                if (isResolved) {
                  if (optIdx === correctIdx) cls = "is-correct";
                  else if (isSelected) cls = "is-wrong";
                } else if (isEliminated) {
                  cls = "is-eliminated";
                }
                return `
                  <div class="num-option-row">
                    <button
                      type="button"
                      class="num-option-btn ${cls}"
                      data-num-action="quiz-select"
                      data-option-idx="${optIdx}"
                      ${isResolved ? "disabled" : ""}
                    >
                      <span class="num-option-letter">${escapeHtml(parsed.letter)}</span>
                      <span>${escapeHtml(parsed.text)}</span>
                    </button>
                    ${
                      !isResolved
                        ? `<button
                            type="button"
                            class="num-elim-btn ${isEliminated ? "is-active" : ""}"
                            data-num-action="quiz-eliminate"
                            data-option-idx="${optIdx}"
                            title="Cross out option ${escapeHtml(parsed.letter)}"
                            aria-label="Cross out option ${escapeHtml(parsed.letter)}"
                          >&times;</button>`
                        : ""
                    }
                  </div>
                `;
              })
              .join("")}
          </div>

          <div class="num-q-actions">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${
                !isResolved
                  ? `<button type="button" class="num-btn" data-num-action="quiz-reveal">Reveal Answer</button>`
                  : ""
              }
              <button type="button" class="num-btn" data-num-action="quiz-finish">Finish &amp; Review</button>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${
                idx > 0
                  ? `<button type="button" class="num-btn" data-num-action="quiz-prev">&larr; Previous</button>`
                  : ""
              }
              <button
                type="button"
                class="num-btn num-btn-primary"
                data-num-action="${isLast ? "quiz-finish" : "quiz-next"}"
                ${!isResolved ? "disabled" : ""}
              >${isLast ? "View Summary Review →" : "Next Question →"}</button>
            </div>
          </div>

          <div
            class="num-q-feedback ${
              !isResolved
                ? ""
                : currentAns.selectedIdx !== null
                  ? currentAns.isCorrect
                    ? "is-correct"
                    : "is-wrong"
                  : "is-revealed"
            }"
            ${isResolved ? "" : "hidden"}
          >
            <span class="num-q-feedback-status">
              ${
                !isResolved
                  ? ""
                  : currentAns.selectedIdx !== null
                    ? currentAns.isCorrect
                      ? `✓ Correct (${formatCorrectOptionText(currentQ)})`
                      : `✕ Incorrect — Correct Option: ${formatCorrectOptionText(currentQ)}`
                    : `Answer Revealed: ${formatCorrectOptionText(currentQ)}`
              }
            </span>
            <div>${formatMultiline(currentQ.explanation || "No explanation available.")}</div>
            ${
              isResolved && !currentAns.isCorrect && (currentQ.targetTopicId || currentQ.topicId)
                ? `
                <div class="num-learn-it-row">
                  <button
                    type="button"
                    class="num-learn-it-btn"
                    data-num-action="learn-it"
                    data-topic-id="${escapeHtml(currentQ.targetTopicId || currentQ.topicId)}"
                    data-level-id="${escapeHtml(currentQ.level || "")}"
                  >📖 Learn It — Review ${escapeHtml(currentQ.topicTag || "Concept")}</button>
                </div>
              `
                : ""
            }
          </div>
        </section>
      </div>
    `;
  }

  function renderQuizSummary() {
    const qList = state.quiz.questions;
    const answers = state.quiz.answers;
    let correct = 0;
    let wrong = 0;
    let revealed = 0;
    let unanswered = 0;

    const byDifficulty = {};
    const byType = {};
    const byLevel = {};

    const bumpBucket = (map, key, isRight) => {
      if (!map[key]) map[key] = { total: 0, correct: 0 };
      map[key].total += 1;
      if (isRight) map[key].correct += 1;
    };

    qList.forEach((q, i) => {
      const a = answers[i] || {};
      const isRight = a.isCorrect === true;
      if (a.selectedIdx !== null && a.selectedIdx !== undefined) {
        if (isRight) correct += 1;
        else wrong += 1;
      } else if (a.revealed) {
        revealed += 1;
      } else {
        unanswered += 1;
      }
      bumpBucket(byDifficulty, q.difficulty || "Foundation", isRight);
      bumpBucket(byType, q.questionType || "PS", isRight);
      bumpBucket(byLevel, `Level ${q.level}`, isRight);
    });

    const total = qList.length;
    const accuracy = total ? Math.round((correct / total) * 100) : 0;
    const avgSec = total ? Math.round(state.quiz.totalElapsedSec / total) : 0;

    const missedIndices = qList
      .map((_, i) => i)
      .filter((i) => answers[i]?.isCorrect !== true);

    const renderBreakdownRows = (bucket) =>
      Object.entries(bucket)
        .map(([label, stat]) => {
          const pct = stat.total ? Math.round((stat.correct / stat.total) * 100) : 0;
          return `
            <div class="num-breakdown-row">
              <span>${escapeHtml(label)}</span>
              <span>${stat.correct}/${stat.total} (${pct}%)</span>
            </div>
          `;
        })
        .join("");

    const rf = state.quiz.reviewFilter || "all";
    const visibleItems = qList
      .map((q, i) => ({ q, a: answers[i] || {}, i }))
      .filter(({ a }) => {
        if (rf === "missed") return a.isCorrect !== true;
        if (rf === "correct") return a.isCorrect === true;
        return true;
      });

    return `
      <div class="num-quiz-summary">
        <section class="num-summary-hero">
          <span class="num-kicker">Session Complete</span>
          <h2>Score: ${correct} / ${total} (${accuracy}% Accuracy)</h2>
          <p>
            Best Streak: <strong>${state.quiz.bestStreak}x</strong> ·
            Total Time: <strong>${formatDuration(state.quiz.totalElapsedSec)}</strong> ·
            Avg Pace: <strong>${avgSec}s / question</strong>
            ${revealed ? ` · Revealed: <strong>${revealed}</strong>` : ""}
            ${unanswered ? ` · Unanswered: <strong>${unanswered}</strong>` : ""}
          </p>

          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${
              missedIndices.length
                ? `<button type="button" class="num-btn num-btn-primary" data-num-action="quiz-retry-missed">Retry Missed / Unsolved (${missedIndices.length})</button>`
                : ""
            }
            <button type="button" class="num-btn num-btn-blue" data-num-action="start-quiz">New Shuffled Set</button>
            <button type="button" class="num-btn" data-num-action="quiz-back-setup">Change Filters</button>
            <button type="button" class="num-btn" data-num-action="switch-tab" data-tab="study">Back to Study Notes</button>
          </div>
        </section>

        <div class="num-breakdown-grid">
          <div class="num-breakdown-card">
            <h3>By Difficulty</h3>
            <div class="num-breakdown-rows">${renderBreakdownRows(byDifficulty)}</div>
          </div>
          <div class="num-breakdown-card">
            <h3>By Question Type</h3>
            <div class="num-breakdown-rows">${renderBreakdownRows(byType)}</div>
          </div>
          <div class="num-breakdown-card">
            <h3>By Level</h3>
            <div class="num-breakdown-rows">${renderBreakdownRows(byLevel)}</div>
          </div>
        </div>

        <section class="num-practice-launcher">
          <div class="num-launcher-head">
            <div>
              <h2>Question Review</h2>
              <p>Inspect every solution and verify why trap options fail.</p>
            </div>
            <div class="num-segmented-toggle" role="group" aria-label="Review filter">
              <button type="button" class="num-segmented-btn ${rf === "all" ? "is-active" : ""}" data-num-action="set-review-filter" data-filter="all">All (${total})</button>
              <button type="button" class="num-segmented-btn ${rf === "missed" ? "is-active" : ""}" data-num-action="set-review-filter" data-filter="missed">Missed/Revealed (${missedIndices.length})</button>
              <button type="button" class="num-segmented-btn ${rf === "correct" ? "is-active" : ""}" data-num-action="set-review-filter" data-filter="correct">Correct (${correct})</button>
            </div>
          </div>

          <div class="num-review-list">
            ${
              visibleItems.length
                ? visibleItems
                    .map(({ q, a, i }) => {
                      const correctIdx = Number(q.correctAnswer);
                      const options = Array.isArray(q.options) ? q.options : [];
                      const correctOpt = options[correctIdx] ? parseOptionText(options[correctIdx], correctIdx) : null;
                      const chosenOpt =
                        a.selectedIdx !== null && a.selectedIdx !== undefined && options[a.selectedIdx]
                          ? parseOptionText(options[a.selectedIdx], a.selectedIdx)
                          : null;
                      const statusCls = a.isCorrect === true ? "is-correct" : a.selectedIdx !== null && a.selectedIdx !== undefined ? "is-wrong" : "is-revealed";
                      const statusText =
                        a.isCorrect === true
                          ? "✓ Correct"
                          : chosenOpt
                            ? `✕ Answered ${chosenOpt.letter}) ${chosenOpt.text}`
                            : a.revealed
                              ? "👁 Revealed"
                              : "Skipped";
                      return `
                        <article class="num-review-card ${statusCls}">
                          <div class="num-q-meta-row">
                            <span class="num-pill">Q${i + 1}</span>
                            <span class="num-pill num-pill-stage">Stage ${escapeHtml(q.stage)} · Level ${escapeHtml(q.level)}</span>
                            <span class="num-badge ${getTypeBadgeClass(q.questionType)}">${escapeHtml(q.questionType)}</span>
                            <span class="num-badge ${getDifficultyBadgeClass(q.difficulty)}">${escapeHtml(q.difficulty)}</span>
                            ${q.topicTag ? `<span class="num-badge num-badge-topic">${escapeHtml(q.topicTag)}</span>` : ""}
                          </div>
                          ${renderStructuredPromptBlock(q.prompt, qType, "num-q-prompt")}
                          <div style="font-size:13.5px;display:flex;gap:12px;flex-wrap:wrap;">
                            <span><strong>Your status:</strong> ${escapeHtml(statusText)}</span>
                            ${
                              correctOpt
                                ? `<span><strong>Correct answer:</strong> ${escapeHtml(correctOpt.letter)}) ${escapeHtml(correctOpt.text)}</span>`
                                : ""
                            }
                          </div>
                          <div class="num-q-feedback ${statusCls}">
                            <div>${formatMultiline(q.explanation || "")}</div>
                            ${
                              a.isCorrect !== true && (q.targetTopicId || q.topicId)
                                ? `
                                <div class="num-learn-it-row">
                                  <button
                                    type="button"
                                    class="num-learn-it-btn"
                                    data-num-action="learn-it"
                                    data-topic-id="${escapeHtml(q.targetTopicId || q.topicId)}"
                                    data-level-id="${escapeHtml(q.level || "")}"
                                  >📖 Learn It — Review ${escapeHtml(q.topicTag || "Concept")}</button>
                                </div>
                              `
                                : ""
                            }
                          </div>
                        </article>
                      `;
                    })
                    .join("")
                : `<div class="num-empty-state">No questions in this filter bucket.</div>`
            }
          </div>
        </section>
      </div>
    `;
  }

  function renderPracticeView() {
    if (state.quiz.phase === "active") return renderActiveQuizRunner();
    if (state.quiz.phase === "summary") return renderQuizSummary();
    return renderPracticeLauncher();
  }

  /* ========================================================================
     Full Workspace Shell & Render
     ======================================================================== */

  function renderShell() {
    const data = getData();
    const meta = data?.meta || {};
    const masteryOverall = getOverallMasteryStats();
    const qTotal = getQuestions().length;

    let bodyHtml = "";
    if (state.activeTab === "diagram") {
      bodyHtml = `
        ${renderRealNumberSystemCard("Interactive Real Number System Map")}
        <div class="num-short-note-box" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:0;">
          <span>Want to see the full comparison table and test yourself with Classification drills?</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="num-btn num-btn-sm num-btn-primary" data-num-action="jump-level-topic" data-level-id="2" data-topic-id="l2-number-system">Open Level 2 Notes &rarr;</button>
            <button type="button" class="num-btn num-btn-sm num-btn-blue" data-num-action="practice-cl">Drill Classification Qs &rarr;</button>
          </div>
        </div>
      `;
    } else if (state.activeTab === "practice") {
      bodyHtml = renderPracticeView();
    } else {
      bodyHtml = renderStudyView();
    }

    return `
      <div class="num-shell">
        <header class="num-hero">
          <div class="num-hero-top">
            <div>
              <span class="num-kicker">GMAT Quant Foundations</span>
              <h2 class="num-hero-title">${escapeHtml(meta.title || "Numbers — GMAT Quant Foundations")}</h2>
              <p class="num-hero-subtitle">${escapeHtml(meta.subtitle || "Stage 1 & Stage 2 Complete Study Guide — Concept clarity, shortcuts, GMAT traps, and adaptive drills.")}</p>
            </div>
            <div class="num-hero-stats">
              <div class="num-stat-pill">
                <strong data-overall-mastery>${masteryOverall.checked}/${masteryOverall.total}</strong>
                <span>Targets Mastered</span>
              </div>
              <div class="num-stat-pill">
                <strong>${qTotal}</strong>
                <span>Practice Questions</span>
              </div>
            </div>
          </div>

          <div class="num-hero-controls">
            <div class="num-view-tabs" role="tablist" aria-label="Numbers sections">
              <button
                type="button"
                class="num-view-tab ${state.activeTab === "study" ? "is-active" : ""}"
                data-num-action="switch-tab"
                data-tab="study"
                role="tab"
                aria-selected="${state.activeTab === "study" ? "true" : "false"}"
              >📚 Study Notes</button>
              <button
                type="button"
                class="num-view-tab ${state.activeTab === "diagram" ? "is-active" : ""}"
                data-num-action="switch-tab"
                data-tab="diagram"
                role="tab"
                aria-selected="${state.activeTab === "diagram" ? "true" : "false"}"
              >🔵 Real Number Map</button>
              <button
                type="button"
                class="num-view-tab ${state.activeTab === "practice" ? "is-active" : ""}"
                data-num-action="switch-tab"
                data-tab="practice"
                role="tab"
                aria-selected="${state.activeTab === "practice" ? "true" : "false"}"
              >⚡ Random Practice</button>
            </div>

            ${
              state.activeTab === "study"
                ? `
                <div class="num-global-mode-wrap">
                  <span class="num-mode-label">Global Mode:</span>
                  <div class="num-segmented-toggle" role="group" aria-label="Global study mode">
                    <button
                      type="button"
                      class="num-segmented-btn ${state.globalStudyMode === "full" ? "is-active" : ""}"
                      data-num-action="set-global-mode"
                      data-mode="full"
                    >Full Study Notes</button>
                    <button
                      type="button"
                      class="num-segmented-btn ${state.globalStudyMode === "short" ? "is-active" : ""}"
                      data-num-action="set-global-mode"
                      data-mode="short"
                    >Short Revision Notes</button>
                  </div>
                </div>
              `
                : ""
            }
          </div>
        </header>

        ${bodyHtml}
      </div>
    `;
  }

  /* ========================================================================
     AI Notes Doubt Chat Helpers, Context Extractors & Selection Popover
     ======================================================================== */

  function htmlToPlainText(rawHtml) {
    const raw = String(rawHtml || "");
    if (!raw) return "";
    const withBreaks = raw
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|li|div|tr|h[1-6])>/gi, "\n")
      .replace(/<(li)\b[^>]*>/gi, "• ");
    if (typeof document !== "undefined") {
      const tpl = document.createElement("template");
      tpl.innerHTML = withBreaks;
      return String(tpl.content.textContent || "")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    }
    return withBreaks.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  function normalizeTopicId(rawId) {
    return String(rawId || "").trim().replace(/^note-/, "");
  }

  function findTopicEntry(topicId) {
    const cleanId = normalizeTopicId(topicId);
    if (!cleanId) return null;
    for (const { stage, level } of getAllLevels()) {
      const topics = Array.isArray(level?.topics) ? level.topics : [];
      for (let i = 0; i < topics.length; i += 1) {
        const topic = topics[i];
        if (topic && (topic.id === cleanId || topic.noteAnchor === topicId)) {
          return { stage, level, topic, topicIndex: i };
        }
      }
    }
    return null;
  }

  function buildTopicNoteContext(topic, level, stage) {
    if (!topic) return "";
    const parts = [];
    if (stage && level) {
      parts.push(`Stage ${stage.id}: ${stage.title} | Level ${level.id}: ${level.title}`);
    }
    parts.push(`Topic: ${topic.title}`);
    if (topic.summary) parts.push(`Summary: ${topic.summary}`);
    if (topic.shortNote) parts.push(`Rapid Note: ${topic.shortNote}`);
    if (topic.explanationHtml) {
      const plain = htmlToPlainText(topic.explanationHtml);
      if (plain) parts.push(`Explanation:\n${plain}`);
    }
    if (Array.isArray(topic.tables) && topic.tables.length) {
      const tableLines = topic.tables.map((tbl) => {
        const hdr = Array.isArray(tbl?.headers) ? tbl.headers.join(" | ") : "";
        const rows = Array.isArray(tbl?.rows)
          ? tbl.rows.map((r) => (Array.isArray(r) ? r.join(" | ") : "")).join("\n")
          : "";
        return `${tbl?.title ? tbl.title + "\n" : ""}${hdr}${hdr && rows ? "\n" : ""}${rows}`;
      });
      parts.push(`Reference Tables:\n${tableLines.join("\n\n")}`);
    }
    if (Array.isArray(topic.keyRules) && topic.keyRules.length) {
      parts.push(`Key Rules:\n- ${topic.keyRules.join("\n- ")}`);
    }
    if (Array.isArray(topic.tricksAndTips) && topic.tricksAndTips.length) {
      parts.push(`Tricks & Shortcuts:\n- ${topic.tricksAndTips.join("\n- ")}`);
    }
    if (Array.isArray(topic.gmatTraps) && topic.gmatTraps.length) {
      parts.push(`GMAT Traps:\n- ${topic.gmatTraps.join("\n- ")}`);
    }
    if (Array.isArray(topic.examples) && topic.examples.length) {
      const exLines = topic.examples.map((ex) => {
        const steps = Array.isArray(ex?.steps) ? ex.steps.join(" -> ") : "";
        return `${ex?.title || "Example"}: ${steps}${ex?.answer !== undefined && ex?.answer !== "" ? ` (Answer: ${ex.answer})` : ""}`;
      });
      parts.push(`Worked Examples:\n${exLines.join("\n")}`);
    }
    return parts.join("\n\n").slice(0, 6000);
  }

  function buildRnsNoteContext() {
    const sets = getRealNumberSets();
    const active = sets[state.activeDiagramSet] || sets.natural;
    const parts = [
      `Interactive Real Number System Map (Currently focused set: ${active.label} [${active.symbol}])`,
      `Hierarchy: ${RNS_HIERARCHY[active.id] || RNS_HIERARCHY.real}`
    ];
    for (const key of ["natural", "whole", "integers", "rational", "irrational", "real"]) {
      const s = sets[key];
      if (!s) continue;
      parts.push(
        `${s.label} (${s.symbol}): ${s.definition} Examples: ${(s.examples || []).join(", ")}. Rule: ${s.rule} Trap: ${s.trap}`
      );
    }
    return parts.join("\n\n").slice(0, 6000);
  }

  function buildLevelNoteContext(stage, level) {
    if (!level) return "";
    const parts = [
      `Stage ${stage?.id || ""}: ${stage?.title || ""} | Level ${level.id}: ${level.title}`
    ];
    if (level.overview) parts.push(`Overview: ${level.overview}`);
    if (Array.isArray(level.shortSummary) && level.shortSummary.length) {
      parts.push(`Cheat Sheet:\n- ${level.shortSummary.join("\n- ")}`);
    }
    if (Array.isArray(level.masteryTargets) && level.masteryTargets.length) {
      parts.push(`Mastery Targets:\n- ${level.masteryTargets.join("\n- ")}`);
    }
    if (Array.isArray(level.topics) && level.topics.length) {
      parts.push(
        `Topics in this Level:\n${level.topics.map((t, i) => `${level.id}.${i + 1} ${t.title}: ${t.shortNote || t.summary || ""}`).join("\n")}`
      );
    }
    return parts.join("\n\n").slice(0, 6000);
  }

  function formatDoubtReplyHtml(rawText) {
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let listTag = "";

    const formatInline = (str) =>
      escapeHtml(str)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");

    const closeList = () => {
      if (listTag) {
        out.push(`</${listTag}>`);
        listTag = "";
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        closeList();
        continue;
      }
      const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
      const quoteMatch = line.match(/^>\s+(.+)$/);
      const ulMatch = line.match(/^(?:[-*•])\s+(.+)$/);
      const olMatch = line.match(/^\d+[.)]\s+(.+)$/);
      if (headingMatch) {
        closeList();
        out.push(`<p><strong>${formatInline(headingMatch[1])}</strong></p>`);
      } else if (quoteMatch) {
        closeList();
        out.push(`<blockquote class="num-doubt-excerpt">${formatInline(quoteMatch[1])}</blockquote>`);
      } else if (ulMatch) {
        if (listTag !== "ul") {
          closeList();
          listTag = "ul";
          out.push('<ul class="num-doubt-list">');
        }
        out.push(`<li>${formatInline(ulMatch[1])}</li>`);
      } else if (olMatch) {
        if (listTag !== "ol") {
          closeList();
          listTag = "ol";
          out.push('<ol class="num-doubt-list">');
        }
        out.push(`<li>${formatInline(olMatch[1])}</li>`);
      } else {
        closeList();
        out.push(`<p>${formatInline(line)}</p>`);
      }
    }
    closeList();
    return out.join("") || `<p>${escapeHtml(rawText)}</p>`;
  }

  function bindUiContainerEvents(targetEl) {
    if (!targetEl || boundContainers.has(targetEl)) return;
    boundContainers.add(targetEl);
    targetEl.addEventListener("click", handleActionClick);
    targetEl.addEventListener("change", handleRootChange);
    targetEl.addEventListener("input", handleRootInput);
    targetEl.addEventListener("mousedown", handleRootMousedown);
    targetEl.addEventListener("mouseover", handleRootPointerOver);
    targetEl.addEventListener("focusin", handleRootFocusIn);
    targetEl.addEventListener("keydown", handleRootKeydown);
  }

  function ensureFloatingPortal(fallbackContainer) {
    const bodyEl = typeof document !== "undefined" ? document.body : null;
    if (bodyEl && typeof bodyEl.appendChild === "function" && typeof document.createElement === "function") {
      if (!floatingPortal || !bodyEl.contains(floatingPortal)) {
        const existing = typeof document.getElementById === "function" ? document.getElementById("numFloatingPortal") : null;
        if (existing) {
          floatingPortal = existing;
        } else {
          const el = document.createElement("div");
          el.id = "numFloatingPortal";
          el.className = "num-floating-portal";
          bodyEl.appendChild(el);
          floatingPortal = el;
        }
      }
      bindUiContainerEvents(floatingPortal);
      return floatingPortal;
    }
    return fallbackContainer || mountedRoot;
  }

  function getDoubtPortalHost() {
    if (floatingPortal) return floatingPortal;
    return mountedRoot;
  }

  function syncVisibility() {
    const visible = isNumbersVisible();
    const portal = getDoubtPortalHost();
    if (portal && portal !== mountedRoot) {
      portal.hidden = !visible;
    }
    if (!visible) {
      hideSelectionPopover();
    }
  }

  function ensureHostStructure(container) {
    let workspaceHost = container.querySelector("[data-num-workspace]");
    if (!workspaceHost) {
      container.innerHTML = `<div class="num-workspace-host" data-num-workspace></div>`;
      workspaceHost = container.querySelector("[data-num-workspace]");
    }

    const portalRoot = ensureFloatingPortal(container);
    let doubtHost = portalRoot?.querySelector("[data-num-doubt]");
    let popoverEl = portalRoot?.querySelector("#numSelectionPopover");
    if (portalRoot && (!doubtHost || !popoverEl)) {
      const portalHtml = `
        <div class="num-doubt-host" data-num-doubt></div>
        <div id="numSelectionPopover" class="num-selection-popover" hidden>
          <button
            type="button"
            class="num-selection-ask-btn"
            data-num-action="ask-doubt-selection"
            aria-label="Ask AI about selection"
            title="Ask AI about selection"
          >💬 Ask AI about this</button>
        </div>
      `;
      if (portalRoot === container) {
        if (!doubtHost) {
          const dh = document.createElement("div");
          dh.className = "num-doubt-host";
          dh.setAttribute("data-num-doubt", "");
          container.appendChild(dh);
        }
        if (!popoverEl) {
          const pop = document.createElement("div");
          pop.id = "numSelectionPopover";
          pop.className = "num-selection-popover";
          pop.hidden = true;
          pop.innerHTML = `<button type="button" class="num-selection-ask-btn" data-num-action="ask-doubt-selection" aria-label="Ask AI about selection" title="Ask AI about selection">💬 Ask AI about this</button>`;
          container.appendChild(pop);
        }
      } else {
        portalRoot.innerHTML = portalHtml;
      }
      doubtHost = portalRoot.querySelector("[data-num-doubt]");
      popoverEl = portalRoot.querySelector("#numSelectionPopover");
    }
    syncVisibility();
    return { workspaceHost, doubtHost, popoverEl };
  }

  function syncDoubtSelectionHighlights() {
    if (!mountedRoot) return;
    const key = state.doubt.contextKey || "";
    mountedRoot.querySelectorAll("[data-doubt-id]").forEach((el) => {
      el.classList.toggle("is-doubt-selected", Boolean(key) && el.getAttribute("data-doubt-id") === key);
    });
  }

  function hideSelectionPopover() {
    pendingSelectionContext = null;
    const portalRoot = getDoubtPortalHost();
    const popoverEl = portalRoot?.querySelector("#numSelectionPopover") || mountedRoot?.querySelector("#numSelectionPopover");
    if (popoverEl) {
      popoverEl.hidden = true;
    }
  }

  function renderDoubtUi(options = {}) {
    if (!mountedRoot) return;
    const { doubtHost } = ensureHostStructure(mountedRoot);
    if (!doubtHost) return;

    const d = state.doubt;
    const hasAttached = Boolean(d.topicTitle || d.levelTitle || d.selectedText);
    const areaLabel = d.topicTitle || d.levelTitle || "";
    const excerptPreview =
      d.selectedText && d.selectedText.length > 180
        ? `${d.selectedText.slice(0, 177)}...`
        : d.selectedText;

    const messagesHtml = d.messages.length
      ? d.messages
          .map((msg) => {
            const roleCls = msg.role === "user" ? "is-user" : msg.isError ? "is-assistant is-error" : "is-assistant";
            const body = msg.role === "user" ? `<p>${formatMultiline(msg.content)}</p>` : formatDoubtReplyHtml(msg.content);
            const badge =
              msg.role === "assistant" && !msg.isError && msg.source
                ? `<span class="num-doubt-source">${escapeHtml(msg.source === "groq" ? "Groq GMAT Tutor" : "Notes Assistant")}</span>`
                : "";
            return `
              <div class="num-doubt-msg ${roleCls}">
                <div class="num-doubt-msg-meta">
                  <strong>${msg.role === "user" ? "You" : "Notes AI"}</strong>
                  ${badge}
                </div>
                <div class="num-doubt-msg-body">${body}</div>
              </div>
            `;
          })
          .join("")
      : `
        <div class="num-doubt-empty">
          <strong>Ask anything about Numbers</strong>
          <p>Click <em>💬 Ask Doubt</em> on any topic card, diagram, or level header—or highlight any sentence in your notes—then pick a quick prompt or ask your own question.</p>
        </div>
      `;

    const loadingHtml = d.loading
      ? `
        <div class="num-doubt-msg is-assistant is-loading" aria-live="polite">
          <div class="num-doubt-msg-meta"><strong>Notes AI</strong></div>
          <div class="num-doubt-msg-body"><p>Thinking through your notes...</p></div>
        </div>
      `
      : "";

    doubtHost.innerHTML = `
      <button
        type="button"
        class="num-doubt-fab ${d.open ? "is-drawer-open" : ""}"
        data-num-action="toggle-doubt-drawer"
        aria-expanded="${d.open ? "true" : "false"}"
        aria-controls="numDoubtDrawer"
      >
        <span>${d.open ? "✕ Close Notes AI" : "💬 Ask Notes AI"}</span>
        ${hasAttached && !d.open ? '<span class="num-doubt-fab-dot" aria-hidden="true"></span>' : ""}
      </button>

      <div
        class="num-doubt-backdrop ${d.open ? "is-open" : ""}"
        data-num-action="close-doubt-drawer"
        aria-hidden="${d.open ? "false" : "true"}"
      ></div>

      <aside
        id="numDoubtDrawer"
        class="num-doubt-drawer ${d.open ? "is-open" : ""}"
        role="dialog"
        aria-label="AI Notes Doubt Chat"
        aria-hidden="${d.open ? "false" : "true"}"
      >
        <div class="num-doubt-header">
          <div>
            <h3>💬 Notes AI Doubt Chat</h3>
            <p>GMAT Quant Tutor · Grounded in your selected note</p>
          </div>
          <div class="num-doubt-header-actions">
            ${
              d.messages.length
                ? `<button type="button" class="num-btn num-btn-sm" data-num-action="clear-doubt-chat">Clear chat</button>`
                : ""
            }
            <button
              type="button"
              class="num-doubt-close-btn"
              data-num-action="close-doubt-drawer"
              aria-label="Close AI Notes Doubt Chat"
            >&times;</button>
          </div>
        </div>

        <div class="num-doubt-context-bar">
          ${
            hasAttached
              ? `
              <div class="num-doubt-context-top">
                <span class="num-doubt-context-badge">📌 ${escapeHtml(areaLabel || "Selected Excerpt")}</span>
                <button
                  type="button"
                  class="num-doubt-clear-ctx"
                  data-num-action="clear-doubt-context"
                >Clear context</button>
              </div>
              ${
                excerptPreview
                  ? `<blockquote class="num-doubt-excerpt">“${escapeHtml(excerptPreview)}”</blockquote>`
                  : ""
              }
            `
              : `
              <div class="num-doubt-context-hint">
                💡 Tip: Click <strong>💬 Ask Doubt</strong> on a section or highlight text anywhere in the notes to attach exact context.
              </div>
            `
          }
        </div>

        <div class="num-doubt-starters" aria-label="Quick doubt prompts">
          ${DOUBT_STARTER_CHIPS.map(
            (chip) => `
            <button
              type="button"
              class="num-doubt-starter-chip"
              data-num-action="ask-doubt-starter"
              data-starter-prompt="${escapeHtml(chip)}"
              ${d.loading ? "disabled" : ""}
            >${escapeHtml(chip)}</button>
          `
          ).join("")}
        </div>

        <div class="num-doubt-messages" id="numDoubtMessages">
          ${messagesHtml}
          ${loadingHtml}
        </div>

        <div class="num-doubt-composer">
          <textarea
            id="numDoubtInput"
            class="num-doubt-input"
            rows="2"
            placeholder="Ask a doubt about this rule, example, or GMAT trap..."
            ${d.loading ? "disabled" : ""}
          >${escapeHtml(d.draft)}</textarea>
          <button
            type="button"
            class="num-btn num-btn-primary num-doubt-send-btn"
            data-num-action="send-doubt"
            ${d.loading ? "disabled" : ""}
          >${d.loading ? "Sending..." : "Send"}</button>
        </div>
      </aside>
    `;

    if (options.scrollMessages) {
      const msgBox = doubtHost.querySelector("#numDoubtMessages");
      if (msgBox) {
        msgBox.scrollTop = msgBox.scrollHeight;
      }
    }
    if (options.focusInput && d.open) {
      const inputEl = doubtHost.querySelector("#numDoubtInput");
      inputEl?.focus?.();
    }
  }

  function openDoubtWithContext(ctx, options = {}) {
    state.doubt.open = true;
    state.doubt.contextKey = ctx?.contextKey || "";
    state.doubt.topicId = ctx?.topicId || "";
    state.doubt.topicTitle = ctx?.topicTitle || "";
    state.doubt.levelTitle = ctx?.levelTitle || "";
    state.doubt.selectedText = ctx?.selectedText || "";
    state.doubt.noteContext = ctx?.noteContext || "";
    syncDoubtSelectionHighlights();
    renderDoubtUi({ focusInput: options.focusInput !== false, scrollMessages: true });
  }

  function clearDoubtContext() {
    state.doubt.contextKey = "";
    state.doubt.topicId = "";
    state.doubt.topicTitle = "";
    state.doubt.levelTitle = "";
    state.doubt.selectedText = "";
    state.doubt.noteContext = "";
    syncDoubtSelectionHighlights();
    renderDoubtUi({ focusInput: false });
  }

  async function sendDoubtQuestion(rawQuestion) {
    const questionText = String(rawQuestion ?? state.doubt.draft ?? "").trim();
    if (!questionText || state.doubt.loading) return;

    const d = state.doubt;
    const priorHistory = d.messages
      .filter((m) => !m.isError)
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    // Fall back to active level summary if user opened the drawer without choosing a specific card
    let fallbackLevelTitle = d.levelTitle;
    let fallbackNoteContext = d.noteContext;
    if (!fallbackNoteContext && !d.topicId && !d.selectedText) {
      const activeEntry = findLevelEntry(state.activeLevelId);
      if (activeEntry?.level) {
        fallbackLevelTitle = `Stage ${activeEntry.stage.id} · Level ${activeEntry.level.id}: ${activeEntry.level.title}`;
        fallbackNoteContext = buildLevelNoteContext(activeEntry.stage, activeEntry.level);
      }
    }

    d.messages.push({ role: "user", content: questionText });
    d.draft = "";
    d.loading = true;
    d.open = true;
    renderDoubtUi({ focusInput: false, scrollMessages: true });

    try {
      const authHeaders =
        typeof window.getAptitudeAuthHeaders === "function"
          ? window.getAptitudeAuthHeaders() || {}
          : {};
      const response = await fetch("/api/learning/doubt-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders
        },
        body: JSON.stringify({
          question: questionText,
          selectedText: d.selectedText || null,
          topicId: d.topicId || null,
          topicTitle: d.topicTitle || null,
          levelTitle: fallbackLevelTitle || null,
          noteContext: fallbackNoteContext || null,
          history: priorHistory
        })
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const errDetail = payload?.detail || payload?.error || `Request failed (${response.status})`;
        d.messages.push({
          role: "assistant",
          content: `Unable to get an AI response right now: ${errDetail}`,
          isError: true
        });
      } else {
        const reply = String(payload?.reply || payload?.answer || "").trim();
        d.messages.push({
          role: "assistant",
          content: reply || "No explanation was returned. Please try rephrasing your question.",
          source: payload?.source || ""
        });
      }
    } catch {
      d.messages.push({
        role: "assistant",
        content: "Could not reach the Notes AI tutor right now. Check your connection and try again.",
        isError: true
      });
    } finally {
      d.loading = false;
      renderDoubtUi({ focusInput: true, scrollMessages: true });
    }
  }

  function extractContextFromElement(targetEl) {
    if (!targetEl) return null;
    const rnsEl = targetEl.closest?.("[data-rns-card]");
    if (rnsEl) {
      return {
        contextKey: "rns-diagram",
        topicId: "l2-number-system",
        topicTitle: "Real Number System Map",
        levelTitle: "Stage 1 · Level 2: Types of Numbers",
        noteContext: buildRnsNoteContext()
      };
    }

    const topicEl = targetEl.closest?.("[data-topic-id]");
    if (topicEl) {
      const topicId = topicEl.getAttribute("data-topic-id");
      const entry = findTopicEntry(topicId);
      if (entry) {
        return {
          contextKey: `topic:${entry.topic.id}`,
          topicId: entry.topic.id,
          topicTitle: entry.topic.title,
          levelTitle: `Stage ${entry.stage.id} · Level ${entry.level.id}: ${entry.level.title}`,
          noteContext: buildTopicNoteContext(entry.topic, entry.level, entry.stage)
        };
      }
    }

    const levelEl = targetEl.closest?.("[data-level-overview-card]");
    if (levelEl) {
      const levelId = Number(levelEl.getAttribute("data-level-overview-card"));
      const entry = findLevelEntry(levelId);
      if (entry) {
        return {
          contextKey: `level:${entry.level.id}`,
          topicId: "",
          topicTitle: `Level ${entry.level.id} Overview: ${entry.level.title}`,
          levelTitle: `Stage ${entry.stage.id} · Level ${entry.level.id}: ${entry.level.title}`,
          noteContext: buildLevelNoteContext(entry.stage, entry.level)
        };
      }
    }

    const activeEntry = findLevelEntry(state.activeLevelId);
    if (activeEntry?.level) {
      return {
        contextKey: "",
        topicId: "",
        topicTitle: `Level ${activeEntry.level.id}: ${activeEntry.level.title}`,
        levelTitle: `Stage ${activeEntry.stage.id} · Level ${activeEntry.level.id}: ${activeEntry.level.title}`,
        noteContext: buildLevelNoteContext(activeEntry.stage, activeEntry.level)
      };
    }
    return null;
  }

  function handleSelectionChange(event) {
    if (!mountedRoot || !isNumbersVisible()) {
      hideSelectionPopover();
      return;
    }
    if (
      event?.target?.closest?.("#numDoubtDrawer") ||
      event?.target?.closest?.("#numSelectionPopover") ||
      event?.target?.closest?.(".num-doubt-fab")
    ) {
      return;
    }

    const sel = typeof window.getSelection === "function" ? window.getSelection() : null;
    const selectedText = String(sel?.toString?.() || "").trim();
    if (!sel || sel.isCollapsed || selectedText.length < 2) {
      hideSelectionPopover();
      return;
    }

    const workspaceHost = mountedRoot.querySelector("[data-num-workspace]");
    const anchorNode = sel.anchorNode;
    const focusNode = sel.focusNode;
    const anchorEl = anchorNode?.nodeType === 1 ? anchorNode : anchorNode?.parentElement;
    const focusEl = focusNode?.nodeType === 1 ? focusNode : focusNode?.parentElement;
    const insideWorkspace =
      workspaceHost &&
      ((anchorEl && workspaceHost.contains(anchorEl)) || (focusEl && workspaceHost.contains(focusEl)));
    if (!insideWorkspace) {
      hideSelectionPopover();
      return;
    }
    const refEl = anchorEl && workspaceHost.contains(anchorEl) ? anchorEl : focusEl;
    if (refEl?.closest?.("input, textarea, select")) {
      hideSelectionPopover();
      return;
    }

    const baseCtx = extractContextFromElement(refEl) || {};
    pendingSelectionContext = {
      ...baseCtx,
      selectedText
    };

    const portalRoot = getDoubtPortalHost();
    const popoverEl = portalRoot?.querySelector("#numSelectionPopover") || mountedRoot.querySelector("#numSelectionPopover");
    if (!popoverEl) return;

    let top = 84;
    let left = 24;
    try {
      const range = sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
      const rect = range?.getBoundingClientRect?.();
      if (rect && (rect.width > 0 || rect.height > 0)) {
        const winW = window.innerWidth || 1024;
        top = Math.round(rect.top - 48);
        if (top < 12) top = Math.round(rect.bottom + 8);
        left = Math.min(Math.max(12, Math.round(rect.left + rect.width / 2 - 96)), Math.max(12, winW - 210));
      }
    } catch {
      // Safe fallback positioning if range bounds are unavailable
    }

    popoverEl.style.top = `${top}px`;
    popoverEl.style.left = `${left}px`;
    popoverEl.hidden = false;
  }

  function renderWorkspace() {
    if (!mountedRoot) return;
    const { workspaceHost } = ensureHostStructure(mountedRoot);
    if (!workspaceHost) return;
    hideSelectionPopover();
    workspaceHost.innerHTML = renderShell();
    syncDoubtSelectionHighlights();
  }

  function render() {
    if (!mountedRoot) return;
    renderWorkspace();
    const { doubtHost } = ensureHostStructure(mountedRoot);
    if (doubtHost && !doubtHost.querySelector("#numDoubtDrawer")) {
      renderDoubtUi();
    }
    syncVisibility();
  }

  function navigateToTopic(targetTopicId, levelHint) {
    if (!mountedRoot) {
      const fallbackTarget = resolveContainer();
      if (fallbackTarget) {
        window.NumbersApp.init(fallbackTarget);
      }
    }
    if (!mountedRoot) return false;

    const cleanId = normalizeTopicId(targetTopicId);
    const topicMatch = findTopicEntry(cleanId);
    if (topicMatch) {
      state.activeLevelId = Number(topicMatch.level.id);
    } else if (levelHint) {
      const hintEntry = findLevelEntry(Number(levelHint));
      if (hintEntry?.level) {
        state.activeLevelId = Number(hintEntry.level.id);
      }
    }

    state.activeTab = "study";
    if (cleanId) {
      state.expandedTopics[cleanId] = true;
      state.highlightedTopicId = cleanId;
    }

    if (highlightTimerId !== null) {
      window.clearTimeout(highlightTimerId);
      highlightTimerId = null;
    }

    savePersistedState();
    renderWorkspace();

    const escapedId = typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(cleanId) : cleanId;
    const targetCard = cleanId ? mountedRoot.querySelector(`#note-${escapedId}`) : null;
    const fallbackHeader = mountedRoot.querySelector(".num-level-header");
    (targetCard || fallbackHeader)?.scrollIntoView?.({ behavior: "smooth", block: "start" });

    if (cleanId && targetCard) {
      highlightTimerId = window.setTimeout(() => {
        highlightTimerId = null;
        if (state.highlightedTopicId === cleanId) {
          state.highlightedTopicId = "";
        }
        const liveCard = mountedRoot?.querySelector(`#note-${escapedId}`);
        liveCard?.classList?.remove("is-learn-highlighted");
      }, 3200);
    }
    return Boolean(topicMatch || targetCard);
  }

  /* ========================================================================
     Event Handling (Delegated once per root container)
     ======================================================================== */

  function handleActionClick(event) {
    const rnsTarget = event.target.closest("[data-rns-set]");
    if (rnsTarget && !event.target.closest("[data-num-action]")) {
      const setKey = rnsTarget.getAttribute("data-rns-set");
      if (setKey) {
        updateDiagramSelection(mountedRoot, setKey);
      }
      return;
    }

    const btn = event.target.closest("[data-num-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-num-action");

    switch (action) {
      case "refresh": {
        render();
        break;
      }

      case "switch-tab": {
        const tab = btn.getAttribute("data-tab");
        if (tab === "study" || tab === "diagram" || tab === "practice") {
          state.activeTab = tab;
          if (tab !== "practice" && state.quiz.phase !== "active") {
            stopQuizTimer();
          }
          savePersistedState();
          renderWorkspace();
        }
        break;
      }

      case "select-level": {
        const levelId = Number(btn.getAttribute("data-level-id"));
        const hasLevel = getAllLevels().some((entry) => Number(entry.level?.id) === levelId);
        if (levelId >= 1 && hasLevel) {
          state.activeLevelId = levelId;
          state.activeTab = "study";
          savePersistedState();
          renderWorkspace();
          mountedRoot?.scrollIntoView?.({ behavior: "smooth", block: "start" });
        }
        break;
      }

      case "jump-topic": {
        const topicId = btn.getAttribute("data-topic-id");
        if (topicId) {
          navigateToTopic(topicId, state.activeLevelId);
        }
        break;
      }

      case "jump-level-topic": {
        const levelId = Number(btn.getAttribute("data-level-id")) || 2;
        const topicId = btn.getAttribute("data-topic-id") || "";
        if (topicId) {
          navigateToTopic(topicId, levelId);
        } else {
          state.activeTab = "study";
          state.activeLevelId = levelId;
          savePersistedState();
          renderWorkspace();
        }
        break;
      }

      case "learn-it": {
        const topicId = btn.getAttribute("data-topic-id") || "";
        const levelId = btn.getAttribute("data-level-id") || "";
        if (state.activeTab === "practice" && (state.quiz.phase === "active" || state.quiz.phase === "summary")) {
          const curQ = state.quiz.questions[state.quiz.currentIndex];
          state.quizReturnContext = {
            phase: state.quiz.phase,
            topicTag: curQ?.topicTag || ""
          };
        }
        navigateToTopic(topicId, levelId);
        break;
      }

      case "return-to-quiz": {
        state.quizReturnContext = null;
        state.activeTab = "practice";
        savePersistedState();
        renderWorkspace();
        break;
      }

      case "dismiss-quiz-return": {
        state.quizReturnContext = null;
        renderWorkspace();
        break;
      }

      case "toggle-doubt-drawer": {
        state.doubt.open = !state.doubt.open;
        renderDoubtUi({ focusInput: state.doubt.open, scrollMessages: state.doubt.open });
        break;
      }

      case "close-doubt-drawer": {
        state.doubt.open = false;
        renderDoubtUi({ focusInput: false });
        break;
      }

      case "clear-doubt-context": {
        clearDoubtContext();
        break;
      }

      case "clear-doubt-chat": {
        state.doubt.messages = [];
        renderDoubtUi({ focusInput: true });
        break;
      }

      case "ask-doubt-topic": {
        const topicId = btn.getAttribute("data-topic-id") || "";
        const entry = findTopicEntry(topicId);
        if (entry) {
          openDoubtWithContext({
            contextKey: `topic:${entry.topic.id}`,
            topicId: entry.topic.id,
            topicTitle: entry.topic.title,
            levelTitle: `Stage ${entry.stage.id} · Level ${entry.level.id}: ${entry.level.title}`,
            selectedText: "",
            noteContext: buildTopicNoteContext(entry.topic, entry.level, entry.stage)
          });
        }
        break;
      }

      case "ask-doubt-rns": {
        openDoubtWithContext({
          contextKey: "rns-diagram",
          topicId: "l2-number-system",
          topicTitle: "Real Number System Map",
          levelTitle: "Stage 1 · Level 2: Types of Numbers",
          selectedText: "",
          noteContext: buildRnsNoteContext()
        });
        break;
      }

      case "ask-doubt-level": {
        const levelId = Number(btn.getAttribute("data-level-id")) || state.activeLevelId;
        const entry = findLevelEntry(levelId);
        if (entry?.level) {
          openDoubtWithContext({
            contextKey: `level:${entry.level.id}`,
            topicId: "",
            topicTitle: `Level ${entry.level.id} Overview: ${entry.level.title}`,
            levelTitle: `Stage ${entry.stage.id} · Level ${entry.level.id}: ${entry.level.title}`,
            selectedText: "",
            noteContext: buildLevelNoteContext(entry.stage, entry.level)
          });
        }
        break;
      }

      case "ask-doubt-selection": {
        const ctx = pendingSelectionContext;
        hideSelectionPopover();
        if (ctx && ctx.selectedText) {
          openDoubtWithContext(ctx);
        } else {
          const sel = typeof window.getSelection === "function" ? window.getSelection() : null;
          const fallbackText = String(sel?.toString?.() || "").trim();
          if (fallbackText) {
            const anchorEl = sel.anchorNode?.nodeType === 1 ? sel.anchorNode : sel.anchorNode?.parentElement;
            const base = extractContextFromElement(anchorEl) || {};
            openDoubtWithContext({ ...base, selectedText: fallbackText });
          }
        }
        break;
      }

      case "ask-doubt-starter": {
        const starter = btn.getAttribute("data-starter-prompt") || "";
        if (starter) {
          void sendDoubtQuestion(starter);
        }
        break;
      }

      case "send-doubt": {
        const portalRoot = getDoubtPortalHost();
        const inputEl = portalRoot?.querySelector("#numDoubtInput") || mountedRoot?.querySelector("#numDoubtInput");
        const val = inputEl ? inputEl.value : state.doubt.draft;
        void sendDoubtQuestion(val);
        break;
      }

      case "set-global-mode": {
        const mode = btn.getAttribute("data-mode");
        if (mode === "full" || mode === "short") {
          state.globalStudyMode = mode;
          state.levelStudyModes = {};
          state.peekFullTopics = {};
          savePersistedState();
          renderWorkspace();
        }
        break;
      }

      case "set-level-mode": {
        const levelId = btn.getAttribute("data-level-id");
        const mode = btn.getAttribute("data-mode");
        if (levelId && (mode === "full" || mode === "short")) {
          state.levelStudyModes[String(levelId)] = mode;
          state.peekFullTopics = {};
          savePersistedState();
          renderWorkspace();
        }
        break;
      }

      case "toggle-topic": {
        const topicId = btn.getAttribute("data-topic-id");
        if (topicId) {
          if (state.expandedTopics[topicId]) {
            delete state.expandedTopics[topicId];
          } else {
            state.expandedTopics[topicId] = true;
          }
          renderWorkspace();
        }
        break;
      }

      case "expand-all": {
        const entry = findLevelEntry(btn.getAttribute("data-level-id"));
        if (entry?.level?.topics) {
          entry.level.topics.forEach((t) => {
            state.expandedTopics[t.id] = true;
          });
          renderWorkspace();
        }
        break;
      }

      case "collapse-all": {
        const entry = findLevelEntry(btn.getAttribute("data-level-id"));
        if (entry?.level?.topics) {
          entry.level.topics.forEach((t) => delete state.expandedTopics[t.id]);
          renderWorkspace();
        }
        break;
      }

      case "peek-full-topic": {
        const topicId = btn.getAttribute("data-topic-id");
        if (topicId) {
          state.peekFullTopics[topicId] = true;
          renderWorkspace();
        }
        break;
      }

      case "unpeek-full-topic": {
        const topicId = btn.getAttribute("data-topic-id");
        if (topicId) {
          delete state.peekFullTopics[topicId];
          renderWorkspace();
        }
        break;
      }

      case "toggle-drill": {
        const topicId = btn.getAttribute("data-topic-id");
        if (topicId) {
          state.expandedDrills[topicId] = !state.expandedDrills[topicId];
          renderWorkspace();
        }
        break;
      }

      case "refresh-topic-drill": {
        const topicId = btn.getAttribute("data-topic-id");
        if (topicId) {
          Object.keys(state.drillAnswers).forEach((k) => {
            if (k.startsWith(`${topicId}::`)) delete state.drillAnswers[k];
          });
          delete state.topicDynamicPools[topicId];
          state.expandedDrills[topicId] = true;
          renderWorkspace();
        }
        break;
      }

      case "reset-topic-drill": {
        const topicId = btn.getAttribute("data-topic-id");
        if (topicId) {
          Object.keys(state.drillAnswers).forEach((k) => {
            if (k.startsWith(`${topicId}::`)) delete state.drillAnswers[k];
          });
          renderWorkspace();
        }
        break;
      }

      case "drill-select": {
        const scopeKey = btn.getAttribute("data-scope-key");
        const optIdx = Number(btn.getAttribute("data-option-idx"));
        if (scopeKey && !Number.isNaN(optIdx)) {
          const prev = state.drillAnswers[scopeKey] || { selectedIdx: null, revealed: false, eliminated: [] };
          if (prev.selectedIdx === null && !prev.revealed) {
            state.drillAnswers[scopeKey] = { ...prev, selectedIdx: optIdx };
            renderWorkspace();
          }
        }
        break;
      }

      case "drill-eliminate": {
        const scopeKey = btn.getAttribute("data-scope-key");
        const optIdx = Number(btn.getAttribute("data-option-idx"));
        if (scopeKey && !Number.isNaN(optIdx)) {
          const prev = state.drillAnswers[scopeKey] || { selectedIdx: null, revealed: false, eliminated: [] };
          if (prev.selectedIdx === null && !prev.revealed) {
            const elim = new Set(prev.eliminated || []);
            if (elim.has(optIdx)) elim.delete(optIdx);
            else elim.add(optIdx);
            state.drillAnswers[scopeKey] = { ...prev, eliminated: Array.from(elim) };
            renderWorkspace();
          }
        }
        break;
      }

      case "drill-reveal": {
        const scopeKey = btn.getAttribute("data-scope-key");
        if (scopeKey) {
          const prev = state.drillAnswers[scopeKey] || { selectedIdx: null, revealed: false, eliminated: [] };
          state.drillAnswers[scopeKey] = { ...prev, revealed: true };
          renderWorkspace();
        }
        break;
      }

      case "practice-level": {
        const levelId = String(btn.getAttribute("data-level-id") || "all");
        state.quizFilters = {
          stage: "all",
          level: levelId,
          questionType: "all",
          difficulty: "all",
          count: "10",
          topicId: ""
        };
        state.quiz.phase = "setup";
        state.activeTab = "practice";
        savePersistedState();
        renderWorkspace();
        break;
      }

      case "practice-topic": {
        const topicId = btn.getAttribute("data-topic-id") || "";
        const levelId = String(btn.getAttribute("data-level-id") || "all");
        state.quizFilters = {
          stage: "all",
          level: levelId,
          questionType: "all",
          difficulty: "all",
          count: "all",
          topicId
        };
        state.activeTab = "practice";
        savePersistedState();
        startQuizSession();
        break;
      }

      case "practice-cl": {
        state.quizFilters = {
          stage: "1",
          level: "2",
          questionType: "CL",
          difficulty: "all",
          count: "10",
          topicId: ""
        };
        state.quiz.phase = "setup";
        state.activeTab = "practice";
        savePersistedState();
        renderWorkspace();
        break;
      }

      case "clear-topic-filter": {
        state.quizFilters.topicId = "";
        renderWorkspace();
        break;
      }

      case "reset-quiz-filters": {
        state.quizFilters = {
          stage: "all",
          level: "all",
          questionType: "all",
          difficulty: "all",
          count: "10",
          topicId: ""
        };
        renderWorkspace();
        break;
      }

      case "apply-preset": {
        const preset = btn.getAttribute("data-preset");
        if (preset === "warmup") {
          state.quizFilters = { stage: "all", level: "all", questionType: "all", difficulty: "Foundation", count: "10", topicId: "" };
        } else if (preset === "600") {
          state.quizFilters = { stage: "all", level: "all", questionType: "all", difficulty: "600-Level", count: "10", topicId: "" };
        } else if (preset === "700") {
          state.quizFilters = { stage: "all", level: "all", questionType: "all", difficulty: "700+ Trap", count: "10", topicId: "" };
        } else if (preset === "ds") {
          state.quizFilters = { stage: "all", level: "all", questionType: "DS", difficulty: "all", count: "10", topicId: "" };
        } else if (preset === "divisibility") {
          state.quizFilters = { stage: "2", level: "5", questionType: "all", difficulty: "all", count: "10", topicId: "" };
        }
        renderWorkspace();
        break;
      }

      case "set-quiz-filter": {
        const key = btn.getAttribute("data-filter-key");
        const val = btn.getAttribute("data-filter-value");
        if (key && val !== null) {
          state.quizFilters[key] = val;
          if (key === "stage" && val === "1" && ["4", "5", "6"].includes(state.quizFilters.level)) {
            state.quizFilters.level = "all";
          } else if (key === "stage" && val === "2" && ["1", "2", "3"].includes(state.quizFilters.level)) {
            state.quizFilters.level = "all";
          } else if (key === "level" && val !== "all") {
            const num = Number(val);
            if (num <= 3 && state.quizFilters.stage === "2") state.quizFilters.stage = "all";
            if (num >= 4 && state.quizFilters.stage === "1") state.quizFilters.stage = "all";
          }
          renderWorkspace();
        }
        break;
      }

      case "start-quiz": {
        startQuizSession();
        break;
      }

      case "quiz-select": {
        const optIdx = Number(btn.getAttribute("data-option-idx"));
        const idx = state.quiz.currentIndex;
        const q = state.quiz.questions[idx];
        const ans = state.quiz.answers[idx];
        if (!q || !ans || ans.selectedIdx !== null || ans.revealed || Number.isNaN(optIdx)) return;

        finalizeQuestionTiming(idx);
        const isCorrect = Number(optIdx) === Number(q.correctAnswer);
        ans.selectedIdx = optIdx;
        ans.isCorrect = isCorrect;
        if (isCorrect) {
          state.quiz.streak += 1;
          if (state.quiz.streak > state.quiz.bestStreak) state.quiz.bestStreak = state.quiz.streak;
          if (state.quiz.adaptiveMode) {
            state.quiz.tierStreak += 1;
            if (state.quiz.tierStreak >= 2 && state.quiz.currentTier < 2) {
              state.quiz.currentTier += 1;
              state.quiz.tierStreak = 0;
            }
          }
        } else {
          state.quiz.streak = 0;
          if (state.quiz.adaptiveMode) {
            state.quiz.tierStreak = 0;
            if (state.quiz.currentTier > 0) {
              state.quiz.currentTier -= 1;
            }
          }
        }
        renderWorkspace();
        break;
      }

      case "quiz-eliminate": {
        const optIdx = Number(btn.getAttribute("data-option-idx"));
        const idx = state.quiz.currentIndex;
        const ans = state.quiz.answers[idx];
        if (!ans || ans.selectedIdx !== null || ans.revealed || Number.isNaN(optIdx)) return;
        const elim = new Set(ans.eliminated || []);
        if (elim.has(optIdx)) elim.delete(optIdx);
        else elim.add(optIdx);
        ans.eliminated = Array.from(elim);
        renderWorkspace();
        break;
      }

      case "quiz-reveal": {
        const idx = state.quiz.currentIndex;
        const ans = state.quiz.answers[idx];
        if (!ans || ans.selectedIdx !== null || ans.revealed) return;
        finalizeQuestionTiming(idx);
        ans.revealed = true;
        ans.isCorrect = false;
        state.quiz.streak = 0;
        if (state.quiz.adaptiveMode) {
          state.quiz.tierStreak = 0;
          if (state.quiz.currentTier > 0) {
            state.quiz.currentTier -= 1;
          }
        }
        renderWorkspace();
        break;
      }

      case "quiz-next": {
        if (state.quiz.currentIndex < state.quiz.questions.length - 1) {
          state.quiz.currentIndex += 1;
          state.quiz.questionStartedAt = Date.now();
          renderWorkspace();
        } else if (state.quiz.adaptiveMode && state.quiz.questions.length < state.quiz.plannedTotal) {
          const nextQ = pickNextAdaptiveQuestion(state.quiz);
          if (nextQ) {
            state.quiz.questions.push(nextQ);
            state.quiz.answers.push(createBlankQuizAnswer());
            state.quiz.currentIndex += 1;
            state.quiz.questionStartedAt = Date.now();
            renderWorkspace();
          }
        }
        break;
      }

      case "quiz-prev": {
        if (state.quiz.currentIndex > 0) {
          state.quiz.currentIndex -= 1;
          state.quiz.questionStartedAt = Date.now();
          renderWorkspace();
        }
        break;
      }

      case "quiz-finish": {
        finalizeQuestionTiming(state.quiz.currentIndex);
        state.quiz.totalElapsedSec = Math.floor((Date.now() - state.quiz.startedAt) / 1000);
        stopQuizTimer();
        state.quiz.phase = "summary";
        renderWorkspace();
        break;
      }

      case "quiz-retry-missed": {
        const missed = state.quiz.questions.filter((_, i) => state.quiz.answers[i]?.isCorrect !== true);
        if (missed.length) {
          startQuizSession(missed);
        }
        break;
      }

      case "quiz-back-setup": {
        stopQuizTimer();
        state.quiz.phase = "setup";
        renderWorkspace();
        break;
      }

      case "set-review-filter": {
        const f = btn.getAttribute("data-filter");
        if (f === "all" || f === "missed" || f === "correct") {
          state.quiz.reviewFilter = f;
          renderWorkspace();
        }
        break;
      }

      default:
        break;
    }
  }

  function handleRootChange(event) {
    const input = event.target;
    if (!input || input.getAttribute("data-num-action") !== "toggle-mastery") return;
    const key = input.getAttribute("data-mastery-key");
    const levelId = Number(input.getAttribute("data-level-id"));
    if (!key) return;

    if (input.checked) state.masteryChecked[key] = true;
    else delete state.masteryChecked[key];
    savePersistedState();

    // Surgical DOM update so focus and scroll never jump
    const label = input.closest(".num-mastery-item");
    label?.classList.toggle("is-checked", Boolean(input.checked));

    const entry = findLevelEntry(levelId);
    if (entry?.level && mountedRoot) {
      const m = getMasteryStatsForLevel(entry.level);
      const pct = m.total ? Math.round((m.checked / m.total) * 100) : 0;
      const countEl = mountedRoot.querySelector(`[data-mastery-count="${levelId}"]`);
      const fillEl = mountedRoot.querySelector(`[data-mastery-fill="${levelId}"]`);
      if (countEl) countEl.textContent = `${m.checked} / ${m.total} Mastered (${pct}%)`;
      if (fillEl) fillEl.style.width = `${pct}%`;

      const navBtn = mountedRoot.querySelector(`.num-level-nav-btn[data-level-id="${levelId}"] .num-level-nav-meta`);
      if (navBtn) {
        const tCount = Array.isArray(entry.level.topics) ? entry.level.topics.length : 0;
        navBtn.textContent = `${m.checked}/${m.total} targets · ${tCount} topics`;
      }
    }

    const overall = getOverallMasteryStats();
    const overallEl = mountedRoot?.querySelector("[data-overall-mastery]");
    if (overallEl) overallEl.textContent = `${overall.checked}/${overall.total}`;
  }

  function handleRootInput(event) {
    if (event.target?.id === "numDoubtInput") {
      state.doubt.draft = event.target.value;
    }
  }

  function handleRootMousedown(event) {
    if (event.target?.closest?.("#numSelectionPopover")) {
      // Preserve browser text selection until click handler captures it
      event.preventDefault();
    }
  }

  function handleRootPointerOver(event) {
    const rnsTarget = event.target.closest("[data-rns-set]");
    if (!rnsTarget || !mountedRoot) return;
    // Only hover-preview on SVG regions (keep chips click/focus driven so hover feels crisp on diagram)
    if (!rnsTarget.classList.contains("num-rns-region")) return;
    const setKey = rnsTarget.getAttribute("data-rns-set");
    if (setKey && setKey !== state.activeDiagramSet) {
      updateDiagramSelection(mountedRoot, setKey);
    }
  }

  function handleRootFocusIn(event) {
    const rnsTarget = event.target.closest(".num-rns-region[data-rns-set]");
    if (!rnsTarget || !mountedRoot) return;
    const setKey = rnsTarget.getAttribute("data-rns-set");
    if (setKey && setKey !== state.activeDiagramSet) {
      updateDiagramSelection(mountedRoot, setKey);
    }
  }

  function handleRootKeydown(event) {
    if (event.target?.id === "numDoubtInput") {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        void sendDoubtQuestion(event.target.value);
        return;
      }
    }

    if (event.key === "Escape" && state.doubt.open && event.target?.closest?.("#numDoubtDrawer")) {
      event.preventDefault();
      state.doubt.open = false;
      renderDoubtUi({ focusInput: false });
      return;
    }

    const rnsTarget = event.target.closest(".num-rns-region[data-rns-set]");
    if (rnsTarget && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      const setKey = rnsTarget.getAttribute("data-rns-set");
      if (setKey) updateDiagramSelection(mountedRoot, setKey);
    }
  }

  function isNumbersVisible() {
    if (!mountedRoot || !document.body.contains(mountedRoot)) return false;
    if (mountedRoot.hidden) return false;
    const screen = mountedRoot.closest(".screen");
    if (screen) return screen.classList.contains("is-active");
    return true;
  }

  function bindGlobalKeydown() {
    if (globalKeydownBound) return;
    globalKeydownBound = true;
    document.addEventListener("mouseup", handleSelectionChange);
    document.addEventListener("keyup", handleSelectionChange);
    document.addEventListener("selectionchange", () => {
      if (!isNumbersVisible()) return;
      if (selectionChangeTimerId) window.clearTimeout?.(selectionChangeTimerId);
      if (typeof window.setTimeout === "function") {
        selectionChangeTimerId = window.setTimeout(() => {
          selectionChangeTimerId = null;
          handleSelectionChange();
        }, 60);
      } else {
        handleSelectionChange();
      }
    });
    if (typeof window.addEventListener === "function") {
      window.addEventListener("scroll", () => {
        if (pendingSelectionContext) {
          hideSelectionPopover();
        }
      }, { passive: true });
    }
    document.addEventListener("keydown", (event) => {
      if (!isNumbersVisible()) return;
      if (event.key === "Escape") {
        hideSelectionPopover();
      }
      if (state.activeTab !== "practice" || state.quiz.phase !== "active") return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const idx = state.quiz.currentIndex;
      const q = state.quiz.questions[idx];
      const ans = state.quiz.answers[idx];
      if (!q || !ans) return;

      const isResolved = ans.selectedIdx !== null || ans.revealed;
      if (!isResolved) {
        let optIdx = -1;
        if (["1", "2", "3", "4", "5"].includes(event.key)) {
          optIdx = Number(event.key) - 1;
        } else if (["a", "b", "c", "d", "e"].includes(event.key.toLowerCase())) {
          optIdx = event.key.toLowerCase().charCodeAt(0) - 97;
        }
        if (optIdx >= 0 && optIdx < (q.options?.length || 0)) {
          event.preventDefault();
          finalizeQuestionTiming(idx);
          const isCorrect = optIdx === Number(q.correctAnswer);
          ans.selectedIdx = optIdx;
          ans.isCorrect = isCorrect;
          if (isCorrect) {
            state.quiz.streak += 1;
            if (state.quiz.streak > state.quiz.bestStreak) state.quiz.bestStreak = state.quiz.streak;
          } else {
            state.quiz.streak = 0;
          }
          renderWorkspace();
        }
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        if (idx < state.quiz.questions.length - 1) {
          state.quiz.currentIndex += 1;
          state.quiz.questionStartedAt = Date.now();
          renderWorkspace();
        } else {
          finalizeQuestionTiming(idx);
          state.quiz.totalElapsedSec = Math.floor((Date.now() - state.quiz.startedAt) / 1000);
          stopQuizTimer();
          state.quiz.phase = "summary";
          renderWorkspace();
        }
      }
    });
  }

  function resolveContainer(target) {
    if (target && typeof target === "object" && target.nodeType === 1) return target;
    if (typeof target === "string" && target.trim()) {
      const found = document.querySelector(target.trim());
      if (found) return found;
    }
    return document.getElementById("numbersStandaloneRoot") || document.getElementById("numbersScreenContent");
  }

  /* ========================================================================
     Public API
     ======================================================================== */

  loadPersistedState();

  window.NumbersApp = {
    init(target) {
      const container = resolveContainer(target);
      if (!container) return null;

      const isNewContainer = mountedRoot !== container;
      mountedRoot = container;

      bindUiContainerEvents(container);
      bindGlobalKeydown();

      const portalRoot = getDoubtPortalHost();

      // Re-render on first mount, new container, or when data arrived since last render
      if (
        isNewContainer ||
        !container.querySelector(".num-shell") ||
        !(portalRoot?.querySelector("#numDoubtDrawer") || container.querySelector("#numDoubtDrawer")) ||
        (getData() && container.querySelector(".num-empty-state"))
      ) {
        render();
        renderDoubtUi();
      }
      syncVisibility();
      return window.NumbersApp;
    },
    refresh() {
      if (mountedRoot) {
        renderWorkspace();
        renderDoubtUi();
        syncVisibility();
      }
    },
    syncVisibility() {
      syncVisibility();
    },
    navigateToTopic(targetTopicId, levelHint) {
      return navigateToTopic(targetTopicId, levelHint);
    }
  };
})();
