// 纯 Web Audio API 圣诞音效合成器 + 5 首带和声伴奏的经典公有领域圣诞配乐（零外部音频文件）

const NOTE_FREQ = {
  R: 0,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  B5: 987.77,
  C6: 1046.5,
};

// 大调五声音阶，保证任意连击和合成都像风铃一样悦耳！
const MERGE_SCALE = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  1046.5, // C6
  1174.66,// D6
  1318.51,// E6
  1567.98,// G6
  1760.0, // A6
];

// 5 首公有领域圣诞经典配乐，每项格式：[主旋律音符, 拍数, 可选伴奏低音]
export const BGM_TRACKS = [
  {
    id: 'jingle-bells',
    nameZh: '铃儿响叮当',
    nameEn: 'Jingle Bells',
    instrument: 'musicbox',
    beatMs: 255,
    notes: [
      ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G4'],
      ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G4'],
      ['E5', 1, 'C4'], ['G5', 1], ['C5', 1.5, 'E4'], ['D5', 0.5],
      ['E5', 4, 'C4'],
      ['F5', 1, 'F4'], ['F5', 1], ['F5', 1.5, 'A4'], ['F5', 0.5],
      ['F5', 1, 'C4'], ['E5', 1], ['E5', 1, 'G4'], ['E5', 0.5], ['E5', 0.5],
      ['E5', 1, 'D4'], ['D5', 1], ['D5', 1, 'Fs4'], ['E5', 1],
      ['D5', 2, 'G4'], ['G5', 2, 'G3'],
      ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G4'],
      ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G4'],
      ['E5', 1, 'C4'], ['G5', 1], ['C5', 1.5, 'E4'], ['D5', 0.5],
      ['E5', 4, 'C4'],
      ['F5', 1, 'F4'], ['F5', 1], ['F5', 1.5, 'A4'], ['F5', 0.5],
      ['F5', 1, 'C4'], ['E5', 1], ['E5', 1, 'G4'], ['E5', 0.5], ['E5', 0.5],
      ['G5', 1, 'G4'], ['G5', 1], ['F5', 1, 'B3'], ['D5', 1],
      ['C5', 4, 'C4'],
    ],
  },
  {
    id: 'merry-xmas',
    nameZh: '祝你圣诞快乐',
    nameEn: 'We Wish You a Merry Xmas',
    instrument: 'marimba',
    beatMs: 280,
    notes: [
      ['G4', 1, 'C4'],
      ['C5', 1, 'C4'], ['C5', 0.5], ['D5', 0.5], ['C5', 0.5, 'E4'], ['B4', 0.5],
      ['A4', 1, 'F4'], ['A4', 1], ['A4', 1, 'C4'],
      ['D5', 1, 'D4'], ['D5', 0.5], ['E5', 0.5], ['D5', 0.5, 'Fs4'], ['C5', 0.5],
      ['B4', 1, 'G3'], ['G4', 1], ['G4', 1, 'B3'],
      ['E5', 1, 'E4'], ['E5', 0.5], ['F5', 0.5], ['E5', 0.5, 'G4'], ['D5', 0.5],
      ['C5', 1, 'A3'], ['A4', 1], ['G4', 0.5, 'C4'], ['G4', 0.5],
      ['A4', 1, 'F4'], ['D5', 1, 'G3'], ['B4', 1, 'B3'],
      ['C5', 2, 'C4'], ['G4', 1],
      ['C5', 1, 'C4'], ['C5', 1, 'E4'], ['C5', 1, 'G4'],
      ['B4', 2, 'G3'], ['B4', 1, 'D4'],
      ['C5', 1, 'A3'], ['B4', 1, 'E4'], ['A4', 1, 'F4'],
      ['G4', 2, 'G3'], ['D5', 1, 'B3'],
      ['E5', 1, 'C4'], ['D5', 1, 'G4'], ['C5', 1, 'E4'],
      ['G5', 1, 'C4'], ['G4', 1, 'G3'], ['G4', 0.5], ['G4', 0.5],
      ['A4', 1, 'F4'], ['D5', 1, 'G3'], ['B4', 1, 'D4'],
      ['C5', 3, 'C4'],
    ],
  },
  {
    id: 'silent-night',
    nameZh: '平安夜',
    nameEn: 'Silent Night',
    instrument: 'celesta',
    beatMs: 365,
    notes: [
      ['G4', 1.5, 'C4'], ['A4', 0.5], ['G4', 1, 'E4'],
      ['E4', 3, 'C4'],
      ['G4', 1.5, 'C4'], ['A4', 0.5], ['G4', 1, 'E4'],
      ['E4', 3, 'C4'],
      ['D5', 2, 'G3'], ['D5', 1, 'B3'],
      ['B4', 3, 'G3'],
      ['C5', 2, 'C4'], ['C5', 1, 'E4'],
      ['G4', 3, 'C4'],
      ['A4', 2, 'F4'], ['A4', 1, 'C4'],
      ['C5', 1.5, 'F4'], ['B4', 0.5], ['A4', 1, 'C4'],
      ['G4', 1.5, 'C4'], ['A4', 0.5], ['G4', 1, 'E4'],
      ['E4', 3, 'C4'],
      ['A4', 2, 'F4'], ['A4', 1, 'C4'],
      ['C5', 1.5, 'F4'], ['B4', 0.5], ['A4', 1, 'C4'],
      ['G4', 1.5, 'C4'], ['A4', 0.5], ['G4', 1, 'E4'],
      ['E4', 3, 'C4'],
      ['D5', 2, 'G3'], ['D5', 1, 'B3'],
      ['F5', 1.5, 'G3'], ['D5', 0.5], ['B4', 1, 'D4'],
      ['C5', 3, 'C4'],
      ['E5', 3, 'E4'],
      ['C5', 1.5, 'C4'], ['G4', 0.5], ['E4', 1, 'G3'],
      ['G4', 1.5, 'G3'], ['F4', 0.5], ['D4', 1, 'B3'],
      ['C4', 3, 'C4'],
    ],
  },
  {
    id: 'deck-the-halls',
    nameZh: '装点大厅',
    nameEn: 'Deck the Halls',
    instrument: 'chiptune',
    beatMs: 245,
    notes: [
      ['G5', 1.5, 'C4'], ['F5', 0.5], ['E5', 1, 'E4'], ['D5', 1, 'G4'],
      ['C5', 1, 'C4'], ['D5', 1, 'B3'], ['E5', 1, 'A3'], ['C5', 1, 'G3'],
      ['D5', 0.5, 'F4'], ['E5', 0.5], ['F5', 0.5], ['D5', 0.5], ['E5', 1.5, 'G4'], ['D5', 0.5],
      ['C5', 1, 'G3'], ['B4', 1, 'B3'], ['C5', 2, 'C4'],
      ['G5', 1.5, 'C4'], ['F5', 0.5], ['E5', 1, 'E4'], ['D5', 1, 'G4'],
      ['C5', 1, 'C4'], ['D5', 1, 'B3'], ['E5', 1, 'A3'], ['C5', 1, 'G3'],
      ['D5', 0.5, 'F4'], ['E5', 0.5], ['F5', 0.5], ['D5', 0.5], ['E5', 1.5, 'G4'], ['D5', 0.5],
      ['C5', 1, 'G3'], ['B4', 1, 'B3'], ['C5', 2, 'C4'],
      ['D5', 1.5, 'G3'], ['E5', 0.5], ['F5', 1, 'B3'], ['D5', 1, 'G3'],
      ['E5', 1.5, 'C4'], ['F5', 0.5], ['G5', 1, 'E4'], ['D5', 1, 'G3'],
      ['E5', 0.5, 'A3'], ['Fs5', 0.5], ['G5', 1, 'B3'], ['A5', 0.5, 'C4'], ['B5', 0.5], ['C6', 1, 'A3'],
      ['B5', 1, 'D4'], ['A5', 1, 'Fs4'], ['G5', 2, 'G3'],
      ['G5', 1.5, 'C4'], ['F5', 0.5], ['E5', 1, 'E4'], ['D5', 1, 'G4'],
      ['C5', 1, 'C4'], ['D5', 1, 'B3'], ['E5', 1, 'A3'], ['C5', 1, 'G3'],
      ['A5', 0.5, 'F4'], ['A5', 0.5], ['A5', 0.5], ['A5', 0.5], ['G5', 1.5, 'C4'], ['F5', 0.5],
      ['E5', 1, 'G3'], ['D5', 1, 'B3'], ['C5', 2, 'C4'],
    ],
  },
  {
    id: 'o-christmas-tree',
    nameZh: '圣诞树圆舞曲',
    nameEn: 'O Christmas Tree',
    instrument: 'waltz',
    beatMs: 315,
    notes: [
      ['C4', 1, 'C4'],
      ['F4', 0.75, 'F4'], ['F4', 0.25], ['F4', 1, 'A3'], ['G4', 1, 'C4'],
      ['A4', 0.75, 'F4'], ['A4', 0.25], ['A4', 1.5, 'C4'], ['A4', 0.5],
      ['G4', 0.5, 'G3'], ['A4', 0.5], ['Bb4', 1, 'Bb3'], ['E4', 1, 'C4'],
      ['G4', 1, 'C4'], ['F4', 1, 'F4'], ['C4', 1, 'A3'],
      ['F4', 0.75, 'F4'], ['F4', 0.25], ['F4', 1, 'A3'], ['G4', 1, 'C4'],
      ['A4', 0.75, 'F4'], ['A4', 0.25], ['A4', 1.5, 'C4'], ['A4', 0.5],
      ['G4', 0.5, 'G3'], ['A4', 0.5], ['Bb4', 1, 'Bb3'], ['E4', 1, 'C4'],
      ['G4', 1, 'C4'], ['F4', 2, 'F4'],
      ['C5', 0.5, 'C4'], ['C5', 0.5], ['A4', 0.5, 'F4'], ['D5', 1.5, 'Bb3'],
      ['C5', 0.5, 'C4'], ['C5', 0.5], ['Bb4', 0.5, 'G3'], ['Bb4', 1.5, 'C4'],
      ['Bb4', 0.5, 'Bb3'], ['Bb4', 0.5], ['G4', 0.5, 'C4'], ['C5', 1.5, 'E4'],
      ['Bb4', 0.5, 'C4'], ['Bb4', 0.5], ['A4', 0.5, 'F4'], ['A4', 1, 'C4'], ['C4', 0.5],
      ['F4', 0.75, 'F4'], ['F4', 0.25], ['F4', 1, 'A3'], ['G4', 1, 'C4'],
      ['A4', 0.75, 'F4'], ['A4', 0.25], ['A4', 1.5, 'C4'], ['A4', 0.5],
      ['G4', 0.5, 'G3'], ['A4', 0.5], ['Bb4', 1, 'Bb3'], ['E4', 1, 'C4'],
      ['G4', 1, 'C4'], ['F4', 2.5, 'F4'],
    ],
  },
];

