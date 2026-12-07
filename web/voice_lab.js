(function () {
  const STORAGE_KEY = "aptitude_voice_lab_v1";

  const LANGUAGES = {
    "en-IN": { sttLang: "en", bcp47: "en-IN", label: "English (India)", promptHint: "Indian English accent, names, and numbers.", llmInstruction: "Respond in clear, natural English." },
    en: { sttLang: "en", bcp47: "en-US", label: "English (Global)", promptHint: "", llmInstruction: "Respond in clear, natural English." },
    hi: { sttLang: "hi", bcp47: "hi-IN", label: "Hindi (हिन्दी)", promptHint: "Conversational Hindi.", llmInstruction: "Respond naturally in conversational Hindi." },
    hinglish: { sttLang: null, bcp47: "hi-IN", label: "Hinglish", promptHint: "Natural Hinglish mixing Hindi and English.", llmInstruction: "Respond naturally in conversational Hinglish." },
    ta: { sttLang: "ta", bcp47: "ta-IN", label: "Tamil (தமிழ்)", promptHint: "Conversational Tamil.", llmInstruction: "Respond naturally in Tamil." },
    te: { sttLang: "te", bcp47: "te-IN", label: "Telugu (తెలుగు)", promptHint: "Conversational Telugu.", llmInstruction: "Respond naturally in Telugu." },
    mr: { sttLang: "mr", bcp47: "mr-IN", label: "Marathi (मराठी)", promptHint: "Conversational Marathi.", llmInstruction: "Respond naturally in Marathi." },
    bn: { sttLang: "bn", bcp47: "bn-IN", label: "Bengali (বাংলা)", promptHint: "Conversational Bengali.", llmInstruction: "Respond naturally in Bengali." },
    gu: { sttLang: "gu", bcp47: "gu-IN", label: "Gujarati (ગુજરાતી)", promptHint: "Conversational Gujarati.", llmInstruction: "Respond naturally in Gujarati." },
    kn: { sttLang: "kn", bcp47: "kn-IN", label: "Kannada (ಕನ್ನಡ)", promptHint: "Conversational Kannada.", llmInstruction: "Respond naturally in Kannada." },
    ml: { sttLang: "ml", bcp47: "ml-IN", label: "Malayalam (മലയാളം)", promptHint: "Conversational Malayalam.", llmInstruction: "Respond naturally in Malayalam." },
    pa: { sttLang: "pa", bcp47: "pa-IN", label: "Punjabi (ਪੰਜਾਬੀ)", promptHint: "Conversational Punjabi.", llmInstruction: "Respond naturally in Punjabi." },
    ur: { sttLang: "ur", bcp47: "ur-IN", label: "Urdu (اردو)", promptHint: "Conversational Urdu.", llmInstruction: "Respond naturally in Urdu." },
    auto: { sttLang: null, bcp47: "en-IN", label: "Auto-Detect", promptHint: "English and Indian languages.", llmInstruction: "Reply in the same language the user just spoke." },
  };

  const SAMPLE_QUIZZES = {
    math: [
      { id: 1, subject: "math", question: "What is 15% of 200?", expectedAnswer: "30", hint: "Find 10% of 200 first, then add half of that." },
      { id: 2, subject: "math", question: "Solve for x: 3x + 7 = 22", expectedAnswer: "5", hint: "Subtract 7 from 22 first, then divide by 3." },
      { id: 3, subject: "math", question: "What is the area of a rectangle with length 12 and width 5?", expectedAnswer: "60", hint: "Multiply length by width." },
      { id: 4, subject: "math", question: "What is 3/4 as a decimal?", expectedAnswer: "0.75", hint: "Divide 3 by 4." },
      { id: 5, subject: "math", question: "If a train travels 60 km in 45 minutes, what is its speed in km per hour?", expectedAnswer: "80", hint: "45 minutes is 0.75 hours; divide 60 by 0.75." },
    ],
    english: [
      { id: 1, subject: "english", question: "Fix the tense mistake: He go to the office yesterday.", expectedAnswer: "He went to the office yesterday.", hint: "Use the past tense of go." },
      { id: 2, subject: "english", question: "Fix the subject-verb agreement: The team of engineers are ready.", expectedAnswer: "The team of engineers is ready.", hint: "The subject is singular (team)." },
      { id: 3, subject: "english", question: "Fix the verb form: I look forward to meet you tomorrow.", expectedAnswer: "I look forward to meeting you tomorrow.", hint: "Use -ing after look forward to." },
      { id: 4, subject: "english", question: "Upgrade to natural corporate English: I will revert back to you on this.", expectedAnswer: "I will get back to you on this.", hint: "Replace revert back with get back or follow up." },
      { id: 5, subject: "english", question: "Fix the article mistake: She is an university professor.", expectedAnswer: "She is a university professor.", hint: "University starts with a 'yoo' consonant sound." },
    ],
  };

  const vlState = {
    initialized: false,
    mode: "english-coach", // 'english-coach' | 'quiz-examiner'
    mobilePane: "session", // 'session' | 'insights'
    settingsOpen: false,

    language: "en-IN",
    sttModel: "whisper-large-v3-turbo",
    llmModel: "openai/gpt-oss-20b",
    ttsModel: "auto-tts",
    voice: "autumn",
    models: [],

    coachFocus: "business",
    coachStyle: "gentle",
    coachLevel: "corporate",

    callActive: false,
    callStartedAt: 0,
    callTimerId: null,
    isProcessing: false,
    isRecording: false,
    isSpeaking: false,
    handsFree: true,
    pauseWaitMs: 1800,
    turns: [],

    // English Coach state
    coachCards: [],
    avgScore: null,
    reportText: "",

    // Quiz Examiner state
    quiz: {
      questions: [],
      currentIndex: 0,
      attemptsOnCurrent: 0,
      currentWrongAnswers: [],
      questionStartedAt: 0,
      lastMistake: null,
      results: [],
      completed: false,
      draftText: "",
      enriching: false,
    },

    // Audio internals
    mediaRecorder: null,
    micStream: null,
    chunks: [],
    audioCtx: null,
    analyser: null,
    calibratedThreshold: null,
    vadRafId: null,
    activeAudio: null,
    activeSpeaker: null,
    abortController: null,
    lastRecordingHadSpeech: false,
    manualStopRequested: false,
    suppressNextAutoSubmit: false,
  };

  let rootEl = null;

  function uid() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function authHeaders(extra = {}) {
    const base = typeof window.getAptitudeAuthHeaders === "function" ? window.getAptitudeAuthHeaders() : {};
    return { ...base, ...extra };
  }

  function getLangCfg() {
    return LANGUAGES[vlState.language] || LANGUAGES["en-IN"];
  }

  function stripMarkdown(text) {
    return String(text || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_~>#]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function formatSpeechMath(text) {
    return String(text || "")
      .replace(/(\d+)\s*%/g, "$1 percent")
      .replace(/\s*\+\s*/g, " plus ")
      .replace(/\s*=\s*/g, " equals ")
      .replace(/\s*\*\s*/g, " times ")
      .trim();
  }

  function loadSaved() {
    try {
      const raw = window.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p.mode === "english-coach" || p.mode === "quiz-examiner") vlState.mode = p.mode;
      if (p.language && LANGUAGES[p.language]) vlState.language = p.language;
      if (p.sttModel) vlState.sttModel = p.sttModel;
      if (p.llmModel) vlState.llmModel = p.llmModel;
      if (p.ttsModel) vlState.ttsModel = p.ttsModel;
      if (p.voice) vlState.voice = p.voice;
      if (typeof p.handsFree === "boolean") vlState.handsFree = p.handsFree;
      if (typeof p.pauseWaitMs === "number") vlState.pauseWaitMs = p.pauseWaitMs;
      if (p.coachFocus) vlState.coachFocus = p.coachFocus;
      if (p.coachStyle) vlState.coachStyle = p.coachStyle;
      if (p.coachLevel) vlState.coachLevel = p.coachLevel;
      if (Array.isArray(p.quizQuestions)) vlState.quiz.questions = p.quizQuestions;
    } catch {
      // Ignore storage errors
    }
  }

  function saveSaved() {
    try {
      window.localStorage?.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mode: vlState.mode,
          language: vlState.language,
          sttModel: vlState.sttModel,
          llmModel: vlState.llmModel,
          ttsModel: vlState.ttsModel,
          voice: vlState.voice,
          handsFree: vlState.handsFree,
          pauseWaitMs: vlState.pauseWaitMs,
          coachFocus: vlState.coachFocus,
          coachStyle: vlState.coachStyle,
          coachLevel: vlState.coachLevel,
          quizQuestions: vlState.quiz.questions,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error("Failed to read audio"));
      r.readAsDataURL(blob);
    });
  }

  function downloadBlob(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildShellHtml() {
    const langOpts = Object.entries(LANGUAGES)
      .map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`)
      .join("");

    return `
      <div class="vl-shell">
        <div class="vl-header-card">
          <div class="vl-top-row">
            <div class="vl-mode-pills" role="tablist" aria-label="Voice Lab Mode">
              <button type="button" class="vl-mode-btn" data-vl-mode="english-coach">English Coach</button>
              <button type="button" class="vl-mode-btn" data-vl-mode="quiz-examiner">Quiz / Q&amp;A</button>
            </div>
            <div class="vl-controls-mini">
              <label class="vl-pill-select" title="Speech &amp; Reply Language">
                <select id="vlLanguageSelect" aria-label="Language">${langOpts}</select>
              </label>
              <button type="button" class="vl-btn-ghost vl-btn-sm" id="vlSettingsBtn">Settings</button>
            </div>
          </div>

          <div class="vl-settings-drawer" id="vlSettingsDrawer" hidden>
            <div class="vl-field">
              <label for="vlSttSelect">1. Speech-to-Text (STT)</label>
              <select id="vlSttSelect"></select>
            </div>
            <div class="vl-field">
              <label for="vlLlmSelect">2. Reasoning Model</label>
              <select id="vlLlmSelect"></select>
            </div>
            <div class="vl-field">
              <label for="vlTtsSelect">3. Text-to-Speech (TTS)</label>
              <select id="vlTtsSelect"></select>
            </div>
            <div class="vl-field">
              <label for="vlVoiceSelect">Speaker Voice</label>
              <select id="vlVoiceSelect">
                <option value="autumn">Autumn (Female)</option>
                <option value="diana">Diana (Female)</option>
                <option value="hannah">Hannah (Female)</option>
                <option value="troy">Troy (Male)</option>
                <option value="austin">Austin (Male)</option>
                <option value="daniel">Daniel (Male)</option>
              </select>
            </div>
            <div class="vl-field">
              <label for="vlPauseSelect">Thinking Pause Wait</label>
              <select id="vlPauseSelect">
                <option value="1800">1.8s (Fast Natural)</option>
                <option value="2500">2.5s (Balanced)</option>
                <option value="4000">4.0s (Think Time)</option>
                <option value="6000">6.0s (Extra Time)</option>
                <option value="0">Manual (Click to Send)</option>
              </select>
            </div>
            <div class="vl-field">
              <label for="vlCoachLevelSelect">English Evaluation Level</label>
              <select id="vlCoachLevelSelect">
                <option value="corporate">Corporate / Executive</option>
                <option value="general">General Conversational</option>
              </select>
            </div>
            <div class="vl-field">
              <label for="vlCoachFocusSelect">Coach Focus</label>
              <select id="vlCoachFocusSelect">
                <option value="business">Corporate &amp; Meetings</option>
                <option value="interview">Job Interview</option>
                <option value="daily">Daily Fluency</option>
                <option value="idioms">Idioms &amp; Natural Phrasing</option>
              </select>
            </div>
            <div class="vl-field">
              <label><input type="checkbox" id="vlHandsfreeCheck" checked> Continuous Call</label>
            </div>
          </div>
        </div>

        <div class="vl-mobile-tabs" role="tablist">
          <button type="button" class="vl-subtab-btn is-active" id="vlMobileSessionBtn">Live Session</button>
          <button type="button" class="vl-subtab-btn" id="vlMobileInsightsBtn">
            <span id="vlInsightsTabLabel">Mistakes</span>
            <span class="vl-badge-count" id="vlInsightsBadge">0</span>
          </button>
        </div>

        <div class="vl-workspace">
          <!-- Primary Session Pane -->
          <section class="vl-pane" id="vlSessionPane">
            <div class="vl-status-strip">
              <div class="vl-stage-row">
                <span class="vl-stage-pill" id="vlStageStt">1. STT</span>
                <span class="vl-stage-pill" id="vlStageLlm">2. LLM</span>
                <span class="vl-stage-pill" id="vlStageTts">3. TTS</span>
                <span id="vlLatencyMeta" style="color: var(--muted); font-weight: 700;">Ready</span>
              </div>
              <span class="vl-timer-chip" id="vlTimer">00:00</span>
            </div>

            <div class="vl-orb-banner">
              <div class="vl-orb" id="vlOrb" data-state="idle">
                <div class="vl-orb-core"></div>
                <div class="vl-orb-ring"></div>
              </div>
              <div style="min-width:0;">
                <div class="vl-orb-title" id="vlOrbTitle">Ready for live voice session</div>
                <div class="vl-orb-sub" id="vlOrbSub">Tap Start Call or Speak Now</div>
              </div>
            </div>

            <div class="vl-pinned-question" id="vlPinnedQuestion" hidden></div>

            <div class="vl-transcript" id="vlTranscript"></div>

            <div class="vl-dock">
              <div class="vl-dock-row">
                <button type="button" class="vl-btn-primary" id="vlCallBtn">Start Call</button>
                <button type="button" class="vl-mic-btn" id="vlMicBtn">
                  <span class="vl-mic-dot"></span>
                  <span id="vlMicLabel">Speak Now</span>
                </button>
                <button type="button" class="vl-btn-ghost" id="vlResetBtn">Reset</button>
              </div>
              <div class="vl-meter-track"><div class="vl-meter-fill" id="vlMeterFill"></div></div>
              <form class="vl-type-row" id="vlTextForm">
                <input type="text" id="vlTextInput" placeholder="Or type your answer / message..." autocomplete="off" />
                <button type="submit" class="vl-btn-primary vl-btn-sm">Send</button>
              </form>
            </div>
          </section>

          <!-- Insights / Question Bank Pane -->
          <aside class="vl-pane vl-mobile-hidden" id="vlInsightsPane">
            <div class="vl-intel-head">
              <h3 id="vlInsightsTitle">Mistakes &amp; Corporate Upgrades</h3>
              <button type="button" class="vl-btn-ghost vl-btn-sm" id="vlReportBtn">Report</button>
            </div>
            <div class="vl-intel-body" id="vlInsightsBody"></div>
          </aside>
        </div>
      </div>
    `;
  }

  function qEl(id) {
    return rootEl ? rootEl.querySelector(`#${id}`) : null;
  }

  function populateModelSelects(models) {
    vlState.models = Array.isArray(models) ? models : [];
    const sttModels = vlState.models.filter(
      (m) => m.output_modalities?.includes("transcription") || m.id.toLowerCase().includes("whisper")
    );
    const ttsModels = vlState.models.filter(
      (m) => m.output_modalities?.includes("speech") || m.id.toLowerCase().includes("orpheus")
    );
    const llmModels = vlState.models.filter((m) => {
      const id = m.id.toLowerCase();
      return (
        !m.output_modalities?.includes("transcription") &&
        !m.output_modalities?.includes("speech") &&
        !id.includes("whisper") &&
        !id.includes("orpheus") &&
        !id.includes("prompt-guard")
      );
    });

    const fill = (sel, list, preferred, fallback) => {
      if (!sel) return fallback;
      sel.innerHTML = "";
      if (!list.length) {
        sel.innerHTML = `<option value="${esc(fallback)}">${esc(fallback)}</option>`;
        return fallback;
      }
      for (const m of list) {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent = m.name ? `${m.id} (${m.name})` : m.id;
        sel.appendChild(opt);
      }
      for (const p of preferred) {
        if (list.some((m) => m.id === p)) return p;
      }
      return list[0]?.id || fallback;
    };

    vlState.sttModel = fill(qEl("vlSttSelect"), sttModels, [vlState.sttModel, "whisper-large-v3-turbo", "whisper-large-v3"], "whisper-large-v3-turbo");
    qEl("vlSttSelect").value = vlState.sttModel;

    vlState.llmModel = fill(qEl("vlLlmSelect"), llmModels, [vlState.llmModel, "openai/gpt-oss-20b", "openai/gpt-oss-120b", "qwen/qwen3.8-27b", "allam-2-7b"], "openai/gpt-oss-20b");
    qEl("vlLlmSelect").value = vlState.llmModel;

    const ttsSel = qEl("vlTtsSelect");
    if (ttsSel) {
      ttsSel.innerHTML = `<option value="auto-tts">Auto (Orpheus English / Regional Indian)</option>`;
      for (const m of ttsModels) {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent = m.name ? `${m.id} (${m.name})` : m.id;
        ttsSel.appendChild(opt);
      }
      ttsSel.innerHTML += `<option value="browser-tts">Browser Speech Synthesis</option>`;
      if (vlState.ttsModel !== "auto-tts" && vlState.ttsModel !== "browser-tts" && !ttsModels.some((m) => m.id === vlState.ttsModel)) {
        vlState.ttsModel = "auto-tts";
      }
      ttsSel.value = vlState.ttsModel;
    }
  }

  async function loadModels() {
    try {
      const res = await fetch("/api/voice/models", { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) {
        qEl("vlLatencyMeta").textContent = data.detail || "Configure GROQ_API_KEY in .env";
        populateModelSelects([]);
        return;
      }
      populateModelSelects(data.models || []);
    } catch {
      populateModelSelects([]);
    }
  }

  function setStage(stage) {
    const pills = [qEl("vlStageStt"), qEl("vlStageLlm"), qEl("vlStageTts")];
    pills.forEach((p) => p?.classList.remove("is-active", "is-done"));
    if (stage === "stt") pills[0]?.classList.add("is-active");
    else if (stage === "llm") {
      pills[0]?.classList.add("is-done");
      pills[1]?.classList.add("is-active");
    } else if (stage === "tts") {
      pills[0]?.classList.add("is-done");
      pills[1]?.classList.add("is-done");
      pills[2]?.classList.add("is-active");
    } else if (stage === "done") {
      pills.forEach((p) => p?.classList.add("is-done"));
    }
  }

  function updateOrb(stateName, title, sub) {
    const orb = qEl("vlOrb");
    if (!orb) return;
    orb.dataset.state = stateName;
    qEl("vlOrbTitle").textContent = title;
    qEl("vlOrbSub").textContent = sub;
    if (stateName !== "listening") {
      const core = orb.querySelector(".vl-orb-core");
      if (core) core.style.transform = "";
    }
  }

  function updateUiControls() {
    rootEl.querySelectorAll("[data-vl-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.vlMode === vlState.mode);
    });

    const isSession = vlState.mobilePane === "session";
    qEl("vlMobileSessionBtn")?.classList.toggle("is-active", isSession);
    qEl("vlMobileInsightsBtn")?.classList.toggle("is-active", !isSession);
    qEl("vlSessionPane")?.classList.toggle("vl-mobile-hidden", !isSession);
    qEl("vlInsightsPane")?.classList.toggle("vl-mobile-hidden", isSession);

    if (vlState.mode === "english-coach") {
      const mistakesTotal = vlState.coachCards.reduce((s, c) => s + (c.mistakes?.length || 0), 0);
      qEl("vlInsightsTabLabel").textContent = "Mistakes";
      qEl("vlInsightsBadge").textContent = String(mistakesTotal);
      qEl("vlInsightsTitle").textContent = "Mistakes & Corporate Upgrades";
    } else {
      const q = vlState.quiz;
      qEl("vlInsightsTabLabel").textContent = "Questions & Report";
      qEl("vlInsightsBadge").textContent = `${q.results.length}/${q.questions.length}`;
      qEl("vlInsightsTitle").textContent = "Question Bank & Report";
    }

    const callBtn = qEl("vlCallBtn");
    if (callBtn) {
      callBtn.textContent = vlState.callActive ? "End Call" : "Start Call";
      callBtn.className = vlState.callActive ? "vl-btn-danger" : "vl-btn-primary";
    }

    const micBtn = qEl("vlMicBtn");
    const micLabel = qEl("vlMicLabel");
    if (micBtn && micLabel) {
      micBtn.classList.toggle("is-recording", vlState.isRecording);
      if (vlState.isSpeaking) {
        micLabel.textContent = "Interrupt & Speak";
        updateOrb("speaking", "AI is speaking", "Tap Interrupt anytime to reply");
      } else if (vlState.isProcessing) {
        micLabel.textContent = "Thinking...";
        updateOrb("thinking", "Thinking...", `${vlState.llmModel}`);
      } else if (vlState.isRecording) {
        micLabel.textContent = vlState.handsFree ? "Listening..." : "Click to Send";
        updateOrb(
          "listening",
          "Listening to you",
          vlState.handsFree && vlState.pauseWaitMs > 0
            ? `Auto-sends ${(vlState.pauseWaitMs / 1000).toFixed(1)}s after you finish`
            : "Tap button when finished"
        );
      } else {
        micLabel.textContent = vlState.callActive ? "Resume Mic" : "Speak Now";
        updateOrb(
          "idle",
          vlState.mode === "english-coach" ? "Corporate English Coach" : "Aptitude & Grammar Examiner",
          vlState.callActive ? "Tap Resume Mic or type below" : "Tap Start Call or Speak Now"
        );
      }
    }
  }

  function renderPinnedQuestion() {
    const box = qEl("vlPinnedQuestion");
    if (!box) return;
    if (vlState.mode !== "quiz-examiner" || !vlState.quiz.questions.length || vlState.quiz.completed) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }

    const qState = vlState.quiz;
    const q = qState.questions[qState.currentIndex];
    box.hidden = false;
    box.innerHTML = `
      <div class="vl-pinned-head">
        <span>Q ${qState.currentIndex + 1} of ${qState.questions.length} &middot; ${esc(q.subject.toUpperCase())}</span>
        <span>Attempts: ${qState.attemptsOnCurrent}</span>
      </div>
      <div class="vl-pinned-text">${esc(q.question)}</div>
      <div class="vl-pinned-actions">
        <button type="button" class="vl-btn-ghost vl-btn-sm" id="vlPinnedRepeatBtn">Repeat</button>
        <button type="button" class="vl-btn-ghost vl-btn-sm" id="vlPinnedRevealBtn">Reveal &amp; Next</button>
      </div>
    `;

    qEl("vlPinnedRepeatBtn")?.addEventListener("click", () => {
      speakSamplePhrase(`Question ${qState.currentIndex + 1}: ${formatSpeechMath(q.question)}`);
    });
    qEl("vlPinnedRevealBtn")?.addEventListener("click", revealAndAdvanceQuiz);
  }

  function renderTranscript() {
    const el = qEl("vlTranscript");
    if (!el) return;
    el.innerHTML = "";

    if (!vlState.turns.length) {
      const empty = document.createElement("div");
      empty.className = "vl-empty";
      if (vlState.mode === "english-coach") {
        empty.innerHTML = `
          <h3>Corporate English Voice Coach</h3>
          <p>Tap <strong>Start Call</strong> for a continuous conversation in ${esc(getLangCfg().label)}. Every turn highlights mistakes and gives a corporate rewrite.</p>
        `;
      } else {
        empty.innerHTML = `
          <h3>Quiz &amp; Q&amp;A Examiner</h3>
          <p>${
            vlState.quiz.questions.length
              ? `${vlState.quiz.questions.length} questions ready. Tap <strong>Start Call</strong> to hear Question 1.`
              : `Open <strong>Questions &amp; Report</strong> to load from your Aptitude Grammar bank, sample sets, or upload .JSON/.CSV/.TXT.`
          }</p>
        `;
      }
      el.appendChild(empty);
      return;
    }

    for (const turn of vlState.turns) {
      const card = document.createElement("div");
      card.className = `vl-turn ${turn.role}`;
      card.dataset.turnId = turn.id;
      const roleName = turn.role === "user" ? "You" : vlState.mode === "english-coach" ? "English Coach" : "Examiner";
      const timings = [
        typeof turn.sttMs === "number" ? `STT ${(turn.sttMs / 1000).toFixed(2)}s` : null,
        typeof turn.llmMs === "number" ? `LLM ${(turn.llmMs / 1000).toFixed(2)}s` : null,
        typeof turn.ttsMs === "number" ? `TTS ${(turn.ttsMs / 1000).toFixed(2)}s` : null,
      ]
        .filter(Boolean)
        .join(" • ");

      card.innerHTML = `
        <div class="vl-turn-head">
          <span class="vl-turn-role">${esc(roleName)}</span>
          <span>${esc(timings)}</span>
        </div>
        <div class="vl-turn-text">${esc(turn.text || (turn.streaming ? "Thinking..." : ""))}</div>
      `;
      if (turn.audioDataUrl) {
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = turn.audioDataUrl;
        card.appendChild(audio);
      }
      el.appendChild(card);
    }

    el.scrollTop = el.scrollHeight;
  }

  function updateStreamingTurnDom(turn) {
    const card = qEl("vlTranscript")?.querySelector(`[data-turn-id="${turn.id}"]`);
    if (!card) {
      renderTranscript();
      return;
    }
    const textEl = card.querySelector(".vl-turn-text");
    if (textEl) textEl.textContent = turn.text;
    const container = qEl("vlTranscript");
    if (container) container.scrollTop = container.scrollHeight;
  }

  function renderInsights() {
    const body = qEl("vlInsightsBody");
    if (!body) return;
    body.innerHTML = "";

    if (vlState.reportText) {
      const rCard = document.createElement("div");
      rCard.className = "vl-card";
      rCard.innerHTML = `
        <div class="vl-card-title"><span>Session Report</span></div>
        <div style="font-size:13px; white-space:pre-wrap;">${esc(vlState.reportText)}</div>
      `;
      body.appendChild(rCard);
    }

    if (vlState.mode === "english-coach") {
      renderEnglishCoachInsights(body);
    } else {
      renderQuizInsights(body);
    }
    updateUiControls();
  }

  function renderEnglishCoachInsights(body) {
    if (vlState.avgScore !== null) {
      const mistakesTotal = vlState.coachCards.reduce((s, c) => s + (c.mistakes?.length || 0), 0);
      const avg = document.createElement("div");
      avg.className = "vl-card";
      avg.innerHTML = `
        <div class="vl-card-title">
          <span>Readiness (${vlState.coachCards.length} turns • ${mistakesTotal} fixes)</span>
          <span class="vl-score-pill">${vlState.avgScore.toFixed(1)} / 10</span>
        </div>
      `;
      body.appendChild(avg);
    }

    if (!vlState.coachCards.length) {
      const ready = document.createElement("div");
      ready.className = "vl-card";
      ready.innerHTML = `
        <div class="vl-card-title"><span>Corporate Mistake Tracker</span></div>
        <div style="font-size:13px; color:var(--muted);">
          Speak naturally in your session. Every turn shows exact grammar/tone mistakes, why they matter, and a polished corporate rewrite with a <strong>Hear It</strong> button.
        </div>
      `;
      body.appendChild(ready);
      return;
    }

    for (const c of vlState.coachCards) {
      const card = document.createElement("div");
      card.className = "vl-card";
      card.innerHTML = `
        <div class="vl-card-title">
          <span>Turn ${c.turnNumber}</span>
          ${typeof c.score === "number" ? `<span class="vl-score-pill">${c.score}/10</span>` : ""}
        </div>
        <div style="font-size:12.5px; color:var(--muted);">"${esc(c.whatYouSaid)}"</div>
      `;

      if (c.mistakes?.length) {
        for (const m of c.mistakes) {
          const item = document.createElement("div");
          item.className = "vl-mistake-item";
          item.innerHTML = `
            <div><strong>${esc(m.type || "Fix")}:</strong> <span class="vl-mistake-wrong">${esc(m.issue)}</span> &rarr; <span class="vl-mistake-right">${esc(m.fix)}</span></div>
            ${m.why ? `<div style="color:var(--muted); font-size:12px;">${esc(m.why)}</div>` : ""}
          `;
          card.appendChild(item);
        }
      } else {
        const clean = document.createElement("div");
        clean.style.cssText = "font-size:12.5px; color:var(--success); font-weight:700;";
        clean.textContent = "Clean & professional — no mistakes found!";
        card.appendChild(clean);
      }

      if (c.corporateVersion) {
        const box = document.createElement("div");
        box.className = "vl-corp-box";
        const head = document.createElement("div");
        head.className = "vl-corp-head";
        head.innerHTML = `<span>${vlState.coachLevel === "corporate" ? "Corporate Version" : "Natural Phrasing"}</span>`;
        const hearBtn = document.createElement("button");
        hearBtn.type = "button";
        hearBtn.className = "vl-btn-ghost vl-btn-sm";
        hearBtn.textContent = "Hear It";
        hearBtn.addEventListener("click", () => speakSamplePhrase(c.corporateVersion, hearBtn));
        head.appendChild(hearBtn);

        const textDiv = document.createElement("div");
        textDiv.textContent = c.corporateVersion;
        box.append(head, textDiv);
        card.appendChild(box);
      }

      if (c.howToImprove) {
        const tip = document.createElement("div");
        tip.style.cssText = "font-size:12.5px; color:var(--muted);";
        tip.innerHTML = `<strong>Improve:</strong> ${esc(c.howToImprove)}`;
        card.appendChild(tip);
      }

      body.appendChild(card);
    }
  }

  function renderQuizInsights(body) {
    const qState = vlState.quiz;

    const bankCard = document.createElement("div");
    bankCard.className = "vl-card";
    bankCard.innerHTML = `
      <div class="vl-card-title">
        <span>Question Bank (${qState.questions.length} loaded)</span>
        ${qState.enriching ? `<span class="vl-score-pill">Preparing...</span>` : ""}
      </div>
    `;

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".json,.csv,.txt";
    fileInput.hidden = true;
    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const txt = await file.text();
        qState.draftText = txt;
        const parsed = window.QuizParser.parseQuestionInput(txt, file.name);
        if (parsed.length) {
          await loadQuizQuestions(parsed);
          vlState.turns = [];
          renderTranscript();
        }
      } catch (err) {
        qEl("vlLatencyMeta").textContent = err.message;
      }
    });

    const textarea = document.createElement("textarea");
    textarea.className = "vl-textarea";
    textarea.placeholder = 'Paste questions (one per line, "Q | Answer", CSV, or JSON) or upload...';
    textarea.value = qState.draftText;
    textarea.addEventListener("input", (e) => {
      qState.draftText = e.target.value;
    });

    const chips = document.createElement("div");
    chips.className = "vl-chip-wrap";

    const mkBtn = (label, cls, onClick) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `${cls} vl-btn-sm`;
      b.textContent = label;
      b.addEventListener("click", onClick);
      return b;
    };

    chips.append(
      mkBtn("Upload .JSON/.CSV/.TXT", "vl-btn-ghost", () => fileInput.click()),
      mkBtn("Load Pasted", "vl-btn-primary", async () => {
        const parsed = window.QuizParser.parseQuestionInput(qState.draftText);
        if (parsed.length) {
          await loadQuizQuestions(parsed);
          vlState.turns = [];
          renderTranscript();
        }
      }),
      mkBtn("Aptitude Grammar (5)", "vl-btn-ghost", loadBuiltInAptitudeGrammar),
      mkBtn("Sample Math (5)", "vl-btn-ghost", async () => {
        await loadQuizQuestions(SAMPLE_QUIZZES.math);
        vlState.turns = [];
        renderTranscript();
      }),
      mkBtn("Sample English (5)", "vl-btn-ghost", async () => {
        await loadQuizQuestions(SAMPLE_QUIZZES.english);
        vlState.turns = [];
        renderTranscript();
      })
    );

    bankCard.append(fileInput, textarea, chips);
    body.appendChild(bankCard);

    if (qState.results.length > 0) {
      const total = qState.results.length;
      const passed = qState.results.filter((r) => r.passed).length;
      const firstTry = qState.results.filter((r) => r.passed && r.attempts === 1).length;
      const avgAtt = qState.results.reduce((s, r) => s + r.attempts, 0) / total;
      const revealed = qState.results.filter((r) => r.revealed).length;

      const repCard = document.createElement("div");
      repCard.className = "vl-card";
      repCard.innerHTML = `
        <div class="vl-card-title">
          <span>${qState.completed ? "Final Quiz Report" : "Quiz Progress"}</span>
          <span class="vl-score-pill">${passed}/${total} Passed</span>
        </div>
        <div class="vl-stat-grid">
          <div class="vl-stat-box"><small>First-Try %</small><strong>${Math.round((firstTry / total) * 100)}%</strong></div>
          <div class="vl-stat-box"><small>Avg Attempts</small><strong>${avgAtt.toFixed(1)}</strong></div>
          <div class="vl-stat-box"><small>Revealed</small><strong>${revealed}</strong></div>
          <div class="vl-stat-box"><small>Remaining</small><strong>${Math.max(0, qState.questions.length - qState.results.length)}</strong></div>
        </div>
      `;

      const exp = document.createElement("div");
      exp.className = "vl-chip-wrap";
      exp.append(
        mkBtn("Download CSV", "vl-btn-ghost", () => downloadBlob("quiz-report.csv", window.QuizParser.buildReportCsv(qState.results), "text/csv;charset=utf-8")),
        mkBtn("Download JSON", "vl-btn-ghost", () => downloadBlob("quiz-report.json", JSON.stringify({ results: qState.results, aiSummary: vlState.reportText }, null, 2), "application/json")),
        mkBtn("Restart Quiz", "vl-btn-ghost", resetSession)
      );

      const weak = qState.results.filter((r) => r.revealed || r.attempts > 1);
      if (qState.completed && weak.length) {
        exp.append(
          mkBtn(`Retry Mistakes (${weak.length})`, "vl-btn-primary", async () => {
            await loadQuizQuestions(weak.map((r, i) => ({ id: i + 1, subject: r.subject, question: r.question, expectedAnswer: r.expectedAnswer, hint: "" })));
            vlState.turns = [];
            renderTranscript();
          })
        );
      }
      repCard.appendChild(exp);
      body.appendChild(repCard);
    }

    if (qState.questions.length) {
      const listCard = document.createElement("div");
      listCard.className = "vl-card";
      listCard.innerHTML = `<div class="vl-card-title"><span>Questions Checklist</span></div>`;
      const list = document.createElement("div");
      list.className = "vl-q-list";
      qState.questions.forEach((q, idx) => {
        const res = qState.results[idx];
        const active = !qState.completed && idx === qState.currentIndex;
        const row = document.createElement("div");
        row.className = `vl-q-item${active ? " is-active" : ""}${res?.passed ? " is-passed" : ""}`;
        const tag = res
          ? res.revealed
            ? "Revealed"
            : res.attempts === 1
              ? "1st Try"
              : `${res.attempts} Tries`
          : active
            ? "Active"
            : q.subject;
        row.innerHTML = `
          <div><strong>${idx + 1}.</strong> ${esc(q.question)}</div>
          <span class="vl-score-pill">${esc(tag)}</span>
        `;
        list.appendChild(row);
      });
      listCard.appendChild(list);
      body.appendChild(listCard);
    }
  }

  async function loadBuiltInAptitudeGrammar() {
    try {
      const res = await fetch("/api/english/questions?mode=foundation&subsection=grammar&limit=10", { headers: authHeaders() });
      if (!res.ok) throw new Error("Could not load Aptitude grammar questions");
      const data = await res.json();
      const raw = (data.questions || []).slice(0, 5);
      const converted = raw.map((q, idx) => {
        const opts = Array.isArray(q.options) ? q.options : [];
        const correct = opts[q.correct_option_index] || "";
        const wrong = opts.find((_, i) => i !== q.correct_option_index) || "";
        const isBlank = String(q.question_text || "").includes("____");
        const prompt = isBlank
          ? `Fill in the blank: ${q.question_text} (Options: ${opts.join(" / ")})`
          : wrong
            ? `Fix this sentence: ${wrong}`
            : q.question_text;
        return {
          id: idx + 1,
          subject: "english",
          question: prompt,
          expectedAnswer: correct,
          hint: q.memory_rule || q.grammar_rule || "",
        };
      });
      if (converted.length) {
        await loadQuizQuestions(converted);
        vlState.turns = [];
        renderTranscript();
      }
    } catch (err) {
      qEl("vlLatencyMeta").textContent = err.message;
    }
  }

  async function loadQuizQuestions(list) {
    const clean = (list || [])
      .map((q, idx) => ({
        id: q.id ?? idx + 1,
        subject: q.subject || "general",
        question: String(q.question || "").trim(),
        expectedAnswer: String(q.expectedAnswer || "").trim(),
        hint: String(q.hint || "").trim(),
      }))
      .filter((q) => q.question);

    vlState.quiz.questions = clean;
    vlState.quiz.currentIndex = 0;
    vlState.quiz.attemptsOnCurrent = 0;
    vlState.quiz.currentWrongAnswers = [];
    vlState.quiz.questionStartedAt = Date.now();
    vlState.quiz.lastMistake = null;
    vlState.quiz.results = [];
    vlState.quiz.completed = false;
    vlState.reportText = "";
    saveSaved();
    renderPinnedQuestion();
    renderInsights();

    if (clean.some((q) => !q.expectedAnswer)) {
      vlState.quiz.enriching = true;
      renderInsights();
      try {
        const missing = vlState.quiz.questions.filter((q) => !q.expectedAnswer);
        const res = await fetch("/api/voice/chat", {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            model: vlState.llmModel,
            stream: false,
            response_format: { type: "json_object" },
            temperature: 0.1,
            reasoning_effort: "low",
            messages: [
              { role: "system", content: 'Return JSON {"items": [{"index": number, "subject": "math|english|general", "expectedAnswer": "answer", "hint": "short clue"}]}.' },
              { role: "user", content: JSON.stringify(missing.map((q, i) => ({ index: i, question: q.question }))) },
            ],
          }),
        });
        if (res.ok) {
          const json = await res.json();
          const parsed = JSON.parse(json.choices?.[0]?.message?.content || "{}");
          const items = Array.isArray(parsed.items) ? parsed.items : [];
          missing.forEach((q, i) => {
            const m = items.find((it) => it.index === i) || items[i];
            if (m?.expectedAnswer) q.expectedAnswer = String(m.expectedAnswer).trim();
            if (m?.subject) q.subject = String(m.subject).trim().toLowerCase();
            if (m?.hint && !q.hint) q.hint = String(m.hint).trim();
          });
        }
      } catch {
        // Optional enrichment
      } finally {
        vlState.quiz.enriching = false;
        saveSaved();
        renderPinnedQuestion();
        renderInsights();
      }
    }
  }

  function pickGroqTtsModel() {
    if (vlState.ttsModel === "browser-tts") return null;
    if (vlState.ttsModel !== "auto-tts") return vlState.ttsModel;
    if (vlState.language === "en" || vlState.language === "en-IN") {
      return "canopylabs/orpheus-v1-english";
    }
    return null;
  }

  function pickRegionalVoice(bcp47) {
    const voices = window.speechSynthesis?.getVoices?.() || [];
    const exact = voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase());
    if (exact) return exact;
    const prefix = bcp47.split("-")[0].toLowerCase();
    return voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) || null;
  }

  function playAudioAndWait(src) {
    if (vlState.activeAudio) {
      vlState.activeAudio.pause();
      vlState.activeAudio = null;
    }
    return new Promise((resolve) => {
      const audio = new Audio(src);
      vlState.activeAudio = audio;
      audio.onended = () => { vlState.activeAudio = null; resolve(); };
      audio.onerror = () => { vlState.activeAudio = null; resolve(); };
      audio.play().catch(() => resolve());
    });
  }

  function createStreamingSpeaker(initialTurn = {}) {
    let aiTurn = initialTurn;
    const queue = [];
    let cancelled = false;
    let draining = false;
    let firstStart = performance.now();
    let firstDone = false;
    let firstUrl = null;
    const fetchAbort = new AbortController();
    const groqTts = pickGroqTtsModel();

    let resolveIdle;
    let idlePromise = Promise.resolve();

    const fetchChunk = (sentence) => {
      if (cancelled || !groqTts) return Promise.resolve({ type: "browser", text: sentence });
      return fetch("/api/voice/audio/speech", {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        signal: fetchAbort.signal,
        body: JSON.stringify({ model: groqTts, input: sentence, voice: vlState.voice, response_format: "wav" }),
      })
        .then(async (res) => {
          if (!res.ok) return { type: "browser", text: sentence };
          const blob = await res.blob();
          return { type: "wav", dataUrl: await blobToDataUrl(blob), text: sentence };
        })
        .catch(() => ({ type: "browser", text: sentence }));
    };

    const drain = async () => {
      if (draining) return;
      draining = true;
      setStage("tts");
      vlState.isSpeaking = true;
      updateUiControls();

      try {
        while (queue.length > 0 && !cancelled) {
          const item = await queue.shift();
          if (cancelled || !item) break;
          if (!firstDone) {
            firstDone = true;
            aiTurn.ttsMs = Math.round(performance.now() - firstStart);
          }
          if (item.type === "wav" && item.dataUrl) {
            if (!firstUrl) {
              firstUrl = item.dataUrl;
              aiTurn.audioDataUrl = item.dataUrl;
              renderTranscript();
            }
            await playAudioAndWait(item.dataUrl);
          } else if ("speechSynthesis" in window) {
            const langCfg = getLangCfg();
            await new Promise((resolve) => {
              const utter = new SpeechSynthesisUtterance(item.text);
              utter.lang = vlState.mode === "english-coach" ? "en-IN" : langCfg.bcp47;
              const v = pickRegionalVoice(utter.lang);
              if (v) utter.voice = v;
              utter.onend = resolve;
              utter.onerror = resolve;
              window.speechSynthesis.speak(utter);
            });
          }
        }
      } finally {
        draining = false;
        vlState.isSpeaking = false;
        updateUiControls();
        if (resolveIdle) {
          resolveIdle();
          resolveIdle = null;
        }
      }
    };

    return {
      attachTurn(t) { if (t) aiTurn = t; },
      enqueue(rawText) {
        if (cancelled) return;
        const clean = stripMarkdown(rawText).slice(0, 1200);
        if (!clean) return;
        if (queue.length === 0 && !draining) {
          firstStart = performance.now();
          idlePromise = new Promise((r) => { resolveIdle = r; });
        }
        queue.push(fetchChunk(clean));
        drain();
      },
      waitUntilDone() { return idlePromise; },
      cancel() {
        cancelled = true;
        queue.length = 0;
        fetchAbort.abort();
        if (resolveIdle) { resolveIdle(); resolveIdle = null; }
      },
    };
  }

  function stopAudio() {
    vlState.isSpeaking = false;
    if (vlState.activeSpeaker) {
      vlState.activeSpeaker.cancel();
      vlState.activeSpeaker = null;
    }
    if (vlState.activeAudio) {
      vlState.activeAudio.pause();
      vlState.activeAudio = null;
    }
    window.speechSynthesis?.cancel();
    updateUiControls();
  }

  async function speakSamplePhrase(text, btn) {
    const clean = stripMarkdown(text);
    if (!clean) return;
    const wasListening = vlState.isRecording;
    if (wasListening) {
      vlState.suppressNextAutoSubmit = true;
      stopRecording(false);
    }
    stopAudio();
    const prev = btn ? btn.textContent : "";
    if (btn) btn.textContent = "Playing...";
    try {
      const speaker = createStreamingSpeaker({});
      vlState.activeSpeaker = speaker;
      speaker.enqueue(clean);
      await speaker.waitUntilDone();
      vlState.activeSpeaker = null;
    } finally {
      if (btn) btn.textContent = prev || "Hear It";
      if (wasListening && vlState.callActive && vlState.handsFree && !vlState.isRecording && !vlState.isProcessing) {
        setTimeout(() => {
          if (vlState.callActive && vlState.handsFree && !vlState.isRecording && !vlState.isProcessing) {
            startRecording();
          }
        }, 220);
      }
    }
  }

  function buildCoachPrompt() {
    const langCfg = getLangCfg();
    const focusMap = {
      business: "business meetings, stakeholder updates, and executive communication",
      interview: "job interview answers and clear structured storytelling",
      daily: "everyday spoken fluency and natural small talk",
      idioms: "natural idioms, phrasal verbs, and confident phrasing",
    };
    const bilingual =
      vlState.language !== "en" && vlState.language !== "en-IN"
        ? `If the learner speaks in ${langCfg.label}, understand them, give the natural English version briefly, and encourage them in English.`
        : "The learner may speak with an Indian English accent—understand them seamlessly.";

    return [
      `You are a warm, executive English Communication Coach helping the user practice ${focusMap[vlState.coachFocus] || focusMap.business}.`,
      bilingual,
      "Use natural contractions (I'm, that's, you're), start with a brief human reaction ('Got it', 'Makes sense'), and reply in 1-2 short spoken sentences plus one follow-up question.",
      "Never use markdown, bullets, or emojis because your reply is spoken aloud via TTS.",
    ].join(" ");
  }

  async function runStt(blob, mimeType) {
    setStage("stt");
    const t0 = performance.now();
    const dataUrl = await blobToDataUrl(blob);
    const base64 = dataUrl.split(",").pop();
    const ext = mimeType.includes("mp4") ? "m4a" : mimeType.includes("ogg") ? "ogg" : "webm";
    const langCfg = getLangCfg();
    let prompt = langCfg.promptHint || undefined;
    if (vlState.mode === "quiz-examiner") {
      const q = vlState.quiz.questions[vlState.quiz.currentIndex];
      if (q?.subject === "math") prompt = "Spoken numbers, arithmetic, percentages, decimals, and algebra answers.";
      else if (q?.subject === "english") prompt = "Spoken English grammar corrections.";
    }

    const res = await fetch("/api/voice/audio/transcriptions", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        model: vlState.sttModel,
        audioBase64: base64,
        mimeType,
        filename: `turn.${ext}`,
        language: langCfg.sttLang,
        prompt,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "STT failed");

    const segs = Array.isArray(data.segments) ? data.segments : [];
    const silence = segs.length > 0 && segs.every((s) => typeof s.no_speech_prob === "number" && s.no_speech_prob > 0.85);
    return {
      text: silence ? "" : (data.text || "").trim(),
      audioDataUrl: dataUrl,
      sttMs: Math.round(performance.now() - t0),
    };
  }

  async function runCoachTurn(userText, skipPush = false, speaker = null) {
    setStage("llm");
    const t0 = performance.now();
    const history = vlState.turns
      .filter((t) => !t.isError && t.text && !t.streaming)
      .map((t) => ({ role: t.role, content: t.text }));
    if (skipPush) history.push({ role: "user", content: userText });

    const aiTurn = { id: uid(), role: "assistant", text: "", streaming: true, timestamp: Date.now() };
    vlState.turns.push(aiTurn);
    speaker?.attachTurn?.(aiTurn);
    renderTranscript();

    vlState.abortController = new AbortController();
    const resp = await fetch("/api/voice/chat", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      signal: vlState.abortController.signal,
      body: JSON.stringify({
        model: vlState.llmModel,
        systemPrompt: buildCoachPrompt(),
        messages: history,
        temperature: 0.65,
        reasoning_effort: "low",
        stream: true,
      }),
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.detail || `LLM returned HTTP ${resp.status}`);
    }

    let sentenceBuf = "";
    const flush = (force = false) => {
      if (!speaker) return;
      if (force) {
        if (sentenceBuf.trim()) {
          speaker.enqueue(sentenceBuf.trim());
          sentenceBuf = "";
        }
        return;
      }
      let m;
      while ((m = sentenceBuf.match(/^([\s\S]{18,}?[.!?।])(?:\s+|\n+|$)([\s\S]*)$/))) {
        const s = m[1].trim();
        sentenceBuf = m[2] || "";
        if (s) speaker.enqueue(s);
        if (!sentenceBuf) break;
      }
    };

    const ct = resp.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      const json = await resp.json();
      aiTurn.text = json.choices?.[0]?.message?.content || "";
      sentenceBuf = aiTurn.text;
      flush(true);
    } else {
      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split(/\r?\n/);
        buf = lines.pop() || "";
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith("data:")) continue;
          const p = t.slice(5).trim();
          if (!p || p === "[DONE]") continue;
          try {
            const parsed = JSON.parse(p);
            const content = parsed.choices?.[0]?.delta?.content;
            if (typeof content === "string") {
              aiTurn.text += content;
              sentenceBuf += content;
              updateStreamingTurnDom(aiTurn);
              flush(false);
            }
          } catch {
            // Skip malformed SSE line
          }
        }
      }
      flush(true);
    }

    vlState.abortController = null;
    aiTurn.streaming = false;
    aiTurn.llmMs = Math.round(performance.now() - t0);
    if (!aiTurn.text.trim()) aiTurn.text = "Could you repeat that?";
    renderTranscript();
    return aiTurn;
  }

  async function analyzeCoachMistakes(userText) {
    const focus = vlState.coachLevel === "corporate"
      ? 'Evaluate at a global CORPORATE / EXECUTIVE communication standard (client calls, stakeholder updates, leadership meetings). Catch grammar mistakes, tense slips, filler words, and regionalisms (e.g. "revert back", "do the needful", "myself X"), upgrading them to crisp corporate English.'
      : "Evaluate for clear, natural conversational English.";
    const prompt = [
      focus,
      'Return ONLY JSON: { "score": 1-10, "mistakes": [{ "type": "Grammar|Tone|Vocabulary|Clarity", "issue": "...", "fix": "...", "why": "..." }], "corporate_version": "...", "how_to_improve": "..." }',
      `User said: "${userText}"`,
    ].join("\n");

    try {
      const res = await fetch("/api/voice/chat", {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          model: vlState.llmModel,
          stream: false,
          response_format: { type: "json_object" },
          temperature: 0.2,
          messages: [
            { role: "system", content: "You are a precise JSON evaluator. Output valid JSON only." },
            { role: "user", content: prompt },
          ],
        }),
      });
      if (!res.ok) return;
      const json = await res.json();
      const parsed = JSON.parse(json.choices?.[0]?.message?.content || "{}");
      const score = Number(parsed.score);
      vlState.coachCards.unshift({
        turnNumber: vlState.coachCards.length + 1,
        score: Number.isFinite(score) ? score : null,
        whatYouSaid: userText,
        mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.filter((m) => m && (m.issue || m.fix)) : [],
        corporateVersion: parsed.corporate_version || "",
        howToImprove: parsed.how_to_improve || "",
      });
      const scored = vlState.coachCards.filter((c) => typeof c.score === "number");
      vlState.avgScore = scored.length ? scored.reduce((s, c) => s + c.score, 0) / scored.length : null;
      renderInsights();
    } catch {
      // Non-blocking
    }
  }

  async function speakExaminer(displayText, speechText) {
    const turn = { id: uid(), role: "assistant", text: displayText, streaming: false, timestamp: Date.now() };
    vlState.turns.push(turn);
    renderTranscript();

    const speaker = createStreamingSpeaker(turn);
    vlState.activeSpeaker = speaker;
    const sentences = String(speechText || displayText)
      .split(/(?<=[.!?।])\s+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const s of sentences) speaker.enqueue(s);
    await speaker.waitUntilDone();
    vlState.activeSpeaker = null;
    return turn;
  }

  async function gradeQuizAnswer(q, userAnswer, attempts) {
    setStage("llm");
    const t0 = performance.now();
    const prompt = [
      "You are a strict yet encouraging examiner grading a student answer.",
      `Subject: ${q.subject}`,
      `Question: ${q.question}`,
      q.expectedAnswer ? `Expected Answer: ${q.expectedAnswer}` : "Expected Answer: derive accurately",
      q.hint ? `Hint: ${q.hint}` : "",
      `Student Answer: "${userAnswer}"`,
      `Previous Wrong Attempts: ${attempts}`,
      "- For math: accept mathematically equivalent forms ('thirty' == '30', '0.5' == '1/2').",
      "- For english: accept grammatically correct fixes; ignore harmless Whisper capitalization/punctuation quirks.",
      "- If WRONG: do NOT reveal the final answer; give a brief 1-sentence reason and clue.",
      'Return ONLY JSON: { "is_correct": boolean, "spoken_feedback": string, "mistake_reason": string, "hint": string }',
    ].join("\n");

    const res = await fetch("/api/voice/chat", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        model: vlState.llmModel,
        stream: false,
        response_format: { type: "json_object" },
        temperature: 0,
        reasoning_effort: "low",
        messages: [
          { role: "system", content: "You are an accurate academic & grammar grader. Output valid JSON only." },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Grader HTTP ${res.status}`);
    }
    const json = await res.json();
    const parsed = JSON.parse(json.choices?.[0]?.message?.content || "{}");
    return {
      isCorrect: Boolean(parsed.is_correct),
      spokenFeedback: String(parsed.spoken_feedback || (parsed.is_correct ? "Correct!" : "Not quite, try again.")).trim(),
      mistakeReason: String(parsed.mistake_reason || "").trim(),
      hint: String(parsed.hint || q.hint || "").trim(),
      llmMs: Math.round(performance.now() - t0),
    };
  }

  async function revealAndAdvanceQuiz() {
    const qState = vlState.quiz;
    const currentQ = qState.questions[qState.currentIndex];
    if (!currentQ || vlState.isProcessing) return;

    vlState.isProcessing = true;
    stopRecording(false);
    stopAudio();
    updateUiControls();
    try {
      qState.results.push({
        id: currentQ.id,
        subject: currentQ.subject,
        question: currentQ.question,
        expectedAnswer: currentQ.expectedAnswer || "(See explanation)",
        attempts: qState.attemptsOnCurrent + 1,
        wrongAnswers: [...qState.currentWrongAnswers],
        finalAnswer: "(Revealed)",
        passed: false,
        revealed: true,
        timeMs: qState.questionStartedAt ? Date.now() - qState.questionStartedAt : 0,
      });
      qState.currentIndex += 1;
      qState.attemptsOnCurrent = 0;
      qState.currentWrongAnswers = [];
      qState.lastMistake = null;
      qState.questionStartedAt = Date.now();
      renderPinnedQuestion();
      renderInsights();

      const ansLine = currentQ.expectedAnswer ? `The answer is ${currentQ.expectedAnswer}.` : "Moving to the next question.";
      if (qState.currentIndex < qState.questions.length) {
        const nextQ = qState.questions[qState.currentIndex];
        await speakExaminer(
          `${ansLine} Question ${qState.currentIndex + 1} of ${qState.questions.length}: ${nextQ.question}`,
          `${ansLine} Question ${qState.currentIndex + 1} of ${qState.questions.length}: ${formatSpeechMath(nextQ.question)}`
        );
      } else {
        qState.completed = true;
        renderPinnedQuestion();
        await speakExaminer(`${ansLine} You completed all ${qState.questions.length} questions. Your report is ready.`);
        await generateReport();
      }
    } finally {
      vlState.isProcessing = false;
      updateUiControls();
      if (vlState.callActive && vlState.handsFree && !qState.completed && !vlState.isRecording) {
        setTimeout(() => {
          if (vlState.callActive && vlState.handsFree && !vlState.isRecording && !vlState.isProcessing) startRecording();
        }, 160);
      }
    }
  }

  async function processQuizTurn(userText, sttMs) {
    const qState = vlState.quiz;
    if (!qState.questions.length) {
      await speakExaminer("Please load a question set in the Questions & Report tab first.");
      return;
    }
    if (qState.completed) {
      await speakExaminer("This quiz is finished. Check your report or tap Restart Quiz.");
      return;
    }
    if (/^(skip|skip question|reveal answer|show answer)$/i.test(userText.trim())) {
      await revealAndAdvanceQuiz();
      return;
    }

    const currentQ = qState.questions[qState.currentIndex];
    if (!qState.questionStartedAt) qState.questionStartedAt = Date.now();
    const grade = await gradeQuizAnswer(currentQ, userText, qState.attemptsOnCurrent);

    if (grade.isCorrect) {
      qState.results.push({
        id: currentQ.id,
        subject: currentQ.subject,
        question: currentQ.question,
        expectedAnswer: currentQ.expectedAnswer || userText,
        attempts: qState.attemptsOnCurrent + 1,
        wrongAnswers: [...qState.currentWrongAnswers],
        finalAnswer: userText,
        passed: true,
        revealed: false,
        timeMs: Date.now() - qState.questionStartedAt,
      });
      qState.currentIndex += 1;
      qState.attemptsOnCurrent = 0;
      qState.currentWrongAnswers = [];
      qState.lastMistake = null;
      qState.questionStartedAt = Date.now();
      renderPinnedQuestion();
      renderInsights();

      if (qState.currentIndex < qState.questions.length) {
        const nextQ = qState.questions[qState.currentIndex];
        const aiTurn = await speakExaminer(
          `${grade.spokenFeedback}\n\nQuestion ${qState.currentIndex + 1} of ${qState.questions.length}: ${nextQ.question}`,
          `${grade.spokenFeedback} Question ${qState.currentIndex + 1} of ${qState.questions.length}: ${formatSpeechMath(nextQ.question)}`
        );
        aiTurn.llmMs = grade.llmMs;
      } else {
        qState.completed = true;
        renderPinnedQuestion();
        renderInsights();
        const aiTurn = await speakExaminer(
          `${grade.spokenFeedback} Great job! You completed all ${qState.questions.length} questions.`
        );
        aiTurn.llmMs = grade.llmMs;
        await generateReport();
        if (vlState.callActive) {
          vlState.callActive = false;
          stopTimer();
          releaseMicStream();
        }
      }
      setStage("done");
      qEl("vlLatencyMeta").textContent = [typeof sttMs === "number" ? `STT ${(sttMs / 1000).toFixed(2)}s` : null, `Grade ${(grade.llmMs / 1000).toFixed(2)}s`].filter(Boolean).join(" • ");
    } else {
      qState.attemptsOnCurrent += 1;
      qState.currentWrongAnswers.push(userText);
      qState.lastMistake = { answer: userText, reason: grade.mistakeReason || grade.spokenFeedback, hint: grade.hint };
      renderPinnedQuestion();
      renderInsights();

      const hintLine = qState.attemptsOnCurrent >= 2 && grade.hint ? ` Hint: ${grade.hint}` : "";
      const aiTurn = await speakExaminer(
        `${grade.spokenFeedback}${hintLine}\n\nTry Question ${qState.currentIndex + 1} again: ${currentQ.question}`,
        `${grade.spokenFeedback}${hintLine} Please try again: ${formatSpeechMath(currentQ.question)}`
      );
      aiTurn.llmMs = grade.llmMs;
      setStage("done");
      qEl("vlLatencyMeta").textContent = `Retry #${qState.attemptsOnCurrent} • Grade ${(grade.llmMs / 1000).toFixed(2)}s`;
    }
  }

  async function processTurn({ audioBlob, mimeType, textInput }) {
    if (vlState.isProcessing) return;
    vlState.isProcessing = true;
    updateUiControls();
    stopAudio();

    try {
      let userText = (textInput || "").trim();
      let sttMs;
      let userAudioUrl;
      if (audioBlob) {
        const stt = await runStt(audioBlob, mimeType);
        userText = stt.text;
        sttMs = stt.sttMs;
        userAudioUrl = stt.audioDataUrl;
      }
      if (!userText) {
        qEl("vlLatencyMeta").textContent = "Listening...";
        setStage(null);
        return;
      }

      vlState.turns.push({ id: uid(), role: "user", text: userText, audioDataUrl: userAudioUrl, sttMs, timestamp: Date.now() });
      renderTranscript();

      if (vlState.mode === "quiz-examiner") {
        await processQuizTurn(userText, sttMs);
      } else {
        const speaker = createStreamingSpeaker({});
        vlState.activeSpeaker = speaker;
        const aiTurn = await runCoachTurn(userText, false, speaker);
        const analysis = analyzeCoachMistakes(userText);
        await speaker.waitUntilDone();
        vlState.activeSpeaker = null;
        await analysis;
        setStage("done");
        qEl("vlLatencyMeta").textContent = [
          typeof sttMs === "number" ? `STT ${(sttMs / 1000).toFixed(2)}s` : null,
          typeof aiTurn.llmMs === "number" ? `LLM ${(aiTurn.llmMs / 1000).toFixed(2)}s` : null,
          typeof aiTurn.ttsMs === "number" ? `TTS ${(aiTurn.ttsMs / 1000).toFixed(2)}s` : null,
        ].filter(Boolean).join(" • ");
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        vlState.turns.push({ id: uid(), role: "assistant", text: `Error: ${err.message}`, isError: true, timestamp: Date.now() });
        qEl("vlLatencyMeta").textContent = "Pipeline error";
        renderTranscript();
      }
    } finally {
      vlState.isProcessing = false;
      updateUiControls();
      if (vlState.callActive && vlState.handsFree && !vlState.isRecording) {
        setTimeout(() => {
          if (vlState.callActive && vlState.handsFree && !vlState.isRecording && !vlState.isProcessing) startRecording();
        }, 160);
      }
    }
  }

  async function ensureMicStream() {
    if (vlState.micStream && vlState.micStream.active) return vlState.micStream;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    vlState.micStream = stream;
    vlState.calibratedThreshold = null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      vlState.audioCtx = ctx;
      vlState.analyser = analyser;
    }
    return stream;
  }

  function cleanupRecorderOnly() {
    if (vlState.vadRafId) {
      cancelAnimationFrame(vlState.vadRafId);
      vlState.vadRafId = null;
    }
    vlState.mediaRecorder = null;
    vlState.isRecording = false;
    const meter = qEl("vlMeterFill");
    if (meter) meter.style.width = "0%";
    updateUiControls();
  }

  function releaseMicStream() {
    cleanupRecorderOnly();
    vlState.audioCtx?.close().catch(() => {});
    vlState.audioCtx = null;
    vlState.analyser = null;
    vlState.calibratedThreshold = null;
    vlState.micStream?.getTracks().forEach((t) => t.stop());
    vlState.micStream = null;
  }

  async function startRecording() {
    if (vlState.isRecording || vlState.isProcessing) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      qEl("vlLatencyMeta").textContent = "Mic unavailable — type below";
      return;
    }
    try {
      stopAudio();
      const stream = await ensureMicStream();
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      vlState.isRecording = true;
      vlState.mediaRecorder = recorder;
      vlState.chunks = [];
      vlState.lastRecordingHadSpeech = false;
      vlState.manualStopRequested = false;

      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) vlState.chunks.push(e.data); };
      recorder.onstop = async () => {
        const actualMime = recorder.mimeType || "audio/webm";
        const blob = new Blob(vlState.chunks, { type: actualMime });
        const hadSpeech = vlState.lastRecordingHadSpeech;
        const manual = vlState.manualStopRequested;
        const suppressed = vlState.suppressNextAutoSubmit;
        vlState.manualStopRequested = false;
        vlState.suppressNextAutoSubmit = false;
        cleanupRecorderOnly();
        if (suppressed) return;
        if (blob.size >= 1500 && (hadSpeech || manual || !vlState.handsFree || vlState.pauseWaitMs === 0)) {
          await processTurn({ audioBlob: blob, mimeType: actualMime });
        } else if (vlState.callActive && vlState.handsFree && !vlState.isProcessing) {
          startRecording();
        }
      };

      recorder.start();
      startVadLoop();
      updateUiControls();
    } catch (err) {
      releaseMicStream();
      qEl("vlLatencyMeta").textContent = `Mic blocked: ${err.message}`;
    }
  }

  function stopRecording(manual = false) {
    vlState.manualStopRequested = Boolean(manual);
    if (vlState.mediaRecorder && vlState.mediaRecorder.state !== "inactive") {
      vlState.mediaRecorder.stop();
    } else {
      cleanupRecorderOnly();
    }
  }

  function startVadLoop() {
    if (!vlState.analyser) return;
    if (vlState.vadRafId) cancelAnimationFrame(vlState.vadRafId);

    const analyser = vlState.analyser;
    const data = new Uint8Array(analyser.fftSize);
    const needCal = vlState.calibratedThreshold === null;
    const warmup = needCal ? 350 : 60;
    const startAt = Date.now();
    let noiseSum = 0;
    let noiseCount = 0;
    let threshold = vlState.calibratedThreshold || 0.045;
    let speechFrames = 0;
    let speechDetected = false;
    let lastVoiceAt = Date.now();
    const orbCore = qEl("vlOrb")?.querySelector(".vl-orb-core");

    const tick = () => {
      if (!vlState.isRecording || !vlState.analyser) return;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i += 1) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      const meter = qEl("vlMeterFill");
      if (meter) meter.style.width = `${Math.min(100, Math.round(rms * 420))}%`;
      if (orbCore) orbCore.style.transform = `scale(${(1 + Math.min(0.28, rms * 1.9)).toFixed(2)})`;

      const now = Date.now();
      if (now - startAt < warmup) {
        if (needCal) {
          noiseSum += rms;
          noiseCount += 1;
          threshold = Math.min(0.16, Math.max(0.042, (noiseSum / noiseCount) * 2.6));
          vlState.calibratedThreshold = threshold;
        }
        qEl("vlMicLabel").textContent = "Listening...";
        vlState.vadRafId = requestAnimationFrame(tick);
        return;
      }

      if (rms > threshold) {
        speechFrames += 1;
        if (speechFrames >= 7) {
          speechDetected = true;
          vlState.lastRecordingHadSpeech = true;
        }
        lastVoiceAt = now;
        if (speechDetected) qEl("vlMicLabel").textContent = "Hearing you...";
      } else {
        speechFrames = 0;
        if (speechDetected && vlState.handsFree && vlState.pauseWaitMs > 0) {
          const sil = now - lastVoiceAt;
          const rem = Math.max(0, (vlState.pauseWaitMs - sil) / 1000);
          if (sil > 320) qEl("vlMicLabel").textContent = `Sending in ${rem.toFixed(1)}s...`;
          if (sil >= vlState.pauseWaitMs) {
            stopRecording(false);
            return;
          }
        } else if (!speechDetected) {
          qEl("vlMicLabel").textContent = vlState.handsFree && vlState.pauseWaitMs > 0 ? "Listening..." : "Click to Send";
        }
      }
      vlState.vadRafId = requestAnimationFrame(tick);
    };
    vlState.vadRafId = requestAnimationFrame(tick);
  }

  function startTimer() {
    stopTimer();
    vlState.callStartedAt = Date.now();
    qEl("vlTimer").textContent = "00:00";
    vlState.callTimerId = setInterval(() => {
      const sec = Math.floor((Date.now() - vlState.callStartedAt) / 1000);
      qEl("vlTimer").textContent = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
    }, 500);
  }

  function stopTimer() {
    if (vlState.callTimerId) {
      clearInterval(vlState.callTimerId);
      vlState.callTimerId = null;
    }
  }

  async function toggleCall() {
    if (vlState.callActive) {
      vlState.callActive = false;
      vlState.abortController?.abort();
      stopTimer();
      stopRecording(false);
      releaseMicStream();
      stopAudio();
      qEl("vlLatencyMeta").textContent = "Ended";
      updateUiControls();
      return;
    }

    vlState.callActive = true;
    startTimer();
    updateUiControls();

    if (vlState.turns.length === 0 && !vlState.isProcessing) {
      vlState.isProcessing = true;
      updateUiControls();
      try {
        if (vlState.mode === "quiz-examiner") {
          const qState = vlState.quiz;
          if (!qState.questions.length) {
            vlState.mobilePane = "insights";
            renderInsights();
            await speakExaminer("Please load a question set in Questions & Report first.");
            vlState.callActive = false;
            stopTimer();
          } else {
            qState.questionStartedAt = Date.now();
            const q = qState.questions[qState.currentIndex];
            await speakExaminer(
              `Question ${qState.currentIndex + 1} of ${qState.questions.length}: ${q.question}`,
              `Question ${qState.currentIndex + 1} of ${qState.questions.length}: ${formatSpeechMath(q.question)}`
            );
            setStage("done");
            qEl("vlLatencyMeta").textContent = `Question ${qState.currentIndex + 1}/${qState.questions.length}`;
          }
        } else {
          const speaker = createStreamingSpeaker({});
          vlState.activeSpeaker = speaker;
          const aiTurn = await runCoachTurn("Start our English practice with a warm 2-sentence greeting and one opening question.", true, speaker);
          await speaker.waitUntilDone();
          vlState.activeSpeaker = null;
          setStage("done");
          qEl("vlLatencyMeta").textContent = `LLM ${(aiTurn.llmMs / 1000).toFixed(2)}s`;
        }
      } catch (err) {
        if (err?.name !== "AbortError") qEl("vlLatencyMeta").textContent = err.message;
      } finally {
        vlState.isProcessing = false;
        updateUiControls();
        if (vlState.callActive && vlState.handsFree) {
          setTimeout(() => {
            if (vlState.callActive && vlState.handsFree && !vlState.isRecording && !vlState.isProcessing) startRecording();
          }, 160);
        }
      }
    } else if (vlState.handsFree) {
      startRecording();
    }
  }

  async function handleMicClick() {
    if (vlState.isSpeaking) {
      stopAudio();
      if (!vlState.isProcessing) await startRecording();
      return;
    }
    if (!vlState.callActive) {
      vlState.callActive = true;
      startTimer();
      updateUiControls();
      await startRecording();
      return;
    }
    if (vlState.isRecording) stopRecording(true);
    else await startRecording();
  }

  async function generateReport() {
    const btn = qEl("vlReportBtn");
    if (vlState.isProcessing) return;
    if (vlState.mode === "quiz-examiner" && !vlState.quiz.results.length) return;
    if (vlState.mode === "english-coach" && !vlState.turns.length) return;

    if (btn) { btn.disabled = true; btn.textContent = "..."; }
    try {
      const messages =
        vlState.mode === "quiz-examiner"
          ? [
              { role: "system", content: "Summarize quiz performance concisely: 1) Strengths, 2) Weak topics/rules to review, 3) 2-3 targeted practice tips." },
              { role: "user", content: JSON.stringify(vlState.quiz.results) },
            ]
          : [
              { role: "system", content: "Create a concise Corporate English Progress Report: 1) Fluency & Readiness Score (/10), 2) Key Strengths, 3) Recurring Mistakes to Fix, 4) 3 Executive Practice Phrases." },
              { role: "user", content: vlState.turns.filter((t) => !t.isError).map((t) => `${t.role}: ${t.text}`).join("\n") },
            ];
      const res = await fetch("/api/voice/chat", {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ model: vlState.llmModel, stream: false, temperature: 0.3, reasoning_effort: "low", messages }),
      });
      const json = await res.json();
      if (res.ok) {
        vlState.reportText = json.choices?.[0]?.message?.content || "";
        vlState.mobilePane = "insights";
        renderInsights();
      }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Report"; }
    }
  }

  function resetSession() {
    if (vlState.isProcessing) return;
    vlState.callActive = false;
    vlState.abortController?.abort();
    stopTimer();
    stopRecording(false);
    releaseMicStream();
    stopAudio();
    vlState.turns = [];
    vlState.coachCards = [];
    vlState.avgScore = null;
    vlState.reportText = "";
    vlState.quiz.currentIndex = 0;
    vlState.quiz.attemptsOnCurrent = 0;
    vlState.quiz.currentWrongAnswers = [];
    vlState.quiz.questionStartedAt = 0;
    vlState.quiz.lastMistake = null;
    vlState.quiz.results = [];
    vlState.quiz.completed = false;
    qEl("vlTimer").textContent = "00:00";
    qEl("vlLatencyMeta").textContent = "Ready";
    setStage(null);
    renderPinnedQuestion();
    renderTranscript();
    renderInsights();
  }

  function bindEvents() {
    rootEl.querySelectorAll("[data-vl-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (vlState.isProcessing) return;
        vlState.mode = btn.dataset.vlMode;
        vlState.mobilePane = "session";
        saveSaved();
        resetSession();
      });
    });

    qEl("vlMobileSessionBtn")?.addEventListener("click", () => { vlState.mobilePane = "session"; updateUiControls(); });
    qEl("vlMobileInsightsBtn")?.addEventListener("click", () => { vlState.mobilePane = "insights"; updateUiControls(); });

    qEl("vlSettingsBtn")?.addEventListener("click", () => {
      vlState.settingsOpen = !vlState.settingsOpen;
      qEl("vlSettingsDrawer").hidden = !vlState.settingsOpen;
    });

    qEl("vlLanguageSelect")?.addEventListener("change", (e) => { vlState.language = e.target.value; saveSaved(); renderTranscript(); });
    qEl("vlSttSelect")?.addEventListener("change", (e) => { vlState.sttModel = e.target.value; saveSaved(); });
    qEl("vlLlmSelect")?.addEventListener("change", (e) => { vlState.llmModel = e.target.value; saveSaved(); });
    qEl("vlTtsSelect")?.addEventListener("change", (e) => { vlState.ttsModel = e.target.value; saveSaved(); });
    qEl("vlVoiceSelect")?.addEventListener("change", (e) => { vlState.voice = e.target.value; saveSaved(); });
    qEl("vlPauseSelect")?.addEventListener("change", (e) => { vlState.pauseWaitMs = Number(e.target.value); saveSaved(); updateUiControls(); });
    qEl("vlCoachLevelSelect")?.addEventListener("change", (e) => { vlState.coachLevel = e.target.value; saveSaved(); renderInsights(); });
    qEl("vlCoachFocusSelect")?.addEventListener("change", (e) => { vlState.coachFocus = e.target.value; saveSaved(); });
    qEl("vlHandsfreeCheck")?.addEventListener("change", (e) => { vlState.handsFree = e.target.checked; saveSaved(); updateUiControls(); });

    qEl("vlCallBtn")?.addEventListener("click", toggleCall);
    qEl("vlMicBtn")?.addEventListener("click", handleMicClick);
    qEl("vlResetBtn")?.addEventListener("click", resetSession);
    qEl("vlReportBtn")?.addEventListener("click", generateReport);

    qEl("vlTextForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = qEl("vlTextInput");
      const val = (input?.value || "").trim();
      if (!val || vlState.isProcessing) return;
      input.value = "";
      await processTurn({ textInput: val });
    });
  }

  window.VoiceLab = {
    init() {
      rootEl = document.getElementById("voiceScreenContent");
      if (!rootEl) return;
      if (!vlState.initialized) {
        vlState.initialized = true;
        loadSaved();
        rootEl.innerHTML = buildShellHtml();
        qEl("vlLanguageSelect").value = vlState.language;
        qEl("vlVoiceSelect").value = vlState.voice;
        qEl("vlPauseSelect").value = String(vlState.pauseWaitMs);
        qEl("vlCoachLevelSelect").value = vlState.coachLevel;
        qEl("vlCoachFocusSelect").value = vlState.coachFocus;
        qEl("vlHandsfreeCheck").checked = vlState.handsFree;
        bindEvents();
        renderPinnedQuestion();
        renderTranscript();
        renderInsights();
        void loadModels();
      }
    },
    pause() {
      if (!vlState.initialized) return;
      stopRecording(false);
      releaseMicStream();
      stopAudio();
    },
  };
})();
