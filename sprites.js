// Hand-crafted pixel art sprites faithfully based on the user's real ginger longhair cat:
// warm honey-ginger coat, caramel forehead M-mark & tabby stripes, olive-green round eyes,
// small coral-pink nose, cream-white muzzle/chin, all-orange paws (no white socks),
// fluffy neck ruff, pink inner ears with white ear tufts, and a GIANT wavy cream-tipped fox tail.

const P = {
  outline: '#3b1f14',     // warm espresso brown ink
  stripe: '#b45309',      // deep caramel M-mark & tabby stripes
  dark: '#c2590a',        // warm shadow orange
  mid: '#f59e0b',         // honey-tangerine coat
  bright: '#fb923c',      // sunlit orange highlight
  peach: '#fdba74',       // soft golden cheek/ruff highlight
  cream: '#fff7ed',       // muzzle, chin, tail tip, ear tuft
  creamSh: '#fed7aa',     // belly cream shade
  eyeDark: '#3f6212',     // olive rim
  eye: '#84cc16',         // bright olive-green iris
  eyeHi: '#bef264',       // eye glow
  pupil: '#1c1917',       // crisp dark pupil
  pink: '#fb7185',        // coral-pink nose
  pinkSoft: '#fda4af',    // inner ear pink
  white: '#ffffff',       // specular sparkle / whiskers
  red: '#ef4444',         // collar / cape
  redDark: '#b91c1c',     // cape shadow
  gold: '#facc15',        // bell
  goldDk: '#ca8a04',
  sevenGreen: '#16a34a',  // 711 apron stripe
  sevenRed: '#ef4444',
  sevenOrange: '#f97316',
};

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawOutlinedRect(ctx, x, y, w, h, fill, outline = P.outline) {
  px(ctx, x - 1, y, w + 2, h, outline);
  px(ctx, x, y - 1, w, h + 2, outline);
  px(ctx, x, y, w, h, fill);
}

/**
 * Animated plush cream-tipped fox tail drawn behind the cat.
 */
function drawFluffyTail(ctx, baseX, baseY, wave, mode) {
  const segs = mode === 'slide' ? 5 : 6;
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1);
    const sx = baseX - i * (mode === 'slide' ? 4.2 : 3.6);
    const amp = mode === 'slide' ? 1.0 : 3.2;
    const lift = mode === 'jump' ? i * 1.4 : mode === 'slide' ? -0.5 : -i * 1.1;
    const sy = baseY + lift + Math.sin(wave - i * 0.72) * amp * (0.4 + t * 0.9);
    const r = i === 0 ? 4 : i === 1 ? 5 : i === 2 ? 6 : i === 3 ? 6.5 : i === 4 ? 5.5 : 4;
    const col = i >= segs - 2 ? P.cream : i % 2 === 1 ? P.stripe : P.bright;
    // Outline pass
    px(ctx, sx - r / 2 - 1, sy - r / 2 - 1, r + 2, r + 2, P.outline);
    px(ctx, sx - r / 2, sy - r / 2, r, r, col);
    if (i < segs - 2) {
      px(ctx, sx - r / 2 + 1, sy - r / 2, r - 2, 1.5, P.peach);
    } else {
      px(ctx, sx - r / 2 + 1, sy - r / 2 + 1, r - 2, 2, P.white);
    }
  }
}

