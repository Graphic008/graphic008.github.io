/* ---- Easter egg, version 2: three small games, one after another, then back to the site. ----
   Loaded by script.js the first time it is needed. This file holds what both games share: the stage, the chooser,
   controls, sound, score and the design tool pieces. The games are in game-one.js, game-two.js and game-three.js. */
(() => {
  const root = document.documentElement, nav = $('.nav'), mark = $('.nav-mark'), V = 302;
  const make = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  const SKILLS = ['Figma', 'UI/UX', 'Branding', 'Prototyping', 'Ads', 'Motion', 'After Effects', 'AI tools', 'Design systems', 'Leadership'];
  const CORAL = '#E5432A', AMBER = '#F5B72E', BLUE = '#2F6BFF', GREEN = '#22A06B', VIOLET = '#8B5CF6';
  const stage = make('div', 'jumpworld', '<canvas aria-hidden="true"></canvas>'), cv = stage.firstChild, tip = make('div', 'tip', '<p role="status"></p>');
  const hud = make('div', 'hud', `<div class="pips" role="img">${'<i></i>'.repeat(10)}</div><span class="cash"><i></i><b>0</b></span><button type="button" class="snd"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/><path class="waves" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="cross" d="M16 9.500l5 5M21 9.500l-5 5"/></svg></button><button type="button" class="swap">Games</button><button type="button" class="exit"><span>Back to site</span></button>`);
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const pad = make('div', 'pad', `<button type="button" data-k="left" aria-label="Left">${arrow('M15 5l-7 7 7 7')}</button><button type="button" data-k="right" aria-label="Right">${arrow('M9 5l7 7-7 7')}</button><button type="button" data-k="jump" aria-label="Jump">${arrow('M5 15l7-7 7 7')}</button>`);
  const menu = make('div', 'pick'), page = () => [...document.querySelectorAll('main, footer, .skip')];
  const say = html => { $('p', tip).innerHTML = html; };
  const logo = new Image(); logo.src = 'assets/h-mark.png';

  /* ---- everything a game may use ---- */
  const S = window.hoopShell = { CORAL, AMBER, BLUE, GREEN, VIOLET, g: cv.getContext('2d'), key: { left: false, right: false, jump: false }, early: 0, mode: 'off', clock: 0, cam: 0, camY: 0, shake: 0, found: 0, cash: 0, who: { x: 0, y: 0, speed: 0, box: [0, 0, 1, 1], label: '' } };
  S.X = v => (v - S.cam) * S.T; S.Y = v => S.base - (v - S.camY) * S.T;
  S.type = (size, weight = 850) => { S.g.font = `${weight} ${size}px Archivo, sans-serif`; try { S.g.fontStretch = 'expanded'; } catch {} };
  const small = (size, weight = 650) => { S.g.font = `${weight} ${size}px Archivo, sans-serif`; try { S.g.fontStretch = 'normal'; } catch {} };
  S.slab = (x, y, w, h, r, fill, line) => { const { g } = S; g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.stroke(); } };
  let bits = [], words = [], banner = null, tool = 0, toolFor = 0, rest = 0;
  S.burst = (x, y, n, colours, power = 7) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = power * (.35 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + power * .6, c: colours[i % colours.length], s: .09 + Math.random() * .13, a: Math.random() * 6, w: (Math.random() - .5) * 14, t: 0, life: .7 + Math.random() * .8 }); } };
  S.word = (text, x, y, c, big) => words.push({ text, x, y, c, big, t: 0 });

  /* ---- pieces of a design tool ---- */
  const seen = (x, room = 200) => { const l = S.X(x); return l > -room && l < S.W + room; };
  S.handles = (x, y, w, h, light) => { const { g } = S, q = clamp(S.T * .15, 5, 11); g.lineWidth = Math.max(q * .2, 1.200); g.strokeStyle = BLUE; if (!light) g.strokeRect(x, y, w, h); g.fillStyle = '#fff'; for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { g.fillRect(a - q / 2, b - q / 2, q, q); g.strokeRect(a - q / 2, b - q / 2, q, q); } };
  S.badge = (x, y, text, c = BLUE) => { if (!seen(x)) return; const { g } = S, f = clamp(S.T * .2, 10, 15); small(f); const w = g.measureText(text).width + f; S.slab(S.X(x) - w / 2, S.Y(y) + f * .5, w, f * 1.650, f * .35, c); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(text, S.X(x), S.Y(y) + f * 1.680); };
  S.frameName = (x, y, text, home) => { if (!seen(x)) return; const { g } = S, f = clamp(S.T * .22, 11, 16), l = S.X(x), t = S.Y(y) + clamp(S.T * .16, 6, 20) + f * 1.500; g.strokeStyle = g.fillStyle = '#8FB0FF'; g.lineWidth = 1.500; const q = f * .8; g.beginPath(); for (const o of [.25, .75]) { g.moveTo(l + q * o, t - q); g.lineTo(l + q * o, t); g.moveTo(l, t - q + q * o); g.lineTo(l + q, t - q + q * o); } g.stroke(); small(f, 600); g.textAlign = 'left'; g.fillText(text, l + q * 1.500, t); };
  S.component = (x, y) => { if (!seen(x)) return; const { g } = S, k = S.T * .13; g.fillStyle = '#B9A2FF'; for (const [a, b] of [[0, -1.300], [1.300, 0], [0, 1.300], [-1.300, 0]]) { g.save(); g.translate(S.X(x) + a * k, S.Y(y) + b * k); g.rotate(Math.PI / 4); g.fillRect(-k * .6, -k * .6, k * 1.200, k * 1.200); g.restore(); } };
  S.measure = (x, y0, y1, n) => { if (!seen(x)) return; const { g } = S, l = S.X(x), a = S.Y(y0), b = S.Y(y1), q = S.T * .1; g.strokeStyle = g.fillStyle = '#FF4D6D'; g.lineWidth = 1.500; g.beginPath(); g.moveTo(l, a); g.lineTo(l, b); g.moveTo(l - q, a - 1); g.lineTo(l + q, a - 1); g.moveTo(l - q, b + 1); g.lineTo(l + q, b + 1); g.stroke(); const f = clamp(S.T * .19, 10, 14); small(f); const w = g.measureText(n).width + f * .8; S.slab(l - w / 2, (a + b) / 2 - f * .75, w, f * 1.500, 3, '#FF4D6D'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(n, l, (a + b) / 2 + f * .36); };
  S.columns = (x, w, h) => { const { g } = S; g.fillStyle = S.dark ? 'rgb(255 77 109/.13)' : 'rgb(255 77 109/.07)'; const n = Math.round(w / 2); for (let i = 0; i < n; i++) if (seen(x + i * 2)) g.fillRect(S.X(x + i * 2 + .2), S.Y(h), S.T * 1.600, h * S.T); };
  S.guest = (x, y, name, c) => { if (!seen(x)) return; const { g, T, clock } = S, k = clamp(T * .021, .75, 1.500), l = S.X(x + Math.sin(clock * .9 + x) * .7), t = S.Y(y + Math.sin(clock * 1.300 + x * 2) * .35); g.save(); g.translate(l, t); g.scale(k, k); g.beginPath(); g.moveTo(0, 0); g.lineTo(5.500, 17); g.lineTo(8.800, 9.500); g.lineTo(16.500, 6.500); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 1.500; g.lineJoin = 'round'; g.strokeStyle = S.paper; g.stroke(); small(12.500); const w = g.measureText(name).width; S.slab(12, 15, w + 16, 22, 6, c); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(name, 20, 30.500); g.restore(); };
  S.comment = (x, y, text, c) => { if (!seen(x, 320)) return; const { g } = S, l = S.X(x), t = S.Y(y), q = clamp(S.T * .24, 12, 19), open = clamp(5 - Math.abs(S.who.x - x), 0, 1); S.slab(l, t - q * 2, q * 2, q * 2, [q, q, q, 2], c); g.fillStyle = '#fff'; for (const o of [-.45, 0, .45]) { g.beginPath(); g.arc(l + q + o * q, t - q, q * .13, 0, 7); g.fill(); } if (open > .02) { small(clamp(S.T * .21, 12, 16), 600); const w = g.measureText(text).width + 24, b = Math.min(l + q * 2 + 6, S.W - w - 8); g.globalAlpha = open; g.lineWidth = 1.500; S.slab(b, t - q * 2, w, q * 2, [q * .7, q * .7, q * .7, 3], S.paper, S.ink); g.fillStyle = S.ink; g.textAlign = 'left'; g.fillText(text, b + 12, t - q * .68); g.globalAlpha = 1; } };
  S.pin = (x, y, done) => { if (!seen(x)) return; const { g, T } = S, l = S.X(x), t = S.Y(y), q = T * .34, c = done ? GREEN : S.dark ? '#5C6068' : '#A4A8AF'; g.fillStyle = S.ink; g.fillRect(l - T * .04, t - T * 1.200, T * .08, T * 1.200); S.slab(l, t - T * 1.200 - q, q * 2, q * 2, [q, q, q, 2], c); g.strokeStyle = '#fff'; g.lineWidth = T * .08; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(l + q * .6, t - T * 1.200); g.lineTo(l + q * .9, t - T * 1.200 + q * .32); g.lineTo(l + q * 1.450, t - T * 1.200 - q * .35); g.stroke(); g.lineCap = 'butt'; };
  S.coin = (x, y, got) => { if (!seen(x, 60)) return; const { g, T, clock } = S, l = S.X(x), t = S.Y(y) - (got ? got * T * 3.500 : Math.sin(clock * 3 + x) * T * .06), k = Math.max(Math.abs(Math.cos(clock * 3.200 + x * .5)), .14); g.globalAlpha = got ? 1 - got / .35 : 1; g.lineWidth = Math.max(T * .036, 1.600); g.beginPath(); g.ellipse(l, t, T * .27 * k, T * .27, 0, 0, 7); g.fillStyle = AMBER; g.fill(); g.strokeStyle = S.ink; g.stroke(); if (k > .4) { g.fillStyle = '#FFF1C2'; g.fillRect(l - T * .03 * k, t - T * .13, T * .06 * k, T * .26); } g.globalAlpha = 1; };
  S.sky = () => { // the skill you just found fills the sky
    if (!banner) return; const { g, W, T } = S, a = Math.min(banner.t * 7, 1, (1.500 - banner.t) * 3.500), text = banner.text.toUpperCase(); let s = Math.min(T * 3, W * .2); S.type(s); s = Math.min(s, s * W * .88 / g.measureText(text).width); S.type(s);
    g.globalAlpha = Math.max(a, 0); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = CORAL; g.fillText(text, W / 2, Math.max(S.base - T * 8.200, 148 + s * .7) + (1 - Math.min(banner.t * 7, 1)) * 26); g.globalAlpha = 1;
  };
  const ICONS = ['M5 3l5.500 16 2.800-6.700L20 9.500z', 'M8 3v18M16 3v18M3 8h18M3 16h18', 'M4 20l3-10 7-5 5 5-5 7zM4 20l7-7', 'M12 3l3.500 3.500L12 10 8.500 6.500zM17.500 8.500L21 12l-3.500 3.500L14 12zM12 14l3.500 3.500L12 21l-3.500-3.500zM6.500 8.500L10 12l-3.500 3.500L3 12z', 'M5 6V4h14v2M12 4v16M9 20h6'].map(d => new Path2D(d));
  const toolbar = () => { const { g, W, H } = S, n = ICONS.length, b = 40, w = n * b + 12, l = (W - w) / 2, t = H - 66; g.lineWidth = 1; S.slab(l, t, w, 52, 14, S.dark ? '#2B2D31' : '#fff', 'rgb(128 128 128/.4)'); ICONS.forEach((p, i) => { const on = i === tool; if (on) S.slab(l + 6 + i * b + 1, t + 7, b - 2, 38, 9, BLUE); g.save(); g.translate(l + 6 + i * b + 9, t + 15); g.scale(.92, .92); g.lineWidth = 1.900; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = on || S.dark ? '#fff' : '#131414'; g.stroke(p); g.restore(); }); };

  /* ---- sound and music, heard only after the visitor has touched the page ---- */
  let ac = null, out = null, hiss = null, mute = false, step = 0, beat = 0;
  try { mute = localStorage.getItem('hoopSound') === 'off'; } catch {}
  const unlock = () => {
    if (mute) return;
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(c); c.connect(ac.destination); hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  };
  const tone = (type, from, to, len, vol, wait = 0) => {
    if (!ac || mute || ac.state !== 'running') return; const t = ac.currentTime + wait, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(v); v.connect(out); o.start(t); o.stop(t + len + .02);
  };
  const noise = (kind, from, to, len, vol, rise = .01, wait = 0) => {
    if (!ac || mute || ac.state !== 'running') return; const t = ac.currentTime + wait, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = hiss; s.loop = true; f.type = kind; f.Q.value = .9; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + rise); v.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f); f.connect(v); v.connect(out); s.start(t, Math.random()); s.stop(t + len + .02);
  };
  S.tone = tone; S.noise = noise;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const run = (notes, gap, type = 'square', vol = .1, len = .12) => notes.forEach((n, i) => tone(type, hz(n), hz(n), i === notes.length - 1 ? len * 3 : len, vol, i * gap));
  const sound = S.sound = {
    jump: () => tone('square', 210, 520, .16, .09), land: () => tone('sine', 150, 70, .08, .25), coin: () => run([83, 90], .06, 'square', .07, .09),
    block: () => { tone('triangle', 160, 90, .1, .4); run([67, 71, 74, 79, 83], .06, 'triangle', .3); }, dull: () => tone('triangle', 130, 80, .09, .35),
    stomp: () => { tone('square', 380, 90, .14, .14); tone('sine', 120, 60, .12, .4); }, ouch: () => { tone('sawtooth', 320, 110, .28, .14); }, fall: () => tone('triangle', 520, 90, .5, .25),
    bounce: v => { const k = clamp(v / 22, .2, 1); tone('sine', 230, 80, .15, .5 * k); tone('triangle', 420, 210, .06, .1 * k); }, tap: v => tone('sine', 260, 150, .06, clamp(v / 40, .05, .2)),
    spring: () => { tone('triangle', 160, 760, .32, .34); tone('square', 320, 1400, .26, .04); }, pop: () => { tone('square', 700, 60, .2, .16); tone('sine', 180, 45, .24, .5); },
    size: b => run(b ? [60, 64, 67, 72] : [72, 67, 64, 60], .055, 'triangle', .26, .09), choose: () => run([72, 79], .07, 'triangle', .24, .1),
    win: () => { run([62, 66, 69, 74, 78, 81, 86], .11, 'triangle', .32, .2); run([50, 57, 62], .33, 'sine', .3, .4); },
  };
  const TUNES = [ // bass and melody of each game
    [[38, 0, 0, 38, 0, 45, 0, 0, 43, 0, 0, 43, 0, 40, 0, 41], [0, 0, 74, 0, 78, 0, 81, 0, 0, 79, 0, 76, 0, 0, 74, 0, 0, 0, 74, 0, 81, 0, 83, 0, 0, 78, 0, 74, 0, 71, 0, 0], .145],
    [[41, 0, 48, 0, 0, 41, 0, 48, 46, 0, 53, 0, 0, 43, 0, 48], [77, 0, 0, 72, 0, 0, 69, 0, 0, 70, 0, 74, 0, 0, 0, 0, 77, 0, 0, 81, 0, 0, 79, 0, 0, 74, 0, 72, 0, 0, 0, 0], .16],
    [[36, 0, 0, 36, 0, 0, 43, 0, 41, 0, 0, 41, 0, 0, 43, 0], [72, 0, 0, 0, 76, 0, 79, 0, 0, 0, 77, 0, 76, 0, 0, 0, 0, 0, 72, 0, 0, 0, 74, 0, 76, 0, 0, 0, 0, 0, 0, 0], .17],
  ];
  const groove = dt => { beat -= dt; if (beat > 0) return; const [bass, lead, gap] = TUNES[pickNow]; beat += gap; const b = bass[step % 16], l = lead[step % 32]; if (b) tone('triangle', hz(b), hz(b), .2, .26); if (l && step % 128 > 31) tone('square', hz(l), hz(l), .1, .028); if (step % 4 === 2) tone('square', 5200, 4200, .02, .02); step++; };
  const buzz = S.buzz = p => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); };

  /* ---- score ---- */
  let live = false, played = false, left = 0, quiet = 0, last = 0, acc = 0, games = [], game = null, pickNow = 0, count = 0;
  const board = S.board = () => { $$('.pips i', hud).forEach((e, i) => e.classList.toggle('on', i < S.found)); $('.pips', hud).setAttribute('aria-label', `${S.found} of 10 skills found`); $('.cash b', hud).textContent = S.cash; };
  S.skill = (i, x, y) => {
    S.found++; board(); sound.block(); buzz([14, 30, 22]); S.shake = .5; tool = 3; toolFor = 1.200; S.burst(x, y, 16, [CORAL, AMBER, BLUE, GREEN, VIOLET]); banner = { text: SKILLS[i], t: 0 };
    say(`<b>${SKILLS[i]}!</b> ${S.found === 10 ? 'All ten skills. Now to the finish.' : `${S.found} of 10 skills`}`); tip.classList.add('in'); clearTimeout(quiet); quiet = setTimeout(() => S.mode === 'play' && tip.classList.remove('in'), 1900);
  };
  S.say = say; S.stay = () => stay(); S.tipAway = v => tip.classList.toggle('away', v); S.tipAt = (l, t) => { tip.style.left = l; tip.style.top = t; };
  S.win = ({ word, x, y, text }) => { // on to the next game by itself; after the last one, back to the site
    S.mode = 'win'; calm_(); sound.win(); buzz([30, 50, 30, 50, 90]); S.shake = 1; clearTimeout(quiet); clearTimeout(left); try { sessionStorage.setItem('hoop2', 'won'); } catch {}
    if (word) S.word(S.found === 10 ? 'PERFECT!' : word, x, y, CORAL, true); const next = pickNow + 1; text = text || `${S.found} of 10 skills and ${S.cash} coins!`;
    if (games[next]) { let n = 5; say(`<b>${text}</b> Next: Game ${next + 1}, ${games[next].name} <button type="button" data-game="${next}">Play now <span aria-hidden="true">(${n})</span></button>`); count = setInterval(() => { const e = $('span', tip); if (--n < 1) return pick(next); if (e) e.textContent = `(${n})`; }, 1000); }
    else { say(`<b>${text}</b> We’d make a good team. <a href="#contact">Let’s talk</a>`); left = setTimeout(leave, 7500); }
    tip.classList.remove('away'); tip.classList.add('in');
  };

  /* ---- drawing ---- */
  const paint = () => { S.dark = root.dataset.theme === 'dark'; S.ink = S.dark ? '#F4F5F5' : '#131414'; S.paper = S.dark ? '#000' : '#fff'; };
  const layout = () => {
    S.W = root.clientWidth; S.H = innerHeight; S.dpr = Math.min(devicePixelRatio || 1, 2); S.touch = !matchMedia('(hover:hover) and (pointer:fine)').matches;
    cv.width = S.W * S.dpr; cv.height = S.H * S.dpr; S.T = clamp(Math.min(S.H / 12.5, S.W / 9.2), 32, 96); S.base = S.H - (S.touch ? clamp(S.H * .24, 96, 190) : Math.max(S.T * 1.900, 90));
    pad.hidden = !S.touch || S.mode === 'menu' || !!game?.direct; pad.style.height = S.H - S.base + 'px';
  };
  const wipe = () => { const { g, dpr, W, H } = S; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.fillStyle = S.paper; g.fillRect(0, 0, W, H); };
  const effects = () => {
    const { g, T, W } = S, { who } = S;
    if (S.mode === 'play' && rest > .8) { const [x, y, w, h] = who.box, a = S.X(x), b = S.Y(y + h); g.globalAlpha = Math.min((rest - .8) * 5, 1); S.handles(a, b, w * T, h * T); S.badge(x + w / 2, y, `${who.label} · ${Math.round(w * 48)} × ${Math.round(h * 48)}`); g.globalAlpha = 1; } // stand still and you get selected
    for (const b of bits) { g.save(); g.globalAlpha = Math.min((b.life - b.t) * 3, 1); g.translate(S.X(b.x), S.Y(b.y)); g.rotate(b.a); g.fillStyle = b.c; g.fillRect(-b.s * T / 2, -b.s * T / 2, b.s * T, b.s * T * .7); g.restore(); }
    g.textAlign = 'center'; g.lineJoin = 'round'; for (const w of words) { const k = Math.min(w.t * 7, 1), pop = 1 + Math.sin(k * Math.PI) * .25; S.type(T * (w.big ? .95 : .52) * pop); const tw = g.measureText(w.text).width / 2 + 12; g.globalAlpha = w.big ? 1 : Math.min((1.300 - w.t) * 4, 1); const wx = clamp(S.X(w.x), tw, W - tw), wy = S.Y(w.y + k * .6); g.lineWidth = T * .16; g.strokeStyle = S.paper; g.strokeText(w.text, wx, wy); g.fillStyle = w.c; g.fillText(w.text, wx, wy); } g.globalAlpha = 1;
    if (!S.touch) toolbar();
  };
  const tint = c => { const e = document.createElement('canvas'), q = e.getContext('2d'); e.width = e.height = 256; q.drawImage(logo, 0, 0, 256, 256); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, 256, 256); return e; };
  const tints = () => { S.white = tint('#fff'); S.black = tint('#131414'); }; logo.complete && logo.naturalWidth ? tints() : logo.onload = tints;
  // the chooser shows each real game, running, through a small window
  const previews = () => {
    const full = { touch: S.touch, W: S.W, H: S.H, T: S.T, base: S.base, g: S.g, cam: S.cam, camY: S.camY, who: S.who };
    games.forEach((q, i) => { const c = $$('canvas', menu)[i], w = c.clientWidth, h = c.clientHeight; if (!w) return; if (c.width !== Math.round(w * S.dpr)) { c.width = w * S.dpr; c.height = h * S.dpr; } Object.assign(S, { W: w, H: h, T: h / 5.600, touch: false, base: h * .86, g: c.getContext('2d'), who: { x: -99, y: 0, box: [0, 0, 0, 0] } }); wipe(); q.preview(S.clock); });
    Object.assign(S, full);
  };
  const tick = dt => {
    S.clock += dt; game.tick(dt); game.follow(); rest = S.who.speed < .5 && S.mode === 'play' ? rest + dt : 0; if ((toolFor -= dt) <= 0) tool = S.who.air ? 2 : S.mode === 'win' ? 4 : 0;
    for (const b of bits) { b.t += dt; b.vy -= 22 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; } bits = bits.filter(b => b.t < b.life);
    for (const w of words) w.t += dt; words = words.filter(w => w.big || w.t < 1.300); if (banner && (banner.t += dt) > 1.500) banner = null; S.shake = Math.max(S.shake - dt * 3.500, 0);
  };
  const draw = () => { wipe(); if (S.shake) S.g.translate((Math.random() - .5) * S.shake * 9, (Math.random() - .5) * S.shake * 9); game.draw(); effects(); };
  let looping = false;
  const frame = now => {
    if (S.mode === 'off') { looping = false; return; } const dt = clamp((now - last) / 1000, 0, .05); last = now;
    if (S.mode === 'menu') { S.clock += dt; wipe(); previews(); } else { acc += dt; while (acc > 1 / 120) { tick(1 / 120); acc -= 1 / 120; } if (played && S.mode === 'play') groove(dt); draw(); }
    requestAnimationFrame(frame);
  };

  /* ---- controls: arrow keys or WASD, space to jump, big buttons on phones ---- */
  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump' };
  const stay = () => { clearTimeout(left); if (live && S.mode !== 'win') left = setTimeout(leave, 60000); };
  const press = k => { if (!live || S.mode !== 'play') return; unlock(); if (!played) { played = true; clearTimeout(quiet); quiet = setTimeout(() => S.mode === 'play' && !game.direct && tip.classList.remove('in'), 2600); } if (k === 'jump' && !S.key.jump) S.early = .13; S.key[k] = true; stay(); };
  const release = k => { S.key[k] = false; };
  const calm_ = () => { S.key.left = S.key.right = S.key.jump = false; };
  const down = e => {
    if (e.key === 'Escape') return quit(); if (e.metaKey || e.ctrlKey || e.altKey || nav.classList.contains('open')) return;
    if (S.mode === 'menu') { stay(); if (games[+e.key - 1]) return pick(+e.key - 1); const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key], all = $$('.pick button'); if (d) { e.preventDefault(); all[clamp([...all].indexOf(document.activeElement) + d, 0, all.length - 1)].focus(); } return; }
    const k = KEYS[e.code]; if (!k || (e.code === 'Space' && e.target.closest?.('button,a'))) return; e.preventDefault(); if (!e.repeat) press(k);
  };
  const up = e => { const k = KEYS[e.code]; if (k) release(k); };
  for (const b of pad.children) { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('held'); press(k); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { b.classList.remove('held'); release(k); }); b.addEventListener('contextmenu', e => e.preventDefault()); }
  // Game 3 is played with the pointer itself; in the others a click on the stage is a jump
  const wakeUp = () => { unlock(); played = true; stay(); };
  cv.addEventListener('pointerdown', e => { if (S.mode !== 'play') return; if (!game.pointer) return press('jump'); wakeUp(); if (!e.button && game.pointer('down', e)) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} } });
  cv.addEventListener('pointermove', e => { if (S.mode === 'play') game.pointer?.('move', e); });
  for (const [t, what] of [['pointerup', 'up'], ['pointercancel', 'cancel'], ['pointerleave', 'cancel']]) cv.addEventListener(t, e => { release('jump'); if (S.mode === 'play' && game.pointer?.(what, e)) wakeUp(); });
  for (const e of [stage, hud, tip, pad]) { e.addEventListener('wheel', v => live && v.preventDefault(), { passive: false }); e.addEventListener('touchmove', v => live && v.preventDefault(), { passive: false }); }
  menu.addEventListener('wheel', v => live && menu.scrollHeight <= menu.clientHeight && v.preventDefault(), { passive: false });
  tip.addEventListener('click', e => { if (e.target.closest('a')) return leave(); const b = e.target.closest('[data-game]'); if (b) pick(+b.dataset.game); });
  menu.addEventListener('click', e => { const b = e.target.closest('[data-game]'); if (b) { unlock(); setTimeout(sound.choose, 30); pick(+b.dataset.game); } });
  const label = () => { const b = $('.snd', hud); b.classList.toggle('off', mute); b.setAttribute('aria-label', 'Sound'); b.setAttribute('aria-pressed', !mute); };
  $('.snd', hud).onclick = e => { mute = !mute; try { localStorage.setItem('hoopSound', mute ? 'off' : 'on'); } catch {} label(); unlock(); if (!mute) setTimeout(sound.coin, 60); if (e.detail) e.currentTarget.blur(); };
  const HERE = ['pointermove', 'pointerdown', 'keydown', 'touchstart'];
  const here = () => { for (const t of HERE) removeEventListener(t, here); if (live && !played) { clearTimeout(left); left = setTimeout(leave, 45000); } };
  const resized = () => { layout(); if (S.mode !== 'menu') { game.layout(); draw(); } }, themed = () => setTimeout(paint, 60);

  /* ---- choosing, playing, leaving ---- */
  const clear = () => { bits = []; words = []; banner = null; S.found = S.cash = S.shake = S.early = 0; played = false; step = beat = acc = rest = 0; calm_(); clearTimeout(quiet); clearInterval(count); S.tipAway(false); S.tipAt('', ''); };
  function choose() {
    clear(); S.mode = 'menu'; S.clock = 0; root.classList.remove('direct'); root.classList.add('picking'); tip.classList.remove('in'); board(); layout();
    menu.innerHTML = `<h2>Pick a game</h2><div>${games.map((q, i) => `<button type="button" data-game="${i}"><small>Game ${i + 1}</small><span class="view"><canvas aria-hidden="true"></canvas><i></i><i></i><i></i><i></i></span><b>${q.name}</b><em>${q.line}</em></button>`).join('')}</div>`;
    menu.classList.add('in'); setTimeout(() => S.mode === 'menu' && $$('button', menu)[pickNow]?.focus({ preventScroll: true }), 80); stay();
  }
  function pick(i) {
    if (!live) return; clear(); pickNow = i; game = games[i]; S.mode = 'play'; S.clock = 0; root.classList.remove('picking'); menu.classList.remove('in'); root.classList.toggle('direct', !!game.direct); layout(); game.reset(); game.follow(); game.place?.(); board();
    say(S.touch ? game.helpTouch : game.help); tip.classList.add('in'); document.activeElement?.blur?.(); stay();
  }
  function start() {
    if (live || innerHeight < 320 || !games.length) return; if (start.end) { clearTimeout(start.end); start.end = 0; } live = true;
    const m = mark.getBoundingClientRect(); stage.style.setProperty('--x', m.x + m.width / 2 + 'px'); stage.style.setProperty('--y', m.y + m.height / 2 + 'px');
    root.classList.add('hooped'); document.body.append(stage, menu, tip, pad, hud); page().forEach(e => e.inert = true); paint(); tip.classList.remove('in'); pick(0); label(); if (navigator.userActivation?.isActive) unlock();
    void stage.offsetWidth; for (const e of [stage, hud, pad]) e.classList.add('in'); if (!window.hoopKeys) document.activeElement?.blur?.();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', calm_); addEventListener('resize', resized); document.addEventListener('themechange', themed); clearTimeout(left); for (const t of HERE) addEventListener(t, here, { passive: true });
    last = performance.now(); if (!looping) { looping = true; requestAnimationFrame(frame); }
  }
  function leave() {
    if (!live) return; live = false; clearTimeout(left); clearTimeout(quiet); clearInterval(count); calm_(); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', calm_); removeEventListener('resize', resized); document.removeEventListener('themechange', themed); for (const t of HERE) removeEventListener(t, here);
    const all = [stage, menu, tip, hud, pad], focused = all.some(e => e.contains(document.activeElement)); page().forEach(e => e.inert = false); root.classList.remove('hooped', 'picking', 'direct'); for (const e of all) e.classList.remove('in'); if (focused) mark.focus({ preventScroll: true });
    start.end = setTimeout(() => { start.end = 0; S.mode = 'off'; for (const e of all) e.remove(); ac?.suspend(); }, 750);
  }
  const quit = () => { try { sessionStorage.setItem('hoop2', 'closed'); } catch {} leave(); };
  $('.exit', hud).onclick = quit; $('.swap', hud).onclick = choose;
  window.hoop = { start, leave, pick, look: () => ({ found: S.found, cash: S.cash, mode: S.mode, ...(game?.look() || {}) }) }; // look() lets a test follow the game

  // load the games, then open the first one
  window.hoopGames = []; const load = f => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `${f}?v=${V}`; s.onload = ok; s.onerror = no; document.body.append(s); });
  load('game-one.js').then(() => load('game-two.js')).then(() => load('game-three.js')).then(() => { games = window.hoopGames.map(f => f(S)); start(); }).catch(() => {});
})();
