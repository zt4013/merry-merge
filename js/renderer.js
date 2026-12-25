// 高品质 Canvas 矢量手绘角色绘制、动态表情、粒子与圣诞氛围渲染

import { GAME_CONFIG, ITEMS } from './config.js';

// 绘制可爱的眼睛和嘴巴（支持 normal / happy / surprised / dizzy / nervous + 眨眼）
function drawCuteFace(ctx, r, opts = {}) {
  const {
    mood = 'normal',
    blinking = false,
    lookX = 0,
    lookY = 0,
    eyeY = 0.04,
    eyeSpread = 0.32,
    eyeScale = 1,
    cheekColor = 'rgba(255, 118, 140, 0.55)',
    mouthY = 0.24,
    darkBg = false,
    hideMouth = false,
    glasses = false,
  } = opts;

  const ex = r * eyeSpread;
  const ey = r * eyeY;
  const er = Math.max(2.2, r * 0.105 * eyeScale);
  const lx = lookX * er * 0.45;
  const ly = lookY * er * 0.35;

  // 腮红
  ctx.fillStyle = cheekColor;
  ctx.beginPath();
  ctx.ellipse(-ex * 1.28, ey + r * 0.14, r * 0.14, r * 0.085, 0, 0, Math.PI * 2);
  ctx.ellipse(ex * 1.28, ey + r * 0.14, r * 0.14, r * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();

  const strokeCol = darkBg ? '#fff8eb' : '#2c1e28';
  ctx.strokeStyle = strokeCol;
  ctx.fillStyle = strokeCol;
  ctx.lineWidth = Math.max(1.8, r * 0.065);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 眼睛
  if (mood === 'happy') {
    // 笑弯弯 ^ ^
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(dir * ex, ey + er * 0.3, er * 1.05, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  } else if (mood === 'surprised') {
    // 惊慌 > <
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * ex - dir * er * 0.8, ey - er * 0.65);
      ctx.lineTo(dir * ex + dir * er * 0.5, ey);
      ctx.lineTo(dir * ex - dir * er * 0.8, ey + er * 0.65);
      ctx.stroke();
    }
  } else if (mood === 'dizzy') {
    // 晕乎乎 @ @
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(dir * ex, ey, er * 0.95, 0, Math.PI * 1.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dir * ex, ey, er * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (blinking) {
    // 闭眼眨眼 - -
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * ex - er * 0.9, ey);
      ctx.lineTo(dir * ex + er * 0.9, ey);
      ctx.stroke();
    }
  } else {
    // 亮晶晶大黑豆眼
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(dir * ex + lx, ey + ly, er, 0, Math.PI * 2);
      ctx.fill();
      // 眼睛高光
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(dir * ex + lx - er * 0.3, ey + ly - er * 0.32, er * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(dir * ex + lx + er * 0.25, ey + ly + er * 0.28, er * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = strokeCol;
    }
  }

  // 圣诞老人的金丝小眼镜
  if (glasses) {
    ctx.strokeStyle = '#f4c542';
    ctx.lineWidth = Math.max(1.8, r * 0.032);
    ctx.beginPath();
    ctx.arc(-ex, ey, er * 1.9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex, ey, er * 1.9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-ex + er * 1.9, ey);
    ctx.lineTo(ex - er * 1.9, ey);
    ctx.stroke();
  }

  // 紧张汗滴
  if (mood === 'nervous') {
    ctx.fillStyle = '#6ad4ff';
    ctx.beginPath();
    ctx.moveTo(ex * 1.5, ey - r * 0.22);
    ctx.quadraticCurveTo(ex * 1.72, ey - r * 0.04, ex * 1.5, ey + r * 0.04);
    ctx.quadraticCurveTo(ex * 1.28, ey - r * 0.04, ex * 1.5, ey - r * 0.22);
    ctx.fill();
  }

  if (hideMouth) return;

  // 嘴巴
  const my = r * mouthY;
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = Math.max(1.6, r * 0.055);
  if (mood === 'surprised' || mood === 'nervous') {
    ctx.fillStyle = '#ff6b81';
    ctx.beginPath();
    ctx.ellipse(0, my, r * 0.085, r * 0.105, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'happy') {
    ctx.fillStyle = '#ff6b81';
    ctx.beginPath();
    ctx.arc(0, my - r * 0.03, r * 0.15, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'dizzy') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.11, my);
    ctx.quadraticCurveTo(-r * 0.05, my - r * 0.06, 0, my);
    ctx.quadraticCurveTo(r * 0.05, my + r * 0.06, r * 0.11, my);
    ctx.stroke();
  } else {
    // 软萌猫咪/甜笑嘴 w
    ctx.beginPath();
    ctx.arc(-r * 0.065, my - r * 0.02, r * 0.07, 0.15 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.065, my - r * 0.02, r * 0.07, 0.1 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
}

// 通用柔光球体底座
function drawSphereBase(ctx, r, lightCol, midCol, darkCol, rimCol = 'rgba(255,255,255,0.45)') {
  const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.1, 0, 0, r);
  grad.addColorStop(0, lightCol);
  grad.addColorStop(0.68, midCol);
  grad.addColorStop(1, darkCol);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // 细微轮廓让每个圆球界限清晰、软萌有立体感
  ctx.strokeStyle = 'rgba(42, 22, 34, 0.22)';
  ctx.lineWidth = Math.max(1.5, r * 0.042);
  ctx.stroke();

  // 顶部奶油高光
  ctx.fillStyle = rimCol;
  ctx.beginPath();
  ctx.ellipse(-r * 0.32, -r * 0.42, r * 0.26, r * 0.14, -0.55, 0, Math.PI * 2);
  ctx.fill();
}

// 统一渲染任意等级的圣诞角色（游戏主画布、预览槽、图鉴、战绩海报共用！）
export function drawChristmasItem(ctx, level, radius, state = {}) {
  const r = radius;
  const {
    mood = 'normal',
    blinking = false,
    lookX = 0,
    lookY = 0,
    sparklePhase = 0,
  } = state;

  ctx.save();

  switch (level) {
    case 0: {
      // Lv.1 雪团团 (Snowball)
      drawSphereBase(ctx, r, '#ffffff', '#e4f5ff', '#b5dcf5', 'rgba(255,255,255,0.85)');
      // 底部小红围巾
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#ff4d5a';
      ctx.fillRect(-r, r * 0.5, r * 2, r * 0.55);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-r * 0.5, r * 0.5, r * 0.18, r * 0.55);
      ctx.fillRect(r * 0.28, r * 0.5, r * 0.18, r * 0.55);
      ctx.restore();

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: -0.05,
        mouthY: 0.18,
      });
      break;
    }

    case 1: {
      // Lv.2 拐杖糖糖 (Candy Mint)
      drawSphereBase(ctx, r, '#ffffff', '#fff2f4', '#f7cfd6', 'rgba(255,255,255,0.75)');
      // 红白糖果旋转条纹
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#f03e4d';
      for (let k = 0; k < 6; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.55, -r * 0.18, r * 1.1, -r * 0.55);
        ctx.lineTo(r * 1.1, -r * 0.12);
        ctx.quadraticCurveTo(r * 0.45, r * 0.08, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      // 中间奶油脸底，保证表情超清晰
      ctx.fillStyle = 'rgba(255, 250, 248, 0.92)';
      ctx.beginPath();
      ctx.arc(0, r * 0.04, r * 0.62, 0, Math.PI * 2);
      ctx.fill();

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: -0.02,
        eyeSpread: 0.26,
        mouthY: 0.2,
      });
      break;
    }

    case 2: {
      // Lv.3 冬青红莓 (Holly Berry)
      drawSphereBase(ctx, r, '#ff7582', '#e63946', '#a81c2c', 'rgba(255,255,255,0.55)');
      // 头顶两片小冬青叶
      ctx.save();
      ctx.translate(0, -r * 0.72);
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.rotate(dir * 0.52);
        ctx.fillStyle = '#2dc66d';
        ctx.strokeStyle = '#15733e';
        ctx.lineWidth = Math.max(1.2, r * 0.04);
        ctx.beginPath();
        ctx.ellipse(dir * r * 0.32, 0, r * 0.34, r * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // 中间金黄小果蒂
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: 0.06,
        mouthY: 0.26,
        cheekColor: 'rgba(255, 210, 150, 0.55)',
      });
      break;
    }

    case 3: {
      // Lv.4 姜饼小人 (Gingerbread)
      drawSphereBase(ctx, r, '#e6a163', '#c87d44', '#945225', 'rgba(255,235,205,0.45)');
      // 奶油糖霜波浪刘海
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = '#fff7eb';
      ctx.lineWidth = r * 0.14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = -r; x <= r; x += r * 0.38) {
        ctx.quadraticCurveTo(x + r * 0.19, -r * 0.48, x + r * 0.38, -r * 0.68);
      }
      ctx.stroke();
      ctx.restore();

      // 下方两颗彩色糖豆纽扣
      ctx.fillStyle = '#ff4d5a';
      ctx.beginPath();
      ctx.arc(-r * 0.22, r * 0.62, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38d39f';
      ctx.beginPath();
      ctx.arc(r * 0.22, r * 0.62, r * 0.11, 0, Math.PI * 2);
      ctx.fill();

      // 白色领结
      ctx.fillStyle = '#ff4d5a';
      ctx.beginPath();
      ctx.moveTo(0, r * 0.44);
      ctx.lineTo(-r * 0.18, r * 0.36);
      ctx.lineTo(-r * 0.18, r * 0.52);
      ctx.closePath();
      ctx.moveTo(0, r * 0.44);
      ctx.lineTo(r * 0.18, r * 0.36);
      ctx.lineTo(r * 0.18, r * 0.52);
      ctx.closePath();
      ctx.fill();

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: -0.02,
        mouthY: 0.19,
        cheekColor: 'rgba(255, 130, 145, 0.55)',
      });
      break;
    }

    case 4: {
      // Lv.5 金叮当铃 (Jingle Bell)
      drawSphereBase(ctx, r, '#fff3b0', '#f7c548', '#c98818', 'rgba(255,255,255,0.75)');
      // 铃铛中缝线 + 底部孔
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(138, 82, 8, 0.45)';
      ctx.lineWidth = r * 0.07;
      ctx.beginPath();
      ctx.moveTo(-r, r * 0.48);
      ctx.quadraticCurveTo(0, r * 0.62, r, r * 0.48);
      ctx.stroke();
      ctx.fillStyle = '#7c4807';
      ctx.beginPath();
      ctx.arc(0, r * 0.58, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 顶部大红蝴蝶结
      ctx.save();
      ctx.translate(0, -r * 0.72);
      ctx.fillStyle = '#e63946';
      ctx.strokeStyle = '#9b1d28';
      ctx.lineWidth = Math.max(1.4, r * 0.035);
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * r * 0.25, 0, r * 0.25, r * 0.15, dir * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#ff6b78';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: -0.02,
        mouthY: 0.2,
      });
      break;
    }

    case 5: {
      // Lv.6 惊喜礼盒 (Gift Box)
      drawSphereBase(ctx, r, '#6ef0b8', '#2db87c', '#187951', 'rgba(255,255,255,0.45)');
      // 十字红金缎带
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-r * 0.15, -r, r * 0.3, r * 2);
      ctx.fillRect(-r, -r * 0.15, r * 2, r * 0.3);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = Math.max(1.5, r * 0.035);
      ctx.strokeRect(-r * 0.15, -r, r * 0.3, r * 2);
      ctx.strokeRect(-r, -r * 0.15, r * 2, r * 0.3);
      ctx.restore();

      // 奶油小卡片底托住可爱脸蛋
      ctx.fillStyle = '#fff9f0';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = Math.max(1.8, r * 0.04);
      ctx.beginPath();
      ctx.roundRect(-r * 0.56, -r * 0.32, r * 1.12, r * 0.76, r * 0.28);
      ctx.fill();
      ctx.stroke();

      // 顶部蓬松礼盒花结
      ctx.save();
      ctx.translate(0, -r * 0.78);
      ctx.fillStyle = '#ff4d5a';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * r * 0.26, 0, r * 0.26, r * 0.15, dir * -0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: -0.02,
        eyeSpread: 0.26,
        mouthY: 0.19,
      });
      break;
    }

    case 6: {
      // Lv.7 胖胖雪人 (Chubby Snowman)
      drawSphereBase(ctx, r, '#ffffff', '#edf7ff', '#c2dff5', 'rgba(255,255,255,0.85)');
      // 顶部小黑礼帽（裁剪在内圆边缘更圆润可爱）
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#2d3142';
      ctx.fillRect(-r, -r, r * 2, r * 0.45);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-r, -r * 0.62, r * 2, r * 0.12);
      // 底部条纹绿红围巾
      ctx.fillStyle = '#28a769';
      ctx.fillRect(-r, r * 0.56, r * 2, r * 0.5);
      ctx.fillStyle = '#e63946';
      for (let sx = -r; sx < r; sx += r * 0.42) {
        ctx.fillRect(sx, r * 0.56, r * 0.18, r * 0.5);
      }
      ctx.restore();

      // 礼帽上的冬青装饰
      ctx.fillStyle = '#2dc66d';
      ctx.beginPath();
      ctx.ellipse(r * 0.32, -r * 0.62, r * 0.16, r * 0.08, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff4d5a';
      ctx.beginPath();
      ctx.arc(r * 0.22, -r * 0.58, r * 0.06, 0, Math.PI * 2);
      ctx.fill();

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: -0.08,
        eyeSpread: 0.3,
        mouthY: 0.26,
      });

      // 胡萝卜鼻子
      ctx.fillStyle = '#ff7b29';
      ctx.strokeStyle = '#c44d0e';
      ctx.lineWidth = Math.max(1.2, r * 0.025);
      ctx.beginPath();
      ctx.moveTo(0, r * 0.02);
      ctx.lineTo(r * 0.24, r * 0.1);
      ctx.lineTo(0, r * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 7: {
      // Lv.8 红鼻驯鹿 (Rosy Reindeer)
      drawSphereBase(ctx, r, '#d99866', '#a8643a', '#703d1f', 'rgba(255,235,210,0.35)');
      // 奶油色脸颊与额头小鹿角
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.clip();
      // 额头画一对呆萌鹿角剪影在顶部边缘
      ctx.strokeStyle = '#5c3118';
      ctx.lineWidth = r * 0.11;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * r * 0.32, -r * 0.56);
        ctx.lineTo(dir * r * 0.48, -r * 0.92);
        ctx.moveTo(dir * r * 0.4, -r * 0.72);
        ctx.lineTo(dir * r * 0.24, -r * 0.85);
        ctx.stroke();
      }
      // 底部奶白小肚子/下巴
      ctx.fillStyle = '#f6dfc5';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.34, r * 0.58, r * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 可爱毛茸茸耳朵
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#8f502b';
        ctx.beginPath();
        ctx.ellipse(dir * r * 0.68, -r * 0.32, r * 0.18, r * 0.11, dir * -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f6c8b6';
        ctx.beginPath();
        ctx.ellipse(dir * r * 0.68, -r * 0.32, r * 0.1, r * 0.055, dir * -0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: -0.1,
        eyeSpread: 0.32,
        mouthY: 0.34,
      });

      // 发光红鼻子！
      const glowPulse = 0.75 + Math.sin(sparklePhase) * 0.25;
      const noseGrad = ctx.createRadialGradient(0, r * 0.12, r * 0.02, 0, r * 0.12, r * 0.3);
      noseGrad.addColorStop(0, `rgba(255, 70, 95, ${0.55 * glowPulse})`);
      noseGrad.addColorStop(1, 'rgba(255, 70, 95, 0)');
      ctx.fillStyle = noseGrad;
      ctx.beginPath();
      ctx.arc(0, r * 0.12, r * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff2a47';
      ctx.beginPath();
      ctx.arc(0, r * 0.12, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(-r * 0.05, r * 0.07, r * 0.05, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 8: {
      // Lv.9 圣诞爷爷 (Santa Claus)
      drawSphereBase(ctx, r, '#ffebd9', '#ffd5b8', '#e2aa87', 'rgba(255,255,255,0.45)');
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.clip();

      // 标志性大红圣诞帽
      ctx.fillStyle = '#d92638';
      ctx.beginPath();
      ctx.arc(0, -r * 0.28, r * 1.05, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(r, -r * 0.34);
      ctx.lineTo(-r, -r * 0.34);
      ctx.closePath();
      ctx.fill();

      // 帽子雪白毛绒边
      ctx.fillStyle = '#ffffff';
      for (let bx = -r * 0.9; bx <= r * 0.95; bx += r * 0.26) {
        ctx.beginPath();
        ctx.arc(bx, -r * 0.34, r * 0.17, 0, Math.PI * 2);
        ctx.fill();
      }
      // 帽子顶毛球
      ctx.beginPath();
      ctx.arc(r * 0.52, -r * 0.68, r * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // 蓬松大白胡子
      ctx.fillStyle = '#ffffff';
      const beardCircles = [
        [-0.58, 0.42, 0.34],
        [-0.3, 0.62, 0.38],
        [0, 0.68, 0.42],
        [0.3, 0.62, 0.38],
        [0.58, 0.42, 0.34],
      ];
      for (const [cx, cy, cr] of beardCircles) {
        ctx.beginPath();
        ctx.arc(r * cx, r * cy, r * cr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: -0.05,
        eyeSpread: 0.29,
        mouthY: 0.32,
        glasses: true,
        hideMouth: true,
      });

      // 圣诞老人圆圆红鼻子 & 八字白胡子
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(180, 190, 210, 0.5)';
      ctx.lineWidth = Math.max(1.2, r * 0.02);
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * r * 0.22, r * 0.22, r * 0.24, r * 0.13, dir * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#ff7b7b';
      ctx.beginPath();
      ctx.arc(0, r * 0.12, r * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // 胡子下的开心大嘴
      ctx.fillStyle = '#d92638';
      ctx.beginPath();
      ctx.arc(0, r * 0.34, r * 0.11, 0, Math.PI);
      ctx.fill();
      break;
    }

    case 9: {
      // Lv.10 超级圣诞树 (Mega Christmas Tree) — 终极闪耀款！
      // 外圈淡淡金色光环
      const auraPulse = 0.5 + Math.sin(sparklePhase * 1.3) * 0.25;
      const aura = ctx.createRadialGradient(0, 0, r * 0.85, 0, 0, r * 1.15);
      aura.addColorStop(0, `rgba(255, 218, 102, ${0.42 * auraPulse})`);
      aura.addColorStop(1, 'rgba(255, 218, 102, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
      ctx.fill();

      drawSphereBase(ctx, r, '#4ee088', '#1f9d55', '#0f5c31', 'rgba(255,255,255,0.35)');

      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.clip();

      // 层叠松针花环纹路
      ctx.strokeStyle = 'rgba(13, 74, 38, 0.32)';
      ctx.lineWidth = r * 0.08;
      for (const gy of [-0.45, 0.05, 0.52]) {
        ctx.beginPath();
        ctx.moveTo(-r, r * gy);
        ctx.quadraticCurveTo(0, r * (gy + 0.22), r, r * gy);
        ctx.stroke();
      }

      // 金色彩带螺旋线
      ctx.strokeStyle = 'rgba(255, 224, 102, 0.85)';
      ctx.lineWidth = r * 0.055;
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 0.35);
      ctx.quadraticCurveTo(0, -r * 0.08, r * 0.9, -r * 0.42);
      ctx.moveTo(-r * 0.95, r * 0.32);
      ctx.quadraticCurveTo(0, r * 0.62, r * 0.95, r * 0.28);
      ctx.stroke();

      // 闪烁彩色圣诞小灯球
      const ornaments = [
        [-0.56, -0.35, '#ff4d5a'],
        [0.54, -0.36, '#60d6ff'],
        [-0.64, 0.28, '#ffd166'],
        [0.62, 0.3, '#ff6ec7'],
        [-0.32, 0.66, '#60d6ff'],
        [0.34, 0.65, '#ff4d5a'],
        [0, 0.72, '#ffd166'],
      ];
      ornaments.forEach(([ox, oy, col], idx) => {
        const blink = 0.65 + Math.sin(sparklePhase * 1.8 + idx * 1.1) * 0.35;
        ctx.globalAlpha = blink;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(r * ox, r * oy, r * 0.085, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r * ox - r * 0.025, r * oy - r * 0.025, r * 0.028, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.restore();

      // 树顶闪耀五角大金星！
      drawStar(ctx, 0, -r * 0.68, 5, r * 0.24, r * 0.11, '#ffe066', '#e09100');

      drawCuteFace(ctx, r, {
        mood,
        blinking,
        lookX,
        lookY,
        eyeY: -0.02,
        eyeSpread: 0.27,
        mouthY: 0.22,
        darkBg: true,
        cheekColor: 'rgba(255, 130, 160, 0.65)',
      });
      break;
    }
  }

  ctx.restore();
}

export function drawStar(ctx, cx, cy, spikes, outerR, innerR, fill, stroke) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.2, outerR * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

// 粒子 & 漂浮文字特效管理器
export class EffectsManager {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.floatingTexts = [];
    this.snowflakes = [];
    this.initSnow();
  }

  initSnow() {
    this.snowflakes = [];
    for (let i = 0; i < 36; i++) {
      this.snowflakes.push({
        x: Math.random() * GAME_CONFIG.WIDTH,
        y: Math.random() * GAME_CONFIG.HEIGHT,
        r: 1.2 + Math.random() * 2.6,
        vy: 18 + Math.random() * 30,
        vx: (Math.random() - 0.5) * 14,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.5,
      });
    }
  }

  spawnMergeBurst(x, y, level, countMultiplier = 1) {
    const def = ITEMS[Math.min(level, ITEMS.length - 1)];
    const count = Math.round((14 + level * 3) * countMultiplier);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 80 + Math.random() * (170 + level * 22);
      const shapes = ['circle', 'star', 'confetti'];
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 3.5 + Math.random() * (4.5 + level * 0.4),
        color: def.particleColors[i % def.particleColors.length],
        shape: shapes[i % shapes.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        life: 0.55 + Math.random() * 0.4,
        maxLife: 0.95,
      });
    }
    this.rings.push({
      x,
      y,
      r: def.radius * 0.55,
      maxR: def.radius * 1.95,
      color: def.accent,
      life: 0.42,
      maxLife: 0.42,
    });
  }

  spawnMiracleFireworks() {
    const spots = [
      [110, 180],
      [330, 170],
      [220, 260],
      [130, 360],
      [310, 340],
    ];
    for (const [x, y] of spots) {
      this.spawnMergeBurst(x, y, 9, 1.45);
    }
  }

  spawnFloatingText(x, y, text, color = '#ffe066', size = 20) {
    this.floatingTexts.push({
      x: Math.max(70, Math.min(GAME_CONFIG.WIDTH - 70, x)),
      y,
      text,
      color,
      size,
      life: 1.05,
      maxLife: 1.05,
    });
  }

  update(dt) {
    // 盒内背景小雪花
    for (const s of this.snowflakes) {
      s.phase += dt * 1.6;
      s.y += s.vy * dt;
      s.x += (s.vx + Math.sin(s.phase) * 10) * dt;
      if (s.y > GAME_CONFIG.HEIGHT + 6) {
        s.y = -6;
        s.x = Math.random() * GAME_CONFIG.WIDTH;
      }
      if (s.x < -6) s.x = GAME_CONFIG.WIDTH + 6;
      if (s.x > GAME_CONFIG.WIDTH + 6) s.x = -6;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 380 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i];
      ring.life -= dt;
      if (ring.life <= 0) {
        this.rings.splice(i, 1);
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y -= 52 * dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  drawSnow(ctx) {
    for (const s of this.snowflakes) {
      ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawEffects(ctx) {
    // 扩散光环
    for (const ring of this.rings) {
      const t = 1 - ring.life / ring.maxLife;
      const curR = ring.r + (ring.maxR - ring.r) * (1 - (1 - t) * (1 - t));
      ctx.save();
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = Math.max(0, 1 - t) * 0.75;
      ctx.lineWidth = Math.max(1.5, 6 * (1 - t));
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, curR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 彩色圣诞粒子
    for (const p of this.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.55)));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha;
      if (p.shape === 'star') {
        drawStar(ctx, 0, 0, 5, p.size, p.size * 0.45, p.color);
      } else if (p.shape === 'confetti') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.7, -p.size * 0.35, p.size * 1.4, p.size * 0.7);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 漂浮加分 & 连击字
    for (const ft of this.floatingTexts) {
      const t = 1 - ft.life / ft.maxLife;
      const scale = t < 0.18 ? 0.7 + (t / 0.18) * 0.45 : 1.15 - (t - 0.18) * 0.2;
      const alpha = t > 0.65 ? Math.max(0, (1 - t) / 0.35) : 1;
      ctx.save();
      ctx.translate(ft.x, ft.y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${ft.size}px "Fredoka", "Nunito", "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = 'rgba(35, 16, 26, 0.85)';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }
}