/**
 * Draw the hero ginger cat in side-3/4 pixel art (native unit ~ 36x28 logical px, drawn with `scale`).
 * Origin (cx, footY) is the center-bottom of the cat's feet on the ground line.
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
    hurtFlash = false,
  } = opts;

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(footY));

  if (hoverboard && pose !== 'slide') {
    // Glowing cyan pixel hoverboard hovering under paws
    const by = -2 + Math.round(Math.sin(animT * 10) * 1);
    px(ctx, -18, by - 1, 36, 6, P.outline);
    px(ctx, -16, by, 32, 4, '#0284c7');
    px(ctx, -14, by, 28, 2, '#38bdf8');
    px(ctx, -10, by, 20, 1, '#facc15');
    // Thruster glow dots
    const glow = Math.sin(animT * 22) > 0 ? '#67e8f9' : '#f0f9ff';
    px(ctx, -14, by + 4, 6, 2, glow);
    px(ctx, 8, by + 4, 6, 2, glow);
    ctx.translate(0, by - 2);
  }

  // Fever rainbow aura flicker
  if (fever) {
    const colors = ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
    const c = colors[Math.floor(animT * 18) % colors.length];
    ctx.globalAlpha = 0.28;
    px(ctx, -20, -34, 42, 34, c);
    ctx.globalAlpha = 1;
  }

  if (hurtFlash && Math.floor(animT * 20) % 2 === 0) {
    ctx.globalAlpha = 0.6;
  }

  const bounce =
    pose === 'run' ? Math.round(Math.abs(Math.sin(animT * 14)) * -3)
    : pose === 'idle' ? Math.round(Math.sin(animT * 4) * 1)
    : 0;

  if (pose === 'slide') {
    // Adorable ultra-low pancake zoom slide!
    drawFluffyTail(ctx, -14, -7, animT * 18, 'slide');
    // Stretched body
    drawOutlinedRect(ctx, -14, -12, 26, 9, P.bright);
    px(ctx, -12, -12, 22, 2, P.peach);
    // Back tabby stripes
    px(ctx, -10, -12, 3, 4, P.stripe);
    px(ctx, -4, -12, 3, 4, P.stripe);
    px(ctx, 2, -12, 3, 4, P.stripe);
    // Cream belly
    px(ctx, -8, -4, 16, 2, P.creamSh);
    // Outstretched front & back orange paws
    drawOutlinedRect(ctx, -18, -5, 7, 4, P.mid);
    drawOutlinedRect(ctx, 11, -5, 8, 4, P.bright);
    px(ctx, 16, -4, 2, 2, P.pinkSoft);
    // Optional cape/apron while sliding
    if (skin === 'cape') {
      drawOutlinedRect(ctx, -15, -14, 16, 4, P.red);
      px(ctx, -12, -13, 10, 1, '#fca5a5');
    } else if (skin === 'apron') {
      px(ctx, -4, -6, 10, 3, P.white);
      px(ctx, -4, -5, 10, 1, P.sevenGreen);
    }
    // Cute low tucked head looking determined forward!
    drawOutlinedRect(ctx, 5, -19, 15, 11, P.bright);
    px(ctx, 7, -19, 11, 2, P.peach);
    // Flattened ears
    drawOutlinedRect(ctx, 5, -23, 5, 4, P.bright);
    px(ctx, 7, -22, 2, 2, P.pinkSoft);
    drawOutlinedRect(ctx, 11, -22, 4, 3, P.dark);
    // M-mark
    px(ctx, 11, -18, 2, 3, P.stripe);
    px(ctx, 15, -18, 2, 2, P.stripe);
    // Cream muzzle + pink nose
    px(ctx, 16, -12, 5, 4, P.cream);
    px(ctx, 20, -13, 2, 2, P.pink);
    // Focused happy eye
    px(ctx, 13, -16, 4, 4, P.eyeDark);
    px(ctx, 14, -15, 3, 2, P.eye);
    px(ctx, 15, -15, 1, 2, P.pupil);
    px(ctx, 14, -15, 1, 1, P.white);
    if (skin === 'collar') {
      px(ctx, 7, -9, 10, 2, P.red);
      px(ctx, 15, -8, 3, 3, P.gold);
    }
    ctx.restore();
    return;
  }

  // Tail behind body
  drawFluffyTail(ctx, -11, -14 + bounce, animT * (pose === 'run' ? 14 : 6), pose);

  // Flying cape behind body if equipped
  if (skin === 'cape') {
    const fw = Math.round(Math.sin(animT * 16) * 2);
    drawOutlinedRect(ctx, -18, -22 + bounce, 14, 7 + Math.max(0, fw), P.red);
    px(ctx, -17, -21 + bounce, 11, 2, '#f87171');
    px(ctx, -16, -17 + bounce + Math.max(0, fw), 10, 2, P.redDark);
  }

  // Legs (4-frame energetic run cycle / jump tuck / idle)
  const phase = animT * 14;
  let bl = { x: -10, y: -7 };
  let fl = { x: 4, y: -7 };
  let br = { x: -5, y: -7 };
  let fr = { x: 0, y: -7 };
  if (pose === 'run') {
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    bl = { x: -9 + s * 4, y: -6 - Math.max(0, -s * 3) };
    br = { x: -6 - s * 4, y: -6 - Math.max(0, s * 3) };
    fl = { x: 4 - s * 4, y: -6 - Math.max(0, c * 3) };
    fr = { x: 1 + s * 4, y: -6 - Math.max(0, -c * 3) };
  } else if (pose === 'jump') {
    bl = { x: -12, y: -5 };
    br = { x: -8, y: -4 };
    fl = { x: 5, y: -11 };
    fr = { x: 2, y: -9 };
  } else if (pose === 'fall') {
    bl = { x: -11, y: -9 };
    br = { x: -7, y: -8 };
    fl = { x: 4, y: -5 };
    fr = { x: 0, y: -6 };
  }

  // Back paws (slightly darker for depth)
  drawOutlinedRect(ctx, br.x, br.y + bounce, 5, 6, P.dark);
  drawOutlinedRect(ctx, fr.x, fr.y + bounce, 5, 6, P.dark);

  // Plump fluffy torso
  drawOutlinedRect(ctx, -11, -20 + bounce, 20, 14, P.bright);
  // Warm top highlight
  px(ctx, -9, -20 + bounce, 16, 2, P.peach);
  // Soft cream-orange lower belly
  px(ctx, -6, -9 + bounce, 13, 3, P.creamSh);
  px(ctx, -4, -8 + bounce, 9, 2, P.cream);
  // Caramel back tabby stripes
  px(ctx, -8, -20 + bounce, 3, 6, P.stripe);
  px(ctx, -3, -20 + bounce, 3, 5, P.stripe);
  px(ctx, 2, -20 + bounce, 3, 4, P.stripe);

  // 711 mini convenience-store apron skin!
  if (skin === 'apron') {
    drawOutlinedRect(ctx, -2, -17 + bounce, 10, 10, P.white);
    px(ctx, -2, -13 + bounce, 10, 2, P.sevenGreen);
    px(ctx, -2, -11 + bounce, 10, 1, P.sevenOrange);
    px(ctx, -2, -10 + bounce, 10, 1, P.sevenRed);
  }

  // Front paws (all-orange, NO white socks!)
  drawOutlinedRect(ctx, bl.x, bl.y + bounce, 6, 6, P.mid);
  px(ctx, bl.x + 1, bl.y + 4 + bounce, 4, 2, P.peach);
  drawOutlinedRect(ctx, fl.x, fl.y + bounce, 6, 6, P.bright);
  px(ctx, fl.x + 1, fl.y + 4 + bounce, 4, 2, P.peach);

  // Fluffy chest/neck ruff (signature real-cat feature!)
  drawOutlinedRect(ctx, 4, -22 + bounce, 9, 8, P.creamSh);
  px(ctx, 6, -21 + bounce, 6, 5, P.cream);

  // Collar + shiny gold bell (collar / cape / apron skins)
  if (skin === 'collar' || skin === 'cape') {
    px(ctx, 1, -21 + bounce, 12, 3, P.red);
    px(ctx, 3, -21 + bounce, 8, 1, '#fca5a5');
    // Jingle gold bell
    px(ctx, 9, -19 + bounce, 4, 4, P.outline);
    px(ctx, 10, -18 + bounce, 2, 2, P.gold);
    px(ctx, 10, -18 + bounce, 1, 1, P.white);
  }

  // Big adorable round head (3/4 profile so face + M-mark + olive eye shine!)
  const hx = 1;
  const hy = -35 + bounce;
  drawOutlinedRect(ctx, hx, hy, 18, 14, P.bright);
  // Fluffy cheek tufts
  px(ctx, hx - 2, hy + 7, 3, 5, P.outline);
  px(ctx, hx - 1, hy + 7, 3, 4, P.peach);
  px(ctx, hx + 17, hy + 8, 2, 4, P.outline);
  px(ctx, hx + 16, hy + 8, 2, 3, P.creamSh);
  // Top highlight
  px(ctx, hx + 2, hy, 13, 2, P.peach);

  // Pointed fluffy ears with soft pink inner ear & white ear tufts
  const earTilt = pose === 'jump' ? -1 : 0;
  // Back ear
  drawOutlinedRect(ctx, hx + 10, hy - 5 + earTilt, 5, 5, P.dark);
  px(ctx, hx + 12, hy - 4 + earTilt, 2, 3, P.pinkSoft);
  // Front ear
  drawOutlinedRect(ctx, hx + 2, hy - 6 + earTilt, 6, 6, P.bright);
  px(ctx, hx + 4, hy - 4 + earTilt, 3, 4, P.pinkSoft);
  px(ctx, hx + 5, hy - 3 + earTilt, 1, 2, P.cream); // cute white ear tuft!

  // Signature forehead caramel "M" tabby mark
  px(ctx, hx + 7, hy + 1, 2, 3, P.stripe);
  px(ctx, hx + 10, hy + 0, 2, 4, P.stripe);
  px(ctx, hx + 13, hy + 1, 2, 3, P.stripe);
  // Cheek tabby lines
  px(ctx, hx + 2, hy + 7, 4, 1, P.stripe);
  px(ctx, hx + 2, hy + 9, 3, 1, P.stripe);

  // Small cream-white muzzle & chin ONLY (faithful to real cat!)
  px(ctx, hx + 10, hy + 9, 9, 5, P.cream);
  px(ctx, hx + 11, hy + 13, 7, 1, P.creamSh);
  // Tiny coral-pink nose
  px(ctx, hx + 17, hy + 9, 3, 2, P.pink);
  px(ctx, hx + 18, hy + 9, 1, 1, '#fecdd3');
  // Cute smile dot
  px(ctx, hx + 16, hy + 11, 2, 1, P.outline);
  // Tiny 1px white whiskers
  px(ctx, hx + 19, hy + 10, 3, 1, P.white);
  px(ctx, hx + 19, hy + 12, 2, 1, P.white);

  // Big glossy olive-green eye (blinks periodically!)
  if (blink) {
    px(ctx, hx + 10, hy + 6, 5, 2, P.outline);
    px(ctx, hx + 6, hy + 6, 2, 2, P.outline);
  } else {
    // Far eye edge (gives cute 3/4 depth)
    px(ctx, hx + 15, hy + 4, 3, 5, P.outline);
    px(ctx, hx + 15, hy + 5, 2, 3, P.eye);
    px(ctx, hx + 16, hy + 5, 1, 2, P.pupil);
    // Main big olive-green eye
    px(ctx, hx + 8, hy + 4, 6, 6, P.outline);
    px(ctx, hx + 9, hy + 5, 4, 4, P.eye);
    px(ctx, hx + 9, hy + 8, 4, 1, P.eyeDark);
    px(ctx, hx + 10, hy + 5, 2, 3, P.pupil);
    px(ctx, hx + 9, hy + 5, 1, 1, P.white); // bright sparkle catchlight!
  }

  // Hurt dizzy stars
  if (pose === 'hurt') {
    const a = animT * 10;
    px(ctx, hx + 4 + Math.cos(a) * 6, hy - 9 + Math.sin(a) * 2, 3, 3, P.gold);
    px(ctx, hx + 10 + Math.cos(a + Math.PI) * 6, hy - 9 + Math.sin(a + Math.PI) * 2, 3, 3, '#38bdf8');
  }

  // Protective bubble shield (semi-transparent so cat is ALWAYS clearly visible!)
  if (shield) {
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.78 + Math.sin(animT * 12) * 0.18;
    ctx.strokeRect(-18, -42 + bounce, 42, 42);
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-18, -42 + bounce, 42, 42);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

/**
 * Draw crisp square pixel portrait of the ginger cat for Title & HUD buttons.
 */
