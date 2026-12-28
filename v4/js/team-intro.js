/* Team B cinematic slideshow + background music */
const TeamIntro = {
  i: 0, timer: null, audio: null, auto: true, secs: 7,
  bind() {
    const t = App.team; $('#team-title').textContent = t.title || 'Meet the Team'; $('#team-sub').textContent = t.subtitle || '';
    this.auto = t.autoAdvance !== false; this.secs = Number(t.autoAdvanceSeconds) || 7;
    const sel = $('#t-auto'); sel.replaceChildren();
    [...new Set([5, 7, 10, 15, this.secs])].sort((a, b) => a - b).forEach(s => { const o = el('option', '', s + ' sec'); o.value = s; sel.append(o); });
    const off = el('option', '', 'Off'); off.value = 0; sel.append(off); sel.value = this.auto ? this.secs : 0;
    sel.onchange = () => { const v = Number(sel.value); this.auto = v > 0; if (v) this.secs = v; this.arm(); };
    $('#t-prev').onclick = () => this.go(this.i - 1); $('#t-next').onclick = () => this.go(this.i + 1);
    $('#t-home').onclick = () => App.show('screen-home'); $('#t-music').onclick = () => this.toggleMusic();
    const d = $('#t-dots'); d.replaceChildren();
    t.members.forEach((m, k) => { const b = el('button'); b.setAttribute('aria-label', 'Member ' + (k + 1)); b.onclick = () => this.go(k); d.append(b); });
  },
  start() { this.i = 0; this.render(); this.playMusic(true); this.arm(); },
  stop() { clearTimeout(this.timer); this.timer = null; if (this.audio) { this.audio.pause(); this.audio.currentTime = 0; this.audio = null; } this.paintMusic(); },
  arm() { clearTimeout(this.timer); if (this.auto && this.i < App.team.members.length - 1) this.timer = setTimeout(() => this.go(this.i + 1), this.secs * 1000); },
  go(n) { const len = App.team.members.length; this.i = (n + len) % len; this.render(); this.arm(); },
  render() {
    const t = App.team, m = t.members[this.i], s = $('#slide'), cap = m.id === t.captainId;
    s.className = 'slide ' + ((this.i + 1) % 2 ? 'odd' : 'even'); s.replaceChildren();
    const fr = el('div', 'portrait'), img = el('img'); img.alt = m.name || 'Team member'; safeImg(img, m.image || ''); fr.append(img);
    if (cap) fr.append(el('div', 'crown', '♛'));
    const info = el('div', 'info');
    if (cap) info.append(el('div', 'badge', '♛ TEAM CAPTAIN'));
    const n = String(this.i + 1).padStart(2, '0') + ' / ' + String(t.members.length).padStart(2, '0');
    info.append(el('p', 'kicker', n), el('h3', '', m.name), el('p', 'role', m.role), el('div', 'rule', ''),
      el('p', 'resp', m.responsibility));
    if (m.bio) info.append(el('p', 'bio', m.bio));
    info.querySelector('.rule').append(el('span', '', '❖'));
    s.append(fr, info);
    document.querySelectorAll('#t-dots button').forEach((b, k) => b.classList.toggle('on', k === this.i));
  },
  playMusic(quiet) {
    if (!this.audio) {
      const a = new Audio(App.team.backgroundMusic || ''); a.loop = true; this.audio = a;
      a.onerror = () => { $('#t-note').textContent = 'Music file not found: ' + App.team.backgroundMusic + ' – add an MP3 there.'; this.audio = null; this.paintMusic(); };
    }
    this.audio.play().then(() => { $('#t-note').textContent = ''; this.paintMusic(); }).catch(() => {
      if (!quiet) $('#t-note').textContent = 'Music could not start. Check the MP3 file.'; else $('#t-note').textContent = 'Click PLAY BACKGROUND MUSIC to start the music.'; this.paintMusic(); });
  },
  toggleMusic() { if (this.audio && !this.audio.paused) { this.audio.pause(); this.paintMusic(); } else this.playMusic(false); },
  paintMusic() { $('#t-music').textContent = (this.audio && !this.audio.paused) ? 'MUTE MUSIC' : 'PLAY BACKGROUND MUSIC'; }
};
