/* Shared behaviour for the concepts: torn edges, stamp outlines, pixel confetti, sticker icons. */
window.Kit = (() => {
  // seeded random so tears look the same on every load
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function tear(el, i) {
    const r = rnd(97 + i * 31), w = el.offsetWidth, h = el.offsetHeight, step = 14, amp = 9;
    const top = [], bot = [];
    for (let x = 0; x <= w; x += step) top.push(`${x}px ${(r() * amp).toFixed(1)}px`);
    top.push(`${w}px ${(r() * amp).toFixed(1)}px`);
    for (let x = w; x >= 0; x -= step) bot.push(`${x}px ${(h - r() * amp).toFixed(1)}px`);
    bot.push(`0px ${(h - r() * amp).toFixed(1)}px`);
    el.style.clipPath = `polygon(${top.concat(bot).join(',')})`;
  }

  function stampEdge(el) {
    el.querySelector(':scope>svg')?.remove();
    const w = el.offsetWidth + 12, h = el.offsetHeight + 12, wave = el.dataset.edge === 'wave', a = 5, s = 12;
    const pts = [];
    const edge = (x1, y1, x2, y2, nx, ny) => {
      const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / s));
      for (let k = 0; k < n; k++) {
        const t = k / n, o = wave ? Math.sin(t * n * Math.PI) * a * 0.6 : (k % 2 ? a : 0);
        pts.push([x1 + (x2 - x1) * t + nx * o, y1 + (y2 - y1) * t + ny * o]);
      }
    };
    edge(a, a, w - a, a, 0, -1); edge(w - a, a, w - a, h - a, 1, 0);
    edge(w - a, h - a, a, h - a, 0, 1); edge(a, h - a, a, a, -1, 0);
    const fill = getComputedStyle(el).getPropertyValue('--fill').trim() || '#e9f2b6';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="rgba(0,0,0,.08)"/>`;
    el.prepend(svg);
  }

  const SHADES = { lime: ['#d4e35b', '#e3ee93', '#c3d63c', '#eef4c4'], sun: ['#f9c23c', '#fbd77a', '#f4b21d', '#fde7b0'], sky: ['#b6d0f7', '#d2e2fb', '#94b9f0', '#e6effd'], coral: ['#f3a28c', '#f7c0b1', '#ee8a70', '#fbdcd3'] };
  function pixels(el, i) {
    const r = rnd(7 + i * 13), shades = SHADES[el.dataset.tone || 'lime'];
    let html = '';
    for (let k = 0; k < 360; k++) {
      const row = Math.floor(k / 60), p = 0.08 + row * 0.07; // denser toward the bottom
      html += `<i style="background:${r() < p ? shades[Math.floor(r() * 4)] : 'transparent'}"></i>`;
    }
    el.innerHTML = html;
  }

  // outline icons, drawn for these concepts
  const ICONS = {
    rosette: '<path d="M50 12l7 6 9-2 3 9 9 3-2 9 6 7-6 7 2 9-9 3-3 9-9-2-7 6-7-6-9 2-3-9-9-3 2-9-6-7 6-7-2-9 9-3 3-9 9 2z"/><circle cx="50" cy="44" r="17"/><path d="M50 34l3.5 7 7.5 1-5.5 5 1.5 7.5-7-3.5-7 3.5 1.5-7.5-5.5-5 7.5-1z"/><path d="M38 72l-9 20 10-4 5 9 7-21M62 72l9 20-10-4-5 9-7-21"/>',
    flag: '<path d="M34 86V22"/><circle cx="34" cy="18" r="5"/><path d="M38 24c10-6 18 2 28-2l8-3-6 14 7 12c-10 5-19-3-29 2l-8 3"/><path d="M14 86c8-12 32-12 40 0"/><path d="M14 58l8 6M22 50l6 9M58 50l-5 9M66 58l-8 6"/>',
    globe: '<path d="M50 10v14"/><rect x="45" y="24" width="10" height="7" rx="2"/><circle cx="50" cy="58" r="26"/><ellipse cx="50" cy="58" rx="12" ry="26"/><path d="M24 58h52M28 45h44M28 71h44"/><path d="M80 20l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM18 40l2.5 5 5 2.5-5 2.5-2.5 5-2.5-5-5-2.5 5-2.5z"/>',
    hands: '<path d="M10 44l14-14 12 10M90 44L76 30 64 40"/><path d="M36 40l14-6 18 16c3 3-1 8-5 5l-9-7"/><path d="M24 54l14 14c3 3 7 1 6-3l4 4c3 3 8-1 5-4l3 3c3 3 8-1 5-5l2 2c3 3 7-2 4-5L64 50"/><path d="M10 44l14 10M90 44L76 54"/>',
    trophy: '<path d="M32 18h36v18a18 18 0 01-36 0z"/><path d="M32 24H18c0 14 8 20 16 20M68 24h14c0 14-8 20-16 20"/><path d="M50 54v12M38 80h24l-3-14H41z"/><path d="M30 86h40"/><path d="M50 26l3 6 6.5.8-4.8 4.5 1.3 6.5L50 40.6 44 43.8l1.3-6.5-4.8-4.5 6.5-.8z"/>',
    megaphone: '<path d="M18 42h14l34-18v52L32 58H18z"/><path d="M32 58l6 22h10l-5-20"/><path d="M76 38c6 4 6 20 0 24M82 30c11 8 11 32 0 40"/>',
    phone: '<rect x="30" y="10" width="40" height="80" rx="8"/><path d="M44 18h12M46 80h8"/><path d="M38 34h24M38 44h24M38 54h14"/>',
    barcode: '<path d="M18 26v48M26 26v48M30 26v48M38 26v48M46 26v48M50 26v48M58 26v48M66 26v48M70 26v48M78 26v48M82 26v48"/><path d="M12 18h12M12 18v12M88 18H76M88 18v12M12 82h12M12 82V70M88 82H76M88 82V70"/>',
    bread: '<path d="M16 48c0-16 16-26 34-26s34 10 34 26c0 6-4 9-8 9v21c0 4-3 6-6 6H30c-3 0-6-2-6-6V57c-4 0-8-3-8-9z"/><path d="M38 36l-4 8M52 34l-4 8M66 36l-4 8"/>'
  };
  function icons() {
    document.querySelectorAll('[data-icon]').forEach(s => {
      s.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" aria-hidden="true">${ICONS[s.dataset.icon] || ''}</svg>`);
    });
  }

  function paint() {
    document.querySelectorAll('.torn').forEach(tear);
    document.querySelectorAll('.stamp').forEach(stampEdge);
  }

  function feet() {
    document.querySelectorAll('.band-foot').forEach((f, i) => {
      const r = rnd(41 + i);
      let h = '';
      for (let k = 0; k < 7; k++) h += `<b style="left:${(k * 14 + r() * 6).toFixed(1)}%;height:${(40 + r() * 60).toFixed(0)}%"></b>`;
      f.innerHTML = h;
      const pts = [];
      for (let x = 0; x <= 100; x += 2.5) pts.push(`${x}% ${(10 + Math.sin(x / 9) * 8 + r() * 10 + x * .45).toFixed(1)}%`);
      f.style.clipPath = `polygon(${pts.join(',')},100% 100%,0% 100%)`;
    });
  }

  function init() {
    icons();
    document.querySelectorAll('.pixels').forEach(pixels);
    feet();
    paint();
    let t;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(paint, 120); });
    document.fonts && document.fonts.ready.then(paint);
  }
  return { init, paint };
})();
