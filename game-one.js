/* ---- Game 1, Skill Run: jump and run through a design file. Find ten skills, reach the H flag. ----
   Characters and level are original. Distances are in tiles; y counts upwards from the ground. */
window.hoopGames.push(S => {
  const { X, Y, type, slab, sound, buzz, burst, word, board, CORAL, AMBER, BLUE, GREEN, VIOLET } = S;
  /* ---- the level ---- */
  const LAND = [[-12, 22, CORAL], [25, 44, BLUE], [47, 70, GREEN], [73, 91, VIOLET], [98, 150, CORAL]], POLE = 127;
  const BLOCKS = [[8, 3], [17, 3], [29, 3], [38, 7], [51, 3], [59, 3], [66, 7], [79, 3], [87, 3], [104, 3]];
  const PENCILS = [[12, 1], [33, 2], [42, 1], [54, 2], [76, 1], [83, 2], [101, 2]];
  const SHELVES = [[35, 6, 4], [63, 7, 4], [108, 4, 3], [113, 4, 5], [91.200, 3.200, 0, 1.300]]; // x, length, height, how far it travels
  const STAIRS = [[119, 1], [120, 2], [121, 3], [122, 4]];
  const FOES = [['bug', 19, 0], ['bug', 31, 0], ['clock', 39, 4], ['bug', 49.500, 0], ['clock', 61, 0], ['bug', 67, 4], ['bug', 80, 0], ['clock', 88, 0], ['bug', 106, 0], ['clock', 114.500, 5], ['bug', 116, 0]];
  const COINS = [[4, 1], [5, 1], [6, 1], [22.500, 3], [23.500, 3.600], [24.500, 3], [36, 5], [37, 5], [40, 5], [44.500, 3], [45.500, 3.600], [46.500, 3], [56, 1], [57, 1], [64, 5], [65, 5], [68, 5], [70.500, 3], [71.500, 3.600], [72.500, 3], [77.500, 1], [78.500, 1], [85, 1], [86, 1], [93, 2.200], [94.500, 2.800], [96, 2.200], [109, 4], [110, 4], [111, 4], [114, 6], [115, 6], [119.500, 3], [120.500, 4], [121.500, 5], [122.500, 6]];
  let blocks, shelves, foes, coins, solids;
  const build = () => {
    blocks = BLOCKS.map(([x, y], i) => ({ x, y, skill: i, used: false, kick: 0 }));
    shelves = SHELVES.map(([x, w, y, go = 0]) => ({ x, x0: x, w, y, go, dx: 0 }));
    foes = FOES.map(([kind, x, y], i) => ({ kind, x, y, dir: i % 2 ? 1 : -1, flat: 0, awake: false }));
    coins = COINS.map(([x, y]) => ({ x, y, got: 0 }));
    const box = (x0, x1, y0, y1, block) => ({ x0, x1, y0, y1, block });
    solids = [...LAND.map(([a, b]) => box(a, b, -30, 0)), ...PENCILS.map(([x, h]) => box(x, x + 1, -1, h)), ...STAIRS.map(([x, h]) => box(x, x + 1, -1, h)), ...blocks.map(b => box(b.x, b.x + 1, b.y, b.y + 1, b)), box(-2, -1, -1, 30), box(POLE + 8, POLE + 9, -1, 30)];
  };

  /* ---- little pictures: one letter is one pixel, the outline is added by itself ---- */
  const TOP = ['....yyyyyy..', '...hhhhhhhh.', '..hhhhhhhh..', '..hhhssssss.', '..yyhsskssk.', '..yyssskssk.', '...yssssss..', '....sssss...', '...tttttt...', '..tttttttt..'];
  const ART = {
    idle: [...TOP, '..tttttttts.', '..sttttttt..', '...tttttt...', '...jjjjjj...', '...jj..jj...', '...ww..www..'],
    run1: [...TOP, '.stttttttts.', '...tttttt...', '...tttttt...', '..jjjjjjjj..', '.jjj....jjj.', '.ww......ww.'],
    run2: [...TOP, '..tttsttt...', '...tttttt...', '...tttttt...', '...jjjjj....', '....jjjj....', '....wwww....'],
    jump: [...TOP.slice(0, 8), 's..tttttt..s', '.tttttttttt.', '..tttttttt..', '...tttttt...', '...tttttt...', '..jjjjjjjj..', '.jjj...jjww.', '.ww.........'],
    bug: ['..a......a..', '...a....a...', '...vvvvvv...', '..vvvvvvvv..', '.vvwkvvwkvv.', '.vvwkvvwkvv.', '.vvvvvvvvvv.', '..vvvvvvvv..', '..a..a.a..a.'],
    bug2: ['..a......a..', '...a....a...', '...vvvvvv...', '..vvvvvvvv..', '.vvwkvvwkvv.', '.vvwkvvwkvv.', '.vvvvvvvvvv.', '..vvvvvvvv..', '.a..a...a.a.'],
    clock: ['.cc......cc.', 'cccccccccccc', '..cwwwwwwc..', '.cwwwkwwwwc.', '.cwwwkwwwwc.', '.cwwwkkkwwc.', '.cwwwwwwwwc.', '..cwwwwwwc..', '...cccccc...', '..kk....kk..'],
    clock2: ['cc........cc', 'cccccccccccc', '..cwwwwwwc..', '.cwwwkwwwwc.', '.cwwwkwwwwc.', '.cwwwkkkwwc.', '.cwwwwwwwwc.', '..cwwwwwwc..', '...cccccc...', '...kk..kk...'],
  };
  let W, H, T, dpr, px, base, g, dark, ink, paper, art = {};
  const sync = () => { ({ W, H, T, dpr, base, g } = S); px = Math.max(Math.round(T * dpr * .094), 1) / dpr; if (paper !== S.paper || !art.idle) paint(); };
  const paint = () => {
    dark = S.dark; ink = S.ink; paper = S.paper;
    const C = { h: '#2A2D34', s: '#D99A6C', k: '#131414', y: AMBER, t: '#0FA3A3', j: '#3B4C8C', w: '#fff', v: VIOLET, a: dark ? '#C9B6FF' : '#3B2A6B', c: CORAL };
    for (const [name, rows] of Object.entries(ART)) {
      const w = rows[0].length + 2, h = rows.length + 2, c = art[name] = document.createElement('canvas'), q = c.getContext('2d');
      const at = (x, y) => { const l = rows[y - 1]?.[x - 1]; return l && l !== '.' ? l : ''; };
      c.width = w; c.height = h;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const l = at(x, y); q.fillStyle = l ? C[l] : at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ? ink : 'transparent'; q.fillRect(x, y, 1, 1);
      }
    }
  };

  /* ---- playing ---- */
  const GO = 7.600, JUMP = 20.500, HW = .34, TALL = 1.420;
  let x = 0, y = 0, vx = 0, vy = 0, face = 1, ground = null, coyote = 0, hurt = 0, safe = 1, steps = 0, squash = 0, raise = 0, wonAt = 0, gap = -1, tries = 0, cheers = 0;
  const bump = b => {
    b.kick = 1; if (b.used) return sound.dull(); b.used = true; S.skill(b.skill, b.x + .5, b.y + 1.200);
    for (const f of foes) if (!f.flat && Math.abs(f.x - b.x - .5) < .9 && Math.abs(f.y - b.y - 1) < .3) squish(f);
  };
  const win = () => { wonAt = S.clock; vx = cheers = 0; const wide = S.W / S.T > 13; S.win({ word: 'YOU MADE IT!', x: wide ? POLE - 5.200 : POLE, y: wide ? 5.900 : 8.400 }); };

  /* ---- the design file around the level ---- */
  const NAMES = ['Home', 'About', 'Work', 'Motion', 'Contact'];
  const NOTES = [[14.500, 5.200, 'Can we make the logo bigger?', BLUE], [48, 6, 'Final_final_v7', GREEN], [74, 5.500, 'Looks great on mobile', VIOLET], [99.500, 5, 'Love it. Ship it!', CORAL]];
  const GUESTS = [[10.500, 6.300, 'Recruiter', BLUE], [27, 6.500, 'Developer', GREEN], [57, 7, 'Client', CORAL], [82, 6.500, 'Team lead', VIOLET], [124.200, 6.800, 'Recruiter', BLUE]];
  const design = () => {
    S.columns(47, 23, 8);
    LAND.forEach(([a], i) => S.frameName(Math.max(a, -.700) + .1, 0, NAMES[i], true));
    for (const s of shelves) { S.badge(s.x + s.w / 2, s.y - .5, `${Math.round(s.w * 48)} × 24`, BLUE); if (!s.go && s.y < 5) S.measure(s.x + s.w - .4, 0, s.y - .5, Math.round((s.y - .5) * 48)); }
    for (const n of NOTES) S.comment(...n); for (const p of GUESTS) S.guest(...p);
  };

  const squish = f => { f.flat = .001; sound.stomp(); buzz(18); word(f.kind === 'bug' ? 'BUG FIXED!' : 'ON TIME!', f.x, f.y + 1.600, f.kind === 'bug' ? VIOLET : CORAL); burst(f.x, f.y + .4, 9, [f.kind === 'bug' ? VIOLET : CORAL, ink], 5); S.cash += 2; board(); };
  const ouch = f => {
    if (hurt > 0) return; hurt = 1.500; vx = f.x > x ? -7 : 7; vy = 9; sound.ouch(); buzz([30, 30, 30]); S.shake = 1;
    const lost = Math.min(S.cash, 3); if (lost) { S.cash -= lost; board(); burst(x, y + 1, lost * 3, [AMBER], 6); } word('OUCH!', x, y + 2, CORAL);
  };
  const tick = dt => {
    for (const s of shelves) if (s.go) { const n = s.x0 + s.go + Math.sin(S.clock * 1.050) * s.go * 1.150; s.dx = n - s.x; s.x = n; }
    if (ground?.go) x += ground.dx;
    const go = S.mode === 'play' ? S.key.right - S.key.left : 0, on = !!ground;
    if (go) { face = go; vx += clamp(go * GO - vx, -1, 1) * Math.min(Math.abs(go * GO - vx), dt * (on ? 58 : 40)); } else vx -= Math.sign(vx) * Math.min(Math.abs(vx), dt * (on ? 48 : 16));
    coyote = on ? .1 : coyote - dt; S.early -= dt; hurt -= dt;
    if (S.early > 0 && coyote > 0 && S.mode === 'play') { vy = JUMP; ground = null; coyote = S.early = 0; squash = -.22; sound.jump(); buzz(6); }
    if (S.mode === 'win' && on && S.clock - wonAt > .6 && cheers < 4) { cheers++; vy = 12; ground = null; squash = -.2; }
    if (vy > 0 && !S.key.jump && S.mode === 'play' && vy < JUMP * .97 && hurt <= 1.2) vy -= dt * 55;
    vy = Math.max(vy - dt * (vy > 0 ? 49 : 62), -26);
    // sideways first, then up and down
    x += vx * dt;
    for (const s of solids) if (x + HW > s.x0 && x - HW < s.x1 && y < s.y1 - .02 && y + TALL > s.y0 + .02) { x = x < (s.x0 + s.x1) / 2 ? s.x0 - HW : s.x1 + HW; vx = 0; }
    const was = y; y += vy * dt; ground = null; let head = null;
    for (const s of solids) if (x + HW - .03 > s.x0 && x - HW + .03 < s.x1 && y < s.y1 && y + TALL > s.y0) {
      if (vy <= 0 && was >= s.y1 - .01) { y = s.y1; ground = s; } else if (vy > 0 && was + TALL <= s.y0 + .01) { y = s.y0 - TALL; if (s.block && (!head || Math.abs(s.x0 + .5 - x) < Math.abs(head.x + .5 - x))) head = s.block; }
    }
    if (!ground && vy <= 0) for (const s of shelves) if (x + HW > s.x && x - HW < s.x + s.w && was >= s.y - .02 && y <= s.y) { y = s.y; ground = s; }
    if (head) bump(head); if (y + TALL >= 0 && vy > 0 && y === was) vy = 0; if (vy > 0 && solids.some(s => x + HW - .03 > s.x0 && x - HW + .03 < s.x1 && Math.abs(y + TALL - s.y0) < .001)) vy = 0;
    if (ground) { if (vy < -9) { squash = .25; if (S.mode === 'play') sound.land(); } vy = 0; steps += Math.abs(vx) * dt; }
    if (ground && ground.y1 === 0 && LAND.some(([a, b]) => x > a + 1.500 && x < b - 2)) safe = x;
    if (y < -5) { sound.fall(); buzz(40); 
      const i = LAND.findIndex(([a, b]) => safe > a && safe < b); tries = i === gap ? tries + 1 : 1; gap = i;
      const pass = tries > 2 && LAND[i + 1]; if (pass) { safe = pass[0] + 1.800; tries = 0; } // nobody gets stuck at a gap
      x = safe; y = 7; vx = vy = 0; hurt = 1.800; word(pass ? 'FREE PASS!' : 'TRY AGAIN!', x, 4, pass ? GREEN : CORAL); }
    // enemies turn round at walls and edges
    for (const f of foes) {
      if (f.flat) { f.flat += dt; continue; }
      if (!f.awake) { if (f.x < S.cam + W / T + 1) f.awake = true; else continue; }
      const nx = f.x + f.dir * dt * (f.kind === 'bug' ? 1.900 : 1.400), edge = nx + f.dir * .45;
      const floor = solids.some(s => edge > s.x0 && edge < s.x1 && Math.abs(s.y1 - f.y) < .05) || shelves.some(s => edge > s.x && edge < s.x + s.w && Math.abs(s.y - f.y) < .05);
      if (!floor || solids.some(s => edge > s.x0 && edge < s.x1 && s.y1 > f.y + .1 && s.y0 < f.y + .8)) f.dir *= -1; else f.x = nx;
      if (S.mode === 'play' && Math.abs(f.x - x) < .72 && y < f.y + .85 && y + TALL > f.y) { if (vy < -1 && y > f.y + .25) { squish(f); vy = S.key.jump ? 17 : 11; ground = null; } else ouch(f); }
    }
    foes = foes.filter(f => f.flat < .5);
    for (const c of coins) if (!c.got) { if (Math.abs(c.x + .5 - x) < .75 && c.y + .5 > y - .3 && c.y + .5 < y + TALL + .3) { c.got = .001; S.cash++; board(); sound.coin(); } } else c.got += dt;
    if (S.mode === 'play' && x > POLE - .4) win();
    if (S.mode === 'win') { raise = Math.min(raise + dt * 1.300, 1); if (Math.random() < dt * 26) burst(POLE - 5 + Math.random() * 10, 8.500, 2, [CORAL, AMBER, BLUE, GREEN, VIOLET], 3); }
    for (const b of blocks) b.kick = Math.max(b.kick - dt * 5, 0);
    squash += -squash * Math.min(dt * 13, 1);
    const view = W / T, want = clamp(x - view * (view < 12 ? .36 : .34), -1, POLE + 7 - view); S.cam += (want - S.cam) * Math.min(dt * 7, 1);
  };

  const sprite = (name, sx, sy, flip, sxk = 1, syk = 1, alpha = 1) => {
    const c = art[name], w = c.width * px, h = c.height * px; g.save(); g.globalAlpha = alpha; g.translate(Math.round(X(sx) * dpr) / dpr, Math.round((Y(sy) + px) * dpr) / dpr); g.scale(flip ? -sxk : sxk, syk); g.drawImage(c, -w / 2, -h, w, h); g.restore();
  };
  const draw = () => {
    sync();
    const lw = Math.max(T * .045, 2);
    // the name, huge and far away
    g.imageSmoothingEnabled = false; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; type(T * 6.200); g.lineWidth = 1.500; g.strokeStyle = dark ? 'rgb(255 255 255/.2)' : 'rgb(19 20 20/.15)'; g.strokeText('HIMANSHU DAS', T * 1.200 - S.cam * T * .28, base - T * 1.300);
    S.sky();
    design(lw);
    // the ground: artboards with a dotted grid
    for (const [a, b, c] of LAND) {
      const l = Math.max(X(a), -20), r = Math.min(X(b), W + 20); if (r < 0 || l > W) continue;
      g.fillStyle = dark ? '#17181A' : '#131414'; g.fillRect(l, base, r - l, H - base + 20); g.fillStyle = c; g.fillRect(l, base, r - l, Math.max(T * .16, 6));
      g.fillStyle = 'rgb(255 255 255/.16)'; for (let i = Math.ceil(S.cam + l / T); i < S.cam + r / T; i++) if (i > a && i < b) for (let q = .7; q * T < H - base; q += .7) g.fillRect(X(i) - 1, base + q * T, 2, 2);
    }
    // pencils, pushed into the ground with the rubber on top
    for (const [p, h] of PENCILS) { const l = X(p) + T * .06, w = T * .88, t = Y(h); if (l > W || l + w < 0) continue; g.lineWidth = lw; g.fillStyle = AMBER; g.fillRect(l, t, w, h * T); g.fillStyle = '#D9921A'; g.fillRect(l + w * .68, t, w * .32, h * T); g.fillStyle = '#FFD877'; g.fillRect(l, t, w * .26, h * T); g.fillStyle = '#B9BEC6'; g.fillRect(l, t + T * .3, w, T * .2); slab(l - T * .04, t, w + T * .08, T * .34, [T * .14, T * .14, 0, 0], '#F28C9B', ink); g.strokeStyle = ink; g.strokeRect(l, t + T * .34, w, h * T - T * .34); }
    for (const [p, h] of STAIRS) for (let i = 0; i < h; i++) { g.lineWidth = lw; slab(X(p) + lw / 2, Y(i + 1) + lw / 2, T - lw, T - lw, T * .1, i === h - 1 ? CORAL : paper, ink); }
    // shelves: selected frames with their handles
    for (const s of shelves) { const l = X(s.x), t = Y(s.y), w = s.w * T, h = T * .5, q = Math.max(T * .17, 7); if (l > W || l + w < 0) continue; g.lineWidth = lw; g.fillStyle = dark ? '#0C1A3D' : '#E3ECFF'; g.fillRect(l, t, w, h); g.strokeStyle = BLUE; g.strokeRect(l, t, w, h); g.fillStyle = '#fff'; for (const [cx, cy] of [[l, t], [l + w, t], [l, t + h], [l + w, t + h]]) { g.fillRect(cx - q / 2, cy - q / 2, q, q); g.strokeRect(cx - q / 2, cy - q / 2, q, q); } }
    for (const b of blocks) { const l = X(b.x) + lw / 2, t = Y(b.y + 1) - Math.sin(b.kick * Math.PI) * T * .3 + lw / 2, w = T - lw; if (l > W || l + w < 0) continue; g.lineWidth = lw; const c = l + w / 2, m = t + w / 2;
      slab(l, t, w, w, T * .16, b.used ? paper : AMBER, ink); g.fillStyle = b.used ? ink : '#131414'; if (b.used) { g.globalAlpha = .35; g.fillRect(c - T * .06, m - T * .06, T * .12, T * .12); g.globalAlpha = 1; } else { const k = T * (.33 + Math.sin(S.clock * 5 + b.x) * .03); g.beginPath(); g.moveTo(c, m - k); g.quadraticCurveTo(c, m, c + k, m); g.quadraticCurveTo(c, m, c, m + k); g.quadraticCurveTo(c, m, c - k, m); g.quadraticCurveTo(c, m, c, m - k); g.fill(); } }
    for (const c of coins) { if (c.got > .35) continue; const l = X(c.x + .5), t = Y(c.y + .5) - (c.got ? c.got * T * 3.500 : Math.sin(S.clock * 3 + c.x) * T * .06), k = Math.max(Math.abs(Math.cos(S.clock * 3.200 + c.x * .5)), .14); if (l < -T || l > W + T) continue; g.globalAlpha = c.got ? 1 - c.got / .35 : 1; g.lineWidth = lw * .8; g.beginPath(); g.ellipse(l, t, T * .27 * k, T * .27, 0, 0, 7); g.fillStyle = AMBER; g.fill(); g.strokeStyle = ink; g.stroke(); if (k > .4) { g.fillStyle = '#FFF1C2'; g.fillRect(l - T * .03 * k, t - T * .13, T * .06 * k, T * .26); } g.globalAlpha = 1; }
    // the flag
    const pl = X(POLE), top = Y(8); if (pl < W + T * 4) {
      g.fillStyle = ink; g.fillRect(pl - T * .07, top, T * .14, base - top); slab(pl - T * .45, base - T * .35, T * .9, T * .35, [T * .1, T * .1, 0, 0], ink); g.beginPath(); g.arc(pl, top, T * .2, 0, 7); g.fillStyle = AMBER; g.fill();
      const k = 1 - (1 - raise) ** 3, fy = Y(2.900 + k * 4.900), fw = T * 2.600, fh = T * 1.900; g.beginPath(); g.moveTo(pl, fy);
      for (let i = 0; i <= 14; i++) g.lineTo(pl + fw * i / 14, fy + Math.sin(S.clock * 5 - i * .45) * T * .1 * i / 14); for (let i = 14; i >= 0; i--) g.lineTo(pl + fw * i / 14, fy + fh + Math.sin(S.clock * 5 - i * .45) * T * .1 * i / 14); g.closePath(); g.fillStyle = CORAL; g.fill(); g.lineWidth = lw; g.strokeStyle = ink; g.stroke();
      if (S.white) { g.imageSmoothingEnabled = true; g.drawImage(S.white, pl + fw * .5 - fh * .48, fy + fh * .02 + Math.sin(S.clock * 5 - 3) * T * .05, fh * .96, fh * .96); g.imageSmoothingEnabled = false; }
    }
    for (const f of foes) { const n = f.kind + (Math.floor(S.clock * 7 + f.x) % 2 && !f.flat ? '2' : ''); sprite(n, f.x, f.y, f.dir < 0, f.flat ? 1.250 : 1, f.flat ? .28 : 1, f.flat ? 1 - f.flat * 2 : 1); }
    if (hurt <= 0 || Math.floor(S.clock * 14) % 2) sprite(!ground ? 'jump' : Math.abs(vx) > .6 ? Math.floor(steps * 1.700) % 2 ? 'run1' : 'run2' : 'idle', x, y, face < 0, 1 + squash, 1 - squash + (ground && Math.abs(vx) < .6 ? Math.sin(S.clock * 4) * .015 : 0));
  };
  const reset = () => { build(); x = 1.500; y = 9; vx = vy = 0; face = 1; ground = null; hurt = raise = squash = steps = tries = 0; gap = -1; safe = 1.500; S.cam = -1; S.camY = 0; };
  return {
    name: 'Skill Run', line: 'Run, jump and find 10 skills', help: '<b>Collect 10 skills.</b> <kbd>←</kbd> <kbd>→</kbd> to run, <kbd>Space</kbd> to jump.', helpTouch: '<b>Collect 10 skills.</b> Hold the arrows to run, tap the big button to jump.',
    reset, tick, draw, layout: () => { S.camY = 0; },
    follow: () => { S.who = { x, y, speed: Math.abs(vx) + Math.abs(vy), air: !ground, box: [x - .55, y - .05, 1.100, 1.650], label: 'Designer' }; },
    // the picture on the chooser: the real level with the designer hopping under the first block
    preview: t => { const k = (t % 1.500) / 1.500; reset(); S.cam = 4.200; x = 8.500; y = Math.max(0, 5.800 * k * (1 - k)); ground = y > .05 ? null : solids[0]; foes[0].x = 13.500; draw(); },
    look: () => ({ x, y, vx, vy, on: !!ground, foes, solids, shelves, blocks, LAND }),
  };
});
