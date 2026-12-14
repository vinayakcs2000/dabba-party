(() => {
  "use strict";
  const app = window.DabbaApp;
  if (!app) return;
  const {state,$,showScreen,playTone,stopClocks,escapeHtml} = app;
  function loadQuestion() {
    stopClocks(); state.selectedAnswer = null; state.revealed = false; state.blurLevel = 0;
    const q = state.config.questions[state.currentIndex], g = state.config.game;
    const total = state.config.questions.length;
    $("questionCounter").textContent = `QUESTION ${String(state.currentIndex+1).padStart(2,"0")} / ${String(total).padStart(2,"0")}`;
    $("hintText").textContent = g.showHints === false ? "The host can reveal a hint if needed." : (q.hint || "No hint for this one. Trust your taste buds!");
    $("hintText").parentElement.parentElement.classList.toggle("hidden", g.showHints === false);
    $("questionDescription").textContent = q.description || "A mystery dish is waiting to be discovered.";
    $("foodImage").onerror = () => { $("foodImage").classList.add("hidden"); $("imagePlaceholder").classList.remove("hidden"); };
    $("foodImage").onload = () => { $("foodImage").classList.remove("hidden"); $("imagePlaceholder").classList.add("hidden"); };
    // Apply the blur BEFORE assigning the image source so there is no clear-image flash.
    const initialBlur = Math.max(1, Number(g.startBlurPx ?? 24));
    $("foodImage").style.filter = `blur(${initialBlur}px)`;
    $("foodImage").style.transform = "scale(1.08)";
    $("foodImage").style.setProperty("--photo-blur", `${initialBlur}px`);
    $("photoFrame").style.setProperty("--photo-blur", `${initialBlur}px`);
    $("blurProgress").style.width = "0%";
    $("blurPercent").textContent = "0% CLEAR";
    $("blurStatus").textContent = "LEVEL 1 · SUPER BLURRY";
    $("foodImage").src = q.blurImage || q.image;
    $("timer").textContent = Number(g.timerSeconds || 15); $("timer").classList.remove("timer-low");
    $("answerOptions").innerHTML = "";
    q.options.forEach((option,index) => {
      const button = document.createElement("button");
      button.className = "answer-option";
      button.innerHTML = `<span class="option-letter">${String.fromCharCode(65+index)}.</span>${escapeHtml(option)}`;
      button.addEventListener("click", () => selectAnswer(option,button));
      $("answerOptions").appendChild(button);
    });
    $("revealAnswerBtn").disabled = false; $("revealAnswerBtn").textContent = "REVEAL ANSWER";
    $("nextBtn").disabled = true;
    showScreen("gameScreen");
    startTimer(); if (g.progressiveBlur !== false) startBlur();
  }
  function selectAnswer(option,button) {
    if (state.revealed) return;
    state.selectedAnswer = option;
    document.querySelectorAll(".answer-option").forEach(b => b.classList.remove("selected"));
    button.classList.add("selected"); playTone(500,.08);
  }
  function startTimer() {
    state.secondsLeft = Number(state.config.game.timerSeconds || 15);
    state.timerId = setInterval(() => {
      if (state.revealed) return;
      state.secondsLeft--;
      $("timer").textContent = Math.max(0,state.secondsLeft);
      if (state.secondsLeft <= 5) $("timer").classList.add("timer-low");
      if (state.secondsLeft <= 0) {
        clearInterval(state.timerId); state.timerId = null;
        // Time expiry stops at 80% clarity. Never reveal the full-resolution view here.
        setBlurClarity(0.8);
        if (state.blurId) { clearInterval(state.blurId); state.blurId = null; }
      }
    },1000);
  }
  function setBlurClarity(clarity) {
    const g = state.config.game;
    const start = Math.max(1, Number(g.startBlurPx ?? 24));
    const boundedClarity = Math.max(0, Math.min(0.8, clarity));
    const blur = start * (1 - boundedClarity);
    $("foodImage").style.filter = `blur(${blur}px)`;
    $("foodImage").style.transform = `scale(${1.08 - .08 * boundedClarity})`;
    $("blurProgress").style.width = `${(boundedClarity / 0.8) * 100}%`;
    $("blurPercent").textContent = `${Math.round(boundedClarity * 100)}% CLEAR`;
    $("blurStatus").textContent = boundedClarity >= 0.8
      ? "LEVEL 3 · 80% CLEAR · ANSWER STILL HIDDEN"
      : boundedClarity > .4 ? "LEVEL 2 · GETTING CLEARER" : "LEVEL 1 · SUPER BLURRY";
  }
  function startBlur() {
    const g = state.config.game;
    const totalMs = Math.max(1, Number(g.timerSeconds || 15)) * 1000;
    const startedAt = Date.now();
    // Update smoothly and cap at 80% clarity, leaving visible blur until host reveals.
    state.blurId = setInterval(() => {
      if (state.revealed) return;
      const elapsed = Math.min(totalMs, Date.now() - startedAt);
      const clarity = 0.8 * (elapsed / totalMs);
      setBlurClarity(clarity);
      if (elapsed >= totalMs) {
        clearInterval(state.blurId);
        state.blurId = null;
      }
    }, 100);
  }
  function revealAnswer() {
    if (state.revealed) return;
    state.revealed = true; stopClocks();
    const q = state.config.questions[state.currentIndex];
    const correct = state.selectedAnswer === q.correctAnswer;
    document.querySelectorAll(".answer-option").forEach(button => {
      button.disabled = true;
      const label = button.textContent.replace(/^[A-Z]\.\s*/,"");
      if (label === q.correctAnswer) button.classList.add("correct");
      else if (label === state.selectedAnswer) button.classList.add("wrong");
    });
    // Full clarity is reserved for the host's explicit Reveal Answer action.
    $("foodImage").style.filter = "blur(0px)"; $("foodImage").style.transform = "scale(1)";
    $("blurProgress").style.width = "100%"; $("blurPercent").textContent = "100% CLEAR";
    $("blurStatus").textContent = "ANSWER REVEALED";
    $("revealAnswerBtn").disabled = true; $("revealAnswerBtn").textContent = "ANSWER CHECKED";
    $("nextBtn").disabled = false;
    $("resultIcon").textContent = correct ? "🎉" : "😄";
    $("resultEyebrow").textContent = correct ? "THAT'S CORRECT!" : state.selectedAnswer ? "NICE TRY!" : "TIME TO REVEAL!";
    $("resultTitle").textContent = correct ? "YOU GOT IT!" : "THE MYSTERY IS SOLVED!";
    $("resultFoodName").textContent = q.foodName;
    $("resultDescription").textContent = q.description || "";
    $("resultImage").src = q.image;
    $("resultImage").onerror = () => { $("resultImage").style.opacity = ".2"; };
    playTone(correct ? 880 : 360,.25,correct ? "sine" : "triangle");
    showScreen("resultScreen");
  }
  function nextQuestion() {
    if (!state.revealed) return;
    if (state.currentIndex + 1 < state.config.questions.length) {
      state.currentIndex++; loadQuestion();
    } else {
      stopClocks(); window.DabbaMenuReveal.show();
    }
  }
  $("revealAnswerBtn").addEventListener("click",revealAnswer);
  $("nextBtn").addEventListener("click",() => { if (state.revealed) nextQuestion(); });
  $("resultNextBtn").addEventListener("click",nextQuestion);
  window.DabbaGame = {loadQuestion,revealAnswer};
})();