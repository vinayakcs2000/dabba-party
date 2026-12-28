/* Core: loading, validation, navigation, sound, fullscreen */
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#173246"/><text x="400" y="310" fill="#D7B477" font-size="34" text-anchor="middle" font-family="Georgia">Image not found</text></svg>');
function safeImg(img, src) { img.onerror = () => { img.onerror = null; img.src = PLACEHOLDER; }; img.src = src; }

const App = {
  cfg: null, team: null, soundOn: true, ac: null,
  async fetchJSON(p) { const r = await fetch(p, { cache: 'no-store' }); if (!r.ok) throw new Error(p + ' (HTTP ' + r.status + ')'); return r.json(); },
  fail(list) {
    const e = $('#error'); e.classList.remove('hidden'); e.replaceChildren(el('h3', '', 'Setup problem'));
    const ul = el('ul'); list.forEach(m => ul.append(el('li', '', m))); e.append(ul,
      el('p', '', 'Run the project through a local server (python -m http.server 8000) and check data/data.json and data/team.json are valid JSON.'));
  },
  validate() {
    const err = [], c = this.cfg, t = this.team;
    if (!c.game) err.push('data.json: missing "game" section.');
    if (!Array.isArray(c.questions) || !c.questions.length) err.push('data.json: "questions" must contain at least one question.');
    (c.questions || []).forEach((q, i) => {
      const n = 'data.json question ' + (i + 1) + ': ';
      if (!q.foodName || !q.image) err.push(n + 'needs foodName and image.');
      if (!Array.isArray(q.options) || q.options.length < 2) err.push(n + 'needs at least 2 options.');
      else if (!q.options.includes(q.correctAnswer)) err.push(n + 'correctAnswer must match one of the options exactly.');
    });
    if (!c.finalMenu || !Array.isArray(c.finalMenu.categories)) err.push('data.json: "finalMenu.categories" is missing.');
    if (!Array.isArray(t.members) || !t.members.length) err.push('team.json: "members" must contain at least one member.');
    return err;
  },
  async init() {
    try { [this.cfg, this.team] = await Promise.all([this.fetchJSON('data/data.json'), this.fetchJSON('data/team.json')]); }
    catch (e) { return this.fail(['Could not load configuration: ' + e.message]); }
    const errs = this.validate(); if (errs.length) return this.fail(errs);
    const g = this.cfg.game; this.soundOn = g.soundEffects !== false; this.paintSound();
    $('#home-title').textContent = g.title || 'The Great Menu Mystery';
    $('#home-welcome').textContent = g.welcomeMessage || '';
    $('#home-a').textContent = g.challengerTeam || 'Team A'; $('#home-b').textContent = g.teamName || 'Team B';
    $('#btn-play').onclick = () => Game.start();
    $('#btn-team').onclick = () => { this.show('screen-team'); TeamIntro.start(); };
    $('#btn-brand').onclick = () => this.show('screen-home');
    $('#btn-sound').onclick = () => { this.soundOn = !this.soundOn; this.paintSound(); this.sfx('select'); };
    $('#btn-fs').onclick = $('#m-fs').onclick = () => this.fullscreen();
    TeamIntro.bind(); Game.bind(); MenuReveal.bind();
    this.show('screen-home');
  },
  show(id) {
    if (id !== 'screen-team') TeamIntro.stop();
    if (id !== 'screen-game') Game.stopTimer();
    if (id !== 'screen-menu') MenuReveal.stopConfetti();
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    document.body.dataset.screen = id; window.scrollTo(0, 0);
  },
  paintSound() { $('#btn-sound').textContent = 'SOUND: ' + (this.soundOn ? 'ON' : 'OFF'); },
  fullscreen() {
    try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
  },
  tone(f, d, at = 0, type = 'sine', v = 0.06) {
    try {
      this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = this.ac.createOscillator(), g = this.ac.createGain(), t = this.ac.currentTime + at;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(this.ac.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  },
  sfx(k) {
    if (!this.soundOn) return;
    const seq = { select: [[660, .12]], reveal: [[392, .2], [523, .3]], correct: [[523, .15], [659, .15], [784, .4]],
      wrong: [[330, .25], [262, .4]], fanfare: [[523, .2], [659, .2], [784, .2], [1047, .6], [784, .2], [1047, .8]] }[k] || [];
    seq.forEach((n, i) => this.tone(n[0], n[1], i * 0.18, 'triangle'));
  }
};
