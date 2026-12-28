/* ---- Game 2, Bezier Bounce: roll and bounce a ball through a design file. ----
   Pass ten rings, keep away from the pen tips, reach Publish. Distances are in tiles; y counts upwards. */
window.hoopGames.push(S => {
  const { X, Y, type, slab, sound, buzz, burst, word, board, CORAL, AMBER, BLUE, GREEN, VIOLET } = S;

  /* ---- the level: where each step starts and how high it is ---- */
  const STEPS = [[-14, 14], [1, 2], [10, 3], [14, 5], [17, 2], [26, 1], [30, 3], [39, 1], [46, 7], [54, 2], [64, 7], [70, 3], [88, 1], [91, 4], [100, 2], [121, 14]], END = 140;
  const BOXES = [[32, 39, 6, 10], [78, 86, 4, 10], [105, 108, 7, 7.500], [40, 42, 4, 4.500]];
  const TIPS = [[26, 4], [52, 1], [73, 2], [88, 3], [105, 2]], PADS = [[43, 2], [102, 1]];
  const RINGS = [[8, 2], [15.500, 5], [24, 2], [35.500, 3], [49, 7], [67, 7], [82, 3, 1], [89.500, 5.300], [96, 4], [112, 2]];
  const SCALE = [[60, 200], [76.500, 100]], PINS = [2.500, 30.800, 46.700, 56, 71, 86.900, 92, 109.500], GATE = 117;
  const COINS = [[4.500, 2.600], [5.500, 2.600], [11.500, 3.600], [21.500, 5], [22.500, 5], [28, 5.300], [33.500, 3.600], [37.500, 3.600], [40.500, 5.200], [41.500, 5.200], [44.500, 6], [44.500, 7.500], [52, 9.800], [57.500, 2.600], [62, 4.500], [65.500, 7.600], [73, 6.500], [74, 6.500], [79.500, 3.500], [80.500, 3.500], [83.500, 3.500], [84.500, 3.500], [94, 4.600], [98, 4.600], [102.500, 6], [105.700, 8.200], [106.500, 8.200], [107.300, 8.200], [114, 2.600]];
  const floorAt = v => { let f = 0; for (const [a, h] of STEPS) if (v >= a) f = h; return f; };
  const solids = [...STEPS.map(([a, h], i) => ({ x0: a, x1: STEPS[i + 1]?.[0] ?? END, y0: -30, y1: h })), ...BOXES.map(([x0, x1, y0, y1]) => ({ x0, x1, y0, y1 }))];
  const tips = TIPS.flatMap(([a, n]) => Array.from({ length: n }, (_, i) => ({ x: a + i + .5, y: floorAt(a + i) })));
  const COLOURS = [CORAL, CORAL, CORAL, CORAL, BLUE, BLUE, BLUE, GREEN, GREEN, VIOLET, VIOLET, VIOLET, VIOLET, AMBER, CORAL, CORAL];

  /* ---- playing ---- */
  const GO = 7.400, G = 44, SMALL = .42, BIG = .68;
  let x = 0, y = 0, vx = 0, vy = 0, r = SMALL, big = false, spin = 0, on = false, coyote = 0, hop = false, squash = 0, gone = 0, pin = 0, pinBig = false, tries = 0, rings, coins, pads, wonAt = 0, cheers = 0;
  const reset = () => { x = 2.500; y = 9; vx = vy = spin = squash = gone = pin = tries = 0; r = SMALL; big = pinBig = on = hop = false; rings = RINGS.map(([a, b, h = 2], i) => ({ x: a, y: b, h, i, lit: 0 })); coins = COINS.map(([a, b]) => ({ x: a, y: b, got: 0 })); pads = PADS.map(([a, n]) => ({ x: a, w: n, y: floorAt(a), kick: 0 })); S.cam = 1; S.camY = .9; };
  const pop = () => { gone = .8; tries++; sound.pop(); buzz([40, 30, 40]); S.shake = 1; burst(x, y, 22, [CORAL, '#FF9A84', S.ink], 8); word('POP!', x, y + .9, CORAL); };
  const back = () => {
    const pass = tries > 3 && pin < PINS.length - 1; if (pass) { pin++; tries = 0; if (PINS[pin] > 60) pinBig = PINS[pin] < 76; } // nobody gets stuck
    x = PINS[pin]; y = floorAt(x) + 2.500; vx = vy = 0; big = pinBig; r = big ? BIG : SMALL; word(pass ? 'FREE PASS!' : 'UNDO!', x, floorAt(x) + 3, pass ? GREEN : BLUE);
  };
  const touchAll = () => { // a round ball against square corners: push out along the shortest way, deepest first
    on = false; let hit = 0;
    for (let n = 0; n < 4; n++) {
      let best = null, deep = 0;
      for (const s of solids) {
        if (x + r < s.x0 || x - r > s.x1 || y + r < s.y0 || y - r > s.y1) continue;
        const dx = x - clamp(x, s.x0, s.x1), dy = y - clamp(y, s.y0, s.y1), d = Math.hypot(dx, dy);
        if (!d) { const up = s.y1 - y, side = Math.min(x - s.x0, s.x1 - x); if (up <= side) best = [0, 1, up + r]; else best = [x - s.x0 < s.x1 - x ? -1 : 1, 0, side + r]; break; }
        if (r - d > deep + 1e-6) { deep = r - d; best = [dx / d, dy / d, r - d]; }
      }
      if (!best) break; const [nx, ny, p] = best; x += nx * p; y += ny * p;
      const v = vx * nx + vy * ny; if (v < 0) { const e = ny > .6 ? (v < -8 && S.mode === 'play' ? .36 : 0) : .28; vx -= (1 + e) * v * nx; vy -= (1 + e) * v * ny; if (ny > .6) hit = Math.max(hit, -v); else if (v < -4 && S.mode === 'play') sound.tap(-v); }
      if (ny > .6) on = true;
    }
    return hit;
  };
  const tick = dt => {
    const { key } = S;
    if (gone > 0) { gone -= dt; if (gone <= 0) back(); return follow(dt); }
    const go = S.mode === 'play' ? key.right - key.left : 0, want = go * GO, grip = go ? (on ? 30 : 22) : on ? 9 : 2;
    vx += clamp(want - vx, -grip * dt, grip * dt);
    coyote = on ? .09 : coyote - dt; S.early -= dt;
    if (coyote > 0 && vy < 1 && (S.mode === 'play' ? S.early > 0 || key.jump : S.clock - wonAt > .5 && cheers < 4)) { vy = S.mode === 'win' ? 11 : big ? 22.600 : 18.200; hop = true; on = false; coyote = S.early = 0; squash = -.2; if (S.mode === 'win') cheers++; else { sound.jump(); buzz(6); } }
    if (hop && vy > 0 && !key.jump && S.mode === 'play') vy -= dt * 42;
    vy = Math.max(vy - G * dt, -25); x += vx * dt; y += vy * dt;
    const hit = touchAll(); if (hit > 5) { squash = Math.min(hit / 60, .32); if (S.mode === 'play') sound.bounce(hit); }
    if (on) { hop = false; for (const p of pads) if (x > p.x - .1 && x < p.x + p.w + .1 && Math.abs(y - r - p.y) < .1) { vy = 26.500; on = false; coyote = 0; p.kick = 1; squash = -.3; sound.spring(); buzz(20); } }
    spin += vx * dt / r; r += ((big ? BIG : SMALL) - r) * Math.min(dt * 12, 1); squash -= squash * Math.min(dt * 12, 1);
    if (S.mode === 'play') {
      for (const t of tips) if (Math.hypot(x - t.x, y - t.y - .35) < r + .2) return pop();
      for (const q of rings) if (!q.lit && Math.abs(x - q.x) < .3 && y > q.y && y < q.y + q.h) { q.lit = .001; S.skill(q.i, q.x, q.y + q.h / 2); }
      SCALE.forEach(([a, z]) => { const b = z > 100; if (big !== b && Math.abs(x - a) < r + .5 && Math.abs(y - floorAt(a) - .9) < r + .8) { big = b; sound.size(b); buzz(16); word(z + '%', a, floorAt(a) + 2.400, BLUE); } });
      PINS.forEach((a, i) => { if (i > pin && x > a && x < a + 2) { pin = i; pinBig = big; tries = 0; sound.coin(); word('SAVED!', a, floorAt(a) + 2.600, GREEN); } });
      if (x > GATE - .3) { wonAt = S.clock; cheers = 0; vx *= .3; const wide = S.W / S.T > 13; S.win({ word: 'PUBLISHED!', x: wide ? GATE - 4 : GATE - 1, y: 7.600 }); }
    }
    for (const c of coins) if (!c.got) { if (Math.hypot(x - c.x, y - c.y) < r + .4) { c.got = .001; S.cash++; board(); sound.coin(); } } else c.got += dt;
    for (const q of rings) if (q.lit) q.lit += dt; for (const p of pads) p.kick = Math.max(p.kick - dt * 4, 0);
    if (y < -6) pop();
    if (S.mode === 'win' && Math.random() < dt * 26) burst(GATE - 5 + Math.random() * 8, S.camY + 9, 2, [CORAL, AMBER, BLUE, GREEN, VIOLET], 3);
    follow(dt);
  };
  const follow = dt => {
    const view = S.W / S.T, rows = S.base / S.T, a = clamp(x - view * .4, 1, 121 - view), b = clamp(y - rows * .5, .9, 7);
    S.cam += (a - S.cam) * Math.min(dt * 6, 1); S.camY += (b - S.camY) * Math.min(dt * 4, 1);
  };

  /* ---- drawing ---- */
  const NOTES = [[12, 7, 'Smooth curve!', GREEN], [44, 10.500, 'Can it bounce more?', BLUE], [72, 8.500, 'Pixel perfect', VIOLET], [99, 7.500, 'Approved', CORAL]];
  const GUESTS = [[6, 6.400, 'Recruiter', BLUE], [22.500, 6.800, 'Developer', GREEN], [57.500, 7, 'Client', CORAL], [94, 8.400, 'Team lead', VIOLET], [113.300, 6.300, 'Recruiter', BLUE]];
  const ring = (g, T, q, front) => { // half of the ring is behind the ball, half in front of it
    const cx = X(q.x), cy = Y(q.y + q.h / 2), rx = T * .26 * Math.min(q.h, 1.500), ry = q.h * T / 2 - T * .06, k = q.lit ? Math.min(q.lit * 4, 1) : 0;
    for (const [w, c] of [[T * .2, S.ink], [T * .1, q.lit ? AMBER : S.paper]]) { g.beginPath(); g.ellipse(cx, cy, rx * (1 + Math.sin(k * Math.PI) * .5), ry, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.500); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    if (front && !q.lit) S.handles(cx - rx - T * .16, cy - ry - T * .1, rx * 2 + T * .32, ry * 2 + T * .2);
  };
  const draw = () => {
    const { g, W, H, T, base, ink, paper, dark, clock } = S, lw = Math.max(T * .045, 2);
    type(T * 6.200); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineWidth = 1.500; g.strokeStyle = dark ? 'rgb(255 255 255/.2)' : 'rgb(19 20 20/.15)'; g.strokeText('HIMANSHU DAS', T * 1.600 - S.cam * T * .28, Y(3.600 + S.camY * .5));
    S.sky(); S.columns(54, 10, 9);
    // floors and walls
    STEPS.forEach(([a, h], i) => {
      const l = Math.max(X(a), -20), e = Math.min(X(STEPS[i + 1]?.[0] ?? END), W + 20); if (e < 0 || l > W) return; const t = Y(h);
      g.fillStyle = dark ? '#17181A' : '#131414'; g.fillRect(l, t, e - l + 1, H - t + 20); if (h < 14) { g.fillStyle = COLOURS[i]; g.fillRect(l, t, e - l + 1, Math.max(T * .16, 6)); }
      g.fillStyle = 'rgb(255 255 255/.16)'; for (let u = Math.ceil(S.cam + l / T); u < S.cam + e / T; u++) for (let v = Math.min(h - 1, Math.ceil(S.camY + base / T)); Y(v) < H; v--) g.fillRect(X(u) - 1, Y(v) - 1, 2, 2);
    });
    BOXES.forEach(([a, b, c, d]) => { const l = X(a), t = Y(d), w = (b - a) * T, h = (d - c) * T; if (l > W || l + w < 0) return; g.lineWidth = lw; if (d - c < 1) { g.fillStyle = dark ? '#0C1A3D' : '#E3ECFF'; g.fillRect(l, t, w, h); g.strokeStyle = BLUE; g.strokeRect(l, t, w, h); S.handles(l, t, w, h, true); } else { g.fillStyle = dark ? '#17181A' : '#131414'; g.fillRect(l, t, w, h); g.strokeStyle = VIOLET; g.lineWidth = lw * 1.500; g.strokeRect(l, t, w, h); S.component(a + .8, d - .8); } });
    for (const [a, i] of [[1, 'Home'], [17, 'About'], [39, 'Work'], [54, 'Motion'], [91, 'Contact']]) S.frameName(a + .1, floorAt(a), i, true);
    S.badge(35.500, 10.500, '336 × 192', VIOLET); S.badge(82, 10.500, 'Tight padding', VIOLET); S.measure(39.500, 1, 3, 96); S.measure(63.500, 2, 7, 240);
    // springs, as auto layout frames that squeeze
    for (const p of pads) { const l = X(p.x) + 2, w = p.w * T - 4, h = T * (.34 + Math.sin(p.kick * Math.PI) * .4); g.lineWidth = lw; slab(l, Y(p.y) - h, w, h + 2, T * .1, VIOLET, ink); g.fillStyle = '#fff'; for (let i = 0; i < p.w * 3; i++) g.fillRect(l + w * (i + .5) / (p.w * 3) - T * .03, Y(p.y) - h + T * .1, T * .06, h - T * .16); }
    // spikes: sharp pen tips
    for (const t of tips) { const c = X(t.x), b = Y(t.y); if (c < -T || c > W + T) continue; g.lineWidth = lw * .9; g.lineJoin = 'round'; g.beginPath(); g.moveTo(c, b - T * .92); g.quadraticCurveTo(c + T * .3, b - T * .55, c + T * .4, b - T * .3); g.lineTo(c + T * .24, b); g.lineTo(c - T * .24, b); g.lineTo(c - T * .4, b - T * .3); g.quadraticCurveTo(c - T * .3, b - T * .55, c, b - T * .92); g.fillStyle = paper; g.fill(); g.strokeStyle = ink; g.stroke(); g.beginPath(); g.moveTo(c, b - T * .84); g.lineTo(c, b - T * .42); g.lineWidth = lw * .7; g.stroke(); g.beginPath(); g.arc(c, b - T * .36, T * .085, 0, 7); g.fillStyle = CORAL; g.fill(); }
    // scale to 200% or back to 100%
    for (const [a, z] of SCALE) { const c = X(a), m = Y(floorAt(a) + .95) + Math.sin(clock * 3) * T * .06, k = T * .44; if (c < -T || c > W + T) continue; g.setLineDash([T * .12, T * .1]); g.lineWidth = lw; g.strokeStyle = BLUE; g.strokeRect(c - k, m - k, k * 2, k * 2); g.setLineDash([]); S.handles(c - k, m - k, k * 2, k * 2, true); g.fillStyle = ink; type(T * .21, 750); g.textAlign = 'center'; g.fillText(z + '%', c, m + T * .1); }
    PINS.forEach((a, i) => i && S.pin(a, floorAt(a), i <= pin));
    for (const c of coins) if (c.got < .35) S.coin(c.x, c.y, c.got);
    // the way out: a Publish button on a frame
    { const l = X(GATE - .2), w = T * 2.600, t = Y(5.200), h = T * 3.200; if (l < W + T) { g.lineWidth = lw; g.fillStyle = dark ? '#0C1A3D' : '#E3ECFF'; g.fillRect(l, t, w, h); g.strokeStyle = BLUE; g.strokeRect(l, t, w, h); S.handles(l, t, w, h, true); const p = 1 + Math.sin(clock * 4) * .03; if (S.white) g.drawImage(dark ? S.white : S.black, l + w / 2 - T * .75, t + T * .15, T * 1.500, T * 1.500); g.fillStyle = BLUE; g.beginPath(); g.roundRect(l + w / 2 - T * 1.050 * p, t + T * 1.900, T * 2.100 * p, T * .85, T * .2); g.fill(); g.fillStyle = '#fff'; type(T * .36, 750); g.textAlign = 'center'; g.fillText('Publish', l + w / 2, t + T * 2.450); } }
    for (const n of NOTES) S.comment(...n); for (const p of GUESTS) S.guest(...p);
    for (const q of rings) if (Math.abs(X(q.x) - W / 2) < W) ring(g, T, q, false);
    if (gone <= 0) { // the ball: its curve shows how it rolls
      const R = r * T; g.save(); g.translate(X(x), Y(y)); g.translate(0, R); g.scale(1 + squash, 1 - squash); g.translate(0, -R); g.lineWidth = lw * 1.100; g.beginPath(); g.arc(0, 0, R - lw / 2, 0, 7); g.fillStyle = CORAL; g.fill();
      g.save(); g.clip(); g.rotate(spin); g.lineWidth = R * .2; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-R, R * .35); g.bezierCurveTo(-R * .3, -R * .75, R * .3, R * .75, R, -R * .35); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-R * .13, -R * .13, R * .26, R * .26); g.lineWidth = Math.max(R * .07, 1); g.strokeStyle = '#131414'; g.strokeRect(-R * .13, -R * .13, R * .26, R * .26); g.restore();
      g.beginPath(); g.ellipse(-R * .36, -R * .48, R * .24, R * .13, -.7, 0, 7); g.fillStyle = 'rgb(255 255 255/.75)'; g.fill(); g.lineWidth = lw * 1.100; g.beginPath(); g.arc(0, 0, R - lw / 2, 0, 7); g.strokeStyle = ink; g.stroke(); g.restore();
    }
    for (const q of rings) if (Math.abs(X(q.x) - W / 2) < W) ring(g, T, q, true);
  };
  return {
    name: 'Bezier Bounce', line: 'Roll, bounce and pass 10 rings', help: '<b>Pass 10 rings.</b> <kbd>←</kbd> <kbd>→</kbd> to roll, <kbd>Space</kbd> to bounce.', helpTouch: '<b>Pass 10 rings.</b> Hold the arrows to roll, tap the big button to bounce.',
    reset, tick, draw, layout: () => {},
    follow: () => { S.who = { x, y, speed: gone > 0 ? 9 : Math.abs(vx) + Math.abs(vy), air: !on, box: [x - r - .1, y - r - .1, r * 2 + .2, r * 2 + .2], label: 'Ball' }; },
    preview: t => { const k = (t % 1) / 1; reset(); S.cam = 3.900; S.camY = .7; x = 6.800; y = 2 + SMALL + 5.500 * k * (1 - k); spin = t * 2; draw(); },
    look: () => ({ x, y, vx, vy, on, r, big, gone, pin, tips, solids, rings, floorAt }),
  };
});
