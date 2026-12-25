// Refined, lovingly hand-crafted pixel art sprites for the user's real ginger longhair cat:
// warm 4-tone honey-ginger coat, rounded organic silhouettes (NO boxy edges!),
// distinct caramel forehead M-mark & cheek/back tabby stripes, large expressive olive-green eyes
// with twin catchlights & eyelashes, soft coral-pink button nose, plush cream muzzle & 'w' smile,
// fluffy ear tufts, layered neck ruff, all-orange rounded paws (with pink pads on kickback),
// and a lush, oversized, tabby-ringed fluffy fox tail fading to a silky cream-gold tip.

const P = {
  ink: '#351a10',         // soft warm espresso outline
  inkSoft: '#5c2d18',     // inner crease / whisker shade
  stripe: '#a84708',      // deep caramel M-mark & tabby stripes
  dark: '#c2590a',        // warm orange shadow / far limbs
  mid: '#e87917',         // rich ginger midtone
  base: '#f59e24',        // warm honey-tangerine body
  bright: '#fbab42',      // sunlit highlight coat
  peach: '#fed7aa',       // soft top rim & fluffy ruff highlight
  cream: '#fffaf0',       // plush muzzle, chin, tail tip, ear tufts
  creamSh: '#fde6c4',     // warm cream shade
  eyeRim: '#2f4f0e',      // deep olive rim
  eyeDark: '#4d7c0f',     // olive-green base
  eye: '#84cc16',         // vibrant olive-lime iris
  eyeHi: '#d9f99d',       // lower iris bounce glow
  pupil: '#1c1917',       // crisp dark pupil
  pink: '#fb7185',        // coral-pink nose
  pinkHi: '#fecdd3',      // nose highlight
  pinkEar: '#f9a8d4',     // inner ear soft pink
  pinkPad: '#fda4af',     // paw pads
  blush: 'rgba(251,113,133,0.42)',
  white: '#ffffff',
  red: '#ef4444',
  redHi: '#fca5a5',
  redDk: '#991b1b',
  gold: '#facc15',
  goldHi: '#fef9c3',
  goldDk: '#a16207',
  sevenGreen: '#16a34a',
  sevenOrange: '#f97316',
  sevenRed: '#ef4444',
};

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Rounded pixel rectangle (1px chamfered corners — eliminates harsh boxy look!)
function rbox(ctx, x, y, w, h, fill, outline = P.ink) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  if (outline) {
    ctx.fillStyle = outline;
    ctx.fillRect(rx + 1, ry - 1, rw - 2, rh + 2);
    ctx.fillRect(rx - 1, ry + 1, rw + 2, rh - 2);
    ctx.fillRect(rx, ry, rw, rh);
  }
  ctx.fillStyle = fill;
  ctx.fillRect(rx + 1, ry, rw - 2, rh);
  ctx.fillRect(rx, ry + 1, rw, rh - 2);
}

// Soft pixel ellipse (used for plush tail puffs, plump head, milk puddles!)
function pellipse(ctx, cx, cy, rx, ry, fill, outline = null) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.round(rx);
  const iry = Math.round(ry);
  const draw = (ex, ey, col) => {
    ctx.fillStyle = col;
    for (let dy = -ey; dy <= ey; dy++) {
      const ratio = ey > 0 ? dy / ey : 0;
      const hw = Math.round(ex * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
      if (hw > 0) ctx.fillRect(icx - hw, icy + dy, hw * 2, 1);
    }
  };
  if (outline) draw(irx + 1, iry + 1, outline);
  draw(irx, iry, fill);
}

/**
 * Plush multi-puff wavy fox tail with tabby rings and silky cream-gold brush tip!
 */
function drawFluffyTail(ctx, baseX, baseY, wave, mode) {
  const segs = 7;
  const pts = [];
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1);
    let sx, sy;
    if (mode === 'slide') {
      sx = baseX - i * 4.1;
      sy = baseY - 0.5 + Math.sin(wave - i * 0.65) * 1.1;
    } else if (mode === 'slip') {
      // Puffed surprised arched tail!
      sx = baseX - i * 3.0;
      sy = baseY - Math.sin(t * Math.PI * 0.75) * 14 + Math.sin(wave * 1.4 - i * 0.8) * 1.5;
    } else if (mode === 'jump') {
      sx = baseX - i * 3.8;
      sy = baseY + i * 1.2 + Math.sin(wave - i * 0.7) * 2.2;
    } else {
      sx = baseX - i * 3.4;
      sy = baseY - Math.sin(t * Math.PI * 0.62) * 8 + Math.sin(wave - i * 0.75) * (1.2 + t * 2.6);
    }
    const r = [3.6, 4.4, 5.2, 5.8, 5.6, 4.8, 3.6][i];
    pts.push({ sx, sy, r, i });
  }
  // Pass 1: Continuous espresso outline (makes tail look sculpted, NOT disconnected blocks!)
  for (const pt of pts) {
    pellipse(ctx, pt.sx, pt.sy, pt.r + 1, pt.r * 0.88 + 1, P.ink);
  }
  // Pass 2: Layered warm ginger -> tabby rings -> silky cream brush tip
  for (const pt of pts) {
    const isTip = pt.i >= 5;
    const isRing = !isTip && (pt.i === 1 || pt.i === 3);
    const col = isTip ? P.cream : isRing ? P.stripe : pt.i === 4 ? P.bright : P.base;
    pellipse(ctx, pt.sx, pt.sy, pt.r, pt.r * 0.88, col);
    // Soft top highlight fluff
    pellipse(ctx, pt.sx, pt.sy - pt.r * 0.32, pt.r * 0.62, pt.r * 0.32, isTip ? P.white : P.peach);
    // Underside warm shade
    if (!isTip && !isRing) {
      px(ctx, pt.sx - pt.r * 0.5, pt.sy + pt.r * 0.38, pt.r, 1.5, P.dark);
    }
  }
}

