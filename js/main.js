// 《合成大圣诞树》Merry Merge! 主控制器

import { COMBO_TEXTS, GAME_CONFIG, I18N, ITEMS, getFestiveTitle } from './config.js';
import { ChristmasAudio } from './audio.js';
import { PhysicsWorld } from './physics.js';
import { EffectsManager, drawChristmasItem } from './renderer.js';
import { renderSharePoster } from './poster.js';

const STORAGE_BEST_KEY = 'merry_merge_best_score_v1';
const STORAGE_LANG_KEY = 'merry_merge_lang_v1';
const STORAGE_SAVE_KEY = 'merry_merge_autosave_v1';
const STORAGE_STATS_KEY = 'merry_merge_local_stats_v1';

class MerryMergeGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.nextCanvas = document.getElementById('nextCanvas');
    this.nextCtx = this.nextCanvas.getContext('2d');

    this.audio = new ChristmasAudio();
    this.effects = new EffectsManager();
    this.world = new PhysicsWorld({
      onMerge: (a, b, mx, my) => this.handleMerge(a, b, mx, my),
      onCollision: (speed) => this.audio.playCollision(speed),
    });

    this.lang = localStorage.getItem(STORAGE_LANG_KEY) || 'zh';
    this.bestScore = Number(localStorage.getItem(STORAGE_BEST_KEY) || 0);
    this.localStats = this.loadLocalStats();
    this.deferredInstallPrompt = null;
    this.saveDirty = false;
    this.autoSaveTimer = 0;

    // 游戏状态
    this.score = 0;
    this.maxCombo = 1;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.maxUnlockedLevel = 0;
    this.currentLevel = 0;
    this.nextLevel = 0;
    this.aimX = GAME_CONFIG.WIDTH / 2;
    this.canDrop = true;
    this.dropCooldown = 0;
    this.isGameOver = false;
    this.dangerTimer = 0;
    this.screenShake = 0;
    this.hoverPhase = 0;
    this.treeCelebrated = false;

    // 欢乐圣诞小道具（初始各送 1 次，每 1200 分再自动充能！）
    this.shakeCharges = 1;
    this.wandCharges = 1;
    this.wandMode = false;
    this.nextRechargeScore = 1200;

    // 键盘连续移动支持
    this.keys = { left: false, right: false };
    this.pointerActive = false;

    this.setupCanvasDPR();
    this.bindUI();
    this.setupPWA();
    this.buildEvolutionStrip();
    this.applyLanguage();
    if (!this.tryRestoreGame()) {
      this.startNewGame();
    }

    this.lastTime = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  loadLocalStats() {
    try {
      const raw = localStorage.getItem(STORAGE_STATS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          treesMerged: Number(parsed.treesMerged || 0),
          bestCombo: Math.max(1, Number(parsed.bestCombo || 1)),
        };
      }
    } catch {}
    return { treesMerged: 0, bestCombo: 1 };
  }

  saveLocalStats() {
    try {
      localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(this.localStats));
    } catch {}
  }

  setupPWA() {
    const installBtn = document.getElementById('installBtn');
    if (installBtn) {
      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        this.deferredInstallPrompt = e;
        installBtn.hidden = false;
      });
      window.addEventListener('appinstalled', () => {
        this.deferredInstallPrompt = null;
        installBtn.hidden = true;
      });
      installBtn.addEventListener('click', async () => {
        if (!this.deferredInstallPrompt) return;
        this.audio.playClick();
        this.deferredInstallPrompt.prompt();
        await this.deferredInstallPrompt.userChoice;
        this.deferredInstallPrompt = null;
        installBtn.hidden = true;
      });
    }

    // 仅在 http/https 下注册离线 Service Worker（单文件双击 file:// 自动跳过）
    if (
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // 切后台或关闭前立即保存单机进度
    const flushSave = () => {
      if (!this.isGameOver && this.world.bodies.length > 0) {
        this.saveGameState();
      }
    };
    window.addEventListener('beforeunload', flushSave);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushSave();
    });
  }

  saveGameState() {
    if (this.isGameOver) {
      this.clearSavedGame();
      return;
    }
    try {
      const payload = {
        v: 1,
        score: this.score,
        maxCombo: this.maxCombo,
        maxUnlockedLevel: this.maxUnlockedLevel,
        currentLevel: this.currentLevel,
        nextLevel: this.nextLevel,
        shakeCharges: this.shakeCharges,
        wandCharges: this.wandCharges,
        nextRechargeScore: this.nextRechargeScore,
        treeCelebrated: this.treeCelebrated,
        bodies: this.world.bodies.map((b) => ({
          x: Math.round(b.x * 10) / 10,
          y: Math.round(b.y * 10) / 10,
          vx: Math.round(b.vx * 10) / 10,
          vy: Math.round(b.vy * 10) / 10,
          level: b.level,
          angle: Math.round(b.angle * 100) / 100,
          omega: Math.round(b.omega * 100) / 100,
          hasCollided: b.hasCollided,
        })),
      };
      localStorage.setItem(STORAGE_SAVE_KEY, JSON.stringify(payload));
      this.saveDirty = false;
    } catch {}
  }

  clearSavedGame() {
    try {
      localStorage.removeItem(STORAGE_SAVE_KEY);
    } catch {}
  }

  tryRestoreGame() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || data.v !== 1 || !Array.isArray(data.bodies) || data.bodies.length === 0) {
        return false;
      }

      this.world.reset();
      this.effects.particles = [];
      this.effects.rings = [];
      this.effects.floatingTexts = [];

      this.score = Number(data.score || 0);
      this.maxCombo = Math.max(1, Number(data.maxCombo || 1));
      this.comboCount = 0;
      this.comboTimer = 0;
      this.maxUnlockedLevel = Math.min(ITEMS.length - 1, Math.max(0, Number(data.maxUnlockedLevel || 0)));
      this.currentLevel = Math.min(GAME_CONFIG.MAX_SPAWN_LEVEL, Math.max(0, Number(data.currentLevel || 0)));
      this.nextLevel = Math.min(GAME_CONFIG.MAX_SPAWN_LEVEL, Math.max(0, Number(data.nextLevel || 0)));
      this.shakeCharges = Math.max(0, Number(data.shakeCharges ?? 1));
      this.wandCharges = Math.max(0, Number(data.wandCharges ?? 1));
      this.nextRechargeScore = Math.max(1200, Number(data.nextRechargeScore || 1200));
      this.treeCelebrated = Boolean(data.treeCelebrated);

      for (const item of data.bodies) {
        const lv = Math.min(ITEMS.length - 1, Math.max(0, Number(item.level || 0)));
        const body = this.world.addBody(item.x, item.y, lv, {
          vx: item.vx || 0,
          vy: item.vy || 0,
          angle: item.angle || 0,
          omega: item.omega || 0,
        });
        body.hasCollided = Boolean(item.hasCollided);
        body.age = 1.5;
      }

      this.aimX = GAME_CONFIG.WIDTH / 2;
      this.canDrop = true;
      this.dropCooldown = 0;
      this.isGameOver = false;
      this.dangerTimer = 0;
      this.setWandMode(false);
      this.closeModal();
      this.updateHUD();
      this.drawNextPreview();
      this.showToast(I18N[this.lang].resumedSave);
      return true;
    } catch {
      this.clearSavedGame();
      return false;
    }
  }

  setupCanvasDPR() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = GAME_CONFIG.WIDTH * dpr;
    this.canvas.height = GAME_CONFIG.HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nSize = 72;
    this.nextCanvas.width = nSize * dpr;
    this.nextCanvas.height = nSize * dpr;
    this.nextCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  bindUI() {
    const getCanvasX = (clientX) => {
      const rect = this.canvas.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * GAME_CONFIG.WIDTH;
    };
    const getCanvasPos = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * GAME_CONFIG.WIDTH,
        y: ((clientY - rect.top) / rect.height) * GAME_CONFIG.HEIGHT,
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.ensureContext();
      if (this.isGameOver) return;
      const pos = getCanvasPos(e.clientX, e.clientY);

      // 魔法棒消除模式
      if (this.wandMode) {
        const hit = this.world.findBodyAt(pos.x, pos.y);
        if (hit) {
          this.useMagicWandOn(hit);
        }
        return;
      }

      this.pointerActive = true;
      this.setAimX(pos.x);
      this.canvas.setPointerCapture?.(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.isGameOver || this.wandMode) return;
      if (this.pointerActive || e.pointerType === 'mouse') {
        this.setAimX(getCanvasX(e.clientX));
      }
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (!this.pointerActive) return;
      this.pointerActive = false;
      if (!this.isGameOver && !this.wandMode) {
        this.setAimX(getCanvasX(e.clientX));
        this.dropCurrentBall();
      }
    });

    this.canvas.addEventListener('pointercancel', () => {
      this.pointerActive = false;
    });

    // 键盘支持（左右键 / AD + 空格投下）
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = true;
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (!this.isGameOver && document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          this.audio.ensureContext();
          this.dropCurrentBall();
        }
      } else if (e.key === 'Escape' && this.wandMode) {
        this.setWandMode(false);
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = false;
      }
    });

    // 顶部控制按钮
    document.getElementById('langBtn').addEventListener('click', () => {
      this.audio.playClick();
      this.lang = this.lang === 'zh' ? 'en' : 'zh';
      localStorage.setItem(STORAGE_LANG_KEY, this.lang);
      this.applyLanguage();
    });

    document.getElementById('sfxBtn').addEventListener('click', () => {
      const on = this.audio.toggleSfx();
      document.getElementById('sfxBtn').classList.toggle('is-muted', !on);
    });

    document.getElementById('bgmBtn').addEventListener('click', () => {
      const on = this.audio.toggleBgm();
      this.updateBgmUI();
      this.audio.playClick();
      if (on) {
        this.announceCurrentTrack();
      }
    });

    document.getElementById('nextTrackBtn').addEventListener('click', () => {
      this.audio.nextTrack();
      this.updateBgmUI();
      this.announceCurrentTrack();
    });

    document.getElementById('restartBtn').addEventListener('click', () => {
      this.audio.playClick();
      this.startNewGame();
    });

    document.getElementById('shareBtn').addEventListener('click', () => {
      this.audio.playClick();
      this.openPosterModal(false);
    });

    // 道具按钮
    document.getElementById('shakeBtn').addEventListener('click', () => {
      this.audio.ensureContext();
      this.triggerShakePower();
    });

    document.getElementById('wandBtn').addEventListener('click', () => {
      this.audio.ensureContext();
      if (this.isGameOver) return;
      if (this.wandMode) {
        this.setWandMode(false);
        return;
      }
      if (this.wandCharges <= 0) {
        this.showToast(I18N[this.lang].noUses);
        return;
      }
      if (this.world.bodies.length === 0) return;
      this.audio.playClick();
      this.setWandMode(true);
    });

    // 弹窗按钮
    document.getElementById('modalRestartBtn').addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
      this.startNewGame();
    });

    document.getElementById('modalCloseBtn').addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
    });

    document.getElementById('downloadPosterBtn').addEventListener('click', () => {
      this.audio.playClick();
      const poster = renderSharePoster({
        score: this.score,
        bestScore: this.bestScore,
        maxLevel: this.maxUnlockedLevel,
        maxCombo: this.maxCombo,
        lang: this.lang,
      });
      const link = document.createElement('a');
      link.download = `merry-merge-christmas-${this.score}.png`;
      link.href = poster.toDataURL('image/png');
      link.click();
    });

    document.getElementById('postToXBtn').addEventListener('click', () => {
      this.audio.playClick();
      const t = I18N[this.lang];
      const item = ITEMS[this.maxUnlockedLevel];
      const itemName = this.lang === 'zh' ? item.nameZh : item.nameEn;
      const text = t.tweetTemplate(this.score, itemName, getFestiveTitle(this.score, this.lang));
      const intentUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
      window.open(intentUrl, '_blank', 'noopener,noreferrer');
    });

    document.getElementById('copyTweetBtn').addEventListener('click', async () => {
      this.audio.playClick();
      const t = I18N[this.lang];
      const item = ITEMS[this.maxUnlockedLevel];
      const itemName = this.lang === 'zh' ? item.nameZh : item.nameEn;
      const text = t.tweetTemplate(this.score, itemName, getFestiveTitle(this.score, this.lang));
      try {
        await navigator.clipboard.writeText(text);
        this.showToast(t.copied);
      } catch {
        window.prompt(t.copyTweet, text);
      }
    });
  }

  buildEvolutionStrip() {
    const container = document.getElementById('evolutionStrip');
    container.innerHTML = '';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    ITEMS.forEach((item) => {
      const cell = document.createElement('div');
      cell.className = 'evo-item';
      cell.dataset.level = String(item.level);

      const c = document.createElement('canvas');
      const sz = 44;
      c.width = sz * dpr;
      c.height = sz * dpr;
      c.style.width = `${sz}px`;
      c.style.height = `${sz}px`;
      const cctx = c.getContext('2d');
      cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cctx.translate(sz / 2, sz / 2);
      drawChristmasItem(cctx, item.level, 18, { mood: 'normal', sparklePhase: 0.8 });

      const label = document.createElement('span');
      label.className = 'evo-name';
      label.dataset.level = String(item.level);

      cell.appendChild(c);
      cell.appendChild(label);
      container.appendChild(cell);
    });
  }

  applyLanguage() {
    const t = I18N[this.lang];
    document.documentElement.lang = this.lang === 'zh' ? 'zh-CN' : 'en';
    document.getElementById('gameTitle').textContent = t.title;
    document.getElementById('gameSubtitle').textContent = t.subtitle;
    document.getElementById('scoreLabel').textContent = t.score;
    document.getElementById('bestLabel').textContent = t.best;
    document.getElementById('nextLabel').textContent = t.next;
    document.getElementById('evoTitle').textContent = t.evolution;
    document.getElementById('shakeBtnText').textContent = t.shakeBtn;
    document.getElementById('shakeBtn').title = t.shakeDesc;
    document.getElementById('wandBtnText').textContent = t.wandBtn;
    document.getElementById('wandBtn').title = t.wandDesc;
    document.getElementById('restartBtnText').textContent = t.restart;
    document.getElementById('shareBtnText').textContent = t.share;
    document.getElementById('bgmBtnText').textContent = t.bgm;
    document.getElementById('sfxBtnText').textContent = t.sfx;
    this.updateBgmUI();
    const installText = document.getElementById('installBtnText');
    if (installText) installText.textContent = t.installApp;
    const treesLabel = document.getElementById('treesCountLabel');
    if (treesLabel) treesLabel.textContent = t.treesCountLabel;
    const bestComboLabel = document.getElementById('bestComboLabel');
    if (bestComboLabel) bestComboLabel.textContent = t.bestComboLabel;
    document.getElementById('controlsHint').textContent = t.controlsHint;
    document.getElementById('wandBanner').textContent = t.wandActive;
    document.getElementById('langBtn').textContent = this.lang === 'zh' ? 'EN' : '中文';

    // 图鉴名称
    document.querySelectorAll('.evo-name').forEach((el) => {
      const lv = Number(el.dataset.level);
      el.textContent = this.lang === 'zh' ? ITEMS[lv].nameZh : ITEMS[lv].nameEn;
    });

    // 弹窗文本
    document.getElementById('modalRestartBtn').textContent = t.playAgain;
    document.getElementById('downloadPosterBtn').textContent = t.downloadPoster;
    document.getElementById('postToXBtn').textContent = t.postToX;
    document.getElementById('copyTweetBtn').textContent = t.copyTweet;
  }

  pickRandomSpawnLevel() {
    // 权重偏向 Lv.0 ~ Lv.2，偶有 Lv.3 ~ Lv.4，手感最丝滑有趣
    const r = Math.random();
    if (r < 0.34) return 0;
    if (r < 0.64) return 1;
    if (r < 0.85) return 2;
    if (r < 0.96) return 3;
    return 4;
  }

  startNewGame() {
    this.world.reset();
    this.effects.particles = [];
    this.effects.rings = [];
    this.effects.floatingTexts = [];
    this.score = 0;
    this.maxCombo = 1;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.maxUnlockedLevel = 0;
    this.currentLevel = this.pickRandomSpawnLevel();
    this.nextLevel = this.pickRandomSpawnLevel();
    this.aimX = GAME_CONFIG.WIDTH / 2;
    this.canDrop = true;
    this.dropCooldown = 0;
    this.isGameOver = false;
    this.dangerTimer = 0;
    this.screenShake = 0;
    this.treeCelebrated = false;

    this.shakeCharges = 1;
    this.wandCharges = 1;
    this.nextRechargeScore = 1200;
    this.setWandMode(false);
    this.closeModal();
    this.clearSavedGame();

    this.updateHUD();
    this.drawNextPreview();
  }

  setAimX(x) {
    const r = ITEMS[this.currentLevel].radius;
    const minX = GAME_CONFIG.WALL_THICKNESS + r + 2;
    const maxX = GAME_CONFIG.WIDTH - GAME_CONFIG.WALL_THICKNESS - r - 2;
    this.aimX = Math.max(minX, Math.min(maxX, x));
  }

  dropCurrentBall() {
    if (!this.canDrop || this.isGameOver || this.wandMode) return;
    this.setAimX(this.aimX);
    this.world.addBody(this.aimX, GAME_CONFIG.SPAWN_Y, this.currentLevel, {
      vx: (Math.random() - 0.5) * 8,
      vy: 40,
    });
    this.audio.playDrop();

    this.currentLevel = this.nextLevel;
    this.nextLevel = this.pickRandomSpawnLevel();
    this.setAimX(this.aimX);
    this.drawNextPreview();

    this.canDrop = false;
    this.dropCooldown = GAME_CONFIG.DROP_COOLDOWN_MS / 1000;
    this.saveDirty = true;
  }

  handleMerge(a, b, mx, my) {
    const curLevel = a.level;

    // 连击计数
    if (this.comboTimer > 0) {
      this.comboCount++;
    } else {
      this.comboCount = 1;
    }
    this.comboTimer = GAME_CONFIG.COMBO_WINDOW_MS / 1000;
    this.maxCombo = Math.max(this.maxCombo, this.comboCount);
    if (this.comboCount > this.localStats.bestCombo) {
      this.localStats.bestCombo = this.comboCount;
      this.saveLocalStats();
    }
    this.saveDirty = true;

    // 彩蛋：两棵 Lv.10 超级圣诞树碰撞 -> 圣诞奇迹大爆发！
    if (curLevel >= ITEMS.length - 1) {
      const bonus = GAME_CONFIG.MIRACLE_BONUS;
      this.addScore(bonus);
      this.world.applyMergeWave(mx, my, 150, 320);
      this.effects.spawnMiracleFireworks();
      this.effects.spawnFloatingText(
        GAME_CONFIG.WIDTH / 2,
        my - 20,
        I18N[this.lang].miracleCelebration,
        '#ffe066',
        26
      );
      this.screenShake = Math.max(this.screenShake, 14);
      this.audio.playCelebration();
      this.showToast(I18N[this.lang].miracleCelebration);
      return;
    }

    const newLevel = curLevel + 1;
    const newDef = ITEMS[newLevel];
    // 确保新球不会超出边界
    const clampedX = Math.max(
      GAME_CONFIG.WALL_THICKNESS + newDef.radius,
      Math.min(GAME_CONFIG.WIDTH - GAME_CONFIG.WALL_THICKNESS - newDef.radius, mx)
    );
    const clampedY = Math.min(GAME_CONFIG.FLOOR_Y - newDef.radius, my);

    const spawned = this.world.addBody(clampedX, clampedY, newLevel, {
      vx: (a.vx + b.vx) * 0.25,
      vy: Math.min(-75, (a.vy + b.vy) * 0.2),
      spawnPop: true,
    });
    spawned.hasCollided = true;

    // 温柔向外推开周围小球，制造欢快连锁！
    this.world.applyMergeWave(clampedX, clampedY, newDef.radius, 140 + newLevel * 18);

    // 加分（连击有额外加成）
    const comboMult = this.comboCount > 1 ? 1 + (this.comboCount - 1) * 0.25 : 1;
    const gained = Math.round(newDef.score * comboMult);
    this.addScore(gained);

    // 视觉粒子 + 飘分
    this.effects.spawnMergeBurst(clampedX, clampedY, newLevel);
    this.effects.spawnFloatingText(clampedX, clampedY - newDef.radius * 0.5, `+${gained}`, '#fff59d', 20 + newLevel);

    if (this.comboCount >= 2) {
      const texts = COMBO_TEXTS[this.lang];
      const msg = texts[Math.min(this.comboCount, texts.length - 1)];
      this.effects.spawnFloatingText(clampedX, clampedY - newDef.radius - 18, msg, '#ff9aa2', 22);
      this.screenShake = Math.max(this.screenShake, Math.min(10, 3 + this.comboCount * 1.4));
    } else if (newLevel >= 6) {
      this.screenShake = Math.max(this.screenShake, 4.5);
    }

    // 音效
    if (newLevel === ITEMS.length - 1) {
      this.localStats.treesMerged += 1;
      this.saveLocalStats();
      this.audio.playCelebration();
      this.effects.spawnMiracleFireworks();
      this.screenShake = 12;
      if (!this.treeCelebrated) {
        this.treeCelebrated = true;
        this.showToast(I18N[this.lang].treeCelebration);
      }
    } else {
      this.audio.playMerge(newLevel, this.comboCount);
    }

    // 解锁图鉴
    if (newLevel > this.maxUnlockedLevel) {
      this.maxUnlockedLevel = newLevel;
      const itemName = this.lang === 'zh' ? newDef.nameZh : newDef.nameEn;
      if (newLevel >= 5 && newLevel < ITEMS.length - 1) {
        this.showToast(`✨ ${I18N[this.lang].unlocked}${itemName}！`);
      }
    }

    this.updateHUD();
  }

  addScore(points) {
    this.score += points;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem(STORAGE_BEST_KEY, String(this.bestScore));
    }
    // 每达到 1200 分赠送 1 次随机道具充能，鼓励爽玩！
    if (this.score >= this.nextRechargeScore) {
      this.nextRechargeScore += 1200;
      if (this.shakeCharges <= this.wandCharges) {
        this.shakeCharges = Math.min(3, this.shakeCharges + 1);
      } else {
        this.wandCharges = Math.min(3, this.wandCharges + 1);
      }
      this.showToast(`🎁 ${I18N[this.lang].wandRefund}`);
    }
    this.updateHUD();
  }

  triggerShakePower() {
    if (this.isGameOver) return;
    if (this.shakeCharges <= 0) {
      this.showToast(I18N[this.lang].noUses);
      return;
    }
    if (this.world.bodies.length === 0) return;

    this.shakeCharges--;
    this.world.applyShakeImpulse();
    this.screenShake = 11;
    this.audio.playShake();
    this.saveDirty = true;
    this.updateHUD();
  }

  setWandMode(active) {
    this.wandMode = active;
    document.getElementById('wandBtn').classList.toggle('is-active', active);
    document.getElementById('wandBanner').classList.toggle('is-visible', active);
    this.canvas.classList.toggle('wand-cursor', active);
  }

  useMagicWandOn(body) {
    this.world.removeBody(body.id);
    this.wandCharges--;
    this.setWandMode(false);
    this.effects.spawnMergeBurst(body.x, body.y, body.level, 1.1);
    this.effects.spawnFloatingText(body.x, body.y, '✨ POOF!', '#80ffdb', 22);
    this.audio.playMagicPop();
    this.saveDirty = true;
    this.updateHUD();
  }

  updateHUD() {
    document.getElementById('scoreValue').textContent = String(this.score);
    document.getElementById('bestValue').textContent = String(this.bestScore);
    const treesVal = document.getElementById('treesCountValue');
    if (treesVal) treesVal.textContent = String(this.localStats.treesMerged);
    const bestComboVal = document.getElementById('bestComboValue');
    if (bestComboVal) bestComboVal.textContent = `x${this.localStats.bestCombo}`;
    document.getElementById('shakeCount').textContent = String(this.shakeCharges);
    document.getElementById('wandCount').textContent = String(this.wandCharges);
    document.getElementById('shakeBtn').disabled = this.shakeCharges <= 0;
    document.getElementById('wandBtn').disabled = this.wandCharges <= 0 && !this.wandMode;

    document.querySelectorAll('.evo-item').forEach((el) => {
      const lv = Number(el.dataset.level);
      el.classList.toggle('is-unlocked', lv <= this.maxUnlockedLevel);
      el.classList.toggle('is-highest', lv === this.maxUnlockedLevel);
    });
  }

  drawNextPreview() {
    const ctx = this.nextCtx;
    ctx.clearRect(0, 0, 72, 72);
    ctx.save();
    ctx.translate(36, 36);
    drawChristmasItem(ctx, this.nextLevel, 24, { mood: 'happy', sparklePhase: 0.6 });
    ctx.restore();
  }

  updateBgmUI() {
    const bgmBtn = document.getElementById('bgmBtn');
    const nextTrackBtn = document.getElementById('nextTrackBtn');
    const track = this.audio.getCurrentTrack();
    const trackName = this.lang === 'zh' ? track.nameZh : track.nameEn;
    bgmBtn.classList.toggle('is-active', this.audio.bgmEnabled);
    bgmBtn.title = `${this.audio.trackIndex + 1}/5 · ${trackName}`;
    if (nextTrackBtn) {
      nextTrackBtn.classList.toggle('is-active', this.audio.bgmEnabled);
      nextTrackBtn.title = `${I18N[this.lang].nextTrack} (${this.audio.trackIndex + 1}/5 · ${trackName})`;
      const label = document.getElementById('trackBadge');
      if (label) label.textContent = `${this.audio.trackIndex + 1}/5`;
    }
  }

  announceCurrentTrack() {
    const track = this.audio.getCurrentTrack();
    const trackName = this.lang === 'zh' ? track.nameZh : track.nameEn;
    this.showToast(`🎵 ${I18N[this.lang].nowPlaying}${trackName} (${this.audio.trackIndex + 1}/5)`);
  }

  showToast(message) {
    const toast = document.getElementById('toastBanner');
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  triggerGameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.clearSavedGame();
    this.setWandMode(false);
    this.audio.playGameOver();
    this.openPosterModal(true);
  }

  openPosterModal(isGameOverModal) {
    const t = I18N[this.lang];
    const modal = document.getElementById('resultModal');
    const titleEl = document.getElementById('modalTitle');
    const subEl = document.getElementById('modalSub');

    titleEl.textContent = isGameOverModal ? t.gameOverTitle : t.share;
    subEl.textContent = t.gameOverSub;

    // 渲染实时战绩海报预览图
    const posterCanvas = renderSharePoster({
      score: this.score,
      bestScore: this.bestScore,
      maxLevel: this.maxUnlockedLevel,
      maxCombo: this.maxCombo,
      lang: this.lang,
    });
    const previewImg = document.getElementById('posterPreview');
    previewImg.src = posterCanvas.toDataURL('image/png');

    document.getElementById('modalCloseBtn').style.display = isGameOverModal ? 'none' : 'inline-flex';
    modal.classList.add('is-open');
  }

  closeModal() {
    document.getElementById('resultModal').classList.remove('is-open');
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.update(dt);
    this.render();

    requestAnimationFrame((ts) => this.loop(ts));
  }

  update(dt) {
    this.hoverPhase += dt * 3.2;

    // 键盘丝滑移动瞄准
    if (!this.isGameOver && !this.wandMode) {
      const moveSpeed = 340;
      if (this.keys.left) this.setAimX(this.aimX - moveSpeed * dt);
      if (this.keys.right) this.setAimX(this.aimX + moveSpeed * dt);
    }

    if (!this.canDrop) {
      this.dropCooldown -= dt;
      if (this.dropCooldown <= 0) {
        this.canDrop = true;
      }
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
      }
    }

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 28);
    }

    if (!this.isGameOver) {
      this.world.step(dt);

      // 周期性自动存档（每 1.2 秒如有变动写入一次，性能零负担）
      if (this.saveDirty) {
        this.autoSaveTimer += dt;
        if (this.autoSaveTimer >= 1.2) {
          this.autoSaveTimer = 0;
          this.saveGameState();
        }
      }

      // 警戒线检测（有温柔的 2.8 秒宽限倒计时，避免弹跳误判）
      if (this.world.hasDangerOverflow()) {
        this.dangerTimer += dt * 1000;
        if (this.dangerTimer >= GAME_CONFIG.GAME_OVER_GRACE_MS) {
          this.triggerGameOver();
        }
      } else {
        this.dangerTimer = Math.max(0, this.dangerTimer - dt * 2400);
      }
    }

    this.effects.update(dt);
  }

  render() {
    const ctx = this.ctx;
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;

    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // 轻微震动特效
    if (this.screenShake > 0.2) {
      const ox = (Math.random() - 0.5) * this.screenShake;
      const oy = (Math.random() - 0.5) * this.screenShake;
      ctx.translate(ox, oy);
    }

    // 1. 盒内暖冬渐变背景
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, 'rgba(20, 48, 56, 0.85)');
    bgGrad.addColorStop(0.65, 'rgba(15, 36, 44, 0.9)');
    bgGrad.addColorStop(1, 'rgba(28, 22, 42, 0.94)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. 底部积雪丘陵剪影
    ctx.fillStyle = 'rgba(230, 246, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - 56);
    ctx.quadraticCurveTo(W * 0.28, H - 96, W * 0.56, H - 62);
    ctx.quadraticCurveTo(W * 0.82, H - 36, W, H - 72);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // 3. 盒内漂浮雪花
    this.effects.drawSnow(ctx);

    // 4. 警戒虚线（平时柔和隐藏感，接近越线时发光脉冲 + 倒计时进度）
    const dangerRatio = Math.min(1, this.dangerTimer / GAME_CONFIG.GAME_OVER_GRACE_MS);
    ctx.save();
    ctx.setLineDash([9, 8]);
    ctx.lineWidth = dangerRatio > 0.05 ? 3 : 2;
    ctx.strokeStyle =
      dangerRatio > 0.05
        ? `rgba(255, 82, 102, ${0.55 + Math.sin(this.hoverPhase * 4) * 0.35})`
        : 'rgba(255, 220, 175, 0.25)';
    ctx.beginPath();
    ctx.moveTo(GAME_CONFIG.WALL_THICKNESS, GAME_CONFIG.DANGER_LINE_Y);
    ctx.lineTo(W - GAME_CONFIG.WALL_THICKNESS, GAME_CONFIG.DANGER_LINE_Y);
    ctx.stroke();

    if (dangerRatio > 0.08) {
      const secLeft = Math.max(0.1, (GAME_CONFIG.GAME_OVER_GRACE_MS - this.dangerTimer) / 1000).toFixed(1);
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff6b7a';
      ctx.font = '800 13px "Fredoka", "PingFang SC", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`⚠️ ${I18N[this.lang].dangerWarn} ${secLeft}s`, W - 22, GAME_CONFIG.DANGER_LINE_Y - 8);
    }
    ctx.restore();

    // 5. 瞄准发光虚线 & 待投放小可爱
    if (this.canDrop && !this.isGameOver && !this.wandMode) {
      const def = ITEMS[this.currentLevel];
      ctx.save();
      const lineGrad = ctx.createLinearGradient(this.aimX, GAME_CONFIG.SPAWN_Y, this.aimX, GAME_CONFIG.FLOOR_Y);
      lineGrad.addColorStop(0, 'rgba(255, 234, 167, 0.52)');
      lineGrad.addColorStop(1, 'rgba(255, 234, 167, 0.04)');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 7]);
      ctx.beginPath();
      ctx.moveTo(this.aimX, GAME_CONFIG.SPAWN_Y + def.radius);
      ctx.lineTo(this.aimX, GAME_CONFIG.FLOOR_Y);
      ctx.stroke();
      ctx.restore();

      // 待投球体（轻微漂浮呼吸感）
      const bobY = Math.sin(this.hoverPhase) * 2.5;
      ctx.save();
      ctx.translate(this.aimX, GAME_CONFIG.SPAWN_Y + bobY);
      drawChristmasItem(ctx, this.currentLevel, def.radius, {
        mood: 'normal',
        blinking: false,
        sparklePhase: this.hoverPhase,
      });
      ctx.restore();
    }

    // 6. 绘制盒内所有物理圣诞球体
    for (const b of this.world.bodies) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.scale(b.scaleX, b.scaleY);

      // 魔法棒模式下给每个球加柔和瞄准光圈
      if (this.wandMode) {
        ctx.strokeStyle = `rgba(128, 255, 219, ${0.5 + Math.sin(this.hoverPhase * 3) * 0.35})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      drawChristmasItem(ctx, b.level, b.radius, {
        mood: b.mood,
        blinking: b.blinkDuration > 0,
        lookX: b.lookX,
        lookY: b.lookY,
        sparklePhase: b.sparklePhase,
      });
      ctx.restore();
    }

    // 7. 粒子、光环与漂浮连击字
    this.effects.drawEffects(ctx);

    // 8. 拐杖糖暖木玻璃边框
    this.drawContainerFrame(ctx, W, H);

    ctx.restore();
  }

  drawContainerFrame(ctx, W, H) {
    const wt = GAME_CONFIG.WALL_THICKNESS;
    // 左右暖木墙与底板
    const woodGrad = ctx.createLinearGradient(0, 0, W, 0);
    woodGrad.addColorStop(0, '#c83e4d');
    woodGrad.addColorStop(0.5, '#e85d68');
    woodGrad.addColorStop(1, '#c83e4d');

    ctx.fillStyle = woodGrad;
    // 左墙
    ctx.fillRect(0, GAME_CONFIG.DANGER_LINE_Y - 22, wt, H - GAME_CONFIG.DANGER_LINE_Y + 22);
    // 右墙
    ctx.fillRect(W - wt, GAME_CONFIG.DANGER_LINE_Y - 22, wt, H - GAME_CONFIG.DANGER_LINE_Y + 22);
    // 底板
    ctx.fillRect(0, GAME_CONFIG.FLOOR_Y, W, H - GAME_CONFIG.FLOOR_Y);

    // 拐杖糖白色斜条纹装饰
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, GAME_CONFIG.DANGER_LINE_Y - 22, wt, H);
    ctx.rect(W - wt, GAME_CONFIG.DANGER_LINE_Y - 22, wt, H);
    ctx.rect(0, GAME_CONFIG.FLOOR_Y, W, H - GAME_CONFIG.FLOOR_Y);
    ctx.clip();

    ctx.strokeStyle = 'rgba(255, 248, 240, 0.65)';
    ctx.lineWidth = 6;
    for (let d = -H; d < W + H; d += 24) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + H, H);
      ctx.stroke();
    }
    ctx.restore();

    // 墙顶小积雪帽
    ctx.fillStyle = '#f4fbff';
    ctx.beginPath();
    ctx.ellipse(wt / 2, GAME_CONFIG.DANGER_LINE_Y - 22, wt * 0.72, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(W - wt / 2, GAME_CONFIG.DANGER_LINE_Y - 22, wt * 0.72, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new MerryMergeGame();
});
