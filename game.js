import {
  drawGingerCat,
  drawCatPortrait,
  drawRoombaChaser,
  drawCone,
  drawOverheadBarrier,
  drawVan,
  drawMilkPuddle,
  drawSpringPad,
  drawBoostPad,
  drawGoldBar,
  drawLetterBadge,
  drawPowerup,
} from './sprites.js';
import { sound } from './audio.js';

const W = 480;
const H = 270;
const GROUND_Y = 216;
const CAT_X = 118;

const BIOMES = [
  {
    name: '阳光小镇',
    skyTop: '#0ea5e9',
    skyBot: '#bae6fd',
    sunCol: '#fef08a',
    cloudCol: '#ffffff',
    hill1: '#4ade80',
    hill2: '#22c55e',
    bldg1: '#fde68a',
    bldg2: '#fca5a5',
    bldg3: '#bfdbfe',
    winCol: '#38bdf8',
    ground: '#475569',
    sidewalk: '#e2e8f0',
    grass: '#22c55e',
    stars: false,
    neon: false,
  },
  {
    name: '海滨大道',
    skyTop: '#0284c7',
    skyBot: '#fef3c7',
    sunCol: '#fde68a',
    cloudCol: '#fffbeb',
    hill1: '#06b6d4',
    hill2: '#0284c7',
    bldg1: '#fef08a',
    bldg2: '#a7f3d0',
    bldg3: '#fed7aa',
    winCol: '#e0f2fe',
    ground: '#64748b',
    sidewalk: '#fef3c7',
    grass: '#14b8a6',
    stars: false,
    neon: false,
    beach: true,
  },
  {
    name: '暮光小镇',
    skyTop: '#4338ca',
    skyBot: '#fb923c',
    sunCol: '#fde047',
    cloudCol: '#fed7aa',
    hill1: '#7e22ce',
    hill2: '#9d174d',
    bldg1: '#4c1d95',
    bldg2: '#831843',
    bldg3: '#7c2d12',
    winCol: '#fde047',
    ground: '#334155',
    sidewalk: '#fdba74',
    grass: '#15803d',
    stars: true,
    neon: false,
  },
  {
    name: '霓虹夜市',
    skyTop: '#0f172a',
    skyBot: '#581c87',
    sunCol: '#f1f5f9',
    cloudCol: '#6366f1',
    hill1: '#1e1b4b',
    hill2: '#312e81',
    bldg1: '#1e293b',
    bldg2: '#312e81',
    bldg3: '#3b0764',
    winCol: '#f472b6',
    ground: '#1e293b',
    sidewalk: '#475569',
    grass: '#0f766e',
    stars: true,
    neon: true,
  },
];

const BIOME_DIST = 180;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const titlePortrait = document.getElementById('title-portrait');
const titlePCtx = titlePortrait.getContext('2d');
titlePCtx.imageSmoothingEnabled = false;

const hudAvatar = document.getElementById('hud-avatar');
const hudACtx = hudAvatar.getContext('2d');
hudACtx.imageSmoothingEnabled = false;

// UI refs
const elHud = document.getElementById('hud');
const elTouch = document.getElementById('touch-bar');
const elTitle = document.getElementById('screen-title');
const elPause = document.getElementById('screen-pause');
const elOver = document.getElementById('screen-over');
const elBest = document.getElementById('title-best');
const elBiome = document.getElementById('hud-biome');
const elFeverFill = document.getElementById('fever-fill');
const elFeverText = document.getElementById('fever-text');
const elDist = document.getElementById('hud-dist');
const elGold = document.getElementById('hud-gold');
const elScore = document.getElementById('hud-score');
const elBoardCount = document.getElementById('board-count');
const elBtnFever = document.getElementById('btn-fever');
const elBuffRow = document.getElementById('buff-row');

let highScore = parseInt(localStorage.getItem('pixel711_best_score') || '0', 10);
let bestDist = parseInt(localStorage.getItem('pixel711_best_dist') || '0', 10);
let skin = localStorage.getItem('pixel711_skin') || 'collar';

// Game state
let state = 'TITLE'; // 'TITLE' | 'PLAYING' | 'PAUSED' | 'OVER'
let globalTime = 0;
let scrollX = 0;
let distance = 0;
let gold = 0;
let score = 0;
let speed = 175;
let energy = 0;
let feverTimer = 0;
let boostTimer = 0;
let magnetTimer = 0;
let milkTimer = 0;
let boardCount = 1;
let boardTimer = 0;
let hasShield = false;
let hurtTimer = 0;
let shakeTimer = 0;
let letters = { T: false, O: false, M: false };
let lastBiomeIdx = 0;
let meowBubble = 0;
let spawnTimer = 0.8;
let goldArcTimer = 1.2;
let powerupTimer = 8.0;
let letterTimer = 10.0;

