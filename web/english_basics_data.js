/** English Basics Study Guide Data (Minimal Starter — Expandable Stage by Stage) */
window.ENGLISH_BASICS_DATA = {
  meta: {
    title: "English Basics — Study Notes",
    subtitle: "Clean, step-by-step foundations starting from letters and sounds. Add new lessons as you learn."
  },
  stages: [
    {
      id: 1,
      title: "Stage 1 — Letters & Sounds",
      subtitle: "Alphabet foundations (Vowels & Consonants)",
      levels: [
        {
          id: 1,
          badge: "Level 1 · Starter",
          title: "Vowels & Consonants",
          overview: "The English alphabet has 26 letters, grouped into 5 vowels (plus Y as a semi-vowel) and 21 consonants.",
          shortSummary: [
            "English has 26 letters: 5 Vowels (A, E, I, O, U) + 21 Consonants.",
            "Y works as a consonant at the start of 'yes', and as a vowel sound in 'sky' or 'happy'.",
            "Use 'an' before a vowel SOUND (an apple, an hour) and 'a' before a consonant SOUND (a book, a university)."
          ],
          masteryTargets: [
            "Recall the 5 standard vowels (A, E, I, O, U) immediately.",
            "Identify the 21 consonant letters.",
            "Tell when Y acts as a vowel sound vs. a consonant.",
            "Pick 'a' or 'an' by listening for a vowel sound vs. consonant sound."
          ],
          topics: [
            {
              id: "e1-vowels",
              title: "Vowels (A, E, I, O, U & Y)",
              tag: "Alphabet Core",
              shortNotes: [
                "5 core vowels: A, E, I, O, U",
                "Semi-vowel Y: sounds like a vowel in words without A/E/I/O/U (e.g., sky, rhythm, gym)",
                "Vowel sounds flow openly with an unblocked breath"
              ],
              fullNotesHtml: `
                <div class="eng-def-box">
                  <strong>Core Definition:</strong> A <strong>vowel</strong> is an open vocal sound made without blocking airflow with your teeth, lips, or tongue.
                </div>
                <div class="eng-grid-2">
                  <div class="eng-mini-card">
                    <h4>The 5 Core Vowels</h4>
                    <div class="eng-letter-strip" aria-label="Five vowels">
                      <span class="eng-letter-badge is-vowel">A</span>
                      <span class="eng-letter-badge is-vowel">E</span>
                      <span class="eng-letter-badge is-vowel">I</span>
                      <span class="eng-letter-badge is-vowel">O</span>
                      <span class="eng-letter-badge is-vowel">U</span>
                    </div>
                    <p><strong>apple · egg · igloo · octopus · umbrella</strong></p>
                  </div>
                  <div class="eng-mini-card">
                    <h4>Sometimes Y (Semi-Vowel)</h4>
                    <div class="eng-letter-strip">
                      <span class="eng-letter-badge is-semi">Y</span>
                    </div>
                    <p><strong>Consonant role:</strong> <em>yes, yellow</em><br><strong>Vowel role:</strong> <em>sky, my, gym, happy</em></p>
                  </div>
                </div>
                <div class="eng-tip-box">
                  <strong>Sound Rule ('a' vs 'an'):</strong> Pick the article from the <em>spoken first sound</em>, not spelling — <strong>an umbrella</strong> (vowel sound) vs. <strong>a university</strong> ("yoo" consonant sound).
                </div>
              `
            },
            {
              id: "e1-consonants",
              title: "Consonants (The Other 21 Letters)",
              tag: "Alphabet Core",
              shortNotes: [
                "21 consonant letters: B, C, D, F, G, H, J, K, L, M, N, P, Q, R, S, T, V, W, X, Y, Z",
                "Made by shaping or stopping airflow with your lips, tongue, or teeth",
                "Silent starting consonants (like H in 'hour') still leave a vowel sound"
              ],
              fullNotesHtml: `
                <div class="eng-def-box">
                  <strong>Core Definition:</strong> A <strong>consonant</strong> is any of the other 21 letters shaped by partially or briefly stopping airflow with your lips, teeth, or tongue.
                </div>
                <div class="eng-grid-2">
                  <div class="eng-mini-card">
                    <h4>The 21 Consonants</h4>
                    <div class="eng-letter-strip" aria-label="Consonant letters">
                      <span class="eng-letter-badge is-cons">B</span><span class="eng-letter-badge is-cons">C</span><span class="eng-letter-badge is-cons">D</span><span class="eng-letter-badge is-cons">F</span><span class="eng-letter-badge is-cons">G</span><span class="eng-letter-badge is-cons">H</span><span class="eng-letter-badge is-cons">J</span><span class="eng-letter-badge is-cons">K</span><span class="eng-letter-badge is-cons">L</span><span class="eng-letter-badge is-cons">M</span><span class="eng-letter-badge is-cons">N</span><span class="eng-letter-badge is-cons">P</span><span class="eng-letter-badge is-cons">Q</span><span class="eng-letter-badge is-cons">R</span><span class="eng-letter-badge is-cons">S</span><span class="eng-letter-badge is-cons">T</span><span class="eng-letter-badge is-cons">V</span><span class="eng-letter-badge is-cons">W</span><span class="eng-letter-badge is-cons">X</span><span class="eng-letter-badge is-semi">Y</span><span class="eng-letter-badge is-cons">Z</span>
                    </div>
                  </div>
                  <div class="eng-mini-card">
                    <h4>Silent Consonant Watch</h4>
                    <p>Words like <strong>hour</strong> and <strong>honest</strong> begin with a silent <em>H</em>, so the spoken word starts with a vowel sound (<em>an hour, an honest mistake</em>).</p>
                  </div>
                </div>
              `
            }
          ]
        }
      ]
    }
  ]
};
