// 1200x675 推特适配圣诞战绩海报生成器（一键下载 PNG，零外部依赖）

import { I18N, ITEMS, getFestiveTitle } from './config.js';
import { drawChristmasItem, drawStar } from './renderer.js';

export function renderSharePoster({ score, bestScore, maxLevel, maxCombo, lang = 'zh' }) {
  const W = 1200;
  const H = 675;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const t = I18N[lang];
  const highestItem = ITEMS[Math.min(maxLevel, ITEMS.length - 1)];
  const itemName = lang === 'zh' ? highestItem.nameZh : highestItem.nameEn;
  const rankTitle = getFestiveTitle(score, lang);

  // 1. 圣诞夜空暖冬渐变背景
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0f2b2e');
  bg.addColorStop(0.5, '#133a35');
  bg.addColorStop(1, '#26172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 柔和圣诞极光光斑
  const glow1 = ctx.createRadialGradient(260, 140, 20, 260, 140, 380);
  glow1.addColorStop(0, 'rgba(62, 224, 152, 0.24)');
  glow1.addColorStop(1, 'rgba(62, 224, 152, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(930, 420, 30, 930, 420, 380);
  glow2.addColorStop(0, 'rgba(255, 196, 86, 0.22)');
  glow2.addColorStop(1, 'rgba(255, 196, 86, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // 背景雪花与小星星
  for (let i = 0; i < 65; i++) {
    const sx = (i * 197 + 43) % W;
    const sy = (i * 131 + 29) % H;
    const sr = 1.5 + (i % 4) * 1.1;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + (i % 5) * 0.1})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 顶部圣诞彩灯串
  ctx.strokeStyle = 'rgba(255, 232, 180, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 28);
  for (let x = 0; x <= W; x += 150) {
    ctx.quadraticCurveTo(x + 75, 58, x + 150, 28);
  }
  ctx.stroke();

  const bulbCols = ['#ff595e', '#ffd166', '#4ce08f', '#60d6ff', '#ff92c2'];
  for (let i = 0; i < 16; i++) {
    const bx = 38 + i * 75;
    const by = 41 + Math.sin(i * 1.4) * 7;
    const col = bulbCols[i % bulbCols.length];
    const bGlow = ctx.createRadialGradient(bx, by, 2, bx, by, 24);
    bGlow.addColorStop(0, col);
    bGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bGlow;
    ctx.beginPath();
    ctx.arc(bx, by, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 暖木描边主卡片
  ctx.fillStyle = 'rgba(255, 248, 238, 0.08)';
  ctx.strokeStyle = 'rgba(255, 218, 128, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(54, 78, W - 108, H - 134, 34);
  ctx.fill();
  ctx.stroke();

  // 3. 左侧：标题 + 超大得分 + 勋章数据
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 28px "Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('🎄 MERRY MERGE · 2026 CHRISTMAS', 105, 148);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 58px "Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(lang === 'zh' ? '合成大圣诞树' : 'Merry Merge!', 102, 218);

  // 分数面板
  ctx.fillStyle = 'rgba(13, 35, 36, 0.55)';
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(102, 250, 560, 165, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a8e6cf';
  ctx.font = '700 22px "Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(t.finalScore, 134, 294);

  ctx.fillStyle = '#ffe066';
  ctx.font = '900 84px "Fredoka", "Nunito", sans-serif';
  ctx.fillText(String(score), 132, 382);

  // 右小角历史最高
  ctx.fillStyle = '#ff9aa2';
  ctx.font = '700 20px "Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`${t.best}: ${Math.max(score, bestScore)}`, 456, 300);
  ctx.fillStyle = '#7bdff2';
  ctx.fillText(`${t.maxCombo}: x${Math.max(1, maxCombo)}`, 456, 342);

  // 圣诞称号横幅（自动测量文本宽度，防止中英文长称号溢出）
  const badgeX = 102;
  const badgeY = 444;
  const badgeW = 560;
  const badgeH = 74;
  const badgeGrad = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY + badgeH);
  badgeGrad.addColorStop(0, '#e63946');
  badgeGrad.addColorStop(1, '#f48c06');
  ctx.fillStyle = badgeGrad;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 20);
  ctx.fill();

  const badgeLabel = `🏅 ${t.xmasTitle}: ${rankTitle}`;
  let badgeFontSize = 30;
  const maxTextW = badgeW - 44;
  ctx.fillStyle = '#fff9f0';
  ctx.textBaseline = 'middle';
  while (badgeFontSize > 18) {
    ctx.font = `800 ${badgeFontSize}px "Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif`;
    if (ctx.measureText(badgeLabel).width <= maxTextW) break;
    badgeFontSize -= 1;
  }
  ctx.textAlign = 'center';
  ctx.fillText(badgeLabel, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // 底部小字
  ctx.fillStyle = 'rgba(255, 245, 230, 0.72)';
  ctx.font = '600 20px "Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(t.posterFooter, 104, 578);

  // 4. 右侧：最高合出角色超大舞台展示！
  const stageX = 918;
  const stageY = 328;

  // 舞台背光
  const stageGlow = ctx.createRadialGradient(stageX, stageY, 20, stageX, stageY, 210);
  stageGlow.addColorStop(0, 'rgba(255, 224, 102, 0.36)');
  stageGlow.addColorStop(0.6, 'rgba(255, 110, 130, 0.14)');
  stageGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = stageGlow;
  ctx.beginPath();
  ctx.arc(stageX, stageY, 210, 0, Math.PI * 2);
  ctx.fill();

  // 围绕小星星
  drawStar(ctx, stageX - 155, stageY - 120, 5, 18, 8, '#ffe066');
  drawStar(ctx, stageX + 162, stageY - 96, 5, 14, 6, '#ff6b78');
  drawStar(ctx, stageX + 145, stageY + 112, 5, 16, 7, '#60d6ff');

  // 绘制最高角色大特写（开心笑脸！）
  ctx.save();
  ctx.translate(stageX, stageY);
  drawChristmasItem(ctx, highestItem.level, 132, {
    mood: 'happy',
    blinking: false,
    sparklePhase: 1.2,
  });
  ctx.restore();

  // 角色名牌
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe066';
  ctx.font = '700 22px "Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(t.bestItem, stageX, 504);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px "Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`Lv.${highestItem.level + 1} ${itemName}`, stageX, 550);

  return canvas;
}