// Cat physics
const cat = {
  y: 0, // height above GROUND_Y (positive = up)
  vy: 0,
  groundY: 0,
  jumpsLeft: 2,
  coyote: 0,
  jumpBuffer: 0,
  sliding: false,
  slideTimer: 0,
  hurtFlash: 0,
};

// Chaser
const chaser = { x: 46, targetX: 46 };

// World entities
let entities = [];
let particles = [];
let popups = [];

// Stars cache
const stars = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 73) % W,
  y: 12 + ((i * 37) % 108),
  s: i % 5 === 0 ? 2 : 1,
}));

// Buildings cache (spaced evenly so zero buildings overlap & every 711 sign is crisp!)
const BUILDING_PITCH = 64;
const buildings = Array.from({ length: 10 }, (_, i) => ({
  x: i * BUILDING_PITCH,
  w: 38 + (i % 3) * 8,
  h: 48 + ((i * 19) % 48),
  kind: i % 4, // 0: 711-style mini shop!
  tone: i % 3,
}));

function updateBestUI() {
  elBest.textContent = `最高分 ${highScore.toLocaleString()} · 最远 ${bestDist}m`;
}
updateBestUI();

function setSkinUI(nextSkin) {
  skin = nextSkin;
  localStorage.setItem('pixel711_skin', skin);
  document.querySelectorAll('.skin-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.skin === skin);
  });
}
setSkinUI(skin);

function spawnParticles(x, y, color, count = 6, spread = 70, up = 60) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * spread - speed * 0.2,
      vy: -Math.random() * up - 15,
      size: Math.random() > 0.5 ? 3 : 2,
      color,
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.6,
    });
  }
}

function addPopup(x, y, text, color = '#facc15') {
  // Stagger vertically if another popup is close so labels never stack on top of each other
  let py = y;
  for (const pp of popups) {
    if (Math.abs(pp.x - x) < 58 && Math.abs(pp.y - py) < 14) {
      py = Math.min(py, pp.y - 14);
    }
  }
  popups.push({ x, y: Math.max(40, py), text, color, life: 0.9 });
}

function triggerMeow() {
  meowBubble = 1.1;
  sound.meow();
}

function startRun() {
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
  sound.init();
  sound.startBgm();
  state = 'PLAYING';
  distance = 0;
  gold = 0;
  score = 0;
  speed = 178;
  energy = 0;
  feverTimer = 0;
  boostTimer = 0;
  magnetTimer = 0;
  milkTimer = 0;
  boardCount = 1;
  boardTimer = 0;
  hasShield = false;
  hurtTimer = 0;
  shakeTimer = 0;
  letters = { T: false, O: false, M: false };
  lastBiomeIdx = 0;
  spawnTimer = 0.85;
  goldArcTimer = 0.6;
  powerupTimer = 7.5;
  letterTimer = 9.0;
  entities = [];
  particles = [];
  popups = [];
  cat.y = 0;
  cat.vy = 0;
  cat.groundY = 0;
  cat.jumpsLeft = 2;
  cat.coyote = 0.1;
  cat.jumpBuffer = 0;
  cat.sliding = false;
  cat.slideTimer = 0;
  cat.hurtFlash = 0;
  chaser.x = 42;
  chaser.targetX = 42;

  elTitle.classList.add('hidden');
  elPause.classList.add('hidden');
  elOver.classList.add('hidden');
  elHud.classList.remove('hidden');
  elTouch.classList.remove('hidden');
  updateHud();
}

function togglePause() {
  if (state === 'PLAYING') {
    state = 'PAUSED';
    elPause.classList.remove('hidden');
    sound.stopBgm();
  } else if (state === 'PAUSED') {
    state = 'PLAYING';
    elPause.classList.add('hidden');
    sound.startBgm();
  }
}

function gameOver() {
  state = 'OVER';
  sound.stopBgm();
  sound.hurt();
  hurtTimer = 0.6;
  shakeTimer = 0.35;
  elHud.classList.add('hidden');
  elTouch.classList.add('hidden');
  elOver.classList.remove('hidden');

  const d = Math.floor(distance);
  const s = Math.floor(score);
  let rank = 'B';
  let title = '机灵小橘 · 热身中';
  if (s >= 15000 || d >= 800) { rank = 'SSS'; title = '像素猫神 · 传说诞生！'; }
  else if (s >= 9000 || d >= 520) { rank = 'SS'; title = '闪电大橘 · 金条大亨！'; }
  else if (s >= 4500 || d >= 300) { rank = 'S'; title = '超级飞毛腿！'; }
  else if (s >= 1800 || d >= 140) { rank = 'A'; title = '灵活大橘 · 表现超棒！'; }

  document.getElementById('over-rank').textContent = rank;
  document.getElementById('over-title').textContent = title;
  document.getElementById('over-dist').textContent = `${d}m`;
  document.getElementById('over-gold').textContent = `${gold}`;
  document.getElementById('over-score').textContent = s.toLocaleString();

  const isNew = s > highScore;
  document.getElementById('over-new').classList.toggle('hidden', !isNew);
  if (isNew) {
    highScore = s;
    bestDist = Math.max(bestDist, d);
    localStorage.setItem('pixel711_best_score', String(highScore));
    localStorage.setItem('pixel711_best_dist', String(bestDist));
    updateBestUI();
  }
}

