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
  drawBestFlag,
  drawHeart,
} from './sprites.js';
import { sound } from './audio.js';

const W = 480;
const H = 270;
const GROUND_Y = 216;
const CAT_X = 132;

const BIOMES = [
  {
    name: '阳光小镇',
    skyTop: '#0284c7',
    skyBot: '#bae6fd',
    sunCol: '#fef08a',
    cloudCol: '#ffffff',
    hill1: '#4ade80',
    hill2: '#22c55e',
    bldg1: '#fde68a',
    bldg2: '#fecdd3',
    bldg3: '#bfdbfe',
    winCol: '#38bdf8',
    ground: '#475569',
    sidewalk: '#f1f5f9',
    grass: '#22c55e',
    treeLeaf: '#16a34a',
    treeHi: '#4ade80',
    ambient: '#fbcfe8',
    stars: false,
    neon: false,
  },
  {
    name: '海滨大道',
    skyTop: '#0369a1',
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
    treeLeaf: '#15803d',
    treeHi: '#4ade80',
    ambient: '#e0f2fe',
    stars: false,
    neon: false,
    beach: true,
  },
  {
    name: '暮光小镇',
    skyTop: '#312e81',
    skyBot: '#fb923c',
    sunCol: '#fde047',
    cloudCol: '#fed7aa',
    hill1: '#6b21a8',
    hill2: '#9d174d',
    bldg1: '#4c1d95',
    bldg2: '#831843',
    bldg3: '#7c2d12',
    winCol: '#fde047',
    ground: '#334155',
    sidewalk: '#fdba74',
    grass: '#15803d',
    treeLeaf: '#1e1b4b',
    treeHi: '#a855f7',
    ambient: '#fde047',
    stars: true,
    neon: false,
  },
  {
    name: '霓虹夜市',
    skyTop: '#0f172a',
    skyBot: '#581c87',
    sunCol: '#f1f5f9',
    cloudCol: '#4f46e5',
    hill1: '#1e1b4b',
    hill2: '#312e81',
    bldg1: '#1e293b',
    bldg2: '#312e81',
    bldg3: '#3b0764',
    winCol: '#f472b6',
    ground: '#1e293b',
    sidewalk: '#475569',
    grass: '#0f766e',
    treeLeaf: '#0f172a',
    treeHi: '#22d3ee',
    ambient: '#67e8f9',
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
let speed = 178;
let energy = 0;
let feverTimer = 0;
let boostTimer = 0;
let magnetTimer = 0;
let milkTimer = 0;       // 3.6s danger chase state when Roomba surges right behind your tail!
let milkWobble = 0;      // 0.85s visual dizzy wobble pose
let milkFlash = 0;       // brief white edge splash flash
let milkCaught = false;
let boardCount = 1;
let boardTimer = 0;
let hasShield = false;
let hurtTimer = 0;
let hitStop = 0;
let shakeTimer = 0;
let camY = 0;
let combo = 0;
let comboTimer = 0;
let beatBestFlag = false;
let nextMilestoneIdx = 0;
const MILESTONES = [100, 250, 500, 800, 1200, 1600, 2000];
let hearts = [];
let letters = { T: false, O: false, M: false };
let lastBiomeIdx = 0;
let meowBubble = 0;
let spawnTimer = 0.85;
let goldArcTimer = 1.2;
let powerupTimer = 7.5;
let letterTimer = 9.5;

// Cat physics + squash & stretch
const cat = {
  y: 0,
  vy: 0,
  groundY: 0,
  jumpsLeft: 2,
  coyote: 0,
  jumpBuffer: 0,
  sliding: false,
  slideTimer: 0,
  hurtFlash: 0,
  squashX: 1,
  squashY: 1,
};

// Angry Roomba Chaser
const chaser = { x: 46, targetX: 46 };

// World entities & ambient details
let entities = [];
let particles = [];
let popups = [];

const stars = Array.from({ length: 38 }, (_, i) => ({
  x: (i * 73) % W,
  y: 10 + ((i * 37) % 108),
  s: i % 5 === 0 ? 2 : 1,
}));

const ambientMotes = Array.from({ length: 14 }, (_, i) => ({
  x: (i * 41) % W,
  y: 26 + ((i * 29) % 160),
  vx: 18 + (i % 4) * 8,
  vy: 6 + (i % 3) * 5,
  s: i % 3 === 0 ? 2 : 1,
}));

const BUILDING_PITCH = 68;
const buildings = Array.from({ length: 9 }, (_, i) => ({
  x: i * BUILDING_PITCH,
  w: 40 + (i % 3) * 8,
  h: 50 + ((i * 19) % 44),
  kind: i % 4, // 0: detailed 711 mini store!
  tone: i % 3,
}));

const roadGrain = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 53) % W,
  y: GROUND_Y + 6 + ((i * 17) % 42),
  w: i % 4 === 0 ? 4 : 2,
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
  let py = y;
  for (const pp of popups) {
    if (Math.abs(pp.x - x) < 62 && Math.abs(pp.y - py) < 14) {
      py = Math.min(py, pp.y - 14);
    }
  }
  popups.push({ x, y: Math.max(40, py), text, color, life: 0.95 });
}

