/* Himanshu Das portfolio. No libraries. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const BE = 'https://www.behance.net/';
document.documentElement.classList.add('js');

/* ---- Projects: name, type, Behance path, cover, [wheel image, colour] ---- */
const projects = [
  ['Flyshop', 'Motion', 'gallery/247582645/Flyshop', 'flyshop', 'flyshop', '#3B4BFF'],
  ['Watchlist on Dynami', 'UI/UX', 'gallery/247578123/Watchlist-on-Dynami', 'dynami'],
  ['Sociovia AI', 'Motion', 'gallery/246213493/Sociovia-Ai', 'sociovia'],
  ['Mobile and web prototypes', 'UI/UX', 'gallery/243836687/Mobile-and-Website-Designs-prototypes', 'mobileweb', 'mobileweb', '#7FA9B3'],
  ['Leap App', 'UI/UX', 'gallery/219444889/Leap-App', 'leap', 'leap', '#F0B429'],
  ['Social paid creatives', 'Ads', 'gallery/243947341/Social-Paid-Creatives', 'social'],
  ['Digital emailers', 'Ads', 'gallery/243838283/Digital-Emailers', 'emailers'],
  ['Abhi Loans', 'UI/UX', 'gallery/185905723/Abhi-Loans', 'abhi'],
  ['Grandeur rebrand and website', 'UI/UX', 'gallery/224848463/Grandeur-Rebranding-Website-work', 'grandeurweb'],
  ['TWC', 'Branding', 'gallery/224846245/TWC', 'twc', 'twc', '#D8201B'],
  ['Event videos', 'Motion', 'gallery/224840413/Event-Videos', 'events', 'events', '#5B7BF0'],
  ['Poshn video', 'Motion', 'gallery/199490935/Poshn-Video', 'poshn'],
  ['Faridabad Eye', 'Ads', 'gallery/193991057/Faridabad-Eye', 'faridabad', 'faridabad', '#EC8748'],
  ['InRole', 'UI/UX', 'gallery/188922503/Inrole', 'inrole', 'inrole', '#4E8A62'],
  ['UrbanBed', 'Ads', 'gallery/185905029/URBANBED', 'urbanbed'],
  ['FantasyDangal', 'Ads', 'gallery/161434925/FantacyDangal', 'fantasy'],
  ['Lords of the Lands', 'Branding', 'gallery/148547563/Lords-of-the-Lands', 'lords', 'lords', '#A45BE0'],
  ['Bayleaf', 'Branding', 'gallery/124816213/Bayleaf', 'bayleaf', 'bayleaf', '#2FA856'],
  ['InstaCA', 'Branding', 'gallery/124806507/InstaCA', 'instaca', 'instaca', '#35CF97'],
  ['Sitdown', 'Branding', 'gallery/124817381/Sitdown', 'sitdown', 'sitdown', '#9A9E9E'],
  ['The Wardrobe Company', 'Branding', 'gallery/124806081/The-Wardrobe-Company', 'wardrobe', 'wardrobe', '#D3A78F'],
  ['Grandeur', 'Branding', 'gallery/118045779/Grandeur', 'grandeur', 'grandeur', '#BC7C62'],
  ['Office branding', 'Branding', 'gallery/169488561/Office-Brading-Projects', 'office', 'office', '#7478D6'],
].map(([name, type, url, cover, wheel, color]) => ({ name, type, url: BE + url, cover: `assets/work/${cover}-cover.jpg`, wheel, color }));

/* ---- Wave lettering: solid and outline letters trading places.
   show(word) rolls the current word into another one. ---- */