export function drawCatPortrait(ctx, size, time = 0, skin = 'collar') {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  // Sunny sky-to-amber pixel backdrop
  const s = size / 32;
  ctx.scale(s, s);
  px(ctx, 0, 0, 32, 18, '#38bdf8');
  px(ctx, 0, 18, 32, 8, '#7dd3fc');
  px(ctx, 0, 26, 32, 6, '#fde68a');
  px(ctx, 24, 4, 4, 4, '#fef08a');

  const blink = (time % 3.6) > 3.45;
  const bob = Math.sin(time * 3) > 0.5 ? 1 : 0;

  // Shoulders & fluffy ruff
  drawOutlinedRect(ctx, 6, 24 + bob, 20, 9, P.bright);
  px(ctx, 8, 24 + bob, 16, 4, P.creamSh);
  px(ctx, 11, 25 + bob, 10, 4, P.cream);

  if (skin === 'collar' || skin === 'cape') {
    px(ctx, 8, 25 + bob, 16, 3, P.red);
    px(ctx, 14, 26 + bob, 4, 4, P.outline);
    px(ctx, 15, 27 + bob, 2, 2, P.gold);
  } else if (skin === 'apron') {
    px(ctx, 10, 26 + bob, 12, 6, P.white);
    px(ctx, 10, 28 + bob, 12, 1, P.sevenGreen);
    px(ctx, 10, 29 + bob, 12, 1, P.sevenOrange);
    px(ctx, 10, 30 + bob, 12, 1, P.sevenRed);
  }

  // Ears
  drawOutlinedRect(ctx, 5, 4 + bob, 7, 8, P.bright);
  px(ctx, 7, 6 + bob, 4, 5, P.pinkSoft);
  px(ctx, 8, 7 + bob, 2, 2, P.cream);
  drawOutlinedRect(ctx, 20, 4 + bob, 7, 8, P.bright);
  px(ctx, 21, 6 + bob, 4, 5, P.pinkSoft);
  px(ctx, 22, 7 + bob, 2, 2, P.cream);

  // Big round head
  drawOutlinedRect(ctx, 5, 9 + bob, 22, 16, P.bright);
  px(ctx, 3, 16 + bob, 3, 6, P.outline);
  px(ctx, 4, 16 + bob, 3, 5, P.peach);
  px(ctx, 26, 16 + bob, 3, 6, P.outline);
  px(ctx, 25, 16 + bob, 3, 5, P.peach);
  px(ctx, 8, 9 + bob, 16, 2, P.peach);

  // Forehead M-mark
  px(ctx, 11, 10 + bob, 2, 4, P.stripe);
  px(ctx, 15, 9 + bob, 2, 5, P.stripe);
  px(ctx, 19, 10 + bob, 2, 4, P.stripe);
  // Cheek stripes
  px(ctx, 6, 17 + bob, 3, 1, P.stripe);
  px(ctx, 6, 19 + bob, 3, 1, P.stripe);
  px(ctx, 23, 17 + bob, 3, 1, P.stripe);
  px(ctx, 23, 19 + bob, 3, 1, P.stripe);

  // Eyes (olive-green!)
  if (blink) {
    px(ctx, 9, 16 + bob, 5, 2, P.outline);
    px(ctx, 18, 16 + bob, 5, 2, P.outline);
  } else {
    px(ctx, 9, 14 + bob, 5, 6, P.outline);
    px(ctx, 10, 15 + bob, 3, 4, P.eye);
    px(ctx, 10, 18 + bob, 3, 1, P.eyeDark);
    px(ctx, 11, 15 + bob, 1, 3, P.pupil);
    px(ctx, 10, 15 + bob, 1, 1, P.white);

    px(ctx, 18, 14 + bob, 5, 6, P.outline);
    px(ctx, 19, 15 + bob, 3, 4, P.eye);
    px(ctx, 19, 18 + bob, 3, 1, P.eyeDark);
    px(ctx, 20, 15 + bob, 1, 3, P.pupil);
    px(ctx, 19, 15 + bob, 1, 1, P.white);
  }

  // Cream muzzle, coral-pink nose, smile & whiskers
  px(ctx, 10, 19 + bob, 12, 6, P.cream);
  px(ctx, 14, 19 + bob, 4, 2, P.pink);
  px(ctx, 15, 19 + bob, 1, 1, '#fecdd3');
  px(ctx, 15, 21 + bob, 2, 1, P.outline);
  px(ctx, 13, 22 + bob, 2, 1, P.outline);
  px(ctx, 17, 22 + bob, 2, 1, P.outline);
  px(ctx, 5, 20 + bob, 5, 1, P.white);
  px(ctx, 5, 22 + bob, 4, 1, P.white);
  px(ctx, 22, 20 + bob, 5, 1, P.white);
  px(ctx, 23, 22 + bob, 4, 1, P.white);

  ctx.restore();
}

