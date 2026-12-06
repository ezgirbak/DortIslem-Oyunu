/* =========================================================
   app.js — Neşeli Dört İşlem Oyun Mantığı (1 Kişi & 2 Kişi)
   Sesli okuma, nazik geri bildirim ve erişilebilirlik desteği
   ========================================================= */

(function () {
  "use strict";

  const AVATARS = ["🦉", "🦊", "🐼", "🦁", "🐢", "🐰", "🚀", "🌟"];
  const LETTERS = ["A", "B", "C", "D"];
  const PRAISES = [
    "Harika çözdün!",
    "Süpersin!",
    "Çok güzel!",
    "Aferin sana!",
    "Tam isabet!"
  ];

  const state = {
    mode: "1p",            // "1p" | "2p"
    op: "all",             // "all" | "add" | "sub" | "mul" | "div" | "round"
    level: "progressive",  // "progressive" | "easy" | "medium" | "hard"
    count: 8,              // 6 | 8 | 12
    soundOn: true,
    largeText: false,
    p1: { name: "1. Oyuncu", avatarIdx: 0, score: 0, correct: 0 },
    p2: { name: "2. Oyuncu", avatarIdx: 1, score: 0, correct: 0 },
    questions: [],
    currentIndex: 0,
    currentTurn: 0,   // 0 -> p1, 1 -> p2
    answeredCurrent: false,
    hadMistakeOnCurrent: false,
    audioCtx: null
  };

  // ---- DOM Referansları ----
  const $ = (id) => document.getElementById(id);

  const screenSetup = $("screen-setup");
  const screenGame = $("screen-game");
  const screenResult = $("screen-result");

  const btnHome = $("btn-home");
  const btnFontSize = $("btn-font-size");
  const btnSound = $("btn-sound");
  const soundIcon = $("sound-icon");

  const p1NameInput = $("p1-name");
  const p2NameInput = $("p2-name");
  const p1AvatarBtn = $("p1-avatar-btn");
  const p2AvatarBtn = $("p2-avatar-btn");
  const p2ConfigBox = $("p2-config-box");

  const hud1p = $("hud-1p");
  const hud2p = $("hud-2p");

  const questionTextEl = $("question-text");
  const visualStageEl = $("visual-stage");
  const opBadgeEl = $("op-badge");
  const diffBadgeEl = $("diff-badge");
  const optionsGridEl = $("options-grid");
  const hintBoxEl = $("hint-box");
  const hintContentEl = $("hint-content");
  const feedbackBarEl = $("feedback-bar");
  const feedbackIconEl = $("feedback-icon");
  const feedbackTitleEl = $("feedback-title");
  const feedbackDetailEl = $("feedback-detail");
  const btnNext = $("btn-next");
  const btnSpeak = $("btn-speak");
  const btnHint = $("btn-hint");

  // ---- Yumuşak Ses Efektleri (Web Audio API) ----
  function playTone(type) {
    if (!state.soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!state.audioCtx) state.audioCtx = new AudioCtx();
      const ctx = state.audioCtx;
      if (ctx.state === "suspended") ctx.resume();

      const now = ctx.currentTime;
      const notes =
        type === "correct"
          ? [523.25, 659.25, 783.99]
          : type === "win"
          ? [523.25, 659.25, 783.99, 1046.5]
          : [330, 293.66];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type === "wrong" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);

        gain.gain.setValueAtTime(0.001, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.24);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.25);
      });
    } catch (_) {
      // Ses desteklenmiyorsa sessizce devam et
    }
  }

  // ---- Sesli Okuma (Türkçe TTS) ----
  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    btnSpeak.classList.remove("speaking");
  }

  function speakCurrentQuestion() {
    const q = state.questions[state.currentIndex];
    if (!q || !("speechSynthesis" in window)) return;

    stopSpeaking();
    const utter = new SpeechSynthesisUtterance(q.speakText);
    utter.lang = "tr-TR";
    utter.rate = 0.9;
    utter.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const trVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("tr"));
    if (trVoice) utter.voice = trVoice;

    btnSpeak.classList.add("speaking");
    utter.onend = () => btnSpeak.classList.remove("speaking");
    utter.onerror = () => btnSpeak.classList.remove("speaking");

    window.speechSynthesis.speak(utter);
  }

  // ---- Konfeti Kutlaması ----
  function launchConfetti(pieceCount) {
    const layer = $("confetti-layer");
    layer.innerHTML = "";
    const colors = ["#1a56b0", "#1f8a4c", "#ffb703", "#ff595e", "#6b46c1", "#00b4d8"];
    const total = pieceCount || 24;

    for (let i = 0; i < total; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = Math.random() * 0.35 + "s";
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(piece);
    }

    setTimeout(() => {
      layer.innerHTML = "";
    }, 2200);
  }

  // ---- Ekran Geçişleri ----
  function showScreen(target) {
    stopSpeaking();
    [screenSetup, screenGame, screenResult].forEach((el) => el.classList.remove("active"));
    target.classList.add("active");
    btnHome.classList.toggle("hidden", target === screenSetup);
  }

  // ---- Sayıları ve Kesirleri Görsel Kutucukla Vurgula ----
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderFractionMarkup(whole, num, den, pillMode) {
    const cls = pillMode ? "frac-pill" : "frac-inline";
    const wholeHtml = whole ? `<span class="frac-whole">${whole}</span>` : "";
    return `<span class="${cls}">${wholeHtml}<span class="frac-stack"><span class="frac-num">${num}</span><span class="frac-den">${den}</span></span></span>`;
  }

  function highlightNumbers(str) {
    return escapeHTML(str).replace(
      /(\d+)\s(\d+)\/(\d+)|([0-9▲★□]+)\/([0-9▲★□]+)|(\d+)/g,
      (match, mWhole, mNum, mDen, fNum, fDen, plainNum) => {
        if (mWhole !== undefined) {
          return renderFractionMarkup(mWhole, mNum, mDen, true);
        }
        if (fNum !== undefined) {
          return renderFractionMarkup("", fNum, fDen, true);
        }
        return `<span class="num-pill">${plainNum}</span>`;
      }
    );
  }

  function formatInlineFractions(str) {
    return escapeHTML(str).replace(
      /(\d+)\s(\d+)\/(\d+)|([0-9▲★□]+)\/([0-9▲★□]+)/g,
      (match, mWhole, mNum, mDen, fNum, fDen) => {
        if (mWhole !== undefined) {
          return renderFractionMarkup(mWhole, mNum, mDen, false);
        }
        return renderFractionMarkup("", fNum, fDen, false);
      }
    );
  }

  function formatQuestionHTML(q) {
    let html = `<div class="question-lines">${highlightNumbers(q.intro)}`;
    if (q.bullets && q.bullets.length) {
      html += `<ul class="question-bullet-list">${q.bullets
        .map((b) => `<li>${highlightNumbers(b)}</li>`)
        .join("")}</ul>`;
    }
    html += `<span class="question-ask">${highlightNumbers(q.ask)}</span></div>`;
    return html;
  }

  // ---- Kurulum Etkileşimleri ----
  function setupListeners() {
    // Mod seçimi (1P / 2P)
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-mode]").forEach((b) => {
          b.classList.remove("selected");
          b.setAttribute("aria-checked", "false");
        });
        btn.classList.add("selected");
        btn.setAttribute("aria-checked", "true");
        state.mode = btn.dataset.mode;
        p2ConfigBox.classList.toggle("hidden", state.mode !== "2p");
      });
    });

    // Avatar değiştirme
    p1AvatarBtn.addEventListener("click", () => {
      state.p1.avatarIdx = (state.p1.avatarIdx + 1) % AVATARS.length;
      p1AvatarBtn.textContent = AVATARS[state.p1.avatarIdx];
    });

    p2AvatarBtn.addEventListener("click", () => {
      state.p2.avatarIdx = (state.p2.avatarIdx + 1) % AVATARS.length;
      p2AvatarBtn.textContent = AVATARS[state.p2.avatarIdx];
    });

    // İşlem türü seçimi
    document.querySelectorAll("[data-op]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-op]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        state.op = btn.dataset.op;
      });
    });

    // Seviye seçimi
    document.querySelectorAll("[data-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-level]").forEach((b) => {
          b.classList.remove("selected");
          b.setAttribute("aria-checked", "false");
        });
        btn.classList.add("selected");
        btn.setAttribute("aria-checked", "true");
        state.level = btn.dataset.level;
      });
    });

    // Soru sayısı seçimi
    document.querySelectorAll("[data-count]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-count]").forEach((b) => {
          b.classList.remove("selected");
          b.setAttribute("aria-checked", "false");
        });
        btn.classList.add("selected");
        btn.setAttribute("aria-checked", "true");
        state.count = parseInt(btn.dataset.count, 10);
      });
    });

    // Üst araç çubuğu
    btnFontSize.addEventListener("click", () => {
      state.largeText = !state.largeText;
      document.body.classList.toggle("large-text", state.largeText);
      btnFontSize.classList.toggle("active", state.largeText);
      btnFontSize.setAttribute("aria-pressed", String(state.largeText));
    });

    btnSound.addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      btnSound.classList.toggle("active", state.soundOn);
      btnSound.setAttribute("aria-pressed", String(state.soundOn));
      soundIcon.textContent = state.soundOn ? "🔔" : "🔇";
      btnSound.querySelector(".tool-label").textContent = state.soundOn ? "Ses Açık" : "Ses Kapalı";
      if (!state.soundOn) stopSpeaking();
    });

    btnHome.addEventListener("click", () => {
      showScreen(screenSetup);
    });

    // Başla / Tekrar Oyna / Ayarlara Dön
    $("btn-start").addEventListener("click", startGame);
    $("btn-replay").addEventListener("click", startGame);
    $("btn-back-setup").addEventListener("click", () => showScreen(screenSetup));

    // Soru içi butonlar
    btnSpeak.addEventListener("click", speakCurrentQuestion);
    btnHint.addEventListener("click", () => {
      hintBoxEl.classList.toggle("hidden");
    });
    btnNext.addEventListener("click", nextQuestion);

    // Klavye kısayolları (A-D veya 1-4, Enter)
    document.addEventListener("keydown", (e) => {
      if (!screenGame.classList.contains("active")) return;
      const key = e.key.toUpperCase();
      const idxMap = { "1": 0, "2": 1, "3": 2, "4": 3, "A": 0, "B": 1, "C": 2, "D": 3 };
      if (key in idxMap && !state.answeredCurrent) {
        const btns = optionsGridEl.querySelectorAll(".option-btn");
        if (btns[idxMap[key]] && !btns[idxMap[key]].disabled) {
          btns[idxMap[key]].click();
        }
      } else if (e.key === "Enter" && !feedbackBarEl.classList.contains("hidden")) {
        btnNext.click();
      }
    });
  }

  // ---- Oyunu Başlat ----
  function startGame() {
    state.p1.name = p1NameInput.value.trim() || "1. Oyuncu";
    state.p2.name = p2NameInput.value.trim() || "2. Oyuncu";
    state.p1.score = 0;
    state.p1.correct = 0;
    state.p2.score = 0;
    state.p2.correct = 0;
    state.currentIndex = 0;
    state.currentTurn = 0;

    state.questions = window.QuestionBank.generateQuestionSet(
      state.op,
      state.level,
      state.count,
      state.mode === "2p"
    );

    if (state.mode === "1p") {
      hud1p.classList.remove("hidden");
      hud2p.classList.add("hidden");
      $("hud-1p-avatar").textContent = AVATARS[state.p1.avatarIdx];
      $("hud-1p-name").textContent = state.p1.name;
    } else {
      hud1p.classList.add("hidden");
      hud2p.classList.remove("hidden");
      $("p1-hud-avatar").textContent = AVATARS[state.p1.avatarIdx];
      $("p1-hud-name").textContent = state.p1.name;
      $("p1-racer-token").textContent = AVATARS[state.p1.avatarIdx];

      $("p2-hud-avatar").textContent = AVATARS[state.p2.avatarIdx];
      $("p2-hud-name").textContent = state.p2.name;
      $("p2-racer-token").textContent = AVATARS[state.p2.avatarIdx];
    }

    showScreen(screenGame);
    renderCurrentQuestion();
  }

  // ---- HUD Güncelleme ----
  function updateHUD() {
    const total = state.questions.length;
    const currentNum = state.currentIndex + 1;

    if (state.mode === "1p") {
      $("q-counter-1p").textContent = `Soru ${currentNum} / ${total}`;
      $("score-1p").textContent = state.p1.score;
      const pct = Math.round((state.currentIndex / total) * 100);
      $("progress-fill-1p").style.width = `${pct}%`;
    } else {
      const activePlayer = state.currentTurn === 0 ? state.p1 : state.p2;
      const activeAvatar = AVATARS[activePlayer.avatarIdx];
      const banner = $("turn-banner");
      banner.classList.toggle("p2-turn", state.currentTurn === 1);
      $("turn-avatar").textContent = activeAvatar;
      $("turn-text").textContent = `Sıra: ${activePlayer.name}`;
      const roundNum = Math.floor(state.currentIndex / 2) + 1;
      const totalRounds = total / 2;
      $("q-counter-2p").textContent = `Tur ${roundNum}/${totalRounds} • Soru ${currentNum}/${total}`;

      $("p1-race-row").classList.toggle("active-turn", state.currentTurn === 0);
      $("p2-race-row").classList.toggle("active-turn", state.currentTurn === 1);

      const perPlayerQuestions = total / 2;
      const p1Pct = Math.min(100, 8 + Math.round((state.p1.correct / perPlayerQuestions) * 92));
      const p2Pct = Math.min(100, 8 + Math.round((state.p2.correct / perPlayerQuestions) * 92));

      $("p1-score").textContent = `${state.p1.score} ⭐`;
      $("p2-score").textContent = `${state.p2.score} ⭐`;
      $("p1-lane-fill").style.width = `${p1Pct}%`;
      $("p2-lane-fill").style.width = `${p2Pct}%`;
    }
  }

  // ---- Mevcut Soruyu Ekrana Çiz ----
  function renderCurrentQuestion() {
    stopSpeaking();
    const q = state.questions[state.currentIndex];
    state.answeredCurrent = false;
    state.hadMistakeOnCurrent = false;

    updateHUD();

    opBadgeEl.className = `op-badge ${q.badgeClass}`;
    opBadgeEl.textContent = `${q.opSymbol} ${q.opLabel}`;
    diffBadgeEl.className = `diff-badge ${q.diffBadgeClass}`;
    diffBadgeEl.textContent = `${q.diffEmoji} ${q.diffLabel}`;

    visualStageEl.innerHTML = window.VisualRenderer.renderVisual(q.visual);
    questionTextEl.innerHTML = formatQuestionHTML(q);

    hintContentEl.innerHTML = formatInlineFractions(q.hint);
    hintBoxEl.classList.add("hidden");
    feedbackBarEl.classList.add("hidden");
    feedbackBarEl.classList.remove("success", "try-again");

    optionsGridEl.innerHTML = "";
    q.options.forEach((optValue, idx) => {
      const optStr = String(optValue);
      const isLongText = optStr.length >= 9 || optStr.includes("<") || optStr.includes(">") || optStr.includes(",");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.dataset.value = optStr;
      btn.innerHTML = `
        <span class="option-letter">${LETTERS[idx]}</span>
        <span class="option-val${isLongText ? " is-text-opt" : ""}">${formatInlineFractions(optStr)}</span>
      `;
      btn.addEventListener("click", () => handleOptionSelect(btn, optValue));
      optionsGridEl.appendChild(btn);
    });

    const isLast = state.currentIndex === state.questions.length - 1;
    btnNext.querySelector("span").textContent = isLast ? "Sonuçları Gör" : "Sonraki Soru";
  }

  // ---- Cevap Seçimi ----
  function handleOptionSelect(btn, chosenValue) {
    if (state.answeredCurrent) return;
    const q = state.questions[state.currentIndex];
    const isCorrect = chosenValue === q.answer;
    const activePlayer = state.mode === "1p" || state.currentTurn === 0 ? state.p1 : state.p2;

    if (isCorrect) {
      state.answeredCurrent = true;
      btn.classList.add("is-correct");
      optionsGridEl.querySelectorAll(".option-btn").forEach((b) => (b.disabled = true));

      const pts = state.hadMistakeOnCurrent ? 5 : 10;
      activePlayer.score += pts;
      activePlayer.correct += 1;

      playTone("correct");
      launchConfetti(18);

      const praise = PRAISES[Math.floor(Math.random() * PRAISES.length)];
      feedbackBarEl.className = "feedback-bar success";
      feedbackIconEl.textContent = "🌟";
      feedbackTitleEl.textContent =
        state.mode === "2p" ? `${praise} (${activePlayer.name})` : praise;
      feedbackDetailEl.innerHTML = formatInlineFractions(q.explain);
      feedbackBarEl.classList.remove("hidden");
      btnNext.classList.remove("hidden");

      if (state.mode === "1p") {
        $("score-1p").textContent = state.p1.score;
        const pct = Math.round(((state.currentIndex + 1) / state.questions.length) * 100);
        $("progress-fill-1p").style.width = `${pct}%`;
      } else {
        updateHUD();
      }
      return;
    }

    // Yanlış cevap durumu
    state.hadMistakeOnCurrent = true;
    btn.classList.add("is-wrong");
    btn.disabled = true;
    playTone("wrong");

    if (state.mode === "1p") {
      // 1 kişilik modda öğrenciyi yormadan tekrar denemesine izin ver
      hintBoxEl.classList.remove("hidden");
      feedbackBarEl.className = "feedback-bar try-again";
      feedbackIconEl.textContent = "💛";
      feedbackTitleEl.textContent = "Yaklaştın! Tekrar deneyebilirsin.";
      feedbackDetailEl.textContent = "İpucuna bakıp başka bir seçenek seçebilirsin.";
      feedbackBarEl.classList.remove("hidden");
      btnNext.classList.add("hidden");
    } else {
      // 2 kişilik modda sıra adil kalsın: doğru cevabı nazikçe gösterip sonraki tura geç
      state.answeredCurrent = true;
      optionsGridEl.querySelectorAll(".option-btn").forEach((b) => {
        b.disabled = true;
        if (b.dataset.value === String(q.answer)) {
          b.classList.add("is-correct");
        }
      });

      feedbackBarEl.className = "feedback-bar try-again";
      feedbackIconEl.textContent = "💡";
      feedbackTitleEl.innerHTML = formatInlineFractions(`Çok yaklaştın! Doğru cevap ${q.answer}.`);
      feedbackDetailEl.innerHTML = formatInlineFractions(q.explain);
      feedbackBarEl.classList.remove("hidden");
      btnNext.classList.remove("hidden");
      btnNext.classList.remove("hidden");
    }
  }

  // ---- Sonraki Soru / Oyun Sonu ----
  function nextQuestion() {
    btnNext.classList.remove("hidden");
    if (state.currentIndex + 1 < state.questions.length) {
      state.currentIndex += 1;
      if (state.mode === "2p") {
        state.currentTurn = state.currentTurn === 0 ? 1 : 0;
      }
      renderCurrentQuestion();
    } else {
      showResultScreen();
    }
  }

  function showResultScreen() {
    showScreen(screenResult);
    playTone("win");
    launchConfetti(40);

    const summaryEl = $("result-summary");
    summaryEl.innerHTML = "";

    if (state.mode === "1p") {
      $("result-trophy").textContent = "🏆";
      $("result-heading").textContent = `Tebrikler ${state.p1.name}!`;
      $("result-subtitle").textContent = "Tüm soruları tamamladın. Çok güzel çalıştın!";

      summaryEl.innerHTML = `
        <div class="result-stat-card winner">
          <div class="result-avatar">${AVATARS[state.p1.avatarIdx]}</div>
          <div class="result-player-name">${escapeHTML(state.p1.name)}</div>
          <div class="result-score-big">${state.p1.score} ⭐</div>
          <div class="result-detail">${state.questions.length} sorudan ${state.p1.correct} doğru</div>
        </div>
      `;
    } else {
      const p1Score = state.p1.score;
      const p2Score = state.p2.score;
      const perPlayer = state.questions.length / 2;

      if (p1Score > p2Score) {
        $("result-trophy").textContent = "🏆";
        $("result-heading").textContent = `Kazanan: ${state.p1.name}!`;
        $("result-subtitle").textContent = "İkiniz de harika yarıştınız!";
      } else if (p2Score > p1Score) {
        $("result-trophy").textContent = "🏆";
        $("result-heading").textContent = `Kazanan: ${state.p2.name}!`;
        $("result-subtitle").textContent = "İkiniz de harika yarıştınız!";
      } else {
        $("result-trophy").textContent = "🤝";
        $("result-heading").textContent = "Berabere! İkiniz de Kazandınız!";
        $("result-subtitle").textContent = "Eşit puanla harika bir oyun çıkardınız!";
      }

      summaryEl.innerHTML = `
        <div class="result-stat-card ${p1Score >= p2Score ? "winner" : ""}">
          <div class="result-avatar">${AVATARS[state.p1.avatarIdx]}</div>
          <div class="result-player-name">${escapeHTML(state.p1.name)}</div>
          <div class="result-score-big">${p1Score} ⭐</div>
          <div class="result-detail">${perPlayer} soruda ${state.p1.correct} doğru</div>
        </div>
        <div class="result-stat-card ${p2Score >= p1Score ? "winner" : ""}">
          <div class="result-avatar">${AVATARS[state.p2.avatarIdx]}</div>
          <div class="result-player-name">${escapeHTML(state.p2.name)}</div>
          <div class="result-score-big">${p2Score} ⭐</div>
          <div class="result-detail">${perPlayer} soruda ${state.p2.correct} doğru</div>
        </div>
      `;
    }
  }

  // ---- Başlat ----
  setupListeners();
})();
