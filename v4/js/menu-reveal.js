/* Grand menu card + confetti */
const MenuReveal = {
  raf: null,
  bind() { $('#m-again').onclick = () => Game.start(); },
  show() {
    const m = App.cfg.finalMenu, g = App.cfg.game;
    $('#m-team').textContent = g.teamName || ''; $('#m-heading').textContent = m.heading || 'Our Grand Menu';
    $('#m-tag').textContent = m.tagline || ''; $('#m-foot').textContent = m.footer || '';
    const box = $('#m-cats'); box.replaceChildren();
    m.categories.forEach(c => {
      const s = el('div', 'cat'), h = el('h4'); h.append(el('i'), el('span', '', (c.icon ? c.icon + '  ' : '') + c.name), el('i'));
      const ul = el('ul');
      (c.items || []).forEach(x => {
        const item = typeof x === 'string' ? { name: x } : x, li = el('li', 'menu-item');
        if (item.image) {
          const photo = el('div', 'menu-photo'), img = el('img');
          img.alt = item.name; img.loading = 'lazy'; safeImg(img, item.image); photo.append(img); li.append(photo);
        }
        li.append(el('span', '', item.name)); ul.append(li);
      });
      s.append(h, ul); box.append(s);
    });
    App.show('screen-menu'); const card = $('.menucard'); card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    App.sfx('fanfare'); this.confetti();
  },
  stopConfetti() { cancelAnimationFrame(this.raf); this.raf = null; const c = $('#confetti'); c.getContext('2d').clearRect(0, 0, c.width, c.height); },
  confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = $('#confetti'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const cols = ['#D7B477', '#F1D7A0', '#F8F2E7', '#B88F4A'], end = performance.now() + 6000;
    const P = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -Math.random() * c.height, w: 5 + Math.random() * 7, h: 8 + Math.random() * 10, v: 1.5 + Math.random() * 3, r: Math.random() * 6, s: Math.random() * .1, col: cols[Math.floor(Math.random() * 4)] }));
    const loop = () => { x.clearRect(0, 0, c.width, c.height);
      P.forEach(p => { p.y += p.v; p.r += p.s; p.x += Math.sin(p.r); x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.col; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); });
      if (performance.now() < end) this.raf = requestAnimationFrame(loop); else this.stopConfetti(); };
    this.stopConfetti(); loop();
  }
};