/**
 * Angry strobe-light Roomba robot chaser!
 */
export function drawRoombaChaser(ctx, x, footY, animT) {
  const bob = Math.round(Math.sin(animT * 14) * 1);
  // Siren flash
  const sirenCol = Math.sin(animT * 16) > 0 ? '#ff1744' : '#38bdf8';
  px(ctx, x - 4, footY - 22 + bob, 8, 6, P.outline);
  px(ctx, x - 3, footY - 21 + bob, 6, 4, sirenCol);
  px(ctx, x - 1, footY - 21 + bob, 2, 2, '#ffffff');
  // Body
  drawOutlinedRect(ctx, x - 18, footY - 14 + bob, 36, 12, '#312e81');
  px(ctx, x - 16, footY - 14 + bob, 32, 3, '#4f46e5');
  // Red bumper
  px(ctx, x + 13, footY - 10 + bob, 6, 6, '#ef4444');
  // Angry eyes
  px(ctx, x + 4, footY - 11 + bob, 5, 2, '#ff0033');
  px(ctx, x + 6, footY - 9 + bob, 3, 2, '#ff0033');
  // Spinning yellow brushes
  const bw = Math.sin(animT * 28) > 0 ? 7 : 4;
  px(ctx, x - 14, footY - 3, bw, 3, '#facc15');
  px(ctx, x + 10, footY - 3, bw, 3, '#facc15');
}

