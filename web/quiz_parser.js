(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.QuizParser = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function inferSubject(text) {
    const s = String(text || "").toLowerCase();
    if (
      /[0-9]+\s*[%+\-*/=^]|calculate|solve|percent|fraction|equation|square|sum|multiply|divide|algebra|area|perimeter/.test(
        s
      )
    ) {
      return "math";
    }
    if (
      /grammar|sentence|tense|verb|noun|pronoun|preposition|correct|fix|plural|article|punctuation|spelling/.test(s)
    ) {
      return "english";
    }
    return "general";
  }

  function parseCsvRow(line) {
    const cells = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        cells.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  }

  function normalizeQuestionItem(item, index) {
    if (!item || typeof item !== "object") return null;
    const question = String(item.question || item.q || item.prompt || "").trim();
    if (!question) return null;
    const expectedAnswer = String(
      item.expectedAnswer ?? item.answer ?? item.a ?? item.correctAnswer ?? ""
    ).trim();
    const subjectRaw = String(item.subject || item.topic || item.category || "").trim().toLowerCase();
    const subject = subjectRaw || inferSubject(`${question} ${expectedAnswer}`);
    const hint = String(item.hint || item.clue || "").trim();

    return {
      id: item.id ?? index + 1,
      subject,
      question,
      expectedAnswer,
      hint,
    };
  }

  function parseQuestionInput(rawText, filename = "") {
    const text = String(rawText || "").trim();
    if (!text) return [];

    const lowerName = String(filename || "").toLowerCase();

    if (lowerName.endsWith(".json") || text.startsWith("[") || text.startsWith("{")) {
      try {
        const parsed = JSON.parse(text);
        const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : null;
        if (list) {
          return list.map(normalizeQuestionItem).filter(Boolean);
        }
      } catch {
        if (lowerName.endsWith(".json")) {
          throw new Error("Invalid JSON file. Expected an array of { question, expectedAnswer } objects.");
        }
      }
    }

    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return [];

    const firstCols = parseCsvRow(lines[0]).map((c) => c.toLowerCase());
    const hasHeader =
      firstCols.includes("question") ||
      firstCols.includes("q") ||
      firstCols.includes("answer") ||
      firstCols.includes("expectedanswer");

    if (lowerName.endsWith(".csv") || hasHeader) {
      let startIdx = 0;
      let qIdx = 0;
      let aIdx = 1;
      let sIdx = 2;
      let hIdx = 3;

      if (hasHeader) {
        startIdx = 1;
        qIdx = Math.max(0, firstCols.findIndex((c) => c === "question" || c === "q" || c === "prompt"));
        aIdx = firstCols.findIndex((c) => c === "expectedanswer" || c === "answer" || c === "a" || c === "correctanswer");
        sIdx = firstCols.findIndex((c) => c === "subject" || c === "topic" || c === "category");
        hIdx = firstCols.findIndex((c) => c === "hint" || c === "clue");
      }

      const items = [];
      for (let i = startIdx; i < lines.length; i += 1) {
        const cols = parseCsvRow(lines[i]);
        const question = cols[qIdx] || "";
        if (!question) continue;
        items.push(
          normalizeQuestionItem(
            {
              id: items.length + 1,
              question,
              expectedAnswer: aIdx >= 0 ? cols[aIdx] || "" : "",
              subject: sIdx >= 0 ? cols[sIdx] || "" : "",
              hint: hIdx >= 0 ? cols[hIdx] || "" : "",
            },
            items.length
          )
        );
      }
      return items.filter(Boolean);
    }

    const items = [];
    for (const rawLine of lines) {
      const cleanedLine = rawLine.replace(/^\d+[.)]\s*/, "").trim();
      if (!cleanedLine) continue;

      if (cleanedLine.includes("|")) {
        const parts = cleanedLine.split("|").map((p) => p.trim());
        items.push(
          normalizeQuestionItem(
            {
              id: items.length + 1,
              question: parts[0],
              expectedAnswer: parts[1] || "",
              hint: parts[2] || "",
            },
            items.length
          )
        );
        continue;
      }

      const qaMatch = cleanedLine.match(/^(?:Q:\s*)?(.+?)\s+(?:A|Answer):\s*(.+)$/i);
      if (qaMatch) {
        items.push(
          normalizeQuestionItem(
            {
              id: items.length + 1,
              question: qaMatch[1],
              expectedAnswer: qaMatch[2],
            },
            items.length
          )
        );
        continue;
      }

      items.push(
        normalizeQuestionItem(
          {
            id: items.length + 1,
            question: cleanedLine,
            expectedAnswer: "",
          },
          items.length
        )
      );
    }

    return items.filter(Boolean);
  }

  function buildReportCsv(results) {
    const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const header = [
      "Question #",
      "Subject",
      "Question",
      "Expected Answer",
      "Final Answer",
      "Attempts",
      "First Try",
      "Status",
      "Time (s)",
    ];
    const rows = [header.map(escapeCell).join(",")];
    for (let i = 0; i < (results || []).length; i += 1) {
      const r = results[i];
      rows.push(
        [
          i + 1,
          r.subject || "general",
          r.question || "",
          r.expectedAnswer || "",
          r.finalAnswer || "",
          r.attempts ?? 1,
          r.passed && r.attempts === 1 ? "Yes" : "No",
          r.revealed ? "Revealed / Skipped" : r.passed ? "Passed" : "Pending",
          typeof r.timeMs === "number" ? (r.timeMs / 1000).toFixed(1) : "",
        ]
          .map(escapeCell)
          .join(",")
      );
    }
    return rows.join("\n");
  }

  return {
    buildReportCsv,
    inferSubject,
    parseQuestionInput,
  };
});