const wave = (cv, words, pics) => {
  const g = cv.getContext('2d'), WIDTHS = ['expanded', 'semi-expanded', 'normal', 'semi-condensed', 'condensed', 'extra-condensed'];
  let W = 0, H = 0, dpr = 1, art = [], cur = 0, from = 0, began = -1e9, seen = true;
  const ROLL = 950;
  const ink = () => getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
  const layer = (word, stroke) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), lw = stroke ? 1.8 * dpr : 0;
    // pick the font width that needs the least stretching for this word
    let best;
    for (const wd of WIDTHS) {
      const css = `900 ${wd} 200px Archivo, Arial, sans-serif`; x.font = css;
      const m = x.measureText(word), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const sx = (W - lw * 2) / w, sy = (H - lw * 2) / h, off = Math.abs(Math.log(sx / sy));
      if (!best || off < best.off) best = { off, sx, sy, m, font: css };
    }
    const { sx, sy, m, font } = best; x.font = font;
    x.setTransform(sx, 0, 0, sy, lw + m.actualBoundingBoxLeft * sx, lw + m.actualBoundingBoxAscent * sy);
    if (stroke) { x.lineWidth = lw / Math.sqrt(sx * sy); x.lineJoin = 'round'; x.strokeStyle = ink(); x.strokeText(word, 0, 0); }
    else {
      x.fillStyle = ink(); x.fillText(word, 0, 0);
      if (pics) { // pour one project image into each slice of the word
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
        const n = pics.length, cw = W / n;
        pics.forEach((im, i) => { const k = Math.max(cw / im.width, H / im.height); x.drawImage(im, (im.width - cw / k) / 2, (im.height - H / k) / 2, cw / k, H / k, i * cw, 0, cw + 1, H); });
      }
    }
    return c;
  };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (!w || !h || (w === W && h === H)) return;
    W = cv.width = w; H = cv.height = h;
    paint();
  };
  const paint = () => {
    if (!W) return;
    art = words.map(t => ({ solid: layer(t, false), line: layer(t, true) }));
    draw(calm ? 900 : performance.now());
  };
  document.addEventListener('themechange', () => art.length && paint());
  // one vertical strip of one word, squeezed into the band y..y+h
  const strip = (a, x, step, s, y, h) => {
    if (h < .5) return;
    const thin = Math.abs(s) * h * .72, fade = clamp(thin / (H * .1), 0, 1);
    const top = s > 0;
    g.drawImage(a.solid, x, 0, step, H, x, top ? y + thin : y, step, h - thin);
    if (fade > .02) { g.globalAlpha = fade; g.drawImage(a.line, x, 0, step, H, x, top ? y : y + h - thin, step, thin); g.globalAlpha = 1; }
  };
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const draw = now => {
    g.clearRect(0, 0, W, H);
    const t = now / 1500, step = dpr > 1 ? 2 : 1, intro = calm ? 1 : clamp(now / 1600, 0, 1);
    const p = clamp((now - began) / ROLL, 0, 1), rolling = p < 1 && from !== cur;
    for (let x = 0; x < W; x += step) {
      const u = x / W, s = Math.sin(u * 4.6 - t) * .62 * intro;
      if (!rolling) { strip(art[cur], x, step, s, 0, H); continue; }
      const q = ease(clamp(p * 1.55 - u * .55, 0, 1)), cut = H * (1 - q);
      strip(art[from], x, step, s, 0, cut); strip(art[cur], x, step, s, cut, H - cut);
    }
  };
  const loop = n => { if (seen && art.length) draw(n); requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(cv);
  document.fonts.load('900 expanded 100px Archivo', 'HIMANSHU').finally(() => { new ResizeObserver(size).observe(cv); size(); if (!calm) requestAnimationFrame(loop); });
  return {
    get busy() { return performance.now() - began < ROLL; },
    get index() { return cur; },
    show(i) { if (i === cur || !art.length) return; from = cur; cur = i; began = calm ? -1e9 : performance.now(); if (calm) draw(900); },
  };
};

/* The name turns into a role on hover, then the next role as the cursor keeps moving */
(() => {
  const box = $('.wordmark'), WORDS = ['HIMANSHU', 'GRAPHIC DESIGNER', 'UI/UX DESIGNER', 'AI DESIGNER', 'MOTION DESIGNER'];
  const mark = wave($('canvas', box), WORDS);
  let role = 0, inside = false, travel = 0, lastX = 0, lastY = 0, back = 0;
  const next = () => { role = role % (WORDS.length - 1) + 1; mark.show(role); travel = 0; box.dataset.word = WORDS[role]; };
  const home = wait => {
    clearTimeout(back);
    back = setTimeout(function go() { if (inside) return; if (mark.busy) back = setTimeout(go, 200); else { mark.show(0); box.dataset.word = WORDS[0]; } }, wait);
  };
  const enter = e => { clearTimeout(back); inside = true; lastX = e.clientX; lastY = e.clientY; if (!mark.busy) next(); };
  box.addEventListener('pointerenter', e => e.pointerType !== 'touch' && enter(e));
  box.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    travel += Math.hypot(e.clientX - lastX, e.clientY - lastY); lastX = e.clientX; lastY = e.clientY;
    if (mark.busy) travel = 0; // finish one change before counting towards the next
    else if (travel > Math.max(220, box.offsetWidth * .28)) next();
  });
  box.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; inside = false; home(500); });
  // phones: each tap shows the next role (some browsers don't report touch on click, so remember it)
  let touch = false;
  box.addEventListener('pointerdown', e => touch = e.pointerType === 'touch');
  box.addEventListener('click', () => { if (touch && !mark.busy) { next(); home(3200); } });
})();