export function drawCone(ctx, x, footY) {
  drawOutlinedRect(ctx, x - 9, footY - 4, 18, 4, '#ea580c');
  drawOutlinedRect(ctx, x - 6, footY - 12, 12, 8, '#f97316');
  px(ctx, x - 5, footY - 11, 10, 3, '#ffffff');
  drawOutlinedRect(ctx, x - 3, footY - 19, 6, 7, '#f97316');
  px(ctx, x - 2, footY - 18, 2, 5, '#fdba74');
}

export function drawOverheadBarrier(ctx, x, footY, topY = 0) {
  // Support poles (far back & visual cue)
  px(ctx, x - 2, topY, 4, footY - 32 - topY, '#475569');
  // Main striped barrier beam (bottom sits 28px above ground -> MUST SLIDE!)
  const beamY = footY - 48;
  drawOutlinedRect(ctx, x - 22, beamY, 44, 20, '#facc15');
  for (let i = -18; i < 18; i += 10) {
    px(ctx, x + i, beamY + 1, 5, 18, '#1e293b');
  }
  px(ctx, x - 20, beamY - 2, 40, 2, '#ef4444');
  // Blinking warning lamp
  const lamp = Math.floor(performance.now() / 220) % 2 === 0 ? '#ef4444' : '#fbbf24';
  px(ctx, x - 3, beamY - 7, 6, 5, P.outline);
  px(ctx, x - 2, beamY - 6, 4, 3, lamp);
  // Subtle down-arrow sign cue ("slide under")
  px(ctx, x - 1, footY - 22, 2, 6, '#facc15');
  px(ctx, x - 3, footY - 16, 6, 2, '#facc15');
  px(ctx, x - 2, footY - 14, 4, 2, '#facc15');
}