function triggerMeow() {
  meowBubble = 1.1;
  sound.meow();
  hearts.push({ x: CAT_X + 20, y: GROUND_Y - cat.y - 44, life: 0.9 });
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
  milkWobble = 0;
  milkFlash = 0;
  milkCaught = false;
  boardCount = 1;
  boardTimer = 0;
  hasShield = false;
  hurtTimer = 0;
  hitStop = 0;
  shakeTimer = 0;
  camY = 0;
  combo = 0;
  comboTimer = 0;
  beatBestFlag = false;
  nextMilestoneIdx = 0;
  hearts = [];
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
  cat.squashX = 1;
  cat.squashY = 1;
  chaser.x = 46;
  chaser.targetX = 46;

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

function gameOver(reason = 'crash') {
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
  let title = reason === 'caught' ? '被扫地机抓住了喵！' : '机灵小橘 · 热身中';
  if (reason !== 'caught') {
    if (s >= 15000 || d >= 800) { rank = 'SSS'; title = '像素猫神 · 传说诞生！'; }
    else if (s >= 9000 || d >= 520) { rank = 'SS'; title = '闪电大橘 · 金条大亨！'; }
    else if (s >= 4500 || d >= 300) { rank = 'S'; title = '超级飞毛腿！'; }
    else if (s >= 1800 || d >= 140) { rank = 'A'; title = '灵活大橘 · 表现超棒！'; }
  } else {
    rank = s >= 4500 ? 'S' : s >= 1800 ? 'A' : 'B';
  }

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
  // Milk penalty 0.88x keeps single-jump apex (~47.2px) > van height (44px) — challenging yet fair!
  const milkPenalty = milkTimer > 0 ? 0.88 : 1.0;
  const onGround = cat.y <= cat.groundY + 0.5 || cat.coyote > 0;
  if (onGround) {
    cat.vy = 335 * milkPenalty;
    cat.jumpsLeft = 1;
    cat.coyote = 0;
    cat.sliding = false;
    cat.slideTimer = 0;
    cat.jumpBuffer = 0;
    cat.squashX = 0.84;
    cat.squashY = 1.2;
    sound.jump(false);
    spawnParticles(CAT_X, GROUND_Y - cat.y, milkTimer > 0 ? '#ffffff' : '#fed7aa', 6, 65, 35);
    return true;
  }
  if (cat.jumpsLeft > 0) {
    cat.vy = 295 * milkPenalty;
    cat.jumpsLeft = 0;
    cat.sliding = false;
    cat.slideTimer = 0;
    cat.jumpBuffer = 0;
    cat.squashX = 0.86;
    cat.squashY = 1.18;
    sound.jump(true);
    spawnParticles(CAT_X, GROUND_Y - cat.y, '#fff7ed', 7, 80, 30);
    return true;
  }
  return false;
}

function doSlide() {
  if (state !== 'PLAYING') return;
  if (cat.y > cat.groundY + 4) {
    cat.vy = -520;
  }
  cat.sliding = true;
  cat.slideTimer = 0.62;
  cat.squashX = 1.18;
  cat.squashY = 0.86;
  sound.slide();
  spawnParticles(CAT_X - 8, GROUND_Y - cat.y, '#fde68a', 5, 60, 28);
}

function activateBoard() {
  if (state !== 'PLAYING') return;
  if (boardCount <= 0 || boardTimer > 0) return;
  boardCount--;
  boardTimer = 10;
  milkTimer = 0;
  milkWobble = 0;
  chaser.targetX = 36;
  sound.powerup();
  addPopup(CAT_X, GROUND_Y - cat.y - 54, '滑板出击!', '#38bdf8');
  spawnParticles(CAT_X, GROUND_Y - cat.y, '#38bdf8', 10, 90, 50);
}

function activateFever() {
  if (state !== 'PLAYING') return;
  if (energy < 100 || feverTimer > 0) return;
  energy = 0;
  feverTimer = 6.5;
  milkTimer = 0;
  milkWobble = 0;
  hitStop = 0.05;
  shakeTimer = 0.25;
  sound.fever();
  addPopup(CAT_X + 10, GROUND_Y - cat.y - 58, 'FEVER 狂飙!', '#f472b6');
  spawnParticles(CAT_X, GROUND_Y - cat.y - 16, '#facc15', 16, 120, 90);
}

function absorbHit() {
  if (feverTimer > 0) return true;
  if (boardTimer > 0) {
    boardTimer = 0;
    milkTimer = 0;
    milkWobble = 0;
    cat.hurtFlash = 0.85;
    hitStop = 0.055;
    shakeTimer = 0.24;
    sound.powerup();
    addPopup(CAT_X, GROUND_Y - cat.y - 52, '滑板抵消!', '#38bdf8');
    spawnParticles(CAT_X, GROUND_Y - cat.y - 12, '#38bdf8', 12, 110, 80);
    chaser.targetX = 32;
    return true;
  }
  if (hasShield) {
    hasShield = false;
    milkTimer = 0;
    milkWobble = 0;
    cat.hurtFlash = 0.85;
    hitStop = 0.055;
    shakeTimer = 0.22;
    sound.powerup();
    addPopup(CAT_X, GROUND_Y - cat.y - 52, '护盾破裂!', '#67e8f9');
    spawnParticles(CAT_X, GROUND_Y - cat.y - 16, '#67e8f9', 12, 110, 80);
    chaser.targetX = 36;
    return true;
  }
  return false;
}

function spawnWave() {
  const r = Math.random();
  const baseX = W + 44;
  if (r < 0.24) {
    entities.push({ type: 'cone', x: baseX, w: 20, h: 20 });
    for (let i = -2; i <= 2; i++) {
      entities.push({ type: 'gold', x: baseX + i * 22, y: 24 + (2 - Math.abs(i)) * 16 });
    }
  } else if (r < 0.44) {
    entities.push({ type: 'barrier', x: baseX, w: 44 });
    for (let i = -1; i <= 1; i++) {
      entities.push({ type: 'gold', x: baseX + i * 22, y: 12 });
    }
  } else if (r < 0.64) {
    const vw = 88;
    entities.push({ type: 'van', x: baseX, w: vw, h: 44 });
    for (let i = 0; i < 4; i++) {
      entities.push({ type: 'gold', x: baseX + 14 + i * 20, y: 62 });
    }
  } else if (r < 0.82) {
    // Milk puddle (now more frequent & meaningful: triggers Roomba chase danger!)
    entities.push({ type: 'milk', x: baseX, w: 42 });
    // Put a rewarding gold trail right AFTER jumping over the milk!
    for (let i = 0; i < 3; i++) {
      entities.push({ type: 'gold', x: baseX - 18 + i * 18, y: 42 });
    }
  } else if (r < 0.92) {
    entities.push({ type: 'spring', x: baseX, w: 28 });
    for (let i = 1; i <= 6; i++) {
      entities.push({ type: 'gold', x: baseX + i * 26, y: 58 + Math.sin((i / 6) * Math.PI) * 58 });
    }
  } else {
    entities.push({ type: 'boost', x: baseX, w: 34 });
    for (let i = 1; i <= 5; i++) {
      entities.push({ type: 'gold', x: baseX + i * 24, y: 18 });
    }
  }
}

// Forgiving inner hurtbox: grazing whiskers/ears never causes a cheap death!
function getCatBox() {
  const h = cat.sliding ? 16 : 30;
  return {
    x1: CAT_X - 8,
    x2: CAT_X + 10,
    y1: cat.y,
    y2: cat.y + h,
  };
}

function getComboMult() {
  if (combo >= 24) return 5;
  if (combo >= 16) return 4;
  if (combo >= 10) return 3;
  if (combo >= 5) return 2;
  return 1;
}

function rewardCleanDodge(label) {
  combo++;
  comboTimer = 2.6;
  const mul = getComboMult();
  const pts = 100 * mul;
  score += pts;
  energy = Math.min(100, energy + 14);
  sound.dodge();
  if (milkTimer > 0) {
    milkTimer = Math.max(0, milkTimer - 1.0);
    addPopup(CAT_X, GROUND_Y - cat.y - 54, `${label} 甩开追击!`, '#4ade80');
  } else {
    addPopup(CAT_X, GROUND_Y - cat.y - 42, `${label} +${pts}`, '#fde047');
  }
}

function update(dt) {
  globalTime += dt;

  drawCatPortrait(titlePCtx, 96, globalTime, skin);
  drawCatPortrait(hudACtx, 48, globalTime, skin);

  // Ambient drifting petals / fireflies
  for (const m of ambientMotes) {
    m.x -= m.vx * dt;
    m.y += Math.sin(globalTime * 2 + m.x * 0.05) * 14 * dt + m.vy * 0.18 * dt;
    if (m.x < -8) m.x = W + 8;
    if (m.y > GROUND_Y - 12) m.y = 24;
  }

  if (state === 'TITLE') {
    scrollX += 64 * dt;
    return;
  }
  if (state !== 'PLAYING') {
    if (hurtTimer > 0) hurtTimer = Math.max(0, hurtTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    return;
  }

  if (hitStop > 0) {
    hitStop = Math.max(0, hitStop - dt);
    return;
  }

  // Smooth squash & stretch + gentle vertical camera follow on spring leaps
  cat.squashX += (1 - cat.squashX) * Math.min(1, dt * 14);
  cat.squashY += (1 - cat.squashY) * Math.min(1, dt * 14);
  const targetCamY = cat.y > 52 ? Math.min(40, (cat.y - 52) * 0.52) : 0;
  camY += (targetCamY - camY) * Math.min(1, dt * 7);

  if (comboTimer > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0) combo = 0;
  }
  for (let i = hearts.length - 1; i >= 0; i--) {
    hearts[i].y -= 24 * dt;
    hearts[i].x += Math.sin(globalTime * 8 + i) * 14 * dt;
    hearts[i].life -= dt;
    if (hearts[i].life <= 0) hearts.splice(i, 1);
  }

  const targetBaseSpeed = Math.min(315, 178 + distance * 0.24);
  const speedMul = (feverTimer > 0 ? 1.48 : 1) * (boostTimer > 0 ? 1.38 : 1) * (milkWobble > 0 ? 0.72 : milkTimer > 0 ? 0.88 : 1);
  const curSpeed = targetBaseSpeed * speedMul;
  speed += (curSpeed - speed) * Math.min(1, dt * 6);

  scrollX += speed * dt;
  const distStep = (speed * dt) / 14;
  distance += distStep;
  score += distStep * (feverTimer > 0 ? 22 : 10);

  if (feverTimer > 0) {
    feverTimer = Math.max(0, feverTimer - dt);
    if (Math.random() < 0.7) {
      const cols = ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
      spawnParticles(CAT_X - 18, GROUND_Y - cat.y - 18, cols[Math.floor(Math.random() * cols.length)], 1, 25, 25);
    }
  }
  if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
  if (magnetTimer > 0) magnetTimer = Math.max(0, magnetTimer - dt);
  if (milkTimer > 0) {
    milkTimer = Math.max(0, milkTimer - dt);
    if (milkTimer === 0) {
      addPopup(CAT_X, GROUND_Y - cat.y - 52, '摆脱追击!', '#4ade80');
    }
  }
  if (milkWobble > 0) milkWobble = Math.max(0, milkWobble - dt);
  if (milkFlash > 0) milkFlash = Math.max(0, milkFlash - dt * 2.2);
  if (boardTimer > 0) boardTimer = Math.max(0, boardTimer - dt);
  if (cat.hurtFlash > 0) cat.hurtFlash = Math.max(0, cat.hurtFlash - dt);
  if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
  if (meowBubble > 0) meowBubble = Math.max(0, meowBubble - dt);

  // Distance milestone celebration!
  if (nextMilestoneIdx < MILESTONES.length && distance >= MILESTONES[nextMilestoneIdx]) {
    const ms = MILESTONES[nextMilestoneIdx++];
    score += ms * 2;
    sound.milestone();
    addPopup(W / 2, 68, `达成 ${ms}m! +${ms * 2}`, '#a3e635');
    spawnParticles(CAT_X, GROUND_Y - cat.y - 20, '#facc15', 10, 110, 80);
  }

  // Celebrate sprinting past your previous BEST distance flag!
  if (bestDist > 15 && !beatBestFlag && distance >= bestDist) {
    beatBestFlag = true;
    sound.fever();
    addPopup(W / 2, 74, '★ 突破最远纪录! ★', '#fde047');
    spawnParticles(CAT_X, GROUND_Y - cat.y - 24, '#facc15', 16, 130, 95);
    spawnParticles(CAT_X, GROUND_Y - cat.y - 24, '#ec4899', 10, 110, 85);
  }

  const bi = Math.floor(distance / BIOME_DIST) % BIOMES.length;
  if (bi !== lastBiomeIdx) {
    lastBiomeIdx = bi;
    addPopup(W / 2, 76, `进入 ${BIOMES[bi].name}!`, '#fde68a');
  }

  if (cat.sliding) {
    cat.slideTimer -= dt;
    if (cat.y <= cat.groundY + 1 && Math.random() < 0.5) {
      spawnParticles(CAT_X - 14, GROUND_Y - cat.y, '#fed7aa', 1, 40, 18);
    }
    if (cat.slideTimer <= 0) cat.sliding = false;
  }

  let supportY = 0;
  for (const e of entities) {
    if (e.type === 'van') {
      if (CAT_X + 12 > e.x && CAT_X - 10 < e.x + e.w && cat.y >= e.h - 10 && cat.vy <= 0) {
        supportY = Math.max(supportY, e.h);
      }
    }
  }
  cat.groundY = supportY;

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

  cat.vy -= 920 * dt;
  cat.y += cat.vy * dt;
  if (cat.y <= cat.groundY) {
    const landedHard = cat.vy < -180;
    cat.y = cat.groundY;
    cat.vy = 0;
    if (landedHard) {
      cat.squashX = 1.2;
      cat.squashY = 0.82;
      spawnParticles(CAT_X, GROUND_Y - cat.y, '#e2e8f0', 5, 60, 22);
    }
  }

  // Roomba chaser surges menacingly right behind your fluffy tail when slipping in milk!
  chaser.targetX = feverTimer > 0 ? -45 : milkTimer > 0 ? 86 : 44;
  chaser.x += (chaser.targetX - chaser.x) * Math.min(1, dt * (milkTimer > 0 ? 6.5 : 3.2));

  // Speed-aware wave spacing so high speeds never generate impossible walls!
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnWave();
    const minWorldGap = 235;
    const randExtra = Math.random() * 110;
    spawnTimer = (minWorldGap + randExtra) / Math.max(150, speed);
  }

  goldArcTimer -= dt;
  if (goldArcTimer <= 0) {
    for (let i = 0; i < 4; i++) {
      entities.push({ type: 'gold', x: W + 24 + i * 22, y: 20 });
    }
    goldArcTimer = 2.6 + Math.random() * 1.4;
  }

  powerupTimer -= dt;
  if (powerupTimer <= 0) {
    const kinds = ['magnet', 'shield', 'board'];
    entities.push({ type: 'powerup', kind: kinds[Math.floor(Math.random() * kinds.length)], x: W + 30, y: 40 });
    powerupTimer = 10 + Math.random() * 5;
  }

  letterTimer -= dt;
  if (letterTimer <= 0) {
    const missing = ['T', 'O', 'M'].filter((k) => !letters[k]);
    if (missing.length > 0) {
      entities.push({ type: 'letter', letter: missing[Math.floor(Math.random() * missing.length)], x: W + 30, y: 54 });
    }
    letterTimer = 11 + Math.random() * 5;
  }

  const box = getCatBox();
  const magRange = magnetTimer > 0 || feverTimer > 0 ? 120 : 32;

  for (let i = entities.length - 1; i >= 0; i--) {
    const e = entities[i];
    e.x -= speed * dt;
    if (e.x < -120) {
      entities.splice(i, 1);
      continue;
    }

    if (e.type === 'gold') {
      const dx = CAT_X - e.x;
      const dy = (cat.y + 18) - e.y;
      const d = Math.hypot(dx, dy);
      if (d < magRange && d > 1) {
        const pull = (magnetTimer > 0 || feverTimer > 0 ? 430 : 130) * dt;
        e.x += (dx / d) * pull;
        e.y += (dy / d) * pull;
      }
      if (Math.hypot(CAT_X - e.x, (cat.y + 18) - e.y) < 20) {
        gold++;
        combo++;
        comboTimer = 2.4;
        const mul = getComboMult();
        score += (feverTimer > 0 ? 80 : 40) * mul;
        if (feverTimer <= 0) energy = Math.min(100, energy + 4);
        sound.coin();
        const goldBox = elGold.parentElement;
        if (goldBox) { goldBox.classList.remove('bump'); void goldBox.offsetWidth; goldBox.classList.add('bump'); }
        spawnParticles(e.x, GROUND_Y - e.y, '#facc15', 3, 45, 45);
        entities.splice(i, 1);
      }
      continue;
    }

    if (e.type === 'letter') {
      if (Math.hypot(CAT_X - e.x, (cat.y + 18) - e.y) < 24) {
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
          addPopup(W / 2, 92, 'JACKPOT +5000!', '#fde047');
        }
      }
      continue;
    }

    if (e.type === 'powerup') {
      if (Math.hypot(CAT_X - e.x, (cat.y + 18) - e.y) < 24) {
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
      if (!e.triggered && Math.abs(CAT_X - e.x) < 19 && cat.y < 14 && cat.vy <= 0) {
        e.triggered = true;
        cat.vy = 475;
        cat.jumpsLeft = 1;
        cat.squashX = 0.78;
        cat.squashY = 1.28;
        hitStop = 0.032;
        sound.spring();
        addPopup(e.x, GROUND_Y - 36, '弹簧起飞!', '#38bdf8');
        spawnParticles(e.x, GROUND_Y - 10, '#38bdf8', 9, 90, 90);
      }
      continue;
    }

    if (e.type === 'boost') {
      if (!e.triggered && Math.abs(CAT_X - e.x) < 22 && cat.y < 12) {
        e.triggered = true;
        boostTimer = 2.6;
        milkTimer = 0; // rocket boost shakes off the Roomba!
        hitStop = 0.028;
        sound.boost();
        addPopup(e.x, GROUND_Y - 34, '极速冲刺!', '#4ade80');
        spawnParticles(e.x, GROUND_Y - 6, '#bef264', 9, 90, 50);
      }
      continue;
    }

    if (e.type === 'milk') {
      if (!e.hit && Math.abs(CAT_X - e.x) < 22 && cat.y < 8 && feverTimer <= 0) {
        e.hit = true;
        spawnParticles(CAT_X, GROUND_Y - 2, '#ffffff', 12, 95, 75);
        milkFlash = 0.8;
        shakeTimer = 0.2;
        sound.milk();

        if (milkTimer > 0) {
          // 2nd milk puddle while Roomba is right behind your tail -> CAUGHT!
          if (!absorbHit()) {
            milkCaught = true;
            gameOver('caught');
            return;
          }
        } else {
          // 1st milk puddle: real danger! Dizzy wobble + reduced jump + Roomba surges close!
          milkTimer = 3.8;
          milkWobble = 0.85;
          addPopup(CAT_X, GROUND_Y - 48, '打滑! 扫地机贴脸!', '#ff6b6b');
          addPopup(CAT_X, GROUND_Y - 32, '再踩牛奶会被抓!', '#fff7ed');
        }
      }
      continue;
    }

    if (cat.hurtFlash > 0) continue;

    if (e.type === 'cone') {
      if (box.x2 > e.x - 8 && box.x1 < e.x + 8 && box.y1 < e.h - 4) {
        if (absorbHit()) entities.splice(i, 1);
        else { gameOver(); return; }
      } else if (!e.rewarded && e.x < CAT_X - 18 && cat.y > 6 && cat.y < 54) {
        e.rewarded = true;
        rewardCleanDodge('极限飞跃');
      }
    } else if (e.type === 'barrier') {
      if (box.x2 > e.x - 21 && box.x1 < e.x + 21 && box.y2 > 28 && box.y1 < 52) {
        if (absorbHit()) entities.splice(i, 1);
        else { gameOver(); return; }
      } else if (!e.rewarded && e.x < CAT_X - 24 && cat.sliding) {
        e.rewarded = true;
        rewardCleanDodge('极限滑铲');
      }
    } else if (e.type === 'van') {
      if (box.x2 > e.x + 4 && box.x1 < e.x + e.w - 4 && box.y1 < e.h - 12) {
        if (absorbHit()) {
          cat.vy = 285;
          cat.y = e.h + 2;
        } else {
          gameOver();
          return;
        }
      } else if (!e.rewarded && CAT_X > e.x && CAT_X < e.x + e.w && Math.abs(cat.y - e.h) < 3) {
        e.rewarded = true;
        rewardCleanDodge('完美落顶');
      }
    }
  }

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
  const mul = getComboMult();
  if (mul > 1) buffs.push(`<span class="buff-pill combo">连击 ×${mul}</span>`);
  if (milkTimer > 0) buffs.push(`<span class="buff-pill" style="color:#ff6b6b;border-color:#ff6b6b">⚠ 危险 ${milkTimer.toFixed(1)}s</span>`);
  if (hasShield) buffs.push('<span class="buff-pill" style="color:#67e8f9">护盾</span>');
  if (boardTimer > 0) buffs.push(`<span class="buff-pill" style="color:#38bdf8">滑板 ${boardTimer.toFixed(0)}s</span>`);
  if (magnetTimer > 0) buffs.push(`<span class="buff-pill" style="color:#f472b6">磁铁 ${magnetTimer.toFixed(0)}s</span>`);
  if (boostTimer > 0) buffs.push(`<span class="buff-pill" style="color:#bef264">加速</span>`);
  elBuffRow.innerHTML = buffs.join('');
}