Promise.all(['flyshop', 'lords', 'office', 'grandeur', 'faridabad', 'instaca', 'events', 'mobileweb', 'leap'].map(n => new Promise((ok, no) => {
  const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = `assets/wheel/${n}.jpg`;
}))).then(p => wave($('.hello'), ['SAY HELLO'], p), () => wave($('.hello'), ['SAY HELLO']));

/* ---- Project wheel ---- */
(() => {
  const wheel = $('.wheel'), holder = $('.cards'), hero = $('.hero'), root = document.documentElement;
  const pick = n => projects.find(p => p.wheel === n);
  const items = ['twc', 'leap', 'grandeur', 'flyshop', 'bayleaf', 'office', 'mobileweb', 'lords', 'inrole', 'instaca', 'events', 'wardrobe', 'faridabad', 'sitdown'].map(pick);
  const N = items.length, STEP = 360 / N;
  const cards = items.map((p, i) => {
    const c = document.createElement('div');
    c.className = 'card';
    c.innerHTML = `<img src="assets/wheel/${p.wheel}.jpg" alt="${p.name}" width="600" height="800" draggable="false">`;
    holder.append(c); return c;
  });
  let R = 400, pos = 0, offset = 0, auto = 0, active = -1, drag = null, touched = 0, born = performance.now(), seen = true, last = 0;
  const measure = () => R = parseFloat(getComputedStyle($('.card')).width) && $('.dial').offsetWidth / 2 + $('.card').offsetWidth * .667 + 22;
  const scrollPart = () => calm ? 0 : clamp(scrollY / Math.max(1, hero.offsetHeight - innerHeight), 0, 1) * 5;
  const mod = n => ((n % N) + N) % N;
  const setActive = i => {
    if (i === active) return; active = i;
    const p = items[i], a = $('.active');
    $('b', a).textContent = p.name; $('span', a).textContent = p.type; a.href = p.url;
    root.style.setProperty('--accent', p.color);
    cards.forEach((c, j) => c.classList.toggle('on', j === i));
  };
  const place = now => {
    const goal = Math.round(offset + auto) + scrollPart();
    pos += ((drag ? offset + auto + scrollPart() : goal) - pos) * (calm ? 1 : .085);
    const k = calm ? 1 : clamp((now - born - 250) / 1500, 0, 1), open = 1 - Math.pow(1 - k, 4);
    cards.forEach((c, i) => {
      let d = mod(i - pos); if (d > N / 2) d -= N;
      const lift = Math.max(0, 1 - Math.abs(d)) * 16;
      c.style.transform = `rotate(${d * STEP * open}deg) translateY(${-(R + lift) + (1 - open) * 260}px)`;
      c.style.zIndex = Math.round(100 - Math.abs(d) * 10);
      c.style.visibility = Math.abs(d * STEP * open) > 125 ? 'hidden' : '';
    });
    $('.spin').style.transform = `rotate(${-pos * STEP}deg)`;
    setActive(mod(Math.round(pos)));
  };
  const loop = now => {
    if (seen) {
      if (!drag && !wheel.matches(':hover,:focus-within') && now - touched > 5000 && now - last > 2600 && scrollY < 40) { auto++; last = now; }
      place(now);
    }
    requestAnimationFrame(loop);
  };
  holder.addEventListener('pointerdown', e => { drag = { x: e.clientX, from: offset, moved: 0, card: e.target.closest('.card') }; holder.setPointerCapture(e.pointerId); wheel.classList.add('drag'); });
  holder.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); offset = drag.from - dx / (R * STEP * Math.PI / 180); });
  const end = e => {
    if (!drag) return;
    const d = drag; drag = null; touched = performance.now(); wheel.classList.remove('drag');
    if (e.type === 'pointerup' && d.moved < 6 && d.card) {
      const i = cards.indexOf(d.card); let diff = mod(i - Math.round(pos)); if (diff > N / 2) diff -= N;
      if (diff) offset = Math.round(offset) + diff; else open(items[i].url, '_blank', 'noopener');
    } else offset = Math.round(offset);
    if (calm) place(1e9);
  };
  holder.addEventListener('pointerup', end); holder.addEventListener('pointercancel', end);
  wheel.addEventListener('keydown', e => {
    const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return;
    e.preventDefault(); offset = Math.round(offset) + s; touched = performance.now(); if (calm) place(1e9);
  });
  addEventListener('resize', () => { measure(); if (calm) place(1e9); });
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(hero);
  measure(); place(born); calm ? place(1e9) : requestAnimationFrame(loop);
})();