function doJump() {
  if (state !== 'PLAYING') return;
  cat.jumpBuffer = 0.14;
}

function executeJump() {
  const onGround = cat.y <= cat.groundY + 0.5 || cat.coyote > 0;
  if (onGround) {
    cat.vy = 325;
    cat.jumpsLeft = 1;
    cat.coyote = 0;
    cat.sliding = false;
    cat.slideTimer = 0;
    cat.jumpBuffer = 0;
    sound.jump(false);
    spawnParticles(CAT_X, GROUND_Y - cat.y, '#fed7aa', 6, 65, 35);
    return true;
  }
  if (cat.jumpsLeft > 0) {
    cat.vy = 290;
    cat.jumpsLeft = 0;
    cat.sliding = false;
    cat.slideTimer = 0;
    cat.jumpBuffer = 0;
    sound.jump(true);
    spawnParticles(CAT_X, GROUND_Y - cat.y, '#fff7ed', 7, 80, 30);
    return true;
  }
  return false;
}

function doSlide() {
  if (state !== 'PLAYING') return;
  if (cat.y > cat.groundY + 4) {
    cat.vy = -520; // crisp fast-fall slam!
  }
  cat.sliding = true;
  cat.slideTimer = 0.62;
  sound.slide();
  spawnParticles(CAT_X - 8, GROUND_Y - cat.y, '#fde68a', 5, 60, 28);
}

function activateBoard() {
  if (state !== 'PLAYING') return;
  if (boardCount <= 0 || boardTimer > 0) return;
  boardCount--;
  boardTimer = 10;
  sound.powerup();
  addPopup(CAT_X, GROUND_Y - cat.y - 46, '滑板出击!', '#38bdf8');
  spawnParticles(CAT_X, GROUND_Y - cat.y, '#38bdf8', 10, 90, 50);
}

function activateFever() {
  if (state !== 'PLAYING') return;
  if (energy < 100 || feverTimer > 0) return;
  energy = 0;
  feverTimer = 6.5;
  sound.fever();
  addPopup(CAT_X + 10, GROUND_Y - cat.y - 54, 'FEVER 狂飙!', '#f472b6');
  spawnParticles(CAT_X, GROUND_Y - cat.y - 16, '#facc15', 16, 120, 90);
}

function absorbHit() {
  if (feverTimer > 0) return true;
  if (boardTimer > 0) {
    boardTimer = 0;
    cat.hurtFlash = 0.8;
    shakeTimer = 0.22;
    sound.powerup();
    addPopup(CAT_X, GROUND_Y - cat.y - 46, '滑板抵消!', '#38bdf8');
    spawnParticles(CAT_X, GROUND_Y - cat.y - 12, '#38bdf8', 12, 110, 80);
    chaser.targetX = 28;
    return true;
  }
  if (hasShield) {
    hasShield = false;
    cat.hurtFlash = 0.8;
    shakeTimer = 0.2;
    sound.powerup();
    addPopup(CAT_X, GROUND_Y - cat.y - 46, '护盾破裂!', '#67e8f9');
    spawnParticles(CAT_X, GROUND_Y - cat.y - 16, '#67e8f9', 12, 110, 80);
    return true;
  }
  return false;
}

function spawnWave() {
  const r = Math.random();
  const baseX = W + 40;
  if (r < 0.28) {
    // Traffic cone + inviting gold arc
    entities.push({ type: 'cone', x: baseX, w: 18, h: 19 });
    for (let i = -2; i <= 2; i++) {
      entities.push({ type: 'gold', x: baseX + i * 22, y: 24 + (2 - Math.abs(i)) * 16 });
    }
  } else if (r < 0.50) {
    // Overhead striped warning barrier (slide under!)
    entities.push({ type: 'barrier', x: baseX, w: 40 });
    for (let i = -1; i <= 1; i++) {
      entities.push({ type: 'gold', x: baseX + i * 22, y: 12 });
    }
  } else if (r < 0.72) {
    // Delivery van (jump on roof for bonus gold!)
    const vw = 86;
    entities.push({ type: 'van', x: baseX, w: vw, h: 44 });
    for (let i = 0; i < 4; i++) {
      entities.push({ type: 'gold', x: baseX + 14 + i * 20, y: 62 });
    }
  } else if (r < 0.84) {
    // Milk puddle hazard
    entities.push({ type: 'milk', x: baseX, w: 34 });
  } else if (r < 0.93) {
    // Spring trampoline + high sky gold arc!
    entities.push({ type: 'spring', x: baseX, w: 26 });
    for (let i = 1; i <= 6; i++) {
      entities.push({ type: 'gold', x: baseX + i * 26, y: 58 + Math.sin((i / 6) * Math.PI) * 58 });
    }
  } else {
    // Speed boost pad
    entities.push({ type: 'boost', x: baseX, w: 32 });
    for (let i = 1; i <= 5; i++) {
      entities.push({ type: 'gold', x: baseX + i * 24, y: 18 });
    }
  }
}

