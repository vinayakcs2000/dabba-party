/* Guessing game: progressive blur (capped at 80% clarity), host-controlled reveal */
const Game = {
  q: 0, sel: null, t0: 0, tick: null, done: false, MAX: 0.8,
  bind() { $('#g-reveal').onclick = () => this.reveal(); $('#r-next').onclick = () => this.next(); },
  start() { this.q = 0; this.load(); App.show('screen-game'); },
  stopTimer() { clearInterval(this.tick); this.tick = null; },
  load() {
    const c = App.cfg, g = c.game, q = c.questions[this.q], img = $('#g-img');
    this.sel = null; this.done = false; this.stopTimer();
    img.style.filter = `blur(${g.startBlurPx ?? 24}px)`;           // blur BEFORE src: no clear flash
    safeImg(img, q.blurImage || q.image);
    $('#g-q').textContent = 'Mystery ' + (this.q + 1) + ' of ' + c.questions.length;
    const h = $('#g-hint'); h.textContent = g.showHints !== false && q.hint ? 'Hint: ' + q.hint : ''; h.style.display = h.textContent ? '' : 'none';
    const box = $('#g-opts'); box.replaceChildren();
    q.options.forEach((o, i) => {
      const b = el('button', 'opt'); b.append(el('b', '', 'ABCDEFGH'[i] + '.'), el('span', '', o)); b.dataset.v = o;
      b.onclick = () => { if (this.done) return; this.sel = o; box.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); App.sfx('select'); };
      box.append(b);
    });
    $('#g-reveal').disabled = false; this.t0 = performance.now(); this.frame();
    this.tick = setInterval(() => this.frame(), 100);
  },
  frame() {
    const g = App.cfg.game, total = (g.timerSeconds || 15), el_ = (performance.now() - this.t0) / 1000;
    const p = Math.min(el_ / total, 1), clarity = g.progressiveBlur === false ? 0 : this.MAX * p; // never above 80%
    $('#g-img').style.filter = `blur(${(g.startBlurPx ?? 24) * (1 - clarity)}px)`;
    $('#g-bar').style.width = (clarity * 100) + '%';
    $('#g-clarity').textContent = 'Clarity ' + Math.round(clarity * 100) + '% · Blur ' + Math.round((1 - clarity) * 100) + '%';
    $('#g-time').textContent = Math.max(0, Math.ceil(total - el_));
    const out = p >= 1; $('#g-status').textContent = out ? "time's up – awaiting host" : 'seconds';
    $('#g-time').parentElement.classList.toggle('out', out);
    if (out) this.stopTimer();                                       // stops timer only – never reveals
  },
  reveal() {
    if (this.done) return; this.done = true; this.stopTimer();
    const q = App.cfg.questions[this.q], ok = this.sel === q.correctAnswer;
    document.querySelectorAll('#g-opts .opt').forEach(b => { if (b.dataset.v === q.correctAnswer) b.classList.add('good'); else if (b.dataset.v === this.sel) b.classList.add('bad'); });
    $('#g-img').style.filter = 'none';
    $('#r-icon').textContent = this.sel === null ? '✦' : ok ? '🎉' : '😅';
    $('#r-feedback').textContent = this.sel === null ? 'No guess was selected – here is the answer!' : ok ? 'Correct! Brilliant guess by ' + (App.cfg.game.challengerTeam || 'Team A') + '.' : 'Not this time – you guessed "' + this.sel + '".';
    $('#r-name').textContent = q.foodName; $('#r-desc').textContent = q.description || '';
    safeImg($('#r-img'), q.image);
    const last = this.q === App.cfg.questions.length - 1; $('#r-next').textContent = last ? 'REVEAL THE GRAND MENU' : 'NEXT MYSTERY';
    App.sfx(this.sel === null ? 'reveal' : ok ? 'correct' : 'wrong'); App.show('screen-result');
  },
  next() { if (this.q >= App.cfg.questions.length - 1) { MenuReveal.show(); return; } this.q++; this.load(); App.show('screen-game'); }
};