function drawTree(bx, by, biome) {
  if (biome.beach) {
    // Cute pixel palm tree
    ctx.fillStyle = '#92400e';
    ctx.fillRect(bx, by - 26, 4, 26);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(bx - 10, by - 29, 12, 4);
    ctx.fillRect(bx + 2, by - 29, 12, 4);
    ctx.fillRect(bx - 6, by - 33, 16, 4);
  } else {
    // Cozy round pixel tree
    ctx.fillStyle = '#78350f';
    ctx.fillRect(bx, by - 14, 5, 14);
    ctx.fillStyle = biome.treeLeaf;
    ctx.fillRect(bx - 7, by - 28, 19, 16);
    ctx.fillRect(bx - 5, by - 32, 15, 6);
    ctx.fillStyle = biome.treeHi;
    ctx.fillRect(bx - 4, by - 29, 11, 5);
  }
}

function drawLamp(lx, by, biome) {
  ctx.fillStyle = '#334155';
  ctx.fillRect(lx, by - 34, 2, 34);
  ctx.fillRect(lx - 2, by - 35, 6, 3);
  const glowing = biome.stars || biome.neon;
  ctx.fillStyle = glowing ? '#fef08a' : '#e2e8f0';
  ctx.fillRect(lx - 1, by - 32, 4, 3);
  if (glowing) {
    ctx.fillStyle = biome.neon ? 'rgba(34,211,238,0.22)' : 'rgba(254,240,138,0.24)';
    ctx.fillRect(lx - 8, by - 36, 18, 14);
  }
}

