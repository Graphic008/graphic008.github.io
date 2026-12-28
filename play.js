/* ---- Easter egg: the H becomes a basketball hoop. First to ten goals, then back to the site. ----
   Loaded by script.js the first time the game is needed. Everything, sounds included, is made in code. */
(() => {
  const root = document.documentElement, nav = $('.nav'), mark = $('.nav-mark'), GOAL = 10;
  const make = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  const fade = make('div', 'fade'), big = make('div', 'tally', '<span></span><span></span><small></small>'), cv = make('canvas', 'court'), hit = make('button', 'ball'), tip = make('div', 'tip', '<p role="status"></p>');
  const hud = make('div', 'hud', `<div class="pips" role="img">${'<i></i>'.repeat(GOAL)}</div><button type="button" class="snd"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/><path class="waves" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="cross" d="M16 9.500l5 5M21 9.500l-5 5"/></svg></button><button type="button" class="exit">Back to site</button>`);
  const g = cv.getContext('2d'), page = () => [...document.querySelectorAll('main, footer, .skip')];
  for (const e of [fade, big, cv]) e.setAttribute('aria-hidden', 'true');
  hit.type = 'button'; hit.setAttribute('aria-label', 'Basketball. Pull it back and let go, or press Enter, to shoot at the H');
  const say = html => { $('p', tip).innerHTML = html; };

  const G = 1900, K = 260, TAU = Math.PI * 2, RED = '#E5432A';
  let W, H, dpr, small, r, hw, bs, homeX, homeY, by, half, ay, M, V, netH, floor, pad; // sizes, all worked out in layout()
  let bx = 0, bt = 0, cx = 0, ry = 0, clock = 0, amp = 0; // band and hoop, which both move as the score grows
  let mode = 'off', x = 0, y = 0, vx = 0, vy = 0, spin = 0, bounces = 0, air = 0, sure = false, inside = false, scored = false, touched = false, land = null, landX = 0;
  let grab = null, sling = null, sq = 0, sqv = 0, sqa = 0, tw = 0, twv = 0, rimY = 0, rimV = 0, tilt = 0, tiltV = 0, show = 0, shake = 0, slow = 0, notch = 0, rows = [], bits = [], rings = [], words = [], trail = [], ripples = [];
  let score = 0, streak = 0, shots = 0, won = false, last = 0, awake = false, idle = 0, left = 0, ink = '#131414', dark = false, live = false;

  /* ---- sound: small synthesised effects, heard only after the visitor has touched the page ---- */
  let ac = null, out = null, hiss = null, mute = false;
  try { mute = localStorage.getItem('hoopSound') === 'off'; } catch {}
  const unlock = () => {
    if (mute) return;
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A();
      const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .55; out.connect(c); c.connect(ac.destination);
      hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  };
  const ready = () => ac && !mute && ac.state === 'running';
  const tone = (type, from, to, len, vol, wait = 0) => {
    if (!ready()) return; const t = ac.currentTime + wait, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(v); v.connect(out); o.start(t); o.stop(t + len + .02);
  };
  const noise = (kind, from, to, len, vol, rise = .01, wait = 0) => {
    if (!ready()) return; const t = ac.currentTime + wait, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = hiss; s.loop = true; f.type = kind; f.Q.value = .9; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + rise); v.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f); f.connect(v); v.connect(out); s.start(t, Math.random()); s.stop(t + len + .02);
  };
  const NOTES = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51]; // each goal sounds one step higher
  const sound = {
    bounce: v => { const k = clamp(v / 1500, .08, 1); tone('sine', 175, 58, .17, .75 * k); noise('lowpass', 900, 200, .06, .4 * k); },
    tick: n => tone('triangle', 240 + n * 46, 230 + n * 46, .035, .14),
    twang: k => { tone('triangle', 130 + k * 130, 74, .34, .4); tone('sawtooth', 262 + k * 200, 140, .16, .07); noise('bandpass', 700, 2600, .22, .16, .05); },
    rim: v => { const k = clamp(v / 1100, .12, 1); for (const [f, a] of [[523, .2], [811, .15], [1297, .09], [1903, .05]]) tone('sine', f, f * .985, .42, a * k); tone('square', 210, 120, .05, .08 * k); },
    swish: () => { noise('bandpass', 6200, 1700, .36, .75, .03); noise('highpass', 5200, 3000, .2, .2, .02, .05); },
    goal: n => { const f = NOTES[n - 1]; tone('triangle', f, f, .3, .3, .06); tone('triangle', f * 1.5, f * 1.5, .5, .26, .15); if (streak > 2) tone('triangle', f * 2, f * 2, .6, .22, .24); noise('bandpass', 900, 1500, 1.1, .13, .3, .05); },
    miss: () => { tone('triangle', 233, 208, .16, .14); tone('triangle', 185, 156, .3, .14, .15); },
    win: () => { [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) => { tone('triangle', f, f, i > 5 ? 1.1 : .28, .32, .12 + i * .13); tone('sine', f / 2, f / 2, .3, .2, .12 + i * .13); }); noise('bandpass', 700, 1700, 3.2, .34, .6); noise('bandpass', 1900, 2600, 2.6, .12, .8, .2); },
  };
  /* haptics: phones and tablets that let websites vibrate (Android). The screen itself gives a small kick everywhere. */
  const buzz = p => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); };

  /* ---- the challenge: a new spot after every goal, then a hoop that moves ---- */
  const SPOTS = [.62, .72, .54, .8, .6, .7, .56, .78, .64, .72];
  const spot = () => W * (small ? .5 + (SPOTS[Math.min(score, 9)] - .54) * 1.05 : SPOTS[Math.min(score, 9)]);
  const swing = () => won || score < 5 ? 0 : (small ? 34 : 78) * (score > 7 ? 1.25 : 1);
  const hoopAt = t => homeX + amp * Math.sin(t * 1.15);
  const tune = () => { // the shot that drops in the middle needs about 60% of a full pull, from every spot
    const apex = Math.max(r * 3, 90), up = ay - homeY + apex, v = Math.sqrt(2 * G * up), t = v / G + Math.sqrt(2 * apex / G);
    tune.vx = (homeX - bt) / t; tune.vy = -v; V = Math.hypot(v, tune.vx) / .62;
  };
  const layout = () => {
    W = root.clientWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); small = W < 700 || H < 560;
    cv.width = W * dpr; cv.height = H * dpr;
    r = small ? 26 : 36; hw = small ? 45 : 64; bs = small ? 92 : 138; netH = hw * 1.2;
    homeX = small ? Math.max(W * .27, 84) : W * .22; const top = small ? clamp(H * .11, 66, 96) : clamp(H * .13, 84, 130);
    homeY = top + bs - 7;
    const base = clamp(H * .27, 120, 240); pad = clamp(H * .035, 12, 34); floor = H - r - pad;
    half = small ? 78 : 112; by = H - base; ay = by - r + G / K; M = Math.min(base - r - 6, 190);
    bt = spot(); tune();
    rows = Array.from({ length: 6 }, (_, i) => ({ x: 0, y: 0, w: 0, vx: 0, vy: 0, vw: 0, h: hw * (1 - .4 * Math.pow(i / 5, .8)) }));
  };
  const colours = () => { dark = root.dataset.theme === 'dark'; ink = dark ? '#F4F5F5' : '#101111'; };
  const pose = () => { // the logo travels from its corner to the hoop's place and grows into the backboard
    const e = show, s0 = mark.offsetWidth, s = s0 + (bs - s0) * e, hx = hoopAt(clock);
    const l = mark.offsetLeft + (hx - bs / 2 - mark.offsetLeft) * e, t = mark.offsetTop + (homeY + 7 - bs - mark.offsetTop) * e, c = s0 / 2;
    mark.style.transform = `translate(${l - mark.offsetLeft}px,${t - mark.offsetTop}px) scale(${s / s0}) translate(${c}px,${c}px) rotate(${tilt}deg) translate(${-c}px,${-c}px)`;
    const was = cx; cx = l + s / 2; ry = t + s - 7 * e; if (e > .98) rows.forEach((n, i) => { if (i) n.x -= (cx - was) * .5; });
  };
  const board = () => { // the big number, the row of balls and the words around them
    const [a, b] = big.children; a.textContent = b.textContent = score; b.style.clipPath = `inset(${100 - score / GOAL * 100}% -20% -20% -20%)`; big.lastChild.textContent = score === 1 ? 'goal' : 'goals';
    [...$('.pips', hud).children].forEach((p, i) => p.classList.toggle('on', i < score)); $('.pips', hud).setAttribute('aria-label', `${score} of ${GOAL} goals`);
  };

  /* where a shot comes down to the height of the rim; close ones are helped into the middle */
  const aim = (ux, uy) => {
    let d = uy * uy - 2 * G * (ay - ry); const high = d / (2 * G);
    if (uy < 0 && high > -r * 3.4 && high < r * 2) { d = 4 * G * r; uy = -Math.sqrt(d + 2 * G * (ay - ry)); } // nearly high enough: lift it over the rim
    if (d < 0) return { vx: ux, vy: uy, x: null, sure: false };
    const t = (-uy + Math.sqrt(d)) / G, at = bx + ux * t, goal = hoopAt(clock + t), off = at - goal, near = hw * (small ? 3.4 : 3.1);
    if (t <= 0 || Math.abs(off) > near) return { vx: ux, vy: uy, x: at, goal, sure: false };
    const keep = Math.abs(off) < near * .66 ? .1 : .3; // the outer edge of "close" still rattles the rim
    return { vx: (goal + off * keep - bx) / t, vy: uy, x: goal + off * keep, goal, sure: keep < .2 };
  };
  const pulled = () => { const dx = bx - x, dy = ay - y, L = Math.hypot(dx, dy); return { L, ux: dx / (L || 1), uy: dy / (L || 1), v: V * Math.min(L / M, 1) }; };

  const squash = (amount, angle) => { sqv -= clamp(amount, 0, 1) * 7; sqa = angle; };
  const thump = (speed, angle) => { squash(speed / 1500, angle); if (speed > 90) sound.bounce(speed); };
  const C = ['#FF7A2F', RED, '#FFC93C', '#2D7FF9', '#1FC48D', '#B44CFF'];
  const confetti = (n, px, py, wide, power, up) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * up, s = power * (.35 + Math.random()); bits.push({ x: px + (Math.random() - .5) * wide, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: Math.random() * 6, va: (Math.random() - .5) * 16, f: Math.random() * 6, s: 7 + Math.random() * 8, c: C[i % C.length], life: 1.7 + Math.random() * 1.1, round: i % 3 === 0 }); } };
  const LINES = ['', 'Nice touch. New spot, same hoop.', 'You’ve done this before.', 'Getting warm.', 'Almost halfway.', 'Halfway! Now the hoop moves.', 'Smooth.', 'Three to go.', 'Two to go.', 'Last one. Here’s the golden ball.'];
  const win = () => {
    scored = true; score++; streak++; won = score >= GOAL; slow = won ? .9 : .28; shake = won ? 16 : 8; tiltV += 330;
    rows.forEach((n, i) => { n.vy += 260 + i * 110; });
    confetti(won ? 150 : 42, cx, ry + 8, hw, won ? 1150 : 820, won ? 3 : 2.2); rings.push({ t: 0 }, { t: -.12 }, ...(won ? [{ t: -.24 }, { t: -.36 }] : []));
    words.push({ x: cx + hw + (small ? 34 : 60), y: ry - 10, t: 0, s: won ? 'YOU WIN!' : streak > 2 ? 'ON FIRE!' : sure ? 'SWISH!' : '+1' });
    sound.swish(); won ? sound.win() : sound.goal(score); buzz(won ? [40, 60, 40, 60, 160] : [22, 45, 40]);
    board(); big.classList.toggle('done', won);
    big.animate([{ scale: 1 }, { scale: 1.16, offset: .25 }, { scale: 1 }], { duration: 620, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    $('.pips', hud).children[score - 1]?.animate([{ scale: .2 }, { scale: 1.9, offset: .4 }, { scale: 1 }], { duration: 600, easing: 'ease-out' });
    if (won) {
      say(`<b>${GOAL} goals from ${shots} shots!</b> We’d make a good team. <a href="#contact">Let’s talk</a>`);
      try { sessionStorage.setItem('hoop', 'won'); } catch {}
      for (const w of [.5, 1, 1.6]) setTimeout(() => { if (live) { confetti(46, W * Math.random(), -10, W * .8, 160, 6); wake(); } }, w * 1000);
      clearTimeout(left); left = setTimeout(leave, 6500); // target reached: back to the site
    } else { say(`<b>${score} goal${score > 1 ? 's' : ''}!</b> ${LINES[score]}`); bt = spot(); tune(); place(); }
  };
  const missed = () => { streak = 0; sound.miss(); const off = land === null ? 999 : land - landX; say(Math.abs(off) < 160 ? '<b>So close!</b> Try that again.' : off > 0 ? '<b>A bit short.</b> Pull a little further.' : '<b>Too far!</b> Pull straighter down, or a little less.'); };

  const step = dt => {
    if (mode === 'pull') {
      // the ball chases the hand, and the band resists more the further it goes
      const dx = grab.x - bx, dy = grab.y - ay, up = dy < 0 ? .3 : 1, d = Math.hypot(dx, dy * up) || 1, L = M * Math.tanh(d / M), f = 1 - Math.exp(-dt * 30);
      x += (bx + dx / d * L - x) * f; y += (ay + dy * up / d * L - y) * f; vx = vy = 0;
      const p = pulled(); sqa = Math.atan2(p.uy, p.ux); sq += (Math.min(p.L / M, 1) * .17 - sq) * f; sqv = 0; spin = 0;
      return;
    }
    if (mode === 'sling') {
      sling.t += dt; const a = sling.v * sling.v / (2 * sling.L), s = Math.min(a * sling.t * sling.t / 2, sling.L);
      x = sling.x + sling.ux * s; y = sling.y + sling.uy * s;
      if (s >= sling.L) { x = bx; y = ay; const s = aim(sling.ux * sling.v, sling.uy * sling.v); vx = s.vx; vy = s.vy; land = s.x; landX = s.goal ?? cx; sure = s.sure; mode = 'fly'; bounces = 0; air = 0; scored = inside = false; spin = -vx / 90; tw = -sling.L * .35; twv = -900; sqv += 2.5; sqa = Math.atan2(vy, vx); shake = Math.max(shake, 3); }
      return;
    }
    vy += G * dt; const py = y; x += vx * dt; y += vy * dt;
    if (mode === 'hop' && vy > 0 && y > ay - 6) mode = 'band';
    if (mode === 'band') {
      const deep = y + r - by;
      if (deep > 0) {
        if (vy > 160 && py + r - by <= 0) { thump(vy * .7, Math.PI / 2); if (vy > 500) buzz(8); }
        vy -= (K * deep + 7 * vy) * dt; vx += ((bx - x) * 130 - vx * 13) * dt; spin += (vx / r - spin) * Math.min(dt * 10, 1);
      }
      return;
    }
    if (mode !== 'fly') return;
    air += dt;
    // hoop: the ball enters from above
    if (!inside && !scored && vy > 0 && py <= ry && y > ry && Math.abs(x - cx) < hw - 3) { inside = true; win(); }
    if (inside) {
      if (y > ry + netH + r * .7) inside = false;
      else { vx += ((cx - x) * 420 - vx * 34) * dt; vy += (Math.min(vy, 470) - vy) * Math.min(dt * 16, 1); rows.forEach((n, i) => { if (Math.abs(ry + netH * i / 5 - y) < r) n.vy += 1500 * dt; }); }
    } else if (!scored && !sure && vy > 0) { // on the way up the ball passes in front of the hoop
      for (const sx of [cx - hw, cx + hw]) {
        const dx = x - sx, dy = y - ry, d = Math.hypot(dx, dy), R = r + 4; if (d >= R || !d) continue;
        const nx = dx / d, ny = dy / d, vn = vx * nx + vy * ny; x = sx + nx * R; y = ry + ny * R;
        if (vn < 0) { vx -= 1.58 * vn * nx; vy -= 1.58 * vn * ny; spin += (vx * ny - vy * nx) / r * .25; squash(-vn / 1500, Math.atan2(ny, nx)); if (vn < -60) { sound.rim(-vn); buzz([12, 20, 10]); shake = Math.max(shake, 5); tiltV += nx * vn * .12; } rimV += Math.max(-vn * ny * -.35, -300); rows.forEach(n => n.vx += -vn * nx * -.3); }
      }
    }
    if (x < r || x > W - r) { const L = x < r; x = L ? r : W - r; if (L === vx < 0) { thump(Math.abs(vx), 0); vx *= -.66; spin *= -.4; } }
    if (y > floor) {
      if (vy > 260) { ripples.push({ x, t: 0, k: Math.min(vy / 1500, 1) }); shake = Math.max(shake, Math.min(vy / 260, 6)); buzz(10); }
      y = floor; bounces++; thump(vy, Math.PI / 2); vy *= -.7; vx *= .8; spin = vx / r;
      if (bounces === 1 && !scored) missed();
      if (!won && (bounces >= 2 || air > 5)) { // last bounce carries it back to the band
        const T = .92; vx = (bt - x) / T; vy = (ay - y) / T - G * T / 2; spin = vx / r * .8; mode = 'hop'; sure = false;
      }
    }
  };
  const settle = dt => { // everything springy that is not the ball
    clock += dt; amp += (swing() - amp) * (1 - Math.exp(-dt * 1.2)); if (mode !== 'pull' && mode !== 'sling') bx += (bt - bx) * (1 - Math.exp(-dt * 7));
    if (mode !== 'pull') { sqv += (-sq * 420 - sqv * 15) * dt; sq = clamp(sq + sqv * dt, -.34, .3); }
    twv += (-tw * 2600 - twv * 11) * dt; tw += twv * dt;
    rimV += (-rimY * 700 - rimV * 14) * dt; rimY += rimV * dt; tiltV += (-tilt * 420 - tiltV * 9) * dt; tilt += tiltV * dt;
    rows.forEach((n, i) => {
      if (!i) return; const a = rows[i - 1], b = rows[i + 1] || n, stiff = 260 - i * 22;
      n.vx += (-n.x * stiff * .5 + (a.x + b.x - 2 * n.x) * 240 - n.vx * 5.5) * dt; n.vy += (-n.y * stiff + (a.y + b.y - 2 * n.y) * 200 - n.vy * 7.5) * dt;
      let want = 0; if (inside) { const d = Math.abs(ry + netH * i / 5 + n.y - y); if (d < r) want = Math.max(Math.sqrt(r * r - d * d) + 4 - n.h, 0); }
      n.vw += ((want - n.w) * 700 - n.vw * 20) * dt;
      n.x += n.vx * dt; n.y += n.vy * dt; n.w += n.vw * dt;
    });
  };

  /* ---- drawing ---- */
  const seams = (() => {
    const out = [], ring = f => out.push(Array.from({ length: 61 }, (_, i) => f(i / 60 * TAU)));
    ring(a => [Math.cos(a), Math.sin(a), 0]); ring(a => [0, Math.cos(a), Math.sin(a)]);
    for (const s of [-1, 1]) ring(a => { const q = .62, z = Math.sqrt(1 - q * q); return [s * q, Math.cos(a) * z, Math.sin(a) * z]; });
    return out;
  })();
  let m = [.82, -.3, .48, .42, .89, -.16, -.38, .34, .86]; // which way the ball faces
  const turn = (az, ay2) => {
    const c = Math.cos(az), s = Math.sin(az), C = Math.cos(ay2), S = Math.sin(ay2), n = [];
    for (let j = 0; j < 3; j++) { const X = c * m[j] - s * m[3 + j], Y = s * m[j] + c * m[3 + j], Z = m[6 + j]; n[j] = C * X + S * Z; n[3 + j] = Y; n[6 + j] = -S * X + C * Z; }
    m = n;
  };
  const drawBall = () => {
    const gold = score === GOAL - 1 || won, speed = Math.hypot(vx, vy), fly = mode === 'fly' || mode === 'hop' ? Math.min(speed / 16000, .09) : 0;
    const a = Math.abs(sq) > fly ? sqa : Math.atan2(vy, vx), q = Math.abs(sq) > fly ? sq : fly;
    if (gold) { const h = g.createRadialGradient(x, y, r * .8, x, y, r * 2.3); h.addColorStop(0, 'rgb(255 196 40/.5)'); h.addColorStop(1, 'rgb(255 196 40/0)'); g.fillStyle = h; g.beginPath(); g.arc(x, y, r * 2.3, 0, TAU); g.fill(); }
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1 + q, 1 - q * .85); g.rotate(-a);
    const f = g.createRadialGradient(-r * .38, -r * .45, r * .08, 0, 0, r * 1.04), c = gold ? ['#FFF6C9', '#FFD84A', '#F0A90F', '#9A5F00'] : ['#FFC48A', '#F98B36', '#E2641C', '#96370C'];
    [0, .32, .74, 1].forEach((s, i) => f.addColorStop(s, c[i]));
    g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgb(48 18 6/.88)'; g.lineWidth = r * .075; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    for (const s of seams) { let pen = false; for (const p of s) {
      if (m[6] * p[0] + m[7] * p[1] + m[8] * p[2] < .02) { pen = false; continue; }
      const X = (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]) * r * .985, Y = (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]) * r * .985; pen ? g.lineTo(X, Y) : g.moveTo(X, Y); pen = true;
    } }
    g.stroke();
    const l = g.createRadialGradient(-r * .42, -r * .52, 0, -r * .42, -r * .52, r * .6); l.addColorStop(0, 'rgb(255 255 255/.55)'); l.addColorStop(1, 'rgb(255 255 255/0)');
    g.fillStyle = l; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    const b = g.createRadialGradient(0, 0, r * .8, 0, 0, r); b.addColorStop(0, 'rgb(255 255 255/0)'); b.addColorStop(1, 'rgb(255 210 170/.35)'); // light bounced back from the floor
    g.fillStyle = b; g.beginPath(); g.arc(0, 0, r, .3, 2.6); g.fill();
    g.restore();
  };
  const drawTrail = () => { // a ribbon of light behind a fast ball; it burns when the visitor is on a run
    const hot = streak > 2 || won, n = trail.length; if (n < 3) return;
    for (let i = 1; i < n; i++) { const k = i / n, a = trail[i - 1], b = trail[i]; g.strokeStyle = hot ? `rgb(255 ${Math.round(70 + k * 140)} ${Math.round(20 + k * 40)}/${k * .62})` : `rgb(249 120 40/${k * .3})`; g.lineWidth = r * 1.75 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  };
  const drawCourt = () => { // floor markings in perspective, and the stand that carries the hoop
    const line = dark ? 'rgb(255 255 255/' : 'rgb(12 14 16/', far = H - pad * 3.1, e = show; g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = line + '.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - W / 2 * e, far); g.lineTo(W / 2 + W / 2 * e, far); g.stroke();
    g.strokeStyle = line + '.2)'; g.lineWidth = 1.5; g.beginPath();
    const X = (u, d) => W / 2 + (u - W / 2) * (1 + d * .3), Y = d => far + (H - far) * d;
    g.ellipse(W * .62, Y(.52), W * .13, (H - far) * .3, 0, 0, TAU); g.moveTo(X(W * .62, 0), far); g.lineTo(X(W * .62, 1), H);
    const k = hw * 2.1; g.moveTo(X(homeX - k, 0), far); g.lineTo(X(homeX - k, .72), Y(.72)); g.lineTo(X(homeX + k * 1.5, .72), Y(.72)); g.lineTo(X(homeX + k * 1.5, 0), far); g.stroke();
    const w = small ? 6 : 9, foot = Y(.3); g.strokeStyle = ink; g.lineWidth = w; g.globalAlpha = e;
    g.beginPath(); g.moveTo(cx, ry + 4); g.lineTo(cx, foot); g.stroke(); g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(cx - hw * .62, foot); g.lineTo(cx + hw * .62, foot); g.stroke(); g.globalAlpha = 1;
    ripples.forEach(o => { const q = o.t / .5; g.globalAlpha = (1 - q) * .8; g.strokeStyle = RED; g.lineWidth = 3 * (1 - q) + .5; g.beginPath(); g.ellipse(o.x, floor + r, r * (.8 + q * 2.6 * o.k), r * (.8 + q * 2.6 * o.k) * .2, 0, 0, TAU); g.stroke(); }); g.globalAlpha = 1;
  };
  const knot = (i, u, back) => { const n = rows[i], w = n.h + n.w; return [cx + n.x + u * w, ry + rimY + netH * i / 5 * show + n.y + (back ? -1 : 1) * Math.sqrt(Math.max(1 - u * u, 0)) * w * .24]; };
  const drawNet = back => {
    g.beginPath();
    for (let i = 0; i < 5; i++) { const odd = i % 2, count = odd ? 6 : 7;
      for (let c = 0; c < count; c++) { const u = odd ? -1 + (c + .5) / 3 : -1 + c / 3, p = knot(i, u, back);
        for (const side of [-1, 1]) { const uu = u + side / 6; if (uu < -1.001 || uu > 1.001) continue; const e = knot(i + 1, uu, back); g.moveTo(p[0], p[1]); g.lineTo(e[0], e[1]); } } }
    g.lineCap = 'round';
    if (!dark) { g.strokeStyle = `rgb(20 24 30/${(back ? .22 : .5) * show})`; g.lineWidth = back ? 2.6 : 4.4; g.stroke(); }
    g.strokeStyle = `rgb(255 255 255/${(back ? .55 : 1) * show})`; g.lineWidth = back ? 1.3 : 2.4; g.stroke();
  };
  const drawRim = back => {
    const w = hw * Math.min(show * 1.02, 1), k = small ? 1 : 1.35; g.lineCap = 'round';
    for (const [c, l, o] of [[back ? '#A8330F' : '#E0480C', 7 * k, 0], [back ? '#C2410C' : '#FF8A4D', 2.2 * k, -1.6]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.ellipse(cx, ry + rimY + o, Math.max(w, 0), Math.max(w, 0) * .24, 0, back ? Math.PI : 0, back ? TAU : Math.PI); g.stroke(); }
  };
  const drawBand = () => {
    if (won) return; const w = half * show, L = [bx - w, by], R = [bx + w, by], on = mode === 'pull' || mode === 'sling' || (mode === 'band' && y + r > by - 1);
    const far = H - pad * 1.6; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = small ? 6 : 9; g.globalAlpha = show; // the two posts
    for (const p of [L, R]) { g.beginPath(); g.moveTo(p[0], by); g.lineTo(p[0], far); g.moveTo(p[0] - 12, far); g.lineTo(p[0] + 12, far); g.stroke(); } g.globalAlpha = 1;
    g.strokeStyle = RED; g.lineWidth = small ? 6 : 8; g.beginPath(); g.moveTo(...L);
    if (on) {
      const touch = (P, s) => { const dx = P[0] - x, dy = P[1] - y; return Math.atan2(dy, dx) + s * Math.acos(clamp((r + 2) / Math.hypot(dx, dy), -1, 1)); };
      g.arc(x, y, r + 2, touch(L, -1), touch(R, 1), true); g.lineTo(...R);
    } else g.quadraticCurveTo(bx, by + tw * 2, ...R);
    g.stroke();
    for (const p of [L, R]) { g.fillStyle = ink; g.beginPath(); g.arc(p[0], p[1], (small ? 9 : 12) * show, 0, TAU); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(p[0], p[1], (small ? 3.5 : 5) * show, 0, TAU); g.fill(); }
  };
  const drawAim = () => {
    const p = pulled(); if (p.L < 26) return;
    const s = aim(p.ux * p.v, p.uy * p.v), end = s.x === null ? -s.vy / G : .74 * (-s.vy + Math.sqrt(Math.max(s.vy * s.vy - 2 * G * (ay - ry), 0))) / G, flow = performance.now() / 700 % 1;
    for (let i = 0; i < 18; i++) { const t = (i + flow) / 18 * Math.max(end, .15), X = bx + s.vx * t, Y = ay + s.vy * t + G * t * t / 2; if (Math.hypot(X - x, Y - y) < r + 10) continue;
      const f = 1 - (i + flow) / 18; g.globalAlpha = Math.min(f * 1.6, 1) * Math.min((p.L - 26) / 30, 1); g.beginPath(); g.arc(X, Y, 2.5 + f * 4.5, 0, TAU); g.fillStyle = RED; g.fill(); g.lineWidth = 2; g.strokeStyle = dark ? '#000' : '#fff'; g.stroke(); }
    // power ring around the ball
    const k = Math.min(p.L / M, 1); g.globalAlpha = 1; g.lineWidth = 4; g.strokeStyle = k > .85 ? '#FFC93C' : RED; g.beginPath(); g.arc(x, y, r + 13, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke();
  };
  const paint = dt => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    shake *= Math.exp(-dt * 9); if (shake > .2) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    const loose = mode === 'fly' || mode === 'hop';
    if (loose && Math.hypot(vx, vy) > 300) trail.push({ x, y }); else trail.shift(); if (trail.length > 15) trail.shift(); if (!loose) trail.length = Math.max(trail.length - 2, 0);
    drawCourt();
    if (loose) { const near = clamp(1 - (floor - y) / 460, 0, 1); g.save(); g.translate(x, floor + r); g.scale(1, .2); const s = g.createRadialGradient(0, 0, 0, 0, 0, r * (2 - near * .7)); s.addColorStop(0, dark ? `rgb(255 130 50/${.5 * near})` : `rgb(0 0 0/${.4 * near})`); s.addColorStop(1, 'rgb(0 0 0/0)'); g.fillStyle = s; g.fillRect(-r * 2, -r * 2, r * 4, r * 4); g.restore(); }
    drawRim(true); drawNet(true);
    const through = inside || (mode === 'fly' && vy > 0 && !scored && y + r > ry && y < ry + r && Math.abs(x - cx) < hw - r * .55);
    if (mode === 'pull') drawAim();
    if (loose && !through) drawTrail();
    if (through) drawBall();
    drawNet(false); drawRim(false); drawBand();
    if (!through) drawBall();
    if (streak > 2 && mode === 'fly' && !scored) for (let i = 0; i < 2; i++) bits.push({ x: x + (Math.random() - .5) * r, y: y + (Math.random() - .5) * r, vx: -vx * .12 + (Math.random() - .5) * 90, vy: -vy * .12 - 60, a: 0, va: 0, f: 0, s: 5 + Math.random() * 8, c: C[(Math.random() * 3) | 0], life: .45, round: true, still: true });
    rings = rings.filter(o => (o.t += dt) < .7);
    rings.forEach(o => { if (o.t < 0) return; const e = 1 - Math.pow(1 - o.t / .7, 3); g.globalAlpha = 1 - o.t / .7; g.strokeStyle = RED; g.lineWidth = 7 * (1 - e) + .5; g.beginPath(); g.ellipse(cx, ry, hw + e * 150, (hw + e * 150) * .42, 0, 0, TAU); g.stroke(); });
    ripples = ripples.filter(o => (o.t += dt) < .5);
    bits = bits.filter(b => (b.life -= dt) > 0 && b.y < H + 40);
    bits.forEach(b => { const d = Math.exp(-dt * 1.9); b.vx *= d; b.vy = b.vy * d + (b.still ? 0 : 900) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.f += dt * 9; g.save(); g.globalAlpha = Math.min(b.life * 2.4, 1); g.translate(b.x, b.y); g.rotate(b.a); if (!b.still) g.scale(1, Math.cos(b.f)); g.fillStyle = b.c; if (b.round) { g.beginPath(); g.arc(0, 0, b.s * .5, 0, TAU); g.fill(); } else g.fillRect(-b.s / 2, -b.s * .3, b.s, b.s * .6); g.restore(); });
    words = words.filter(o => (o.t += dt) < 1.25);
    words.forEach(o => { const q = o.t / 1.25, pop = Math.min(o.t / .16, 1); g.save(); g.globalAlpha = Math.min((1 - q) * 3, 1); g.translate(o.x, o.y - q * 46); g.rotate(-.09); g.scale(.5 + pop * .5, .5 + pop * .5); g.font = `900 ${small ? 27 : 46}px Archivo, sans-serif`; g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = dark ? '#000' : '#fff'; g.strokeText(o.s, 0, 0); g.fillStyle = RED; g.fillText(o.s, 0, 0); g.restore(); });
    g.globalAlpha = 1;
    hit.style.transform = `translate3d(${x}px,${y}px,0)`;
  };
  const frame = now => {
    if (mode === 'off') { awake = false; return; }
    const real = clamp((now - last) / 1000, .001, .034); last = now;
    slow = Math.max(slow - real, 0); const dt = real * (slow > 0 ? .28 : 1);
    show += ((live ? 1 : 0) - show) * (1 - Math.exp(-real * (live ? 5.5 : 9))); if (live && show > .999) show = 1; pose();
    for (let i = 0, n = 8; i < n; i++) { step(dt / n); settle(dt / n); }
    if (mode === 'pull') { const n = Math.floor(pulled().L / M * 9); if (n !== notch) { if (n > notch) { sound.tick(n); buzz(4 + n); } notch = n; } }
    turn(spin * dt, spin * dt * .22); paint(dt);
    const quiet = mode === 'band' && Math.abs(vy) < 9 && Math.abs(y - ay) < .8 && Math.abs(x - bt) < .5 && Math.abs(bx - bt) < .3 && amp < .3 && !swing() && Math.abs(sq) < .003 && Math.abs(tw) < .2 && Math.abs(tilt) < .05 && show === 1 && !bits.length && !rings.length && !words.length && !trail.length && !ripples.length && shake < .2 && rows.every(n => Math.abs(n.x) + Math.abs(n.y) + Math.abs(n.w) < .3 && Math.abs(n.vx) + Math.abs(n.vy) < 4);
    if (quiet && live) awake = false; else requestAnimationFrame(frame); // sleep when nothing moves
  };
  const wake = () => { if (!awake) { awake = true; last = performance.now(); requestAnimationFrame(frame); } };

  /* ---- playing ---- */
  const shoot = p => { sling = { x, y, ux: p.ux, uy: p.uy, L: p.L, v: p.v, t: 0 }; mode = 'sling'; shots++; notch = 0; sound.twang(p.L / M); buzz(16); tip.classList.remove('away'); wake(); };
  const stay = () => { touched = true; clearTimeout(idle); if (won) return; clearTimeout(left); left = setTimeout(leave, 45000); };
  const drop = e => {
    if (!grab || (e && e.pointerId !== grab.id)) return; grab = null; root.classList.remove('aiming'); unlock(); stay();
    const p = pulled(); if (e?.type !== 'pointercancel' && p.L > 26) shoot(p); else { mode = 'band'; notch = 0; tip.classList.remove('away'); wake(); }
  };
  hit.addEventListener('pointerdown', e => {
    if (e.button || !live || won) return; e.preventDefault(); unlock(); stay();
    if (mode !== 'band' || Math.hypot(x - bx, y - ay) > 90) { // still loose: call it back to the band
      if (mode === 'fly' && !inside && y > ry + netH) { const T = .7; vx = (bt - x) / T; vy = (ay - y) / T - G * T / 2; mode = 'hop'; if (!scored) missed(); }
      return;
    }
    hit.setPointerCapture(e.pointerId); grab = { id: e.pointerId, dx: e.clientX - bx, dy: e.clientY - ay, x: bx, y: ay }; mode = 'pull'; notch = 0;
    root.classList.add('aiming'); tip.classList.add('away'); wake();
  });
  hit.addEventListener('pointermove', e => { if (grab && e.pointerId === grab.id) { grab.x = e.clientX - grab.dx; grab.y = e.clientY - grab.dy; wake(); } });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) hit.addEventListener(t, drop);
  hit.addEventListener('click', e => { // keyboard and screen readers: an honest shot that sometimes misses
    if (e.detail || mode !== 'band' || !live || won) return; unlock(); stay();
    const k = .9 + Math.random() * .2, X = tune.vx * k, Y = tune.vy * k, v = Math.hypot(X, Y), L = M * v / V; x = bx - X / v * L; y = ay - Y / v * L; shoot({ ux: X / v, uy: Y / v, L, v });
  });

  const HERE = ['pointermove', 'pointerdown', 'keydown', 'touchstart'];
  const here = () => { for (const t of HERE) removeEventListener(t, here); if (live && !touched) { clearTimeout(left); left = setTimeout(leave, 30000); } };
  const hold = e => { if (live) e.preventDefault(); }; // the page underneath stays where it was
  for (const e of [fade, hud, tip, hit]) e.addEventListener('wheel', hold, { passive: false });
  fade.addEventListener('touchmove', hold, { passive: false });
  tip.addEventListener('click', e => { if (e.target.closest('a')) leave(); });
  const nudge = () => { if (live && !touched && mode === 'band') { vy = -520; wake(); } if (live && !touched) idle = setTimeout(nudge, 4200); };
  const esc = e => { if (e.key === 'Escape' && !nav.classList.contains('open')) quit(); };
  const resized = () => { layout(); bx = bt; if (mode !== 'off' && !won) { x = bt; y = ay; vx = vy = 0; mode = 'band'; grab = null; root.classList.remove('aiming'); } place(); wake(); };
  const place = () => { tip.style.left = (W < 1000 ? W / 2 : bt) + 'px'; tip.style.top = by + (small ? 30 : 44) + 'px'; hit.style.width = hit.style.height = Math.max(r * 2 + 14, 56) + 'px'; };
  const themed = () => setTimeout(() => { colours(); wake(); }, 60);
  const label = () => { const b = $('.snd', hud); b.classList.toggle('off', mute); b.setAttribute('aria-label', 'Sound'); b.setAttribute('aria-pressed', !mute); };
  $('.snd', hud).onclick = () => { mute = !mute; try { localStorage.setItem('hoopSound', mute ? 'off' : 'on'); } catch {} label(); unlock(); if (!mute) setTimeout(() => sound.goal(3), 60); };
  function start() {
    if (live || innerHeight < 380) return;
    if (start.end) { clearTimeout(start.end); start.end = 0; }
    live = true; touched = won = false; score = streak = shots = 0; amp = clock = tilt = tiltV = shake = slow = 0; big.classList.remove('done');
    root.classList.add('hooped'); document.body.append(fade, big, cv, tip, hit, hud); page().forEach(e => e.inert = true); layout(); colours(); board(); label();
    if (navigator.userActivation?.isActive) unlock();
    say('<b>First to 10 goals.</b> Pull the ball back, aim at the H and let go.'); place();
    bx = bt; x = bx - 34; y = -r * 3; vx = vy = 0; spin = 3; bits = []; rings = []; words = []; trail = []; ripples = []; show = 0; mode = 'band'; inside = scored = false; void tip.offsetWidth;
    for (const e of [fade, big, cv, hud]) e.classList.add('in'); setTimeout(() => live && tip.classList.add('in'), 1300);
    addEventListener('resize', resized); addEventListener('keydown', esc); document.addEventListener('themechange', themed);
    clearTimeout(idle); clearTimeout(left); idle = setTimeout(nudge, 7000);
    for (const t of HERE) addEventListener(t, here, { passive: true }); // the countdown to packing up starts once somebody is there
    if (window.hoopKeys) setTimeout(() => hit.focus({ preventScroll: true }), 80);
    wake();
  }
  function leave() {
    if (!live) return; if (grab) return stay();
    live = false; for (const t of HERE) removeEventListener(t, here); clearTimeout(idle); clearTimeout(left); removeEventListener('resize', resized); removeEventListener('keydown', esc); document.removeEventListener('themechange', themed);
    const focused = [tip, hud, hit].some(e => e.contains(document.activeElement));
    page().forEach(e => e.inert = false); root.classList.remove('hooped', 'aiming'); for (const e of [fade, big, cv, tip, hud]) e.classList.remove('in');
    if (focused) mark.focus({ preventScroll: true });
    hit.remove(); wake(); start.end = setTimeout(() => { start.end = 0; mode = 'off'; mark.style.transform = ''; for (const e of [cv, tip, fade, big, hud]) e.remove(); ac?.suspend(); }, 700);
  }
  const quit = () => { try { sessionStorage.setItem('hoop', 'closed'); } catch {} leave(); };
  $('.exit', hud).onclick = quit;
  window.hoop = { start, leave };
  start();
})();