export function drawVan(ctx, x, footY, w = 86, h = 44) {
  const y = footY - h;
  // Wheels
  drawOutlinedRect(ctx, x + 10, footY - 10, 12, 10, '#1e293b');
  px(ctx, x + 13, footY - 7, 6, 4, '#94a3b8');
  drawOutlinedRect(ctx, x + w - 24, footY - 10, 12, 10, '#1e293b');
  px(ctx, x + w - 21, footY - 7, 6, 4, '#94a3b8');
  // Body (runnable flat roof!)
  drawOutlinedRect(ctx, x, y, w, h - 6, '#2563eb');
  px(ctx, x + 2, y, w - 4, 4, '#93c5fd'); // clear bright roof landing strip!
  // 711-inspired pixel stripe
  px(ctx, x, y + 18, w, 3, '#22c55e');
  px(ctx, x, y + 21, w, 3, '#f97316');
  px(ctx, x, y + 24, w, 2, '#ef4444');
  // Windshield & headlight
  drawOutlinedRect(ctx, x + 4, y + 6, 18, 10, '#bae6fd');
  px(ctx, x + 6, y + 7, 4, 8, '#f0f9ff');
  px(ctx, x - 1, y + h - 18, 4, 6, '#fef08a');
}

export function drawMilkPuddle(ctx, x, footY, animT) {
  const pulse = Math.sin(animT * 5) * 1;
  px(ctx, x - 18, footY - 3, 36 + pulse, 4, '#cbd5e1');
  px(ctx, x - 16, footY - 4, 32 + pulse, 4, '#f8fafc');
  px(ctx, x - 10, footY - 5, 16, 2, '#ffffff');
  // Tiny droplet highlights
  px(ctx, x - 20, footY - 1, 3, 2, '#f8fafc');
  px(ctx, x + 19, footY - 2, 3, 2, '#f8fafc');
}

