(() => {
  "use strict";
  const app = window.DabbaApp;
  if (!app) return;
  const {state,$,showScreen,playTone,stopClocks,escapeHtml} = app;
  function show() {
    stopClocks();
    const menu = state.config.finalMenu;
    $("menuCategories").innerHTML = "";
    menu.categories.forEach(category => {
      const section = document.createElement("section");
      section.className = "menu-category";
      const heading = document.createElement("h4");
      heading.textContent = `${category.icon || "🍽️"} ${category.name}`;
      const list = document.createElement("ul");
      (category.items || []).forEach(item => {
        const li = document.createElement("li"); li.textContent = item; list.appendChild(li);
      });
      section.append(heading,list); $("menuCategories").appendChild(section);
    });
    showScreen("finalScreen");
    playTone(523,.18); setTimeout(() => playTone(659,.18),140); setTimeout(() => playTone(784,.35),280);
    confetti();
  }
  function confetti() {
    const colors = ["#ff9b45","#ffd27d","#6bc58a","#fff4df","#ff7777"];
    for (let i=0;i<65;i++) {
      const piece = document.createElement("i");
      piece.style.cssText = `position:fixed;z-index:20;top:-15px;left:${Math.random()*100}vw;width:${5+Math.random()*7}px;height:${8+Math.random()*10}px;background:${colors[i%colors.length]};opacity:.9;pointer-events:none;border-radius:2px;transform:rotate(${Math.random()*180}deg);animation:fall ${2+Math.random()*2.5}s linear forwards`;
      document.body.appendChild(piece); setTimeout(()=>piece.remove(),4800);
    }
    if (!document.getElementById("confettiStyle")) {
      const style=document.createElement("style");style.id="confettiStyle";
      style.textContent="@keyframes fall{to{transform:translateY(110vh) rotate(900deg);opacity:.1}}";document.head.appendChild(style);
    }
  }
  $("restartBtn").addEventListener("click",() => { state.currentIndex=0; window.DabbaGame.loadQuestion(); });
  window.DabbaMenuReveal = {show};
})();