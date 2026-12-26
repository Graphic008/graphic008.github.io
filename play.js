/* ---- Easter egg: the H becomes a basketball hoop. Pull the ball back on its band, aim, let go. ----
   Loaded by script.js only after a visitor has been on the site for a while. */
(() => {
  const root = document.documentElement, nav = $('.nav'), mark = $('.nav-mark');
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  const hit = document.createElement('button'), tip = document.createElement('div'), fade = document.createElement('div');
  fade.className = 'fade'; fade.setAttribute('aria-hidden', 'true');
  cv.className = 'court'; cv.setAttribute('aria-hidden', 'true');
  hit.className = 'ball'; hit.type = 'button'; hit.setAttribute('aria-label', 'Basketball. Pull it back and let go, or press Enter, to shoot at the H');
  tip.className = 'tip'; tip.innerHTML = '<p role="status"></p><button type="button" aria-label="Close the game"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  const say = html => { $('p', tip).innerHTML = html; };

  const G = 1900, K = 260, TAU = Math.PI * 2;
  let W, H, dpr, r, hw, cx, ry, bx, by, half, ax, ay, M, V, netH; // sizes, all worked out in layout()
  let mode = 'off', x = 0, y = 0, vx = 0, vy = 0, spin = 0, bounces = 0, air = 0, sure = false, inside = false, scored = false, touched = false, land = null;
  let grab = null, tx = 0, ty = 0, sling = null, sq = 0, sqv = 0, sqa = 0, tw = 0, twv = 0, rimY = 0, rimV = 0, show = 0, rows = [], bits = [], rings = [];
  let score = 0, streak = 0, last = 0, awake = false, idle = 0, left = 0, ink = '#131414', accent = '#D2442F', live = false;

  const layout = () => {
    W = root.clientWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    const small = W < 700 || H < 560;
    r = small ? 22 : 27; hw = small ? 35 : 44; netH = hw * 1.25;
    const k = small ? 1.3 : 1.5; mark.style.setProperty('--board', k);
    const nl = mark.offsetLeft, nt = mark.offsetTop, s = mark.offsetWidth; // offsets ignore the scale
    cx = Math.max(nl + s * k / 2, hw + 8); ry = nt + s * k - 4;
    half = small ? 74 : 96; const base = clamp(H * .23, 120, 200);
    by = H - base; bx = small ? W * .56 : Math.min(W * .44, cx + 570);
    ax = bx; ay = by - r + G / K; M = base - r - 6;
    // the shot that drops in the middle needs about 60% of a full pull, on every screen
    const apex = Math.max(r * 3.4, 80), up = ay - ry + apex, v = Math.sqrt(2 * G * up), t = v / G + Math.sqrt(2 * apex / G);
    V = Math.hypot(v, (ax - cx) / t) / .62;
    layout.vx = (cx - ax) / t; layout.vy = -v;
    rows = Array.from({ length: 6 }, (_, i) => ({ x: 0, y: 0, w: 0, vx: 0, vy: 0, vw: 0, h: hw * (1 - .4 * Math.pow(i / 5, .8)) }));
  };
  const colours = () => { const c = getComputedStyle(root); ink = c.getPropertyValue('--ink').trim() || ink; accent = c.getPropertyValue('--accent').trim() || accent; };

  /* where a shot comes down to the height of the rim; close ones are helped into the middle */
  const aim = (ux, uy) => {
    let d = uy * uy - 2 * G * (ay - ry); const high = d / (2 * G);
    if (uy < 0 && high > -r * 3.4 && high < r * 2) { d = 4 * G * r; uy = -Math.sqrt(d + 2 * G * (ay - ry)); } // nearly high enough: lift it over the rim
    if (d < 0) return { vx: ux, vy: uy, x: null, sure: false };
    const t = (-uy + Math.sqrt(d)) / G, at = ax + ux * t, off = at - cx, near = hw * 4.2;
    if (t <= 0 || Math.abs(off) > near) return { vx: ux, vy: uy, x: at, sure: false };
    const keep = Math.abs(off) < near * .62 ? .1 : .3; // the outer edge of "close" still rattles the rim
    return { vx: (cx + off * keep - ax) / t, vy: uy, x: cx + off * keep, sure: keep < .2 };
  };
  const pulled = () => { const dx = ax - x, dy = ay - y, L = Math.hypot(dx, dy); return { L, ux: dx / (L || 1), uy: dy / (L || 1), v: V * Math.min(L / M, 1) }; };

  const squash = (amount, angle) => { sqv -= clamp(amount, 0, 1) * 7; sqa = angle; };
  const thump = (speed, angle) => squash(speed / 1500, angle);
  const burst = () => {
    const c = ['#EE7A2B', accent, '#FFC24B', ink, '#2D7FF9', '#23C58B'];
    for (let i = 0; i < 34; i++) { const a = -Math.PI * (.02 + Math.random() * .62), s = 260 + Math.random() * 620; bits.push({ x: cx + (Math.random() - .5) * hw, y: ry + 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: Math.random() * 6, va: (Math.random() - .5) * 16, f: Math.random() * 6, s: 5 + Math.random() * 6, c: c[i % c.length], life: 1.5 + Math.random() * .7, round: i % 3 === 0 }); }
    rings.push({ t: 0 }, { t: -.12 });
  };
  const win = () => {
    scored = true; score++; streak++; burst(); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(18);
    rows.forEach((n, i) => { n.vy += 220 + i * 90; });
    mark.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '5deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], { duration: 620, easing: 'ease-out' });
    const talk = ' <a href="#contact">Let’s talk</a>';
    say(streak === 1 ? '<b>Nice shot!</b> Can you make three in a row?' : streak === 2 ? '<b>Two in a row.</b> One more!' : streak === 3 ? '<b>Three in a row!</b> We’d make a good team.' + talk : `<b>${streak} in a row!</b> Now you’re just showing off.` + talk);
  };
  const missed = () => { streak = 0; say(land !== null && Math.abs(land - cx) < 150 ? '<b>So close!</b> Try that again.' : land === null || land > cx ? '<b>A bit short.</b> Pull a little further.' : '<b>Too far!</b> Pull straighter down, or a little less.'); };

  const step = dt => {
    if (mode === 'pull') {
      // the ball chases the hand, and the band resists more the further it goes
      const dx = grab.x - ax, dy = grab.y - ay, up = dy < 0 ? .3 : 1, d = Math.hypot(dx, dy * up) || 1, L = M * Math.tanh(d / M), f = 1 - Math.exp(-dt * 30);
      tx = ax + dx / d * L; ty = ay + dy * up / d * L; x += (tx - x) * f; y += (ty - y) * f; vx = vy = 0;
      const p = pulled(); sqa = Math.atan2(p.uy, p.ux); sq += (Math.min(p.L / M, 1) * .16 - sq) * f; sqv = 0; spin = 0;
      return;
    }
    if (mode === 'sling') {
      sling.t += dt; const a = sling.v * sling.v / (2 * sling.L), s = Math.min(a * sling.t * sling.t / 2, sling.L);
      x = sling.x + sling.ux * s; y = sling.y + sling.uy * s;
      if (s >= sling.L) { x = ax; y = ay; const s = aim(sling.ux * sling.v, sling.uy * sling.v); vx = s.vx; vy = s.vy; land = s.x; sure = s.sure; mode = 'fly'; bounces = 0; air = 0; scored = inside = false; spin = -vx / 90; tw = -sling.L * .35; twv = -900; sqv += 2.5; sqa = Math.atan2(vy, vx); }
      return;
    }
    vy += G * dt; const py = y; x += vx * dt; y += vy * dt;
    if (mode === 'hop' && vy > 0 && y > ay - 6) mode = 'band';
    if (mode === 'band') {
      const deep = y + r - by;
      if (deep > 0) {
        if (vy > 160 && py + r - by <= 0) thump(vy, Math.PI / 2);
        vy -= (K * deep + 7 * vy) * dt; vx += ((bx - x) * 130 - vx * 13) * dt; spin += (vx / r - spin) * Math.min(dt * 10, 1);
      }
      return;
    }
    if (mode !== 'fly') return;
    air += dt;
    const past = y > ry;
    // hoop: ball enters from above
    if (!inside && !scored && vy > 0 && py <= ry && past && Math.abs(x - cx) < hw - 3) { inside = true; win(); }
    if (inside) {
      if (y > ry + netH + r * .7) inside = false;
      else { vx += ((cx - x) * 90 - vx * 12) * dt; vy += (Math.min(vy, 430) - vy) * Math.min(dt * 16, 1); rows.forEach((n, i) => { if (Math.abs(ry + netH * i / 5 - y) < r) n.vy += 1500 * dt; }); }
    } else if (!sure || scored || vy < 0) {
      for (const sx of [cx - hw, cx + hw]) {
        const dx = x - sx, dy = y - ry, d = Math.hypot(dx, dy), R = r + 3; if (d >= R || !d) continue;
        if (scored) continue;
        const nx = dx / d, ny = dy / d, vn = vx * nx + vy * ny; x = sx + nx * R; y = ry + ny * R;
        if (vn < 0) { vx -= 1.58 * vn * nx; vy -= 1.58 * vn * ny; spin += (vx * ny - vy * nx) / r * .25; thump(-vn, Math.atan2(ny, nx)); rimV += Math.max(-vn * ny * -.35, -300); rows.forEach(n => n.vx += -vn * nx * -.3); }
      }
    }
    // the board keeps strong shots in play, the screen edges are walls
    const wall = y < ry - 2 ? cx - hw + r - 6 : r;
    if (x < wall && vx < 0) { thump(-vx, 0); vx *= -.6; spin *= -.4; x = Math.max(x, Math.min(wall, x + 8)); if (y < ry) rimV += 60; }
    if (x > W - r) { x = W - r; if (vx > 0) { thump(vx, 0); vx *= -.68; } }
    if (y > H - r) {
      y = H - r; bounces++; thump(vy, Math.PI / 2); vy *= -.7; vx *= .8; spin = vx / r;
      if (bounces === 1 && !scored) missed();
      if (bounces >= 2 || air > 5) { // last bounce carries it back to the band
        const T = .92; vx = (bx - x) / T; vy = (ay - y) / T - G * T / 2; spin = vx / r * .8; mode = 'hop'; sure = false;
      }
    }
  };
  const settle = dt => { // everything springy that is not the ball
    show += ((live ? 1 : 0) - show) * (1 - Math.exp(-dt * 7));
    if (mode !== 'pull') { sqv += (-sq * 420 - sqv * 15) * dt; sq = clamp(sq + sqv * dt, -.34, .3); }
    twv += (-tw * 2600 - twv * 11) * dt; tw += twv * dt;
    rimV += (-rimY * 700 - rimV * 14) * dt; rimY += rimV * dt;
    rows.forEach((n, i) => {
      if (!i) return; const a = rows[i - 1], b = rows[i + 1] || n, stiff = 260 - i * 22;
      n.vx += (-n.x * stiff * .5 + (a.x + b.x - 2 * n.x) * 240 - n.vx * 5.5) * dt; n.vy += (-n.y * stiff + (a.y + b.y - 2 * n.y) * 200 - n.vy * 7.5) * dt;
      let want = 0; if (inside) { const d = Math.abs(ry + netH * i / 5 + n.y - y); if (d < r) want = Math.max(Math.sqrt(r * r - d * d) + 3 - n.h, 0); }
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
    const speed = Math.hypot(vx, vy), fly = mode === 'fly' || mode === 'hop' ? Math.min(speed / 16000, .09) : 0;
    const a = Math.abs(sq) > fly ? sqa : Math.atan2(vy, vx), q = Math.abs(sq) > fly ? sq : fly;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1 + q, 1 - q * .85); g.rotate(-a);
    const f = g.createRadialGradient(-r * .38, -r * .45, r * .08, 0, 0, r * 1.04);
    f.addColorStop(0, '#FFC48A'); f.addColorStop(.32, '#F58A3A'); f.addColorStop(.74, '#DC6420'); f.addColorStop(1, '#9C3B0E');
    g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgb(48 18 6/.86)'; g.lineWidth = r * .075; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    for (const s of seams) { let pen = false; for (const p of s) {
      if (m[6] * p[0] + m[7] * p[1] + m[8] * p[2] < .02) { pen = false; continue; }
      const X = (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]) * r * .985, Y = (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]) * r * .985; pen ? g.lineTo(X, Y) : g.moveTo(X, Y); pen = true;
    } }
    g.stroke();
    const l = g.createRadialGradient(-r * .42, -r * .52, 0, -r * .42, -r * .52, r * .6); l.addColorStop(0, 'rgb(255 255 255/.5)'); l.addColorStop(1, 'rgb(255 255 255/0)');
    g.fillStyle = l; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.restore();
  };
  const knot = (i, u, back) => { const n = rows[i], w = n.h + n.w; return [cx + n.x + u * w, ry + rimY + netH * i / 5 * show + n.y + (back ? -1 : 1) * Math.sqrt(Math.max(1 - u * u, 0)) * w * .24]; };
  const drawNet = back => {
    g.beginPath();
    for (let i = 0; i < 5; i++) { const odd = i % 2, count = odd ? 6 : 7;
      for (let c = 0; c < count; c++) { const u = odd ? -1 + (c + .5) / 3 : -1 + c / 3, p = knot(i, u, back);
        for (const side of [-1, 1]) { const uu = u + side / 6; if (uu < -1.001 || uu > 1.001) continue; const e = knot(i + 1, uu, back); g.moveTo(p[0], p[1]); g.lineTo(e[0], e[1]); } } }
    g.lineCap = 'round';
    g.strokeStyle = `rgb(20 24 30/${(back ? .16 : .34) * show})`; g.lineWidth = back ? 2 : 3.4; g.stroke();
    g.strokeStyle = `rgb(255 255 255/${(back ? .6 : 1) * show})`; g.lineWidth = back ? 1.1 : 1.9; g.stroke();
  };
  const drawRim = back => {
    const w = hw * Math.min(show * 1.02, 1); g.lineCap = 'round';
    for (const [c, l, o] of [[back ? '#A8330F' : '#D9480F', 6, 0], [back ? '#C2410C' : '#FF7A3D', 2, -1.2]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.ellipse(cx, ry + rimY + o, w, w * .24, 0, back ? Math.PI : 0, back ? TAU : Math.PI); g.stroke(); }
  };
  const drawBand = () => {
    const w = half * show, L = [bx - w, by], R = [bx + w, by], on = mode === 'pull' || mode === 'sling' || (mode === 'band' && y + r > by - 1);
    g.strokeStyle = accent; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...L);
    if (on) {
      const touch = (P, s) => { const dx = P[0] - x, dy = P[1] - y; return Math.atan2(dy, dx) + s * Math.acos(clamp((r + 1) / Math.hypot(dx, dy), -1, 1)); };
      g.arc(x, y, r + 1, touch(L, -1), touch(R, 1), true); g.lineTo(...R);
    } else g.quadraticCurveTo(bx, by + tw * 2, ...R);
    g.stroke();
    for (const p of [L, R]) { g.fillStyle = ink; g.beginPath(); g.arc(p[0], p[1], 8 * show, 0, TAU); g.fill(); g.fillStyle = accent; g.beginPath(); g.arc(p[0], p[1], 3 * show, 0, TAU); g.fill(); }
  };
  const drawAim = () => {
    const p = pulled(); if (p.L < 26) return;
    const s = aim(p.ux * p.v, p.uy * p.v), end = s.x === null ? .62 * -s.vy / G * 1.6 : .7 * (-s.vy + Math.sqrt(Math.max(s.vy * s.vy - 2 * G * (ay - ry), 0))) / G, flow = performance.now() / 700 % 1;
    for (let i = 0; i < 17; i++) { const t = (i + flow) / 17 * Math.max(end, .15), X = ax + s.vx * t, Y = ay + s.vy * t + G * t * t / 2; if (Math.hypot(X - x, Y - y) < r + 8) continue;
      const f = 1 - (i + flow) / 17; g.globalAlpha = Math.min(f * 1.5, 1) * Math.min((p.L - 26) / 30, 1); g.beginPath(); g.arc(X, Y, 2 + f * 3.2, 0, TAU); g.fillStyle = accent; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgb(255 255 255/.9)'; g.stroke(); }
    g.globalAlpha = 1;
  };
  const paint = dt => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const high = H - r - y, near = clamp(1 - high / 420, 0, 1);
    if (mode === 'fly' || mode === 'hop') { g.save(); g.translate(x, H - 3); g.scale(1, .2); const s = g.createRadialGradient(0, 0, 0, 0, 0, r * (1.9 - near * .7)); s.addColorStop(0, `rgb(0 0 0/${.36 * near})`); s.addColorStop(1, 'rgb(0 0 0/0)'); g.fillStyle = s; g.fillRect(-r * 2, -r * 2, r * 4, r * 4); g.restore(); }
    drawRim(true); drawNet(true);
    const through = inside || (mode === 'fly' && vy > 0 && !scored && y + r > ry && y < ry + r && Math.abs(x - cx) < hw - r * .55);
    if (mode === 'pull') drawAim();
    if (through) drawBall();
    drawNet(false); drawRim(false); drawBand();
    if (!through) drawBall();
    rings = rings.filter(o => (o.t += dt) < .7);
    rings.forEach(o => { if (o.t < 0) return; const e = 1 - Math.pow(1 - o.t / .7, 3); g.globalAlpha = 1 - o.t / .7; g.strokeStyle = accent; g.lineWidth = 5 * (1 - e) + .5; g.beginPath(); g.ellipse(cx, ry, hw + e * 90, (hw + e * 90) * .42, 0, 0, TAU); g.stroke(); });
    bits = bits.filter(b => (b.life -= dt) > 0);
    bits.forEach(b => { const d = Math.exp(-dt * 1.9); b.vx *= d; b.vy = b.vy * d + 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.f += dt * 9; g.save(); g.globalAlpha = Math.min(b.life * 2.4, 1); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, Math.cos(b.f)); g.fillStyle = b.c; if (b.round) { g.beginPath(); g.arc(0, 0, b.s * .5, 0, TAU); g.fill(); } else g.fillRect(-b.s / 2, -b.s * .3, b.s, b.s * .6); g.restore(); });
    g.globalAlpha = 1;
    hit.style.transform = `translate3d(${x}px,${y}px,0)`;
  };
  const frame = now => {
    if (mode === 'off') { awake = false; return; }
    const dt = clamp((now - last) / 1000, .001, .034); last = now;
    for (let i = 0, n = 8; i < n; i++) { step(dt / n); settle(dt / n); }
    turn(spin * dt, spin * dt * .22); paint(dt);
    const quiet = mode === 'band' && Math.abs(vy) < 9 && Math.abs(y - ay) < .8 && Math.abs(x - ax) < .5 && Math.abs(sq) < .003 && Math.abs(tw) < .2 && show > .995 && !bits.length && !rings.length && rows.every(n => Math.abs(n.x) + Math.abs(n.y) + Math.abs(n.w) < .3 && Math.abs(n.vx) + Math.abs(n.vy) < 4);
    if (quiet && live) awake = false; else requestAnimationFrame(frame); // sleep when nothing moves
  };
  const wake = () => { if (!awake) { awake = true; last = performance.now(); requestAnimationFrame(frame); } };

  /* ---- playing ---- */
  const shoot = p => { sling = { x, y, ux: p.ux, uy: p.uy, L: p.L, v: p.v, t: 0 }; mode = 'sling'; tip.classList.remove('away'); wake(); };
  const stay = () => { touched = true; clearTimeout(idle); clearTimeout(left); left = setTimeout(leave, 45000); };
  const drop = e => {
    if (!grab || (e && e.pointerId !== grab.id)) return; grab = null; root.classList.remove('aiming'); stay();
    const p = pulled(); if (e?.type !== 'pointercancel' && p.L > 26) shoot(p); else { mode = 'band'; tip.classList.remove('away'); wake(); }
  };
  hit.addEventListener('pointerdown', e => {
    if (e.button || !live) return; e.preventDefault(); stay();
    if (mode !== 'band' || Math.hypot(x - ax, y - ay) > 90) { // still loose: call it back to the band
      if (mode === 'fly' && !inside && y > ry + netH) { const T = .7; vx = (bx - x) / T; vy = (ay - y) / T - G * T / 2; mode = 'hop'; }
      return;
    }
    hit.setPointerCapture(e.pointerId); grab = { id: e.pointerId, dx: e.clientX - ax, dy: e.clientY - ay, x: ax, y: ay }; mode = 'pull'; colours();
    root.classList.add('aiming'); tip.classList.add('away'); wake();
  });
  hit.addEventListener('pointermove', e => { if (grab && e.pointerId === grab.id) { grab.x = e.clientX - grab.dx; grab.y = e.clientY - grab.dy; wake(); } });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) hit.addEventListener(t, drop);
  hit.addEventListener('click', e => { // keyboard and screen readers: an honest shot that sometimes misses
    if (e.detail || mode !== 'band' || !live) return; stay();
    const k = .955 + Math.random() * .08, X = layout.vx * k, Y = layout.vy * k, v = Math.hypot(X, Y), L = M * v / V; x = ax - X / v * L; y = ay - Y / v * L; shoot({ ux: X / v, uy: Y / v, L, v });
  });

  /* someone who would rather carry on reading: scroll or click the faded page and the game leaves */
  const HERE = ['pointermove', 'pointerdown', 'keydown', 'touchstart'];
  let away = 0, swipe = 0;
  const here = () => { for (const t of HERE) removeEventListener(t, here); if (live && !touched) { clearTimeout(left); left = setTimeout(leave, 30000); } };
  const scrolling = e => { away += Math.abs(e.deltaY); if (away > 350) leave(); };
  fade.addEventListener('touchstart', e => { swipe = e.touches[0].clientY; }, { passive: true });
  fade.addEventListener('touchmove', e => { if (Math.abs(e.touches[0].clientY - swipe) > 90) leave(); }, { passive: true });
  fade.addEventListener('click', e => { if (Math.hypot(e.clientX - ax, e.clientY - ay) > 170) leave(); }); // a near miss of the ball does not count
  tip.addEventListener('click', e => { if (e.target.closest('a')) leave(); });
  const nudge = () => { if (live && !touched && mode === 'band') { vy = -520; wake(); } if (live && !touched) idle = setTimeout(nudge, 4200); };
  const esc = e => { if (e.key === 'Escape' && !nav.classList.contains('open')) quit(); };
  const resized = () => { layout(); if (mode !== 'fly' && mode !== 'hop') { x = ax; y = ay; if (mode !== 'off') mode = 'band'; } place(); wake(); };
  const place = () => { tip.style.left = (half < 80 ? W / 2 : bx) + 'px'; tip.style.top = by + 34 + 'px'; hit.style.width = hit.style.height = Math.max(r * 2 + 14, 56) + 'px'; };
  const themed = () => setTimeout(() => { colours(); wake(); }, 60);
  function start() {
    if (live || innerHeight < 380) return;
    live = true; touched = false; streak = 0; clearTimeout(start.end);
    document.body.append(fade, cv, tip, hit); root.classList.add('hooped'); layout(); colours();
    say('<b>Up for a quick game?</b> Pull the ball back, aim at the H and let go.'); place();
    x = bx - 34; y = -r * 3; vx = 0; vy = 0; spin = 3; bits = []; rings = []; show = 0; mode = 'band'; void tip.offsetWidth;
    cv.classList.add('in'); fade.classList.add('in'); setTimeout(() => live && tip.classList.add('in'), 1300);
    addEventListener('resize', resized); addEventListener('keydown', esc); document.addEventListener('themechange', themed);
    clearTimeout(idle); clearTimeout(left); idle = setTimeout(nudge, 7000); away = 0;
    for (const t of HERE) addEventListener(t, here, { passive: true }); // the countdown to packing up starts once somebody is there
    addEventListener('wheel', scrolling, { passive: true });
    if (window.hoopKeys) setTimeout(() => hit.focus({ preventScroll: true }), 80);
    wake();
  }
  function leave() {
    if (!live) return; if (grab) return stay();
    live = false; for (const t of HERE) removeEventListener(t, here); removeEventListener('wheel', scrolling); clearTimeout(idle); clearTimeout(left); removeEventListener('resize', resized); removeEventListener('keydown', esc); document.removeEventListener('themechange', themed);
    root.classList.remove('hooped', 'aiming'); cv.classList.remove('in'); fade.classList.remove('in'); tip.classList.remove('in'); if (tip.contains(document.activeElement) || document.activeElement === hit) mark.focus({ preventScroll: true });
    hit.remove(); wake(); start.end = setTimeout(() => { mode = 'off'; cv.remove(); tip.remove(); fade.remove(); }, 500);
  }
  const quit = () => { try { sessionStorage.setItem('hoop', 'closed'); } catch {} leave(); };
  $('button', tip).onclick = quit;
  window.hoop = { start, leave };
  start();
})();