function getCatBox() {
  const h = cat.sliding ? 16 : 30;
  return {
    x1: CAT_X - 10,
    x2: CAT_X + 12,
    y1: cat.y,         // bottom height above GROUND_Y
    y2: cat.y + h,     // top height above GROUND_Y
  };
}

function update(dt) {
  globalTime += dt;

  // Always animate portraits
  drawCatPortrait(titlePCtx, 64, globalTime, skin);
  drawCatPortrait(hudACtx, 32, globalTime, skin);

  if (state === 'TITLE') {
    scrollX += 64 * dt;
    return;
  }
  if (state !== 'PLAYING') {
    if (hurtTimer > 0) hurtTimer = Math.max(0, hurtTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    return;
  }

  // Progression & active buffs
  const targetBaseSpeed = Math.min(315, 178 + distance * 0.24);
  const speedMul = (feverTimer > 0 ? 1.48 : 1) * (boostTimer > 0 ? 1.38 : 1) * (milkTimer > 0 ? 0.84 : 1);
  const curSpeed = targetBaseSpeed * speedMul;
  speed += (curSpeed - speed) * Math.min(1, dt * 6);

  scrollX += speed * dt;
  const distStep = (speed * dt) / 14;
  distance += distStep;
  score += distStep * (feverTimer > 0 ? 22 : 10);

  if (feverTimer > 0) {
    feverTimer = Math.max(0, feverTimer - dt);
    if (Math.random() < 0.65) {
      const cols = ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
      spawnParticles(CAT_X - 14, GROUND_Y - cat.y - 16, cols[Math.floor(Math.random() * cols.length)], 1, 25, 25);
    }
  }
  if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
  if (magnetTimer > 0) magnetTimer = Math.max(0, magnetTimer - dt);
  if (milkTimer > 0) milkTimer = Math.max(0, milkTimer - dt);
  if (boardTimer > 0) boardTimer = Math.max(0, boardTimer - dt);
  if (cat.hurtFlash > 0) cat.hurtFlash = Math.max(0, cat.hurtFlash - dt);
  if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
  if (meowBubble > 0) meowBubble = Math.max(0, meowBubble - dt);

  // Biome announcement
  const bi = Math.floor(distance / BIOME_DIST) % BIOMES.length;
  if (bi !== lastBiomeIdx) {
    lastBiomeIdx = bi;
    addPopup(W / 2, 76, `进入 ${BIOMES[bi].name}!`, '#fde68a');
  }

  // Slide timer
  if (cat.sliding) {
    cat.slideTimer -= dt;
    if (cat.y <= cat.groundY + 1 && Math.random() < 0.45) {
      spawnParticles(CAT_X - 12, GROUND_Y - cat.y, '#fed7aa', 1, 35, 18);
    }
    if (cat.slideTimer <= 0) cat.sliding = false;
  }

  // Support ground from delivery van roofs
  let supportY = 0;
  for (const e of entities) {
    if (e.type === 'van') {
      if (CAT_X + 10 > e.x && CAT_X - 8 < e.x + e.w && cat.y >= e.h - 10 && cat.vy <= 0) {
        supportY = Math.max(supportY, e.h);
      }
    }
  }
  cat.groundY = supportY;

  // Jump buffer & coyote time
  if (cat.jumpBuffer > 0) {
    cat.jumpBuffer -= dt;
    executeJump();
  }
  if (cat.y <= cat.groundY + 0.5 && cat.vy <= 0) {
    cat.coyote = 0.09;
    cat.jumpsLeft = 2;
  } else if (cat.coyote > 0) {
    cat.coyote -= dt;
  }

  // Vertical integration
  cat.vy -= 920 * dt;
  cat.y += cat.vy * dt;
  if (cat.y <= cat.groundY) {
    const landedHard = cat.vy < -180;
    cat.y = cat.groundY;
    cat.vy = 0;
    if (landedHard) {
      spawnParticles(CAT_X, GROUND_Y - cat.y, '#e2e8f0', 4, 55, 22);
    }
  }

  // Chaser follow
  chaser.targetX = feverTimer > 0 ? -45 : milkTimer > 0 ? 78 : 44;
  chaser.x += (chaser.targetX - chaser.x) * Math.min(1, dt * 3.5);

  // Spawning
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnWave();
    const gapScale = Math.max(0.55, 1 - distance * 0.0005);
    spawnTimer = (1.15 + Math.random() * 0.55) * gapScale;
  }

  goldArcTimer -= dt;
  if (goldArcTimer <= 0) {
    const count = 4;
    for (let i = 0; i < count; i++) {
      entities.push({ type: 'gold', x: W + 24 + i * 22, y: 18 });
    }
    goldArcTimer = 2.6 + Math.random() * 1.4;
  }

  powerupTimer -= dt;
  if (powerupTimer <= 0) {
    const kinds = ['magnet', 'shield', 'board'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    entities.push({ type: 'powerup', kind, x: W + 30, y: 38 });
    powerupTimer = 10 + Math.random() * 5;
  }

  letterTimer -= dt;
  if (letterTimer <= 0) {
    const missing = ['T', 'O', 'M'].filter((k) => !letters[k]);
    if (missing.length > 0) {
      const letter = missing[Math.floor(Math.random() * missing.length)];
      entities.push({ type: 'letter', letter, x: W + 30, y: 52 });
    }
    letterTimer = 11 + Math.random() * 5;
  }

  // Move entities & collisions
  const box = getCatBox();
  const magRange = magnetTimer > 0 || feverTimer > 0 ? 115 : 30;

  for (let i = entities.length - 1; i >= 0; i--) {
    const e = entities[i];
    e.x -= speed * dt;
    if (e.x < -120) {
      entities.splice(i, 1);
      continue;
    }

    if (e.type === 'gold') {
      const dx = CAT_X - e.x;
      const dy = (cat.y + 14) - e.y;
      const d = Math.hypot(dx, dy);
      if (d < magRange && d > 1) {
        const pull = (magnetTimer > 0 || feverTimer > 0 ? 420 : 120) * dt;
        e.x += (dx / d) * pull;
        e.y += (dy / d) * pull;
      }
      if (Math.hypot(CAT_X - e.x, (cat.y + 14) - e.y) < 18) {
        gold++;
        score += feverTimer > 0 ? 80 : 40;
        if (feverTimer <= 0) energy = Math.min(100, energy + 4);
        sound.coin();
        spawnParticles(e.x, GROUND_Y - e.y, '#facc15', 3, 45, 45);
        entities.splice(i, 1);
      }
      continue;
    }

    if (e.type === 'letter') {
      if (Math.hypot(CAT_X - e.x, (cat.y + 16) - e.y) < 22) {
        letters[e.letter] = true;
        sound.powerup();
        addPopup(e.x, GROUND_Y - e.y - 12, `收集 ${e.letter}!`, '#facc15');
        entities.splice(i, 1);
        if (letters.T && letters.O && letters.M) {
          letters = { T: false, O: false, M: false };
          gold += 200;
          score += 5000;
          energy = 100;
          activateFever();
          addPopup(W / 2, 96, 'JACKPOT +5000!', '#fde047');
        }
      }
      continue;
    }

    if (e.type === 'powerup') {
      if (Math.hypot(CAT_X - e.x, (cat.y + 16) - e.y) < 22) {
        sound.powerup();
        if (e.kind === 'magnet') {
          magnetTimer = 9;
          addPopup(e.x, GROUND_Y - e.y - 12, '磁铁吸金!', '#f472b6');
        } else if (e.kind === 'shield') {
          hasShield = true;
          addPopup(e.x, GROUND_Y - e.y - 12, '安全护盾!', '#38bdf8');
        } else {
          boardCount++;
          addPopup(e.x, GROUND_Y - e.y - 12, '滑板 +1!', '#4ade80');
        }
        entities.splice(i, 1);
      }
      continue;
    }

    if (e.type === 'spring') {
      if (Math.abs(CAT_X - e.x) < 18 && cat.y < 14 && cat.vy <= 0) {
        cat.vy = 470;
        cat.jumpsLeft = 1;
        sound.spring();
        addPopup(e.x, GROUND_Y - 34, '弹簧起飞!', '#38bdf8');
        spawnParticles(e.x, GROUND_Y - 10, '#38bdf8', 8, 90, 90);
      }
      continue;
    }

    if (e.type === 'boost') {
      if (Math.abs(CAT_X - e.x) < 20 && cat.y < 12) {
        boostTimer = 2.6;
        sound.boost();
        addPopup(e.x, GROUND_Y - 32, '极速冲刺!', '#4ade80');
        spawnParticles(e.x, GROUND_Y - 6, '#bef264', 8, 90, 50);
      }
      continue;
    }

    if (e.type === 'milk') {
      if (!e.hit && Math.abs(CAT_X - e.x) < 17 && cat.y < 6 && feverTimer <= 0) {
        e.hit = true;
        milkTimer = 2.2;
        sound.milk();
        addPopup(CAT_X, GROUND_Y - 36, '牛奶打滑!', '#f8fafc');
        spawnParticles(CAT_X, GROUND_Y - 2, '#ffffff', 9, 80, 60);
      }
      continue;
    }

    if (cat.hurtFlash > 0) continue;

    if (e.type === 'cone') {
      if (box.x2 > e.x - 7 && box.x1 < e.x + 7 && box.y1 < e.h - 4) {
        if (absorbHit()) {
          entities.splice(i, 1);
        } else {
          gameOver();
          return;
        }
      }
    } else if (e.type === 'barrier') {
      // Bottom of barrier beam is at height 28 above ground: standing (30) hits, sliding (16) clears!
      if (box.x2 > e.x - 19 && box.x1 < e.x + 19 && box.y2 > 26 && box.y1 < 50) {
        if (absorbHit()) {
          entities.splice(i, 1);
        } else {
          gameOver();
          return;
        }
      } else if (!e.rewarded && e.x < CAT_X - 24 && cat.sliding) {
        e.rewarded = true;
        energy = Math.min(100, energy + 14);
        score += 120;
        addPopup(CAT_X, GROUND_Y - 34, '极限滑铲 +120', '#fde047');
      }
    } else if (e.type === 'van') {
      // Front bumper collision only (if NOT on top of roof!)
      if (box.x2 > e.x + 4 && box.x1 < e.x + e.w - 4 && box.y1 < e.h - 12) {
        if (absorbHit()) {
          cat.vy = 280;
          cat.y = e.h + 2;
        } else {
          gameOver();
          return;
        }
      }
    }
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = popups.length - 1; i >= 0; i--) {
    const pp = popups[i];
    pp.y -= 28 * dt;
    pp.life -= dt;
    if (pp.life <= 0) popups.splice(i, 1);
  }

  updateHud();
}

function updateHud() {
  const biome = BIOMES[Math.floor(distance / BIOME_DIST) % BIOMES.length];
  elBiome.textContent = biome.name;
  elDist.textContent = `${Math.floor(distance)}m`;
  elGold.textContent = `${gold}`;
  elScore.textContent = Math.floor(score).toLocaleString();
  elBoardCount.textContent = `x${boardCount}`;

  const pct = feverTimer > 0 ? Math.round((feverTimer / 6.5) * 100) : Math.round(energy);
  elFeverFill.style.width = `${pct}%`;
  elFeverFill.classList.toggle('ready', energy >= 100 || feverTimer > 0);
  elFeverText.textContent = feverTimer > 0 ? `狂飙中 ${feverTimer.toFixed(1)}s` : energy >= 100 ? '按 E 狂飙!' : `猫薄荷 ${pct}%`;
  elBtnFever.classList.toggle('hidden', energy < 100 && feverTimer <= 0);

  ['T', 'O', 'M'].forEach((k) => {
    document.getElementById(`chip-${k.toLowerCase()}`).classList.toggle('got', !!letters[k]);
  });

  const buffs = [];
  if (hasShield) buffs.push('<span class="buff-pill" style="color:#67e8f9">护盾</span>');
  if (boardTimer > 0) buffs.push(`<span class="buff-pill" style="color:#38bdf8">滑板 ${boardTimer.toFixed(0)}s</span>`);
  if (magnetTimer > 0) buffs.push(`<span class="buff-pill" style="color:#f472b6">磁铁 ${magnetTimer.toFixed(0)}s</span>`);
  if (boostTimer > 0) buffs.push(`<span class="buff-pill" style="color:#bef264">加速</span>`);
  if (milkTimer > 0) buffs.push(`<span class="buff-pill" style="color:#fff">打滑!</span>`);
  elBuffRow.innerHTML = buffs.join('');
}

function drawBackground(biome) {
  // Sky gradient bands (crisp pixel stripes!)
  const bands = 8;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    ctx.fillStyle = lerpHex(biome.skyTop, biome.skyBot, t);
    ctx.fillRect(0, Math.floor((i * GROUND_Y) / bands), W, Math.ceil(GROUND_Y / bands) + 1);
  }

  // Stars at dusk/night
  if (biome.stars) {
    ctx.fillStyle = '#fef9c3';
    for (const s of stars) {
      if (Math.sin(globalTime * 4 + s.x) > -0.3) {
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
      }
    }
  }

  // Sun / Moon disc
  const sx = 378, sy = 56;
  ctx.fillStyle = biome.sunCol;
  ctx.fillRect(sx - 16, sy - 12, 32, 24);
  ctx.fillRect(sx - 12, sy - 16, 24, 32);
  if (biome.neon) {
    // Crescent cutout
    ctx.fillStyle = biome.skyTop;
    ctx.fillRect(sx - 4, sy - 14, 18, 22);
  }

  // Drifting pixel clouds
  ctx.fillStyle = biome.cloudCol;
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 116 - scrollX * 0.12) % (W + 80) + (W + 80)) % (W + 80) - 40;
    const cy = 28 + (i % 3) * 20;
    ctx.fillRect(Math.round(cx), cy, 28, 8);
    ctx.fillRect(Math.round(cx + 6), cy - 5, 16, 5);
  }

  // Distant rolling pixel hills
  ctx.fillStyle = biome.hill1;
  for (let x = 0; x < W + 40; x += 40) {
    const ox = Math.floor(((x - scrollX * 0.22) % (W + 40) + (W + 40)) % (W + 40)) - 20;
    const hh = 28 + Math.round(Math.sin(x * 0.08) * 10);
    ctx.fillRect(ox, GROUND_Y - 38 - hh, 44, hh + 38);
  }

  // Midground pixel buildings + 711 corner store awning!
  const bSpan = buildings.length * BUILDING_PITCH;
  for (const b of buildings) {
    const bx = Math.floor(((b.x - scrollX * 0.48) % bSpan + bSpan) % bSpan) - 56;
    const by = GROUND_Y - 14 - b.h;
    const bCol = b.tone === 0 ? biome.bldg1 : b.tone === 1 ? biome.bldg2 : biome.bldg3;
    ctx.fillStyle = '#2b1810';
    ctx.fillRect(bx - 1, by - 1, b.w + 2, b.h + 1);
    ctx.fillStyle = bCol;
    ctx.fillRect(bx, by, b.w, b.h);

    if (b.kind === 0) {
      // Cute 711-inspired mini convenience store!
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(bx, by + b.h - 24, b.w, 4);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(bx, by + b.h - 20, b.w, 3);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx, by + b.h - 17, b.w, 2);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(bx + 4, by + b.h - 14, b.w - 8, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 6, by + b.h - 32, 16, 6);
      ctx.fillStyle = '#16a34a';
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('711', bx + 8, by + b.h - 27);
    } else {
      // Windows
      ctx.fillStyle = biome.winCol;
      for (let wy = by + 8; wy < GROUND_Y - 26; wy += 12) {
        for (let wx = bx + 6; wx < bx + b.w - 8; wx += 10) {
          ctx.fillRect(wx, wy, 6, 7);
        }
      }
      if (biome.neon) {
        ctx.fillStyle = b.tone === 0 ? '#22d3ee' : '#f472b6';
        ctx.fillRect(bx + 4, by + 3, b.w - 8, 3);
      }
    }
  }

  // Beach water shimmer strip
  if (biome.beach) {
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, GROUND_Y - 20, W, 6);
    ctx.fillStyle = '#e0f2fe';
    for (let x = 0; x < W; x += 28) {
      const wx = ((x - scrollX * 0.65) % W + W) % W;
      ctx.fillRect(Math.round(wx), GROUND_Y - 19, 10, 2);
    }
  }

  // Grass / hedge curb
  ctx.fillStyle = biome.grass;
  ctx.fillRect(0, GROUND_Y - 14, W, 6);
  // Sidewalk tiles
  ctx.fillStyle = biome.sidewalk;
  ctx.fillRect(0, GROUND_Y - 8, W, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 0; x < W + 24; x += 24) {
    const tx = Math.floor(((x - scrollX) % (W + 24) + (W + 24)) % (W + 24)) - 24;
    ctx.fillRect(tx, GROUND_Y - 8, 2, 8);
  }

  // Asphalt road
  ctx.fillStyle = biome.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  // Top highlight line
  ctx.fillStyle = biome.neon ? '#f472b6' : '#94a3b8';
  ctx.fillRect(0, GROUND_Y, W, 2);
  // Scrolling dashed lane stripes
  ctx.fillStyle = biome.neon ? '#38bdf8' : '#fde047';
  for (let x = 0; x < W + 40; x += 40) {
    const dx = Math.floor(((x - scrollX) % (W + 40) + (W + 40)) % (W + 40)) - 40;
    ctx.fillRect(dx, GROUND_Y + 22, 22, 4);
  }
}

function lerpHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * t);
  const g = Math.round(((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * t);
  const bl = Math.round((pa & 255) + ((pb & 255) - (pa & 255)) * t);
  return `rgb(${r},${g},${bl})`;
}

function render() {
  ctx.save();
  if (shakeTimer > 0) {
    ctx.translate(Math.round((Math.random() - 0.5) * 6), Math.round((Math.random() - 0.5) * 4));
  }

  const biome = BIOMES[Math.floor(distance / BIOME_DIST) % BIOMES.length];
  drawBackground(biome);

  // Entities
  for (const e of entities) {
    if (e.type === 'milk') drawMilkPuddle(ctx, e.x, GROUND_Y + 2, globalTime);
    else if (e.type === 'spring') drawSpringPad(ctx, e.x, GROUND_Y + 2, globalTime);
    else if (e.type === 'boost') drawBoostPad(ctx, e.x, GROUND_Y + 2, globalTime);
    else if (e.type === 'cone') drawCone(ctx, e.x, GROUND_Y + 2);
    else if (e.type === 'barrier') drawOverheadBarrier(ctx, e.x, GROUND_Y + 2, 0);
    else if (e.type === 'van') drawVan(ctx, e.x, GROUND_Y + 2, e.w, e.h);
    else if (e.type === 'gold') drawGoldBar(ctx, e.x, GROUND_Y - e.y, globalTime);
    else if (e.type === 'letter') drawLetterBadge(ctx, e.x, GROUND_Y - e.y, e.letter, globalTime);
    else if (e.type === 'powerup') drawPowerup(ctx, e.x, GROUND_Y - e.y, e.kind, globalTime);
  }

  // Contact shadow under cat
  const shadowScale = Math.max(0.35, 1 - cat.y / 160);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(Math.round(CAT_X - 15 * shadowScale), GROUND_Y + 1, Math.round(30 * shadowScale), 5);

  // Angry Roomba Chaser
  if (state === 'PLAYING' || state === 'OVER' || state === 'TITLE') {
    const cx = state === 'TITLE' ? 52 : chaser.x;
    if (cx > -24) drawRoombaChaser(ctx, cx, GROUND_Y + 2, globalTime);
  }

  // Hero ginger cat!
  const pose =
    state === 'OVER' ? 'hurt'
    : cat.sliding ? 'slide'
    : cat.y > cat.groundY + 2 ? (cat.vy >= 0 ? 'jump' : 'fall')
    : 'run';
  const blink = (globalTime % 3.8) > 3.65;
  drawGingerCat(ctx, CAT_X, GROUND_Y - cat.y + 2, {
    pose,
    animT: globalTime,
    skin,
    blink,
    fever: feverTimer > 0,
    hoverboard: boardTimer > 0,
    shield: hasShield,
    hurtFlash: cat.hurtFlash > 0,
  });

  // Meow speech bubble
  if (meowBubble > 0) {
    const bx = CAT_X + 18;
    const by = GROUND_Y - cat.y - 52;
    ctx.fillStyle = '#2b1810';
    ctx.fillRect(bx - 1, by - 1, 34, 16);
    ctx.fillStyle = '#fff7ed';
    ctx.fillRect(bx, by, 32, 14);
    ctx.fillStyle = '#2b1810';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('喵~', bx + 16, by + 10);
  }

  // Particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // Floating popups
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  for (const pp of popups) {
    ctx.globalAlpha = Math.min(1, pp.life * 2);
    ctx.fillStyle = '#2b1810';
    ctx.fillText(pp.text, Math.round(pp.x) + 1, Math.round(pp.y) + 1);
    ctx.fillStyle = pp.color;
    ctx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}

// Loop
let lastT = performance.now();
function loop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
  lastT = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Controls
window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (state === 'TITLE' && (e.code === 'Space' || e.code === 'Enter')) { startRun(); return; }
  if (state === 'OVER' && (e.code === 'Space' || e.code === 'Enter')) { startRun(); return; }
  if (e.code === 'KeyP' || e.code === 'Escape') { togglePause(); return; }
  if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') doJump();
  else if (e.code === 'KeyS' || e.code === 'ArrowDown') doSlide();
  else if (e.code === 'KeyB' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') activateBoard();
  else if (e.code === 'KeyE') activateFever();
  else if (e.code === 'KeyC') triggerMeow();
});

// Touch swipes on canvas
let touchStartY = null;
canvas.addEventListener('touchstart', (e) => {
  if (state !== 'PLAYING') return;
  touchStartY = e.touches[0].clientY;
}, { passive: true });
canvas.addEventListener('touchend', (e) => {
  if (state !== 'PLAYING' || touchStartY === null) return;
  const dy = e.changedTouches[0].clientY - touchStartY;
  touchStartY = null;
  if (dy > 26) doSlide();
  else doJump();
}, { passive: true });

// UI buttons
document.getElementById('btn-start').addEventListener('click', startRun);
document.getElementById('btn-resume').addEventListener('click', togglePause);
document.getElementById('btn-restart').addEventListener('click', startRun);
document.getElementById('btn-over-restart').addEventListener('click', startRun);
document.getElementById('btn-over-home').addEventListener('click', () => {
  state = 'TITLE';
  elOver.classList.add('hidden');
  elTitle.classList.remove('hidden');
});
document.getElementById('btn-pause').addEventListener('click', togglePause);
document.getElementById('btn-meow').addEventListener('click', triggerMeow);
document.getElementById('btn-jump').addEventListener('click', doJump);
document.getElementById('btn-slide').addEventListener('click', doSlide);
document.getElementById('btn-board').addEventListener('click', activateBoard);
document.getElementById('btn-fever').addEventListener('click', activateFever);

const syncSoundBtns = () => {
  const on = sound.enabled;
  document.getElementById('btn-title-sound').textContent = `♪ 声音: ${on ? '开' : '关'}`;
  document.getElementById('btn-sound').textContent = on ? '♪' : '✕';
};
document.getElementById('btn-title-sound').addEventListener('click', () => { sound.toggle(); syncSoundBtns(); });
document.getElementById('btn-sound').addEventListener('click', () => {
  const on = sound.toggle();
  syncSoundBtns();
  if (on && state === 'PLAYING') sound.startBgm();
});

document.querySelectorAll('.skin-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    setSkinUI(btn.dataset.skin);
    sound.meow();
  });
});
