(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let config = null;
  let currentIndex = 0;
  let musicOn = false;
  let slideTimer = null;
  const audio = $("teamBackgroundMusic");

  async function loadTeamConfig() {
    if (config) return config;
    const response = await fetch("data/team.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load data/team.json (${response.status}).`);
    config = await response.json();
    if (!Array.isArray(config.members) || !config.members.length) throw new Error("Add at least one member to data/team.json.");
    if (!config.members.every(member => member.id && member.name && member.image && member.responsibility)) throw new Error("Every team member needs id, name, image and responsibility.");
    audio.src = config.backgroundMusic || "assets/sounds/bgsong.mp3";
    config.autoAdvance = config.autoAdvance !== false;
    config.autoAdvanceSeconds = Math.max(3, Number(config.autoAdvanceSeconds) || 7);
    $("teamIntroSubtitle").textContent = config.subtitle || "Meet the people behind the party.";
    return config;
  }

  function renderMember() {
    const member = config.members[currentIndex];
    const total = config.members.length;
    const stage = $("teamStage");
    const photoShell = $("memberPhotoShell");
    const details = $("memberDetails");
    const fromRight = currentIndex % 2 === 0;
    stage.classList.toggle("member-layout-reversed", !fromRight);
    stage.classList.remove("member-enter");
    photoShell.classList.remove("photo-enter-from-right", "photo-enter-from-left");
    details.classList.remove("info-enter-from-left", "info-enter-from-right");
    // Restart the entrance animation on every slide change.
    void stage.offsetWidth;
    stage.classList.add("member-enter");
    photoShell.classList.add(fromRight ? "photo-enter-from-right" : "photo-enter-from-left");
    details.classList.add(fromRight ? "info-enter-from-left" : "info-enter-from-right");
    $("memberPhoto").src = member.image;
    $("memberPhoto").alt = member.name;
    $("memberName").textContent = member.name;
    $("memberRoleLabel").textContent = member.role || "TEAM MEMBER";
    $("memberResponsibility").textContent = member.responsibility;
    $("memberBio").textContent = member.bio || "";
    $("memberNumber").textContent = `${String(currentIndex + 1).padStart(2,"0")} / ${String(total).padStart(2,"0")}`;
    $("captainBadge").classList.toggle("hidden", member.id !== config.captainId);
    $("teamPrevBtn").disabled = currentIndex === 0;
    $("teamNextBtn").innerHTML = currentIndex === total - 1 ? 'BACK TO HOME <span>⌂</span>' : 'NEXT MEMBER <span>→</span>';
    $("teamProgress").innerHTML = config.members.map((item, index) => `<button type="button" class="team-progress-dot ${index === currentIndex ? "active" : ""}" data-index="${index}" aria-label="Show ${escapeText(item.name)}"></button>`).join("");
    $("teamProgress").querySelectorAll("button").forEach(button => button.addEventListener("click", () => { currentIndex = Number(button.dataset.index); renderMember(); restartAutoAdvance(); }));
  }

  function escapeText(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

  async function openTeamIntro() {
    try {
      await loadTeamConfig();
      currentIndex = 0;
      renderMember();
      window.DabbaApp.showScreen("teamIntroScreen");
      restartAutoAdvance();
      // Browsers may block autoplay; this click is also used to request playback.
      if (audio && audio.src) {
        try { await audio.play(); musicOn = true; updateMusicButton(); }
        catch (_) { musicOn = false; updateMusicButton(); }
      }
    } catch (error) {
      window.DabbaApp.showError(`${error.message} Check data/team.json and run the local server.`);
      console.error(error);
    }
  }

  function stopAutoAdvance() {
    if (slideTimer) window.clearInterval(slideTimer);
    slideTimer = null;
  }
  function restartAutoAdvance() {
    stopAutoAdvance();
    if (!config || !config.autoAdvance || config.members.length < 2) return;
    slideTimer = window.setInterval(() => {
      currentIndex = (currentIndex + 1) % config.members.length;
      renderMember();
    }, config.autoAdvanceSeconds * 1000);
  }
  function updateMusicButton() {
    $("musicToggleBtn").textContent = musicOn ? "♫ MUSIC ON · MUTE" : "♫ PLAY BACKGROUND MUSIC";
    $("musicToggleBtn").classList.toggle("music-playing", musicOn);
  }
  async function toggleMusic() {
    if (!audio) return;
    if (musicOn) { audio.pause(); musicOn = false; }
    else {
      try { await audio.play(); musicOn = true; }
      catch (_) { window.DabbaApp.showError("Could not play the song. Add your MP3 at assets/sounds/bgsong.mp3 and try again."); }
    }
    updateMusicButton();
  }
  function stopMusic() { stopAutoAdvance(); audio.pause(); audio.currentTime = 0; musicOn = false; updateMusicButton(); }

  $("teamIntroBtn").addEventListener("click", openTeamIntro);
  $("teamPrevBtn").addEventListener("click", () => { if (currentIndex > 0) { currentIndex--; renderMember(); restartAutoAdvance(); } });
  $("teamNextBtn").addEventListener("click", () => {
    if (!config) return;
    if (currentIndex < config.members.length - 1) { currentIndex++; renderMember(); restartAutoAdvance(); }
    else { stopMusic(); window.DabbaApp.showScreen("welcomeScreen"); }
  });
  $("teamBackHomeBtn").addEventListener("click", () => { stopMusic(); window.DabbaApp.showScreen("welcomeScreen"); });
  $("musicToggleBtn").addEventListener("click", toggleMusic);
  document.addEventListener("visibilitychange", () => { if (document.hidden && musicOn) { audio.pause(); musicOn = false; updateMusicButton(); } });
})();