const STORAGE_TRACK_KEY = 'merry_merge_bgm_track_v1';

export class ChristmasAudio {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.bgmEnabled = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.lastImpactAt = 0;
    const savedTrack = Number(localStorage.getItem(STORAGE_TRACK_KEY) || 0);
    this.trackIndex =
      Number.isInteger(savedTrack) && savedTrack >= 0 && savedTrack < BGM_TRACKS.length
        ? savedTrack
        : 0;
  }

  getCurrentTrack() {
    return BGM_TRACKS[this.trackIndex];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    if (this.sfxEnabled) this.playClick();
    return this.sfxEnabled;
  }

  toggleBgm() {
    this.bgmEnabled = !this.bgmEnabled;
    if (this.bgmEnabled) {
      this.ensureContext();
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
    return this.bgmEnabled;
  }

  nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % BGM_TRACKS.length;
    this.bgmStep = 0;
    try {
      localStorage.setItem(STORAGE_TRACK_KEY, String(this.trackIndex));
    } catch {}
    // 切换曲目时若原本静音，自动开启播放让用户马上听到新歌！
    if (!this.bgmEnabled) {
      this.bgmEnabled = true;
    }
    this.ensureContext();
    this.startBgmLoop();
    return this.getCurrentTrack();
  }

  startBgmLoop() {
    this.stopBgmLoop();
    if (!this.bgmEnabled) return;
    const playNext = () => {
      if (!this.bgmEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const track = this.getCurrentTrack();
      const [note, beats, bassNote] = track.notes[this.bgmStep % track.notes.length];
      this.bgmStep++;

      const durSec = (beats * track.beatMs) / 1000;
      const freq = NOTE_FREQ[note];
      if (freq) {
        this.playTrackVoice(track.instrument, freq, durSec, 0.052);
      }
      if (bassNote && NOTE_FREQ[bassNote]) {
        this.playBassAccompaniment(track.instrument, NOTE_FREQ[bassNote], durSec * 1.15);
      }

      this.bgmTimer = window.setTimeout(playNext, beats * track.beatMs);
    };
    playNext();
  }

  stopBgmLoop() {
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  // 5 种各具风味的圣诞乐器音色合成
  playTrackVoice(instrument, freq, duration = 0.3, gainPeak = 0.052) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmGain = ctx.createGain();

    let release = Math.max(0.22, duration + 0.16);
    if (instrument === 'musicbox') {
      osc.type = 'sine';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      harm.frequency.setValueAtTime(freq * 2, now);
      harmGain.gain.setValueAtTime(0.2, now);
      release = Math.max(0.28, duration + 0.22);
    } else if (instrument === 'marimba') {
      osc.type = 'triangle';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      harm.frequency.setValueAtTime(freq * 4, now);
      harmGain.gain.setValueAtTime(0.12, now);
      release = Math.max(0.18, duration * 0.92);
    } else if (instrument === 'celesta') {
      osc.type = 'sine';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      harm.frequency.setValueAtTime(freq * 3, now);
      harmGain.gain.setValueAtTime(0.14, now);
      release = Math.max(0.45, duration + 0.32);
    } else if (instrument === 'chiptune') {
      // 柔和的暖冬 8-bit 电子风（低通滤波防刺耳）
      osc.type = 'square';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      harm.frequency.setValueAtTime(freq * 0.5, now);
      harmGain.gain.setValueAtTime(0.35, now);
      gainPeak *= 0.62;
      release = Math.max(0.15, duration * 0.85);
    } else {
      // waltz 暖冬手风琴/风琴圆舞曲
      osc.type = 'triangle';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      harm.frequency.setValueAtTime(freq * 1.003, now); // 轻微合奏微失谐，超温暖！
      harmGain.gain.setValueAtTime(0.65, now);
      release = Math.max(0.28, duration + 0.14);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + release);

    // 8-bit 音色额外经过低通滤波器，听感软萌不刺耳
    if (instrument === 'chiptune') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1650, now);
      osc.connect(filter);
      harm.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
    }

    gain.connect(ctx.destination);
    osc.start(now);
    harm.start(now);
    osc.stop(now + release + 0.03);
    harm.stop(now + release + 0.03);
  }

  // 轻柔温暖的低音/和弦伴奏，让 5 首曲子更有丰满的节日层次感
  playBassAccompaniment(instrument, freq, duration = 0.4) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = instrument === 'chiptune' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq * 0.5, now);

    const release = Math.max(0.28, duration + 0.18);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + release);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + release + 0.03);
  }

  playClick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // 投放软萌「啵~」声
  playDrop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.11);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  // 碰撞轻柔雪球/木琴「噗叽」声
  playCollision(speed) {
    if (!this.sfxEnabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastImpactAt < 70) return;
    this.lastImpactAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.min(0.09, Math.max(0.015, (speed - 140) / 3600));
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = 170 + Math.min(140, speed * 0.18);
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.07);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // 合成清脆圣诞风铃和弦（等级越高、连击越高，音阶越闪亮！）
  playMerge(newLevel, combo = 1) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const idx = Math.min(MERGE_SCALE.length - 1, Math.max(0, newLevel + Math.min(combo - 1, 3)));
    const baseFreq = MERGE_SCALE[idx];

    this.playBellSparkle(baseFreq, 0, 0.12);
    this.playBellSparkle(baseFreq * 1.25, 0.045, 0.09);
    if (combo >= 2 || newLevel >= 5) {
      this.playBellSparkle(baseFreq * 1.5, 0.09, 0.085);
    }
  }

  playBellSparkle(freq, delay = 0, peak = 0.11) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const over = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    over.type = 'triangle';
    over.frequency.setValueAtTime(freq * 2.01, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.24, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    osc.connect(gain);
    over.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    over.start(now);
    osc.stop(now + 0.36);
    over.stop(now + 0.36);
  }

  // 超级圣诞树诞生 / 圣诞奇迹华丽庆典音效！
  playCelebration() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => {
      this.playBellSparkle(f, i * 0.07, 0.13);
    });
  }

  // 摇一摇驯鹿铃铛声
  playShake() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const freqs = [1320, 1568, 1760, 1480, 1975];
    freqs.forEach((f, i) => {
      this.playBellSparkle(f, i * 0.045, 0.075);
    });
  }

  // 魔法棒消除「叮铃~咻」声
  playMagicPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const freqs = [880, 1174.66, 1567.98];
    freqs.forEach((f, i) => {
      this.playBellSparkle(f, i * 0.04, 0.1);
    });
  }

  // 游戏结束温柔圣诞风铃收尾
  playGameOver() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [659.25, 587.33, 523.25, 392.0];
    notes.forEach((f, i) => {
      this.playBellSparkle(f, i * 0.12, 0.095);
    });
  }
}