/**
 * Draw the refined hero ginger cat (logical ~42x40, drawn with scale/squash/stretch).
 */
export function drawGingerCat(ctx, cx, footY, opts = {}) {
  const {
    pose = 'run',
    animT = 0,
    skin = 'collar',
    blink = false,
    fever = false,
    hoverboard = false,
    shield = false,
    magnet = false,
    danger = false,
    hurtFlash = false,
    scale = 1.2,
    squashX = 1,
    squashY = 1,
    slipWobble = false,
  } = opts;

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(footY));
  ctx.scale(scale * squashX, scale * squashY);

  if (slipWobble) {
    ctx.rotate(Math.sin(animT * 24) * 0.14);
  }

  if (hoverboard && pose !== 'slide') {
    const by = -2 + Math.round(Math.sin(animT * 10) * 1);
    rbox(ctx, -18, by - 1, 36, 5, '#0284c7');
    px(ctx, -15, by, 30, 2, '#38bdf8');
    px(ctx, -10, by, 20, 1, '#fef08a');
    px(ctx, -16, by + 1, 3, 2, '#facc15');
    px(ctx, 13, by + 1, 3, 2, '#facc15');
    const glow = Math.sin(animT * 24) > 0 ? '#67e8f9' : '#f0f9ff';
    px(ctx, -14, by + 4, 6, 2, glow);
    px(ctx, 8, by + 4, 6, 2, glow);
    ctx.translate(0, by - 2);
  }

  if (fever) {
    const cols = ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
    ctx.globalAlpha = 0.28;
    pellipse(ctx, 0, -18, 22, 18, cols[Math.floor(animT * 20) % cols.length]);
    ctx.globalAlpha = 1;
  }

  if (hurtFlash && Math.floor(animT * 20) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  const bounce =
    pose === 'run' ? Math.round(Math.abs(Math.sin(animT * 14)) * -2.6)
    : pose === 'idle' ? Math.round(Math.sin(animT * 3.8) * 1)
    : 0;

  if (pose === 'slide') {
    drawFluffyTail(ctx, -15, -6, animT * 20, 'slide');
    // Sleek low stretched torso
    pellipse(ctx, -1, -7, 14, 5.5, P.base, P.ink);
    pellipse(ctx, -1, -9, 10, 2.2, P.peach);
    // Back stripes
    px(ctx, -9, -11, 2.5, 4, P.stripe);
    px(ctx, -3, -11.5, 2.5, 4.5, P.stripe);
    px(ctx, 3, -11, 2.5, 4, P.stripe);
    // Cream belly
    pellipse(ctx, 0, -3.5, 9, 2, P.creamSh);
    // Outstretched front & back paws
    rbox(ctx, -19, -5, 8, 4, P.mid);
    rbox(ctx, 11, -5, 8, 4, P.bright);
    px(ctx, 17, -4, 2, 2, P.pinkPad);
    // Outfit
    if (skin === 'cape') {
      rbox(ctx, -15, -13, 15, 4, P.red);
      px(ctx, -12, -12, 10, 1, P.redHi);
    } else if (skin === 'apron') {
      px(ctx, -4, -6, 9, 3, P.white);
      px(ctx, -4, -5, 9, 1, P.sevenGreen);
      px(ctx, -4, -4, 9, 1, P.sevenOrange);
    }
    // Determined cute rounded low head
    pellipse(ctx, 13, -13, 8.5, 6.8, P.base, P.ink);
    pellipse(ctx, 13, -16.5, 6, 2.2, P.peach);
    // Flattened back ears
    rbox(ctx, 5, -21, 5, 5, P.base);
    px(ctx, 7, -19, 2, 2, P.pinkEar);
    // M-mark
    px(ctx, 12, -18, 2, 3, P.stripe);
    px(ctx, 16, -18, 2, 2, P.stripe);
    // Plush cream muzzle & pink nose
    pellipse(ctx, 18.5, -10.5, 4.2, 2.8, P.cream);
    px(ctx, 21, -11.5, 2, 2, P.pink);
    // Bright focused eye
    rbox(ctx, 13.5, -15, 5, 4.5, P.eyeDark);
    px(ctx, 14.5, -14, 3, 2.5, P.eye);
    px(ctx, 15.5, -14, 1.5, 2.5, P.pupil);
    px(ctx, 14.5, -14, 1, 1, P.white);
    // Subtle collar + gold bell
    if (skin === 'collar' || skin === 'cape') {
      px(ctx, 6, -8, 10, 2, P.red);
      pellipse(ctx, 14, -6.5, 2.2, 2.2, P.gold, P.ink);
    }
    ctx.restore();
    return;
  }

  // Tail behind cat
  drawFluffyTail(ctx, -10, -12 + bounce, animT * (pose === 'run' ? 14 : 6.5), pose);

  // Flowing layered cape behind body
  if (skin === 'cape') {
    const fw = Math.round(Math.sin(animT * 17) * 2);
    pellipse(ctx, -11, -17 + bounce + fw * 0.4, 9, 4.8, P.redDk, P.ink);
    pellipse(ctx, -10, -18 + bounce, 8, 4.0, P.red);
    px(ctx, -14, -19 + bounce, 8, 1.5, P.redHi);
  }

  // Legs & rounded paws (smooth organic gait!)
  const ph = animT * 14;
  let bl = { x: -8, y: -6 };
  let br = { x: -4, y: -6 };
  let fl = { x: 4, y: -6 };
  let fr = { x: 1, y: -6 };
  if (pose === 'run') {
    const s = Math.sin(ph);
    const c = Math.cos(ph);
    bl = { x: -8 + s * 4.5, y: -6 - Math.max(0, -s * 3.5) };
    br = { x: -5 - s * 4.5, y: -6 - Math.max(0, s * 3.5) };
    fl = { x: 4 - s * 4.5, y: -6 - Math.max(0, c * 3.5) };
    fr = { x: 1 + s * 4.5, y: -6 - Math.max(0, -c * 3.5) };
  } else if (pose === 'jump') {
    bl = { x: -11, y: -5 };
    br = { x: -7, y: -4 };
    fl = { x: 6, y: -11 };
    fr = { x: 2, y: -9 };
  } else if (pose === 'fall') {
    bl = { x: -10, y: -8 };
    br = { x: -6, y: -7 };
    fl = { x: 5, y: -4 };
    fr = { x: 1, y: -5 };
  } else if (pose === 'slip') {
    bl = { x: -11, y: -8 - Math.sin(animT * 28) * 2 };
    br = { x: -6, y: -4 + Math.sin(animT * 28) * 2 };
    fl = { x: 7, y: -11 + Math.sin(animT * 28) * 2 };
    fr = { x: 3, y: -5 - Math.sin(animT * 28) * 2 };
  }

  // Far limbs (shaded deeper for 3D depth!)
  rbox(ctx, br.x, br.y + bounce, 5.5, 6, P.dark);
  rbox(ctx, fr.x, fr.y + bounce, 5.5, 6, P.dark);

  // Plump rounded torso with soft 4-tone fur shading
  pellipse(ctx, -1, -13 + bounce, 11.5, 7.6, P.base, P.ink);
  pellipse(ctx, -1, -16.5 + bounce, 8.5, 3.2, P.bright);
  pellipse(ctx, -1, -18 + bounce, 6.2, 1.8, P.peach);
  // Warm cream belly fluff
  pellipse(ctx, 1, -8.5 + bounce, 7.2, 2.8, P.creamSh);
  pellipse(ctx, 2, -8 + bounce, 4.8, 1.8, P.cream);
  // Sculpted caramel back tabby stripes
  px(ctx, -7, -19 + bounce, 2.4, 5.5, P.stripe);
  px(ctx, -2.5, -19.5 + bounce, 2.4, 5, P.stripe);
  px(ctx, 2, -19 + bounce, 2.4, 4, P.stripe);

  // 711 mini apron skin (crisp details!)
  if (skin === 'apron') {
    rbox(ctx, -1, -16 + bounce, 9.5, 9, P.white);
    px(ctx, 0, -13 + bounce, 7.5, 1.5, P.sevenGreen);
    px(ctx, 0, -11.5 + bounce, 7.5, 1.2, P.sevenOrange);
    px(ctx, 0, -10.3 + bounce, 7.5, 1.2, P.sevenRed);
    px(ctx, 2, -15 + bounce, 3, 1, '#94a3b8'); // tiny name badge
  }

  // Near limbs (warm bright honey-orange, NO white socks!)
  rbox(ctx, bl.x, bl.y + bounce, 6, 6.5, P.mid);
  px(ctx, bl.x + 1, bl.y + 4.5 + bounce, 4, 1.5, P.peach);
  if (pose === 'run' || pose === 'jump') {
    // Crisp cute pink paw pad peeking on rear kickback!
    px(ctx, bl.x + 0.5, bl.y + 2 + bounce, 2.5, 2.5, P.pinkPad);
  }
  rbox(ctx, fl.x, fl.y + bounce, 6, 6.5, P.bright);
  px(ctx, fl.x + 1, fl.y + 4.5 + bounce, 4, 1.5, P.peach);

  // Layered fluffy neck/chest ruff (iconic real-cat detail!)
  pellipse(ctx, 6.5, -17.5 + bounce, 5.5, 4.5, P.creamSh, P.ink);
  pellipse(ctx, 7, -17.8 + bounce, 4.2, 3.2, P.cream);

  // Sleek red collar + shiny gold bell
  if (skin === 'collar' || skin === 'cape') {
    rbox(ctx, 1, -20.5 + bounce, 12.5, 3, P.red);
    px(ctx, 3, -20 + bounce, 8, 1, P.redHi);
    const bellSwing = Math.round(Math.sin(animT * 14) * 0.8);
    pellipse(ctx, 11 + bellSwing, -16.8 + bounce, 2.5, 2.5, P.gold, P.ink);
    px(ctx, 10 + bellSwing, -18 + bounce, 1.2, 1.2, P.goldHi);
  }

  // === BIG ADORABLE ROUND HEAD (3/4 profile) ===
  const hx = 9.5;
  const hy = -26.5 + bounce;
  const earTilt = pose === 'jump' || pose === 'slip' ? -1 : 0;
  const earTwitch = (pose === 'idle' || pose === 'run') && (animT % 4.3) > 4.18 ? 1.5 : 0;

  // Far ear
  pellipse(ctx, hx + 5.2, hy - 7.5 + earTilt + earTwitch, 3.3, 4.5, P.dark, P.ink);
  pellipse(ctx, hx + 5.6, hy - 6.8 + earTilt + earTwitch, 1.6, 2.6, P.pinkEar);
  // Near ear (with cute cream ear tufts!)
  pellipse(ctx, hx - 3.6, hy - 7.8 + earTilt, 3.9, 5.1, P.base, P.ink);
  pellipse(ctx, hx - 3.1, hy - 6.8 + earTilt, 2.1, 3.2, P.pinkEar);
  px(ctx, hx - 2.6, hy - 6.5 + earTilt, 1.5, 2.4, P.cream);

  // Main plump rounded head
  pellipse(ctx, hx, hy, 10.6, 8.2, P.base, P.ink);
  // Fluffy cheek tufts left & right
  pellipse(ctx, hx - 9.2, hy + 1.8, 3.2, 2.8, P.bright, P.ink);
  pellipse(ctx, hx + 8.8, hy + 1.8, 2.6, 2.2, P.creamSh, P.ink);
  // Re-blend inner cheek rim cleanly
  pellipse(ctx, hx, hy, 9.6, 7.2, P.base);
  // Warm crown sunlit highlight
  pellipse(ctx, hx - 0.5, hy - 4.8, 6.8, 2.6, P.peach);

  // Crisp caramel forehead "M" tabby mark
  px(ctx, hx - 2.4, hy - 6.5, 1.8, 3.6, P.stripe);
  px(ctx, hx + 0.6, hy - 7.2, 1.8, 4.3, P.stripe);
  px(ctx, hx + 3.6, hy - 6.5, 1.8, 3.4, P.stripe);
  // Cheek tabby lines
  px(ctx, hx - 8.2, hy + 0.5, 3.8, 1.1, P.stripe);
  px(ctx, hx - 7.8, hy + 2.4, 3.2, 1.1, P.stripe);

  // Soft blush dot on cheek
  pellipse(ctx, hx - 2.2, hy + 2.8, 2.2, 1.2, P.blush);

  // Lush cream-white muzzle pads & chin ONLY (faithful to real cat!)
  pellipse(ctx, hx + 5.6, hy + 3.5, 4.8, 3.4, P.cream);
  pellipse(ctx, hx + 5.4, hy + 5.6, 3.6, 1.4, P.creamSh);
  // Coral-pink button nose
  pellipse(ctx, hx + 8.8, hy + 2.2, 1.8, 1.3, P.pink);
  px(ctx, hx + 8.8, hy + 1.4, 1, 1, P.pinkHi);
  // Cute 'w' cat mouth
  px(ctx, hx + 7.2, hy + 4.4, 2.2, 1, P.inkSoft);
  // Delicate short white whiskers
  px(ctx, hx + 10.2, hy + 2.8, 3.2, 0.9, P.white);
  px(ctx, hx + 10.4, hy + 4.4, 2.8, 0.9, P.white);

  // Sparkling big olive-green eyes!
  if (pose === 'slip' || pose === 'hurt') {
    // Funny dizzy eyes when slipping in milk / hurt!
    px(ctx, hx + 0.2, hy - 2.2, 1.5, 4.2, P.ink);
    px(ctx, hx - 1.2, hy - 0.8, 4.2, 1.5, P.ink);
    px(ctx, hx + 6.4, hy - 1.8, 1.4, 3.6, P.ink);
    // Spinning pixel stars around head
    const a = animT * 11;
    px(ctx, hx + Math.cos(a) * 9, hy - 11 + Math.sin(a) * 2.2, 3, 3, P.gold);
    px(ctx, hx + Math.cos(a + Math.PI) * 9, hy - 11 + Math.sin(a + Math.PI) * 2.2, 3, 3, '#38bdf8');
  } else if (blink) {
    px(ctx, hx - 1.4, hy - 0.6, 5.2, 1.6, P.ink);
    px(ctx, hx + 6.0, hy - 0.6, 2.6, 1.6, P.ink);
  } else {
    // Far eye (3/4 depth)
    pellipse(ctx, hx + 7.2, hy - 1.0, 2.1, 3.1, P.eyeDark, P.ink);
    pellipse(ctx, hx + 7.3, hy - 1.0, 1.4, 2.3, P.eye);
    px(ctx, hx + 7.2, hy - 2.2, 1.2, 2.5, P.pupil);
    px(ctx, hx + 6.8, hy - 2.4, 1, 1, P.white);

    // Hero near eye (big, glossy, bright olive-green!)
    pellipse(ctx, hx + 1.2, hy - 1.2, 3.3, 3.6, P.eyeRim, P.ink);
    pellipse(ctx, hx + 1.2, hy - 1.0, 2.6, 2.9, P.eye);
    px(ctx, hx - 0.5, hy + 0.6, 3.4, 1.0, P.eyeHi); // lower glowing olive arc!
    pellipse(ctx, hx + 1.6, hy - 1.2, 1.4, 2.2, P.pupil);
    px(ctx, hx - 0.3, hy - 3.0, 1.8, 1.8, P.white);  // primary big sparkle!
    px(ctx, hx + 2.4, hy + 0.4, 1.0, 1.0, P.white);  // secondary twinkle!
    // Subtle dark upper lash
    px(ctx, hx - 2.0, hy - 4.4, 6.2, 1.1, P.ink);
  }

  // Soft translucent milk-splatter indicator on paws if slipping
  if (slipWobble) {
    pellipse(ctx, 2, -2, 6, 2, P.white);
    px(ctx, -6, -3, 3, 2, '#f1f5f9');
  }

  // Panicked cyan sweat-drop when Roomba is surging close after milk!
  if (danger && pose !== 'hurt') {
    const sy = Math.round(Math.sin(animT * 18) * 1.5);
    px(ctx, hx - 10, hy - 9 + sy, 2.5, 3.5, '#38bdf8');
    px(ctx, hx - 9.5, hy - 11 + sy, 1.5, 2, '#bae6fd');
  }

  // Magnet aura ring visual cue so gold pull radius is crystal clear!
  if (magnet) {
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.45 + Math.sin(animT * 10) * 0.25;
    const rad = 23 + Math.sin(animT * 8) * 3;
    ctx.beginPath();
    ctx.arc(2, -16 + bounce, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Clean shield bubble (never obscures the cat!)
  if (shield) {
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.72 + Math.sin(animT * 12) * 0.2;
    pellipse(ctx, 2, -18 + bounce, 20, 19, 'rgba(56,189,248,0.10)', '#67e8f9');
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

/**
 * Refined high-charm portrait rendered onto 64x64 / 32x32 canvases for Title & HUD.
 */
export function drawCatPortrait(ctx, size, time = 0, skin = 'collar') {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);
  const s = size / 48;
  ctx.scale(s, s);

  // Warm sky-to-sunset pixel backdrop with subtle twinkle
  px(ctx, 0, 0, 48, 22, '#0ea5e9');
  px(ctx, 0, 22, 48, 14, '#7dd3fc');
  px(ctx, 0, 36, 48, 12, '#fde68a');
  pellipse(ctx, 38, 10, 5, 5, '#fef08a');
  px(ctx, 8, 8, 2, 2, '#ffffff');
  px(ctx, 16, 5, 1.5, 1.5, '#fef9c3');

  const blink = (time % 3.6) > 3.45;
  const bob = Math.sin(time * 3.2) > 0.4 ? 1 : 0;

  // Shoulders & plush neck ruff
  pellipse(ctx, 24, 42 + bob, 16, 9, P.base, P.ink);
  pellipse(ctx, 24, 38 + bob, 11, 5.5, P.creamSh, P.ink);
  pellipse(ctx, 24, 38 + bob, 9.2, 4.2, P.cream);

  if (skin === 'collar' || skin === 'cape') {
    rbox(ctx, 12, 35 + bob, 24, 4, P.red);
    px(ctx, 15, 36 + bob, 18, 1, P.redHi);
    pellipse(ctx, 24, 39.5 + bob, 3.6, 3.6, P.gold, P.ink);
    px(ctx, 22.5, 38 + bob, 1.5, 1.5, P.goldHi);
  } else if (skin === 'apron') {
    rbox(ctx, 14, 38 + bob, 20, 12, P.white);
    px(ctx, 15, 41 + bob, 18, 2, P.sevenGreen);
    px(ctx, 15, 43 + bob, 18, 2, P.sevenOrange);
    px(ctx, 15, 45 + bob, 18, 2, P.sevenRed);
  }

  // Rounded plush ears with pink interior & cream ear tufts
  pellipse(ctx, 12, 12 + bob, 5.5, 7.2, P.base, P.ink);
  pellipse(ctx, 13, 13 + bob, 3, 4.6, P.pinkEar);
  px(ctx, 13, 12 + bob, 2, 3.5, P.cream);
  pellipse(ctx, 36, 12 + bob, 5.5, 7.2, P.base, P.ink);
  pellipse(ctx, 35, 13 + bob, 3, 4.6, P.pinkEar);
  px(ctx, 33, 12 + bob, 2, 3.5, P.cream);

  // Big round head + cheek tufts
  pellipse(ctx, 24, 24 + bob, 16, 13, P.base, P.ink);
  pellipse(ctx, 8.5, 27 + bob, 4.2, 3.8, P.bright, P.ink);
  pellipse(ctx, 39.5, 27 + bob, 4.2, 3.8, P.bright, P.ink);
  pellipse(ctx, 24, 24 + bob, 15, 12, P.base);
  pellipse(ctx, 24, 16 + bob, 10, 3.6, P.peach);

  // Bold caramel forehead M-mark
  px(ctx, 19, 13 + bob, 2.5, 6, P.stripe);
  px(ctx, 23, 12 + bob, 2.5, 7, P.stripe);
  px(ctx, 27, 13 + bob, 2.5, 6, P.stripe);
  // Cheek tabby lines
  px(ctx, 10, 24 + bob, 4.5, 1.5, P.stripe);
  px(ctx, 10, 27 + bob, 4, 1.5, P.stripe);
  px(ctx, 33.5, 24 + bob, 4.5, 1.5, P.stripe);
  px(ctx, 34, 27 + bob, 4, 1.5, P.stripe);

  // Cute rosy blush cheeks
  pellipse(ctx, 14, 29 + bob, 3, 1.5, P.blush);
  pellipse(ctx, 34, 29 + bob, 3, 1.5, P.blush);

  // Sparkling olive-green eyes
  if (blink) {
    px(ctx, 13, 24 + bob, 7.5, 2.2, P.ink);
    px(ctx, 27.5, 24 + bob, 7.5, 2.2, P.ink);
  } else {
    [16.8, 31.2].forEach((ex) => {
      pellipse(ctx, ex, 24 + bob, 4.4, 4.8, P.eyeRim, P.ink);
      pellipse(ctx, ex, 24.2 + bob, 3.5, 3.8, P.eye);
      px(ctx, ex - 2.2, 26 + bob, 4.4, 1.4, P.eyeHi);
      pellipse(ctx, ex, 24 + bob, 1.8, 2.8, P.pupil);
      px(ctx, ex - 2.1, 21.8 + bob, 2.2, 2.2, P.white);
      px(ctx, ex + 1.2, 25.4 + bob, 1.2, 1.2, P.white);
      px(ctx, ex - 3.6, 19.8 + bob, 7.2, 1.3, P.ink);
    });
  }

  // Cream muzzle, coral-pink nose, 'w' smile & whiskers
  pellipse(ctx, 24, 31 + bob, 7.5, 4.5, P.cream);
  pellipse(ctx, 24, 29.2 + bob, 2.8, 1.8, P.pink);
  px(ctx, 23.2, 28.4 + bob, 1.3, 1, P.pinkHi);
  px(ctx, 21.5, 31.5 + bob, 2, 1.2, P.inkSoft);
  px(ctx, 24.5, 31.5 + bob, 2, 1.2, P.inkSoft);
  px(ctx, 23.2, 30.8 + bob, 1.6, 1.4, P.inkSoft);
  px(ctx, 7, 29 + bob, 7, 1, P.white);
  px(ctx, 7, 32 + bob, 6, 1, P.white);
  px(ctx, 34, 29 + bob, 7, 1, P.white);
  px(ctx, 35, 32 + bob, 6, 1, P.white);

  ctx.restore();
}

/**
 * Angry strobe-light Roomba robot chaser (with glowing floor LED sweep!).
 */
export function drawRoombaChaser(ctx, x, footY, animT, danger = false) {
  const bob = Math.round(Math.sin(animT * 16) * 1.2);
  const sirenCol = Math.sin(animT * (danger ? 26 : 16)) > 0 ? '#ff1744' : '#38bdf8';

  // Menacing floor headlight cone!
  ctx.fillStyle = danger ? 'rgba(255,23,68,0.25)' : 'rgba(255,23,68,0.12)';
  ctx.fillRect(Math.round(x + 16), Math.round(footY - 5), danger ? 36 : 22, 5);

  // Siren beacon + glow halo
  ctx.fillStyle = danger ? 'rgba(255,23,68,0.35)' : 'rgba(56,189,248,0.22)';
  pellipse(ctx, x, footY - 22 + bob, 8, 5, ctx.fillStyle);
  rbox(ctx, x - 4, footY - 25 + bob, 8, 6, sirenCol);
  px(ctx, x - 2, footY - 24 + bob, 2, 2, '#ffffff');

  // Rounded chassis
  pellipse(ctx, x, footY - 9 + bob, 19, 8.5, '#312e81', P.ink);
  pellipse(ctx, x, footY - 12 + bob, 14, 3.5, '#6366f1');
  // Red bumper front
  rbox(ctx, x + 11, footY - 12 + bob, 9, 7, '#ef4444');
  // Angry glowing eyes
  px(ctx, x + 3, footY - 13 + bob, 6, 2.5, '#ff0033');
  px(ctx, x + 6, footY - 11 + bob, 3, 2, '#ff0033');
  // Spinning yellow dust brushes
  const bw = Math.sin(animT * 30) > 0 ? 8 : 4;
  px(ctx, x - 14, footY - 3, bw, 3, '#facc15');
  px(ctx, x + 11, footY - 3, bw, 3, '#facc15');
}

export function drawCone(ctx, x, footY) {
  rbox(ctx, x - 10, footY - 4, 20, 4, '#c2410c');
  rbox(ctx, x - 7, footY - 12, 14, 9, '#f97316');
  px(ctx, x - 5.5, footY - 11, 11, 3, '#ffffff');
  rbox(ctx, x - 4, footY - 20, 8, 9, '#f97316');
  px(ctx, x - 2.5, footY - 18, 2.5, 6, '#fed7aa');
}

export function drawOverheadBarrier(ctx, x, footY, topY = 0) {
  px(ctx, x - 2, topY, 4, footY - 32 - topY, '#334155');
  px(ctx, x - 1, topY, 1.5, footY - 32 - topY, '#64748b');
  const beamY = footY - 50;
  rbox(ctx, x - 24, beamY, 48, 22, '#facc15');
  for (let i = -20; i < 20; i += 10) {
    px(ctx, x + i, beamY + 1, 5, 20, '#1e293b');
  }
  px(ctx, x - 22, beamY - 2, 44, 3, '#ef4444');
  // Blinking warning lamp
  const lamp = Math.floor(performance.now() / 200) % 2 === 0 ? '#ff1744' : '#fde047';
  pellipse(ctx, x, beamY - 6, 4.5, 4, lamp, P.ink);
  px(ctx, x - 1, beamY - 8, 2, 2, '#fff');
  // Downward slide indicator arrow
  px(ctx, x - 1.5, footY - 23, 3, 6, '#facc15');
  px(ctx, x - 4.5, footY - 17, 9, 2, '#facc15');
  px(ctx, x - 2.5, footY - 15, 5, 2, '#facc15');
}

export function drawVan(ctx, x, footY, w = 88, h = 44) {
  const y = footY - h;
  // Soft shadow underneath
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(Math.round(x + 4), Math.round(footY - 2), w - 8, 4);
  // Wheels
  pellipse(ctx, x + 17, footY - 5, 7, 7, '#0f172a', P.ink);
  pellipse(ctx, x + 17, footY - 5, 3, 3, '#94a3b8');
  pellipse(ctx, x + w - 18, footY - 5, 7, 7, '#0f172a', P.ink);
  pellipse(ctx, x + w - 18, footY - 5, 3, 3, '#94a3b8');
  // Rounded delivery truck body
  rbox(ctx, x, y, w, h - 6, '#2563eb');
  // Bright flat runnable roof highlight
  px(ctx, x + 3, y, w - 6, 4, '#bfdbfe');
  px(ctx, x + 5, y + 1, w - 10, 2, '#ffffff');
  // 711 stripes
  px(ctx, x + 1, y + 18, w - 2, 3, '#22c55e');
  px(ctx, x + 1, y + 21, w - 2, 3, '#f97316');
  px(ctx, x + 1, y + 24, w - 2, 2, '#ef4444');
  // Side cargo window + windshield
  rbox(ctx, x + 4, y + 6, 20, 10, '#bae6fd');
  px(ctx, x + 6, y + 7, 4, 8, '#f0f9ff');
  px(ctx, x + 28, y + 8, 34, 7, '#1d4ed8');
  // Headlight glow
  px(ctx, x - 2, y + h - 18, 5, 6, '#fef08a');
  ctx.fillStyle = 'rgba(254,240,138,0.22)';
  ctx.fillRect(Math.round(x - 18), Math.round(y + h - 20), 18, 10);
}

/**
 * Glossy spilled milk puddle + tipped milk carton so it's unmistakable!
 */
export function drawMilkPuddle(ctx, x, footY, animT) {
  const pulse = Math.sin(animT * 5) * 1;
  // Wide unmistakable white splash!
  pellipse(ctx, x, footY - 1, 22 + pulse, 4.5, '#cbd5e1', '#64748b');
  pellipse(ctx, x, footY - 2, 20 + pulse, 3.8, '#ffffff');
  px(ctx, x - 12, footY - 3, 14, 1.5, '#e0f2fe');
  // Tipped cute blue/white milk carton beside the puddle!
  rbox(ctx, x + 16, footY - 11, 9, 9, '#38bdf8');
  px(ctx, x + 17, footY - 8, 7, 3, '#ffffff');
  px(ctx, x + 15, footY - 10, 2, 3, '#e2e8f0');
  // Droplets
  px(ctx, x - 24, footY - 2, 3, 2, '#ffffff');
  px(ctx, x - 18, footY - 5, 2, 2, '#ffffff');
}

export function drawSpringPad(ctx, x, footY, animT) {
  const h = Math.sin(animT * 8) > 0.6 ? 13 : 9;
  rbox(ctx, x - 14, footY - 3, 28, 3, '#1e3a8a');
  px(ctx, x - 6, footY - h + 2, 12, h - 4, '#cbd5e1');
  rbox(ctx, x - 13, footY - h, 26, 5, '#38bdf8');
  px(ctx, x - 10, footY - h + 1, 20, 2, '#e0f2fe');
}

export function drawBoostPad(ctx, x, footY, animT) {
  rbox(ctx, x - 17, footY - 3, 34, 4, '#14532d');
  const shift = Math.floor(animT * 12) % 3;
  for (let i = 0; i < 3; i++) {
    const col = i === shift ? '#bef264' : '#22c55e';
    const cx = x - 12 + i * 10;
    px(ctx, cx, footY - 3, 4, 2, col);
    px(ctx, cx + 2, footY - 4, 4, 2, col);
  }
}

export function drawGoldBar(ctx, x, y, animT) {
  const spin = Math.abs(Math.cos(animT * 5 + x * 0.05));
  const w = Math.max(5, Math.round(13 * spin));
  const bob = Math.round(Math.sin(animT * 6 + x * 0.08) * 2);
  rbox(ctx, x - w / 2, y - 4 + bob, w, 8, '#facc15');
  px(ctx, x - w / 2 + 1, y - 3 + bob, Math.max(1, w - 2), 2, '#fef9c3');
  px(ctx, x - w / 2 + 1, y + 2 + bob, Math.max(1, w - 2), 2, '#a16207');
  // Twinkling sparkle dot
  if (Math.sin(animT * 8 + x) > 0.72) {
    px(ctx, x + 4, y - 7 + bob, 2, 2, '#ffffff');
  }
}

export function drawLetterBadge(ctx, x, y, letter, animT) {
  const bob = Math.round(Math.sin(animT * 6) * 3);
  rbox(ctx, x - 9, y - 9 + bob, 18, 18, '#f59e0b');
  px(ctx, x - 7, y - 7 + bob, 14, 14, '#fef08a');
  px(ctx, x - 6, y - 6 + bob, 12, 12, '#facc15');
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, Math.round(x), Math.round(y + bob + 1));
}

export function drawBestFlag(ctx, x, footY, animT) {
  px(ctx, x - 1, footY - 40, 3, 40, '#e2e8f0');
  px(ctx, x - 2, footY - 42, 5, 3, '#facc15');
  const flap = Math.round(Math.sin(animT * 10) * 1.5);
  rbox(ctx, x + 2, footY - 38, 28, 13, '#ec4899');
  px(ctx, x + 2, footY - 38 + flap, 28, 2, '#fbcfe8');
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('BEST', Math.round(x + 5), Math.round(footY - 31 + flap * 0.4));
}

export function drawHeart(ctx, x, y, s = 1) {
  ctx.fillStyle = '#fb7185';
  px(ctx, x - 4 * s, y - 3 * s, 3 * s, 3 * s, '#fb7185');
  px(ctx, x + 1 * s, y - 3 * s, 3 * s, 3 * s, '#fb7185');
  px(ctx, x - 3 * s, y - 1 * s, 6 * s, 3 * s, '#fb7185');
  px(ctx, x - 1 * s, y + 2 * s, 2 * s, 2 * s, '#fb7185');
  px(ctx, x - 3 * s, y - 2 * s, 1 * s, 1 * s, '#fecdd3');
}

export function drawPowerup(ctx, x, y, kind, animT) {
  const bob = Math.round(Math.sin(animT * 5) * 3);
  const bg = kind === 'magnet' ? '#ec4899' : kind === 'shield' ? '#0ea5e9' : '#16a34a';
  rbox(ctx, x - 9, y - 9 + bob, 18, 18, bg);
  px(ctx, x - 6, y - 7 + bob, 12, 2, 'rgba(255,255,255,0.65)');
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyph = kind === 'magnet' ? 'M' : kind === 'shield' ? 'O' : 'B';
  ctx.fillText(glyph, Math.round(x), Math.round(y + bob + 1));
}