export function drawSpringPad(ctx, x, footY, animT) {
  const h = Math.sin(animT * 8) > 0.6 ? 12 : 9;
  drawOutlinedRect(ctx, x - 13, footY - 3, 26, 3, '#1e3a8a');
  px(ctx, x - 6, footY - h + 2, 12, h - 4, '#94a3b8');
  drawOutlinedRect(ctx, x - 12, footY - h, 24, 5, '#38bdf8');
  px(ctx, x - 10, footY - h + 1, 20, 2, '#e0f2fe');
}

export function drawBoostPad(ctx, x, footY, animT) {
  drawOutlinedRect(ctx, x - 16, footY - 3, 32, 4, '#14532d');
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
  const w = Math.max(4, Math.round(12 * spin));
  const bob = Math.round(Math.sin(animT * 6 + x * 0.08) * 2);
  drawOutlinedRect(ctx, x - w / 2, y - 4 + bob, w, 8, '#facc15');
  px(ctx, x - w / 2 + 1, y - 3 + bob, Math.max(1, w - 2), 2, '#fef9c3');
  px(ctx, x - w / 2 + 1, y + 2 + bob, Math.max(1, w - 2), 2, '#ca8a04');
}

export function drawLetterBadge(ctx, x, y, letter, animT) {
  const bob = Math.round(Math.sin(animT * 6) * 3);
  drawOutlinedRect(ctx, x - 9, y - 9 + bob, 18, 18, '#facc15');
  px(ctx, x - 7, y - 7 + bob, 14, 14, '#fef08a');
  px(ctx, x - 6, y - 6 + bob, 12, 12, '#f59e0b');
  ctx.fillStyle = '#2b1810';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, Math.round(x), Math.round(y + bob + 1));
}

export function drawPowerup(ctx, x, y, kind, animT) {
  const bob = Math.round(Math.sin(animT * 5) * 3);
  const bg = kind === 'magnet' ? '#ec4899' : kind === 'shield' ? '#38bdf8' : '#22c55e';
  drawOutlinedRect(ctx, x - 8, y - 8 + bob, 16, 16, bg);
  px(ctx, x - 6, y - 6 + bob, 12, 2, 'rgba(255,255,255,0.65)');
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyph = kind === 'magnet' ? 'U' : kind === 'shield' ? 'O' : 'B';
  ctx.fillText(glyph, Math.round(x), Math.round(y + bob + 1));
}
