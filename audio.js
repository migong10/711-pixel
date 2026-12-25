// Retro Web Audio Chiptune SFX + synthesized cute pixel meow + upbeat toggleable BGM.

class RetroAudio {
  constructor() {
    this.ctx = null;
    this.enabled = localStorage.getItem('pixel711_sound') !== '0';
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.combo = 0;
    this.lastCoinTime = 0;
  }

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(on) {
    this.enabled = !!on;
    try { localStorage.setItem('pixel711_sound', this.enabled ? '1' : '0'); } catch {}
    if (!this.enabled) this.stopBgm();
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  tone(freq, dur, type = 'square', gainPeak = 0.08, endFreq = null, delay = 0) {
    if (!this.enabled || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  jump(doubleJump = false) {
    this.init();
    if (doubleJump) {
      this.tone(440, 0.14, 'square', 0.07, 880);
    } else {
      this.tone(260, 0.12, 'square', 0.07, 560);
    }
  }

  slide() {
    this.init();
    this.tone(260, 0.11, 'triangle', 0.07, 110);
  }

  coin() {
    this.init();
    const now = performance.now();
    this.combo = now - this.lastCoinTime < 450 ? Math.min(12, this.combo + 1) : 0;
    this.lastCoinTime = now;
    const base = 784 * Math.pow(1.04, this.combo);
    this.tone(base, 0.06, 'square', 0.055);
    this.tone(base * 1.33, 0.09, 'square', 0.05, null, 0.04);
  }

  spring() {
    this.init();
    this.tone(220, 0.24, 'triangle', 0.11, 980);
  }

  boost() {
    this.init();
    this.tone(330, 0.08, 'sawtooth', 0.06, 660);
    this.tone(660, 0.14, 'sawtooth', 0.06, 1320, 0.07);
  }

  meow() {
    this.init();
    // Cute upward-downward triangle cat meow!
    this.tone(540, 0.10, 'triangle', 0.11, 960);
    this.tone(960, 0.18, 'triangle', 0.10, 620, 0.09);
  }

  powerup() {
    this.init();
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.08, 'square', 0.06, null, i * 0.055));
  }

  fever() {
    this.init();
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.11, 'square', 0.07, null, i * 0.06));
  }

  milestone() {
    this.init();
    [587, 740, 880, 1175].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.08, null, i * 0.07));
  }

  dodge() {
    this.init();
    this.tone(660, 0.06, 'triangle', 0.06, 990);
  }

  milk() {
    this.init();
    this.tone(320, 0.18, 'sine', 0.08, 120);
  }

  hurt() {
    this.init();
    this.tone(200, 0.14, 'sawtooth', 0.09, 90);
    this.tone(110, 0.22, 'square', 0.08, 55, 0.11);
  }

  startBgm() {
    this.init();
    this.stopBgm();
    if (!this.enabled) return;
    const melody = [523, 0, 659, 784, 659, 0, 523, 587, 659, 0, 784, 880, 784, 0, 659, 0];
    const bass   = [131, 0, 196, 0,   165, 0, 196, 0,   147, 0, 220, 0,   196, 0, 165, 0];
    this.bgmTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const i = this.bgmStep % melody.length;
      if (melody[i]) this.tone(melody[i], 0.11, 'square', 0.022);
      if (bass[i]) this.tone(bass[i], 0.14, 'triangle', 0.032);
      this.bgmStep++;
    }, 155);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sound = new RetroAudio();
