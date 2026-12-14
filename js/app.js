(() => {
  "use strict";
  const state = {
    config: null, currentIndex: 0, selectedAnswer: null, revealed: false,
    timerId: null, blurId: null, secondsLeft: 0, blurLevel: 0,
    soundEnabled: true, audioContext: null
  };
  const $ = (id) => document.getElementById(id);
  const screens = ["welcomeScreen","gameScreen","resultScreen","finalScreen"];
  function showScreen(id) {
    screens.forEach(screen => $(screen).classList.toggle("hidden", screen !== id));
    window.scrollTo({top:0, behavior:"smooth"});
  }
  function showError(message) {
    const banner = $("errorBanner"); banner.textContent = message; banner.classList.remove("hidden");
  }
  function hideError() { $("errorBanner").classList.add("hidden"); }
  async function loadConfig() {
    try {
      const response = await fetch("data/data.json", {cache:"no-store"});
      if (!response.ok) throw new Error(`Could not load data/data.json (${response.status}).`);
      const config = await response.json();
      validateConfig(config);
      state.config = config;
      state.soundEnabled = config.game.soundEffects !== false;
      applyConfig();
      return true;
    } catch (error) {
      showError(`${error.message} Start the project with the included local server. Check README.md.`);
      console.error(error); return false;
    }
  }
  function validateConfig(config) {
    if (!config.game || !Array.isArray(config.questions) || !config.questions.length) throw new Error("data.json must contain a game object and at least one question.");
    config.questions.forEach((q,i) => {
      if (!q.foodName || !q.image || !Array.isArray(q.options) || !q.options.length || !q.correctAnswer) throw new Error(`Question ${i+1} is missing foodName, image, options or correctAnswer.`);
      if (!q.options.includes(q.correctAnswer)) throw new Error(`Question ${i+1}: correctAnswer must exactly match one of its options.`);
    });
    if (!config.finalMenu || !Array.isArray(config.finalMenu.categories)) throw new Error("data.json must contain finalMenu.categories.");
  }
  function applyConfig() {
    const g = state.config.game;
    document.title = `${g.teamName || "Dabba Party"} | ${g.title || "Menu Mystery"}`;
    $("welcomeTitle").innerHTML = escapeHtml(g.title || "The Great Menu Mystery").replace(/\\n/g,"<br>").replace("Menu Mystery", "<span>Menu Mystery</span>");
    $("welcomeMessage").textContent = g.welcomeMessage || "Can you guess what we're serving?";
    $("hostTeam").textContent = g.teamName || "Team B";
    $("challengerTeam").textContent = g.challengerTeam || "Team A";
    $("finalTeamName").textContent = (g.teamName || "Khao Piyo Aish Karo").toUpperCase();
    $("finalTagline").textContent = state.config.finalMenu.tagline || "";
    $("finalHeading").textContent = state.config.finalMenu.heading || "Our Grand Menu";
    $("finalFooter").textContent = state.config.finalMenu.footer || "";
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function stopClocks() {
    clearInterval(state.timerId); clearInterval(state.blurId);
    state.timerId = null; state.blurId = null;
  }
  function playTone(frequency=600, duration=.12, type="sine") {
    if (!state.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      state.audioContext ||= new AudioCtx();
      if (state.audioContext.state === "suspended") state.audioContext.resume();
      const oscillator = state.audioContext.createOscillator(), gain = state.audioContext.createGain();
      oscillator.type = type; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.08, state.audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, state.audioContext.currentTime + duration);
      oscillator.connect(gain); gain.connect(state.audioContext.destination);
      oscillator.start(); oscillator.stop(state.audioContext.currentTime + duration);
    } catch (e) { console.debug("Audio unavailable", e); }
  }
  $("soundToggle").addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    $("soundToggle").textContent = state.soundEnabled ? "🔊" : "🔇";
    if (state.soundEnabled) playTone();
  });
  $("fullscreenBtn").addEventListener("click", toggleFullscreen);
  $("fullscreenFinalBtn").addEventListener("click", toggleFullscreen);
  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (e) { console.warn("Fullscreen unavailable",e); }
  }
  $("startBtn").addEventListener("click", () => {
    if (!state.config) return;
    state.currentIndex = 0; playTone(660,.15); window.DabbaGame.loadQuestion();
  });
  window.DabbaApp = {state,$,showScreen,showError,hideError,escapeHtml,playTone,stopClocks};
  document.addEventListener("DOMContentLoaded", loadConfig);
  loadConfig();
})();