function getBlendedBiome(dist) {
  const f = (Math.max(0, dist) % (BIOME_DIST * BIOMES.length)) / BIOME_DIST;
  const i0 = Math.floor(f) % BIOMES.length;
  const i1 = (i0 + 1) % BIOMES.length;
  const frac = f - Math.floor(f);
  // Smooth crossfade during the final 16% of each biome!
  const t = frac > 0.84 ? (frac - 0.84) / 0.16 : 0;
  const a = BIOMES[i0];
  const b = BIOMES[i1];
  if (t <= 0) return a;
  return {
    ...a,
    skyTop: lerpHex(a.skyTop, b.skyTop, t),
    skyBot: lerpHex(a.skyBot, b.skyBot, t),
    sunCol: lerpHex(a.sunCol, b.sunCol, t),
    cloudCol: lerpHex(a.cloudCol, b.cloudCol, t),
    hill1: lerpHex(a.hill1, b.hill1, t),
    hill2: lerpHex(a.hill2, b.hill2, t),
    ground: lerpHex(a.ground, b.ground, t),
    sidewalk: lerpHex(a.sidewalk, b.sidewalk, t),
    grass: lerpHex(a.grass, b.grass, t),
  };
}

function drawFlyingCritters(biome) {
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 175 - scrollX * (biome.beach ? 0.32 : 0.24) + globalTime * 18) % (W + 60) + (W + 60)) % (W + 60) - 30;
    const cy = 44 + i * 24 + Math.sin(globalTime * 4 + i * 2) * 5;
    if (biome.neon || biome.stars) {
      // Glowing floating sky lanterns!
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(Math.round(cx), Math.round(cy), 5, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(Math.round(cx + 1), Math.round(cy + 2), 3, 3);
    } else if (biome.beach) {
      // Cute flapping pixel seagulls
      const flap = Math.sin(globalTime * 9 + i) > 0 ? -2 : 1;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(cx - 4), Math.round(cy + flap), 4, 2);
      ctx.fillRect(Math.round(cx + 2), Math.round(cy + flap), 4, 2);
      ctx.fillRect(Math.round(cx), Math.round(cy + 1), 2, 2);
    } else {
      // Playful tiny sunny butterflies
      const flap = Math.sin(globalTime * 14 + i) > 0 ? 2 : 1;
      ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#fef08a';
      ctx.fillRect(Math.round(cx), Math.round(cy), 2, flap);
      ctx.fillRect(Math.round(cx + 3), Math.round(cy), 2, flap);
    }
  }
}