/* ---- Light and dark compare ---- */
/* ---- Films: silent previews play in view, full film opens in a player ---- */
(() => {
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .25 });
  if (!calm) $$('.film video').forEach(v => io.observe(v));
  const box = $('.player'), screen = $('.screen', box);
  $$('.film').forEach(a => a.addEventListener('click', e => {
    if (!box.showModal || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    screen.innerHTML = `<iframe src="https://www-ccv.adobe.io/v1/player/ccv/${a.dataset.film}/embed?api_key=behance1&bgcolor=%23101111" title="${a.dataset.name}" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
    $('b', box).textContent = a.dataset.name; $('a', box).href = a.href; box.showModal();
  }));
  $('button', box).onclick = () => box.close();
  box.addEventListener('click', e => e.target === box && box.close());
  box.addEventListener('close', () => screen.innerHTML = '');
})();

$$('.compare').forEach(c => {
  const range = $('input', c); let touched = false;
  const set = v => { range.value = v; c.style.setProperty('--x', v + '%'); };
  range.addEventListener('input', () => { touched = true; set(range.value); });
  // until someone drags it, the slider favours the app theme that matches the page
  const match = () => touched || set(document.documentElement.dataset.theme === 'dark' ? 74 : 52);
  document.addEventListener('themechange', match); match();
});

/* ---- Project list, filters and floating preview ---- */
(() => {
  const list = $('.list'), peek = $('.peek'), pic = $('img', peek), bar = $('.filters');
  projects.forEach(p => {
    const li = document.createElement('li'); li.dataset.type = p.type;
    li.innerHTML = `<a href="${p.url}" target="_blank" rel="noopener"><img src="${p.cover}" alt="" loading="lazy" width="84" height="63"><b>${p.name}</b><span>${p.type}</span></a>`;
    const a = li.firstChild;
    a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { pic.src = p.cover; peek.style.setProperty('--accent', p.color || '#C9CDD0'); peek.classList.add('on'); } });
    list.append(li);
  });
  ['All', 'UI/UX', 'Branding', 'Motion', 'Ads'].forEach((t, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', !i);
    b.onclick = () => {
      $$('button', bar).forEach(x => x.setAttribute('aria-pressed', x === b));
      const swap = () => $$('li', list).forEach(l => l.hidden = i && l.dataset.type !== t);
      document.startViewTransition && !calm ? document.startViewTransition(swap) : swap();
    };
    bar.append(b);
  });
  let x = 0, y = 0, px = 0, py = 0;
  list.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
  list.addEventListener('pointerleave', () => peek.classList.remove('on'));
  const follow = () => {
    if (peek.classList.contains('on')) {
      const w = peek.offsetWidth, h = peek.offsetHeight;
      const tx = innerWidth * .5 + (x / innerWidth - .5) * 180 + 40, ty = clamp(y - h / 2, 90, innerHeight - h - 24);
      px += (tx - px) * (calm ? 1 : .14); py += (ty - py) * (calm ? 1 : .14);
      peek.style.transform = `translate(${px}px,${py}px)`;
    }
    requestAnimationFrame(follow);
  };
  follow();
})();

/* ---- Scroll: parallax inside panels, statement fills in word by word ---- */
(() => {
  const say = $('.say');
  say.innerHTML = say.textContent.split(' ').map(w => `<i>${w}</i>`).join(' ');
  const words = $$('i', say), pars = $$('[data-par]');
  const run = () => {
    $('.nav').classList.toggle('clear', $('.features').getBoundingClientRect().top > 80);
    const vh = innerHeight, r = say.getBoundingClientRect();
    const k = calm ? 1 : clamp((vh * .85 - r.top) / (r.height + vh * .3), 0, 1);
    words.forEach((w, i) => w.classList.toggle('on', i < k * words.length + .001));
    if (!calm) pars.forEach(p => { const b = p.parentNode.getBoundingClientRect(); p.style.setProperty('--py', clamp((b.top + b.height / 2 - vh / 2) / vh, -1, 1) * -6 + '%'); });
  };
  addEventListener('scroll', run, { passive: true }); addEventListener('resize', run); run();
})();

/* ---- Phone and tablet menu ---- */
(() => {
  const nav = $('.nav'), btn = $('.burger'), menu = $('#menu');
  const rest = [...document.body.children].filter(e => e !== nav && !['SCRIPT', 'DIALOG'].includes(e.tagName));
  const set = open => {
    nav.classList.toggle('open', open);
    document.documentElement.classList.toggle('locked', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    rest.forEach(e => e.inert = open); // keep keyboard and screen readers inside the menu
  };
  btn.addEventListener('click', () => {
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    set(!nav.classList.contains('open'));
  });
  menu.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || !nav.classList.contains('open')) return;
    a.classList.add('go'); setTimeout(() => a.classList.remove('go'), 600);
    set(false);
  });
  $('.nav-mark').addEventListener('click', () => set(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
  matchMedia('(min-width:821px)').addEventListener('change', () => set(false));
})();

/* ---- Smooth scrolling: a damped spring, so it eases in and glides to a stop.
   Touch screens keep their own native scrolling. ---- */
(() => {
  if (calm) return;
  const root = document.documentElement, SPEED = 10;
  let y = 0, goal = 0, v = 0, last = 0, mode = '', trip = null;
  const max = () => root.scrollHeight - innerHeight;
  const go = top => scrollTo({ top, behavior: 'instant' });
  const stop = () => mode = '';
  const start = m => { const idle = !mode; mode = m; if (idle) { last = performance.now(); requestAnimationFrame(tick); } };
  const tick = now => {
    if (!mode) return;
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (mode === 'wheel') {
      // exact critically damped spring: same feel at 60, 75 or 120 frames a second
      const x = y - goal, c = v + SPEED * x, e = Math.exp(-SPEED * dt);
      y = goal + (x + c * dt) * e; v = (v - SPEED * c * dt) * e;
      if (Math.abs(y - goal) < .4 && Math.abs(v) < 8) { y = goal; mode = ''; }
      go(y);
    } else {
      const k = clamp((now - trip.t) / trip.ms, 0, 1), e = k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2;
      go(trip.from + (trip.top() - trip.from) * e);
      if (k === 1) mode = '';
    }
    if (mode) requestAnimationFrame(tick);
  };
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('wheel', e => {
    if (e.ctrlKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || root.classList.contains('locked') || $('dialog[open]')) return;
    e.preventDefault();
    if (mode !== 'wheel') { y = goal = scrollY; v = 0; }
    goal = clamp(goal + e.deltaY * (e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? innerHeight : 1), 0, max());
    start('wheel');
  }, { passive: false });
  // menu links glide to their section
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.matches('.skip') || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const el = document.getElementById(a.hash.slice(1)); if (!el) return;
    e.preventDefault(); history.pushState(null, '', a.hash);
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const top = () => el.id === 'top' ? 0 : clamp(el.getBoundingClientRect().top + scrollY - margin, 0, max());
    trip = { from: scrollY, top, t: performance.now(), ms: clamp(700 + Math.abs(top() - scrollY) * .12, 800, 1700) };
    start('trip');
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  });
  // any direct input wins over the animation
  for (const t of ['touchstart', 'pointerdown', 'keydown']) addEventListener(t, stop, { passive: true });
  addEventListener('popstate', stop);
})();

/* ---- Liquid cursor: a drop that stretches into a tail, wobbles, swells over links and splashes on click ---- */
(() => {
  if (calm || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), root = document.documentElement;
  cv.className = 'liquid'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const N = 16, SMALL = 9, BIG = 34, HOT = 'a,button,input,label,.wordmark,.card,.wheel,[role=slider]';
  const tail = Array.from({ length: N }, () => ({ x: 0, y: 0 }));
  let mx = 0, my = 0, on = false, hot = 0, r = 0, rv = 0, sx = 0, sy = 0, wob = 0, px = 0, py = 0, shed = 0, last = 0, awake = false, drops = [], box = null, dpr = 1;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; box = null; wake(); };
  const dot = (x, y, q) => { g.beginPath(); g.arc(x, y, Math.max(q, 0), 0, 7); g.fill(); };
  // two circles joined by their outer tangents, so the tail reads as one body of liquid
  const join = (a, b, ra, rb) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < .5 || d <= Math.abs(ra - rb)) return;
    const t = Math.atan2(dy, dx), o = Math.acos((ra - rb) / d);
    g.beginPath();
    g.moveTo(a.x + Math.cos(t + o) * ra, a.y + Math.sin(t + o) * ra); g.lineTo(b.x + Math.cos(t + o) * rb, b.y + Math.sin(t + o) * rb);
    g.lineTo(b.x + Math.cos(t - o) * rb, b.y + Math.sin(t - o) * rb); g.lineTo(a.x + Math.cos(t - o) * ra, a.y + Math.sin(t - o) * ra);
    g.fill();
  };
  const splash = (x, y, n, speed) => { for (let i = 0; i < n && drops.length < 40; i++) { const a = Math.random() * 6.283, s = speed * (.45 + Math.random()); drops.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 2.5 + Math.random() * 4.5 }); } };
  const frame = now => {
    const dt = Math.min((now - last) / 1000, .04) || .016; last = now;
    // radius on a loose spring gives the jelly overshoot
    const want = on ? hot || SMALL : 0;
    rv += ((want - r) * 260 - rv * 17) * dt; r = Math.max(r + rv * dt, 0);
    const f = 1 - Math.exp(-dt * 14);
    sx += ((mx - px) / dt - sx) * f; sy += ((my - py) / dt - sy) * f; px = mx; py = my;
    const speed = Math.hypot(sx, sy);
    wob += (Math.min(speed / 5000, .14) + Math.min(Math.abs(rv) / 2600, .16) - wob) * (1 - Math.exp(-dt * 7));
    tail[0].x = mx; tail[0].y = my;
    const k = 1 - Math.exp(-dt * 46);
    for (let i = 1; i < N; i++) { tail[i].x += (tail[i - 1].x - tail[i].x) * k; tail[i].y += (tail[i - 1].y - tail[i].y) * k; }
    if (on && speed > 1500 && now - shed > 70) { shed = now; const e = tail[N - 3]; drops.push({ x: e.x, y: e.y, vx: sx * .05 + (Math.random() - .5) * 90, vy: sy * .05 + (Math.random() - .5) * 90, r: 2 + Math.random() * 3 }); }
    drops.forEach(d => { const drag = Math.exp(-dt * 5); d.vx *= drag; d.vy *= drag; d.x += d.vx * dt; d.y += d.vy * dt; d.r -= dt * 8; });
    drops = drops.filter(d => d.r > .3);

    // paint, clearing only what was painted last time
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (box) g.clearRect(box[0], box[1], box[2] - box[0], box[3] - box[1]);
    g.fillStyle = '#fff';
    const base = Math.min(r, SMALL * 1.5), rad = i => base * Math.pow(1 - i / N, .8);
    for (let i = 1; i < N; i++) { dot(tail[i].x, tail[i].y, rad(i)); join(tail[i - 1], tail[i], rad(i - 1), rad(i)); }
    const st = Math.min(speed / 4200, .38), dir = Math.atan2(sy, sx);
    g.save(); g.translate(mx, my); g.rotate(dir); g.scale(1 + st, 1 - st * .55); g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = i / 48 * Math.PI * 2, q = r * (1 + wob * (Math.sin(a * 3 + now / 130) * .6 + Math.sin(a * 2 - now / 170) * .7 + Math.sin(a * 5 + now / 90) * .2));
      g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    g.fill(); g.restore();
    drops.forEach(d => dot(d.x, d.y, d.r));
    const all = [...tail, ...drops], pad = r * 1.7 + 14;
    box = [Math.min(...all.map(p => p.x)) - pad, Math.min(...all.map(p => p.y)) - pad, Math.max(...all.map(p => p.x)) + pad, Math.max(...all.map(p => p.y)) + pad];

    const end = tail[N - 1], calmNow = Math.hypot(end.x - mx, end.y - my) < .3 && Math.abs(want - r) < .1 && Math.abs(rv) < 1 && wob < .002 && !drops.length;
    if (calmNow) awake = false; else requestAnimationFrame(frame); // sleep when nothing moves
  };
  const wake = () => { if (!awake) { awake = true; last = performance.now(); requestAnimationFrame(frame); } };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') { on = false; root.classList.remove('liquid-on'); return wake(); }
    mx = e.clientX; my = e.clientY;
    if (!on) { on = true; px = mx; py = my; tail.forEach(p => { p.x = mx; p.y = my; }); root.classList.add('liquid-on'); }
    wake();
  }, { passive: true });
  document.addEventListener('pointerover', e => { const t = e.target.closest?.(HOT); hot = t && (t.matches('.card,.wheel,.film,input[type=range]') ? 15 : BIG); wake(); });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { rv -= hot === BIG ? 420 : 150; splash(mx, my, 9, 330); wake(); } });
  document.documentElement.addEventListener('pointerleave', () => { on = false; wake(); });
  addEventListener('resize', size); size();
})();

/* ---- Light and dark theme: the new theme opens as a circle from the switch ---- */
(() => {
  const root = document.documentElement, btn = $('.theme'), meta = $('meta[name=theme-color]');
  const label = () => btn.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  const apply = t => {
    root.classList.add('theming');
    root.dataset.theme = t; meta.content = t === 'dark' ? '#08090A' : '#FFFFFF'; label();
    document.dispatchEvent(new Event('themechange'));
    void root.offsetWidth;
  };
  const done = () => root.classList.remove('theming');
  const change = t => {
    if (!document.startViewTransition || calm || document.hidden) { apply(t); return done(); }
    const b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('theming');
    const vt = document.startViewTransition(() => apply(t));
    vt.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] }, { duration: 850, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    vt.finished.finally(done);
  };
  btn.addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', t); } catch {}
    change(t);
  });
  label();

  // glass cards catch the light where the cursor is
  $('.skills').addEventListener('pointermove', e => $$('.skills > div').forEach(c => {
    const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
  }), { passive: true });
})();

/* ---- Coach mark: points first-time visitors to the dark mode switch, once ---- */
(() => {
  const nav = $('.nav'), btn = $('.theme'), tip = $('.coach');
  const saved = k => { try { return localStorage.getItem(k); } catch { return null; } };
  if (saved('coach') || saved('theme')) return; // already seen it, or already found the switch
  let from = 0, shown = false;
  const place = () => {
    const n = nav.getBoundingClientRect(), b = btn.getBoundingClientRect(), t = tip.offsetWidth, x = b.left + b.width / 2;
    const left = clamp(x - t + 44, 14, document.documentElement.clientWidth - t - 14);
    tip.style.left = left - n.left + 'px'; tip.style.top = b.bottom - n.top + 16 + 'px'; tip.style.setProperty('--at', x - left + 'px');
  };
  const close = () => {
    if (!shown) return; shown = false;
    try { localStorage.setItem('coach', 'seen'); } catch {}
    nav.classList.remove('coached'); setTimeout(() => tip.hidden = true, calm ? 0 : 350);
    removeEventListener('resize', place); removeEventListener('scroll', far); removeEventListener('keydown', esc);
  };
  const far = () => Math.abs(scrollY - from) > innerHeight * .7 && close();
  const esc = e => e.key === 'Escape' && close();
  const show = () => {
    if (document.documentElement.dataset.theme === 'dark') return;
    if (document.hidden || nav.classList.contains('open')) return void setTimeout(show, 1500);
    shown = true; from = scrollY; tip.hidden = false; place(); void tip.offsetWidth; nav.classList.add('coached');
    addEventListener('resize', place); addEventListener('scroll', far, { passive: true }); addEventListener('keydown', esc);
  };
  $('.yes', tip).onclick = () => btn.click();
  $('.no', tip).onclick = () => { close(); btn.focus({ preventScroll: true }); };
  btn.addEventListener('click', () => { close(); tip.hidden = true; });
  $('.burger').addEventListener('click', close);
  setTimeout(show, calm ? 600 : 2400); // let the opening animation land first
})();
