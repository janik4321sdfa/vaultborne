// Vaultborne — Procedural Web Audio Synthesizer (0 KB assets, crisp RPG juice)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxGain = null;
    this.userMuted = false;
    this.sdkMuted = false;
    this.unlocked = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.isMuted() ? 0 : 0.42;
      this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 1;
      this.sfxGain.connect(this.master);
      this.unlocked = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  isMuted() {
    return this.userMuted || this.sdkMuted;
  }

  setUserMuted(m) {
    this.userMuted = !!m;
    this._syncGain();
  }

  setSdkMuted(m) {
    this.sdkMuted = !!m;
    this._syncGain();
  }

  _syncGain() {
    if (!this.master || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(this.isMuted() ? 0 : 0.42, t, 0.02);
  }

  _tone(freq, dur, type = 'triangle', vol = 0.25, delay = 0, slideTo = null) {
    if (this.isMuted() || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, vol = 0.16, hpFreq = 900, delay = 0) {
    if (this.isMuted() || !this.ensure()) return;
    const sr = this.ctx.sampleRate;
    const len = Math.max(1, Math.floor(sr * dur));
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = hpFreq;
    const g = this.ctx.createGain();
    const t0 = this.ctx.currentTime + delay;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.sfxGain);
    src.start(t0);
  }

  playSlash(crit = false) {
    this._noise(crit ? 0.12 : 0.075, crit ? 0.22 : 0.11, crit ? 1400 : 1800);
    this._tone(crit ? 420 : 260, crit ? 0.14 : 0.08, crit ? 'sawtooth' : 'triangle', crit ? 0.16 : 0.1, 0, crit ? 110 : 90);
    if (crit) {
      this._tone(880, 0.16, 'sine', 0.14, 0.02, 1320);
    }
  }

  playHit() {
    this._tone(135, 0.07, 'square', 0.07, 0, 58);
  }

  playKill(isBoss = false) {
    if (isBoss) {
      const notes = [261.6, 329.6, 392, 523.25, 659.25];
      notes.forEach((n, i) => this._tone(n, 0.28, 'triangle', 0.22, i * 0.065));
      this._noise(0.24, 0.2, 400);
    } else {
      this._tone(520, 0.08, 'sine', 0.1, 0, 780);
      this._tone(780, 0.1, 'triangle', 0.08, 0.04, 1040);
    }
  }

  playChestOpen(rarityIndex = 0) {
    // Latch pop
    this._tone(180, 0.07, 'triangle', 0.22, 0, 320);
    this._noise(0.09, 0.12, 1200, 0.02);
    if (rarityIndex <= 1) {
      this._tone(440, 0.14, 'triangle', 0.16, 0.05, 554);
    } else if (rarityIndex === 2) {
      // Rare
      [440, 554.37, 659.25].forEach((f, i) => this._tone(f, 0.2, 'triangle', 0.18, 0.05 + i * 0.045));
    } else if (rarityIndex === 3) {
      // Epic
      [392, 493.88, 587.33, 783.99].forEach((f, i) => this._tone(f, 0.26, 'sawtooth', 0.12, 0.04 + i * 0.05));
    } else {
      // Legendary / Mythic / Ancient fanfare
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((f, i) => {
        this._tone(f, 0.36, 'triangle', 0.2, 0.04 + i * 0.055);
        this._tone(f * 0.5, 0.36, 'sine', 0.12, 0.04 + i * 0.055);
      });
    }
  }

  playEquip() {
    this._tone(330, 0.09, 'triangle', 0.18, 0, 495);
    this._tone(660, 0.16, 'sine', 0.16, 0.06, 880);
  }

  playSalvage() {
    this._tone(620, 0.06, 'sine', 0.12, 0, 440);
    this._tone(960, 0.09, 'triangle', 0.11, 0.04, 1280);
  }

  playLevelUp() {
    [440, 554.37, 659.25, 880].forEach((f, i) => this._tone(f, 0.24, 'triangle', 0.19, i * 0.06));
  }

  playUpgrade() {
    this._tone(293.66, 0.11, 'triangle', 0.18, 0, 440);
    this._tone(587.33, 0.18, 'sine', 0.17, 0.07);
  }

  playBossWarn() {
    this._tone(110, 0.3, 'sawtooth', 0.15, 0, 82);
    this._tone(110, 0.35, 'sawtooth', 0.15, 0.26, 73);
  }

  playDefeat() {
    [330, 293.66, 246.94, 196].forEach((f, i) => this._tone(f, 0.24, 'sawtooth', 0.1, i * 0.09));
  }

  playClick() {
    this._tone(540, 0.04, 'sine', 0.08, 0, 680);
  }
}

export const sound = new SoundEngine();