function drawBackground(biome) {
  const bands = 10;
  // Extend sky slightly above y=0 so vertical camera follow during high spring jumps never shows a seam!
  ctx.fillStyle = biome.skyTop;
  ctx.fillRect(0, -64, W, 65);
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = lerpHex(biome.skyTop, biome.skyBot, i / (bands - 1));
    ctx.fillRect(0, Math.floor((i * GROUND_Y) / bands), W, Math.ceil(GROUND_Y / bands) + 1);
  }
  drawFlyingCritters(biome);

  if (biome.stars) {
    ctx.fillStyle = '#fef9c3';
    for (const s of stars) {
      if (Math.sin(globalTime * 4 + s.x) > -0.3) {
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
      }
    }
  }

  // Sun / Moon with soft rounded pixel halo (no boxy square!)
  const sx = 378, sy = 54;
  ctx.fillStyle = biome.neon ? 'rgba(226,232,240,0.14)' : 'rgba(254,240,138,0.22)';
  ctx.fillRect(sx - 22, sy - 16, 44, 32);
  ctx.fillRect(sx - 16, sy - 22, 32, 44);
  ctx.fillStyle = biome.sunCol;
  ctx.fillRect(sx - 15, sy - 11, 30, 22);
  ctx.fillRect(sx - 11, sy - 15, 22, 30);
  if (biome.neon) {
    ctx.fillStyle = biome.skyTop;
    ctx.fillRect(sx - 4, sy - 14, 18, 22);
  }

  // Fluffy layered pixel clouds
  ctx.fillStyle = biome.cloudCol;
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 116 - scrollX * 0.12) % (W + 90) + (W + 90)) % (W + 90) - 45;
    const cy = 28 + (i % 3) * 20;
    ctx.fillRect(Math.round(cx), cy, 32, 8);
    ctx.fillRect(Math.round(cx + 6), cy - 5, 18, 6);
    ctx.fillRect(Math.round(cx + 12), cy - 8, 8, 4);
  }

  // Distant rolling pixel hills (two parallax layers!)
  ctx.fillStyle = biome.hill1;
  for (let x = 0; x < W + 48; x += 48) {
    const ox = Math.floor(((x - scrollX * 0.18) % (W + 48) + (W + 48)) % (W + 48)) - 24;
    const hh = 34 + Math.round(Math.sin(x * 0.08) * 12);
    ctx.fillRect(ox, GROUND_Y - 36 - hh, 52, hh + 36);
  }
  ctx.fillStyle = biome.hill2;
  for (let x = 0; x < W + 40; x += 40) {
    const ox = Math.floor(((x - scrollX * 0.28) % (W + 40) + (W + 40)) % (W + 40)) - 20;
    const hh = 18 + Math.round(Math.cos(x * 0.11) * 8);
    ctx.fillRect(ox, GROUND_Y - 22 - hh, 44, hh + 22);
  }

  // Midground trees & vintage streetlamps (placed cleanly BEHIND buildings so 711 signs are never obscured!)
  for (let i = 0; i < 6; i++) {
    const tx = Math.floor(((i * 96 - scrollX * 0.42) % (W + 120) + (W + 120)) % (W + 120)) - 30;
    drawTree(tx, GROUND_Y - 12, biome);
    drawLamp(tx + 46, GROUND_Y - 8, biome);
  }

  // Midground pixel buildings + unclipped detailed 711 mini stores!
  const bSpan = buildings.length * BUILDING_PITCH;
  for (const b of buildings) {
    const bx = Math.floor(((b.x - scrollX * 0.48) % bSpan + bSpan) % bSpan) - 56;
    const by = GROUND_Y - 14 - b.h;
    const bCol = b.tone === 0 ? biome.bldg1 : b.tone === 1 ? biome.bldg2 : biome.bldg3;
    ctx.fillStyle = '#2b1810';
    ctx.fillRect(bx - 1, by - 1, b.w + 2, b.h + 1);
    ctx.fillStyle = bCol;
    ctx.fillRect(bx, by, b.w, b.h);
    // Roof ledge
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(bx, by, b.w, 3);

    if (b.kind === 0) {
      // Iconic detailed 711 corner convenience store!
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(bx - 2, by + b.h - 26, b.w + 4, 4);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(bx - 2, by + b.h - 22, b.w + 4, 3);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx - 2, by + b.h - 19, b.w + 4, 2);
      // Glowing glass front + door
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(bx + 4, by + b.h - 15, b.w - 8, 14);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(bx + 6, by + b.h - 13, 12, 11);
      ctx.fillRect(bx + 22, by + b.h - 13, b.w - 28, 8);
      // Crisp sign board
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 6, by + b.h - 36, 20, 9);
      ctx.fillStyle = '#2b1810';
      ctx.fillRect(bx + 6, by + b.h - 37, 20, 1);
      ctx.fillStyle = '#16a34a';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('711', bx + 9, by + b.h - 29);
    } else {
      ctx.fillStyle = biome.winCol;
      for (let wy = by + 9; wy < GROUND_Y - 28; wy += 12) {
        for (let wx = bx + 6; wx < bx + b.w - 8; wx += 10) {
          ctx.fillRect(wx, wy, 6, 7);
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(wx, wy, 2, 3);
          ctx.fillStyle = biome.winCol;
        }
      }
      if (biome.neon) {
        ctx.fillStyle = b.tone === 0 ? '#22d3ee' : '#f472b6';
        ctx.fillRect(bx + 4, by + 4, b.w - 8, 3);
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

  // Subtle atmospheric haze veil separating background from crisp foreground runner!
  ctx.fillStyle = biome.neon ? 'rgba(15,23,42,0.22)' : biome.stars ? 'rgba(49,46,129,0.16)' : 'rgba(255,250,240,0.24)';
  ctx.fillRect(0, 0, W, GROUND_Y - 12);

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
  // Curb shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, GROUND_Y, W, 3);

  // Textured pixel asphalt road
  ctx.fillStyle = biome.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = biome.neon ? '#f472b6' : '#94a3b8';
  ctx.fillRect(0, GROUND_Y, W, 2);
  ctx.fillStyle = biome.neon ? 'rgba(34,211,238,0.18)' : 'rgba(255,255,255,0.08)';
  for (const g of roadGrain) {
    const gx = Math.floor(((g.x - scrollX) % W + W) % W);
    ctx.fillRect(gx, g.y, g.w, 2);
  }
  // Shimmering neon puddle reflections on wet night asphalt!
  if (biome.neon) {
    for (let i = 0; i < 6; i++) {
      const rx = Math.floor(((i * 92 - scrollX) % (W + 60) + (W + 60)) % (W + 60)) - 30;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(244,114,182,0.22)' : 'rgba(34,211,238,0.22)';
      ctx.fillRect(rx, GROUND_Y + 8 + (i % 3) * 11, 24, 3);
    }
  }
  // Ambient tiny roadside crosswalk accents
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let x = 0; x < W + 240; x += 240) {
    const cx = Math.floor(((x - scrollX) % (W + 240) + (W + 240)) % (W + 240)) - 30;
    for (let stripe = 0; stripe < 4; stripe++) {
      ctx.fillRect(cx + 2, GROUND_Y + 6 + stripe * 11, 18, 6);
    }
  }
  // Dashed lane stripes
  ctx.fillStyle = biome.neon ? '#38bdf8' : '#fde047';
  for (let x = 0; x < W + 40; x += 40) {
    const dx = Math.floor(((x - scrollX) % (W + 40) + (W + 40)) % (W + 40)) - 40;
    ctx.fillRect(dx, GROUND_Y + 23, 22, 4);
  }

  // Ambient floating petals / fireflies
  ctx.fillStyle = biome.ambient;
  for (const m of ambientMotes) {
    ctx.fillRect(Math.round(m.x), Math.round(m.y), m.s, m.s);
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

  const biome = getBlendedBiome(distance);
  document.body.style.background = biome.skyTop;
  ctx.save();
  ctx.translate(0, Math.round(camY));
  drawBackground(biome);

  // Physical BEST record flag planted right on the sidewalk!
  if (bestDist > 15 && state === 'PLAYING') {
    const flagPx = CAT_X + (bestDist - distance) * 14;
    if (flagPx > -40 && flagPx < W + 40) {
      drawBestFlag(ctx, flagPx, GROUND_Y - 4, globalTime);
    }
  }

  // Subtle speed lines during boost or Fever!
  if (state === 'PLAYING' && (boostTimer > 0 || feverTimer > 0)) {
    ctx.fillStyle = feverTimer > 0 ? 'rgba(253,224,71,0.35)' : 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 6; i++) {
      const lx = ((i * 95 - scrollX * 2.4) % W + W) % W;
      const ly = 36 + (i * 33) % 150;
      ctx.fillRect(Math.round(lx), ly, 26, 2);
    }
  }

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
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.fillRect(Math.round(CAT_X - 18 * shadowScale), GROUND_Y + 1, Math.round(36 * shadowScale), 5);

  // Angry Roomba Chaser (flashes crimson when surging close after milk!)
  if (state === 'PLAYING' || state === 'OVER' || state === 'TITLE') {
    const cx = state === 'TITLE' ? 54 : chaser.x;
    if (cx > -24) drawRoombaChaser(ctx, cx, GROUND_Y + 2, globalTime, milkTimer > 0);
  }

  // Refined Hero Ginger Cat!
  const pose =
    state === 'OVER' ? 'hurt'
    : milkWobble > 0 ? 'slip'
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
    magnet: magnetTimer > 0,
    danger: milkTimer > 0,
    hurtFlash: cat.hurtFlash > 0,
    scale: 1.24,
    squashX: cat.squashX,
    squashY: cat.squashY,
    slipWobble: milkWobble > 0,
  });

  // Meow speech bubble
  if (meowBubble > 0) {
    const bx = CAT_X + 24;
    const by = GROUND_Y - cat.y - 62;
    ctx.fillStyle = '#2b1810';
    ctx.fillRect(bx - 1, by - 1, 34, 16);
    ctx.fillStyle = '#fff7ed';
    ctx.fillRect(bx, by, 32, 14);
    ctx.fillStyle = '#2b1810';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('喵~', bx + 16, by + 10);
  }

  // Floating hearts on meow!
  for (const h of hearts) {
    ctx.globalAlpha = Math.min(1, h.life * 2);
    drawHeart(ctx, h.x, h.y, 1);
  }
  ctx.globalAlpha = 1;

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;

  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2b1810';
  for (const pp of popups) {
    ctx.globalAlpha = Math.min(1, pp.life * 2);
    ctx.strokeText(pp.text, Math.round(pp.x), Math.round(pp.y));
    ctx.fillStyle = pp.color;
    ctx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
  }
  ctx.globalAlpha = 1;

  ctx.restore(); // end camera Y follow (keep screen-edge vignettes screen-locked!)

  // Brief white milk-splash flash along screen edges!
  if (milkFlash > 0) {
    ctx.strokeStyle = `rgba(255,255,255,${milkFlash.toFixed(2)})`;
    ctx.lineWidth = 12;
    ctx.strokeRect(0, 0, W, H);
  }
  // Pulsing red danger vignette while Roomba is right on your tail!
  if (state === 'PLAYING' && milkTimer > 0) {
    const alpha = 0.22 + Math.sin(globalTime * 11) * 0.10;
    ctx.strokeStyle = `rgba(255,23,68,${alpha.toFixed(2)})`;
    ctx.lineWidth = 12;
    ctx.strokeRect(0, 0, W, H);
  }

  ctx.restore();
}

let lastT = performance.now();
function loop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
  lastT = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (state === 'PAUSED' && (e.code === 'Space' || e.code === 'Enter')) { togglePause(); return; }
  if (state === 'TITLE' && (e.code === 'Space' || e.code === 'Enter')) { startRun(); return; }
  if (state === 'OVER' && (e.code === 'Space' || e.code === 'Enter')) { startRun(); return; }
  if (e.code === 'KeyP' || e.code === 'Escape') { togglePause(); return; }
  if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') doJump();
  else if (e.code === 'KeyS' || e.code === 'ArrowDown') doSlide();
  else if (e.code === 'KeyB' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') activateBoard();
  else if (e.code === 'KeyE') activateFever();
  else if (e.code === 'KeyC') triggerMeow();
});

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
syncSoundBtns();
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
