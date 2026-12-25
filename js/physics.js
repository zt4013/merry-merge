// 高精度子步 2D 圆球刚体物理引擎（防穿模、带真实旋转、Q弹阻尼形变与鲜活表情状态）

import { GAME_CONFIG, ITEMS } from './config.js';

let nextBodyId = 1;

export class BallBody {
  constructor(x, y, level, options = {}) {
    const def = ITEMS[level];
    this.id = nextBodyId++;
    this.level = level;
    this.x = x;
    this.y = y;
    this.vx = options.vx || 0;
    this.vy = options.vy || 0;
    this.radius = def.radius;
    this.mass = def.mass;
    this.invMass = 1 / def.mass;
    this.angle = options.angle || 0;
    this.omega = options.omega || 0; // 角速度
    this.merged = false;

    // 诞生时间和保护期（新落下的球短时间内不触发游戏结束）
    this.age = 0;
    this.hasCollided = false;

    // Q 弹果冻形变弹簧（scaleX, scaleY）
    this.scaleX = options.spawnPop ? 0.45 : 1.0;
    this.scaleY = options.spawnPop ? 0.45 : 1.0;
    this.scaleVx = options.spawnPop ? 9.5 : 0;
    this.scaleVy = options.spawnPop ? 9.5 : 0;

    // 动态表情系统
    this.blinkTimer = 1.2 + Math.random() * 3.2;
    this.blinkDuration = 0;
    this.mood = options.spawnPop ? 'happy' : 'normal'; // normal | happy | surprised | dizzy | nervous
    this.moodTimer = options.spawnPop ? 1.15 : 0;
    this.lookX = 0;
    this.lookY = 0;
    this.sparklePhase = Math.random() * Math.PI * 2;
  }

  triggerSquash(intensity = 0.22, horizontal = true) {
    const clamped = Math.min(0.32, Math.max(0.05, intensity));
    if (horizontal) {
      this.scaleX = Math.min(1.32, this.scaleX + clamped);
      this.scaleY = Math.max(0.72, this.scaleY - clamped * 0.9);
    } else {
      this.scaleY = Math.min(1.32, this.scaleY + clamped);
      this.scaleX = Math.max(0.72, this.scaleX - clamped * 0.9);
    }
  }

  setMood(mood, duration = 0.7) {
    // happy 优先级高于普通惊吓，避免合成笑脸立刻被小碰擦覆盖
    if (this.mood === 'happy' && this.moodTimer > 0.25 && mood === 'surprised') return;
    this.mood = mood;
    this.moodTimer = Math.max(this.moodTimer, duration);
  }

  updateVisuals(dt) {
    this.age += dt;
    this.sparklePhase += dt * 3.5;

    // 弹簧阻尼还原 (k=260, d=14) 带来超 Q 弹果冻手感
    const k = 260;
    const d = 14;
    this.scaleVx += ((1 - this.scaleX) * k - this.scaleVx * d) * dt;
    this.scaleVy += ((1 - this.scaleY) * k - this.scaleVy * d) * dt;
    this.scaleX += this.scaleVx * dt;
    this.scaleY += this.scaleVy * dt;

    // 眨眼计时
    if (this.blinkDuration > 0) {
      this.blinkDuration -= dt;
    } else {
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkDuration = 0.13;
        this.blinkTimer = 2.0 + Math.random() * 3.6;
      }
    }

    // 情绪计时
    if (this.moodTimer > 0) {
      this.moodTimer -= dt;
      if (this.moodTimer <= 0) {
        this.mood = 'normal';
      }
    }

    // 眼神平滑追踪运动方向
    const targetLookX = Math.max(-1, Math.min(1, this.vx / 260));
    const targetLookY = Math.max(-1, Math.min(1, this.vy / 280));
    this.lookX += (targetLookX - this.lookX) * Math.min(1, dt * 10);
    this.lookY += (targetLookY - this.lookY) * Math.min(1, dt * 10);
  }
}

export class PhysicsWorld {
  constructor(callbacks = {}) {
    this.bodies = [];
    this.onMerge = callbacks.onMerge || (() => {});
    this.onCollision = callbacks.onCollision || (() => {});
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
  }

  reset() {
    this.bodies = [];
    nextBodyId = 1;
  }

  addBody(x, y, level, options = {}) {
    const body = new BallBody(x, y, level, options);
    this.bodies.push(body);
    return body;
  }

  removeBody(id) {
    const idx = this.bodies.findIndex((b) => b.id === id);
    if (idx !== -1) {
      return this.bodies.splice(idx, 1)[0];
    }
    return null;
  }

  // 摇一摇盒子的物理冲击
  applyShakeImpulse() {
    for (const b of this.bodies) {
      const randX = (Math.random() - 0.5) * 420;
      const upY = -(280 + Math.random() * 260);
      b.vx += randX;
      b.vy += upY;
      b.omega += (Math.random() - 0.5) * 14;
      b.triggerSquash(0.24, Math.random() > 0.5);
      b.setMood('dizzy', 1.1);
    }
  }

  // 合成时的柔和外推冲击波，带来连锁滚动的快乐
  applyMergeWave(cx, cy, radius, strength = 180) {
    const range = radius * 2.75;
    for (const b of this.bodies) {
      if (b.merged) continue;
      const dx = b.x - cx;
      const dy = b.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq > 0.01 && distSq < range * range) {
        const dist = Math.sqrt(distSq);
        const factor = (1 - dist / range) * strength;
        b.vx += (dx / dist) * factor;
        b.vy += (dy / dist) * factor - 35 * (1 - dist / range);
        b.triggerSquash(0.14 * (1 - dist / range), Math.abs(dx) < Math.abs(dy));
      }
    }
  }

  step(dt) {
    const clampedDt = Math.min(dt, 1 / 30);
    const substeps = GAME_CONFIG.SUBSTEPS;
    const subDt = clampedDt / substeps;
    const minX = GAME_CONFIG.WALL_THICKNESS;
    const maxX = GAME_CONFIG.WIDTH - GAME_CONFIG.WALL_THICKNESS;
    const floorY = GAME_CONFIG.FLOOR_Y;

    const pendingMerges = [];
    const mergeSet = new Set();
    let maxImpactThisFrame = 0;

    for (let step = 0; step < substeps; step++) {
      // 1. 积分受力与阻尼
      for (const b of this.bodies) {
        if (b.merged) continue;
        b.vy += GAME_CONFIG.GRAVITY * subDt;

        // 轻微空气阻力，堆叠更稳定
        const airDrag = 1 - 0.16 * subDt;
        b.vx *= airDrag;
        b.vy *= airDrag;
        b.omega *= 1 - 1.35 * subDt;

        b.x += b.vx * subDt;
        b.y += b.vy * subDt;
        b.angle += b.omega * subDt;
      }

      // 2. 球与球碰撞检测 & 冲量响应
      const n = this.bodies.length;
      for (let i = 0; i < n; i++) {
        const a = this.bodies[i];
        if (a.merged) continue;

        for (let j = i + 1; j < n; j++) {
          const b = this.bodies[j];
          if (b.merged) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.radius + b.radius;
          const distSq = dx * dx + dy * dy;

          if (distSq < minDist * minDist) {
            a.hasCollided = true;
            b.hasCollided = true;

            // 同级碰撞 -> 登记合成！
            if (a.level === b.level && !mergeSet.has(a.id) && !mergeSet.has(b.id)) {
              mergeSet.add(a.id);
              mergeSet.add(b.id);
              a.merged = true;
              b.merged = true;
              pendingMerges.push([a, b]);
              continue;
            }

            const dist = Math.sqrt(distSq) || 0.0001;
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;

            // 位置修正（按质量反比分离，避免穿模）
            const totalInvMass = a.invMass + b.invMass;
            const correction = (overlap / totalInvMass) * 0.88;
            a.x -= nx * correction * a.invMass;
            a.y -= ny * correction * a.invMass;
            b.x += nx * correction * b.invMass;
            b.y += ny * correction * b.invMass;

            // 法向相对速度
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              // 柔和 Q 弹弹性系数：低速无微抖，高速有弹性
              const speed = -velAlongNormal;
              const restitution = speed > 130 ? 0.26 : 0.05;
              const impulseMag = (-(1 + restitution) * velAlongNormal) / totalInvMass;

              const ix = impulseMag * nx;
              const iy = impulseMag * ny;
              a.vx -= ix * a.invMass;
              a.vy -= iy * a.invMass;
              b.vx += ix * b.invMass;
              b.vy += iy * b.invMass;

              // 切向摩擦 & 旋转
              const tx = -ny;
              const ty = nx;
              const velAlongTangent =
                rvx * tx + rvy * ty - (a.omega * a.radius + b.omega * b.radius) * 0.15;
              const friction = 0.22;
              const jt = (-velAlongTangent * friction) / totalInvMass;

              a.vx -= jt * tx * a.invMass;
              a.vy -= jt * ty * a.invMass;
              b.vx += jt * tx * b.invMass;
              b.vy += jt * ty * b.invMass;

              // 切向速度转化为滚转角速度
              const rotScale = 0.032;
              a.omega -= (jt / a.radius) * a.invMass * rotScale * 18;
              b.omega -= (jt / b.radius) * b.invMass * rotScale * 18;

              if (speed > 140) {
                maxImpactThisFrame = Math.max(maxImpactThisFrame, speed);
                const squash = Math.min(0.24, (speed - 120) / 1400);
                a.triggerSquash(squash, Math.abs(nx) < Math.abs(ny));
                b.triggerSquash(squash, Math.abs(nx) < Math.abs(ny));
                if (speed > 320) {
                  a.setMood('surprised', 0.45);
                  b.setMood('surprised', 0.45);
                }
              }
            }
          }
        }
      }

      // 3. 容器边界碰撞（左右壁与底部）
      for (const b of this.bodies) {
        if (b.merged) continue;

        // 左墙
        if (b.x - b.radius < minX) {
          b.x = minX + b.radius;
          if (b.vx < 0) {
            const impact = -b.vx;
            b.vx = -b.vx * 0.28;
            b.omega -= (b.vy / b.radius) * 0.12;
            if (impact > 140) {
              b.triggerSquash(Math.min(0.22, impact / 1500), false);
              maxImpactThisFrame = Math.max(maxImpactThisFrame, impact * 0.8);
            }
          }
        }
        // 右墙
        if (b.x + b.radius > maxX) {
          b.x = maxX - b.radius;
          if (b.vx > 0) {
            const impact = b.vx;
            b.vx = -b.vx * 0.28;
            b.omega += (b.vy / b.radius) * 0.12;
            if (impact > 140) {
              b.triggerSquash(Math.min(0.22, impact / 1500), false);
              maxImpactThisFrame = Math.max(maxImpactThisFrame, impact * 0.8);
            }
          }
        }
        // 地板
        if (b.y + b.radius > floorY) {
          b.y = floorY - b.radius;
          b.hasCollided = true;
          if (b.vy > 0) {
            const impact = b.vy;
            b.vy = impact > 110 ? -impact * 0.24 : 0;
            // 地面滚动摩擦
            b.vx *= 1 - 0.18;
            b.omega = b.vx / b.radius;
            if (impact > 150) {
              b.triggerSquash(Math.min(0.26, impact / 1350), true);
              maxImpactThisFrame = Math.max(maxImpactThisFrame, impact);
              if (impact > 420) b.setMood('surprised', 0.4);
            }
          }
        }
      }
    }

    // 触发碰撞音效回调（每帧最多报告最强那次）
    if (maxImpactThisFrame > 160) {
      this.onCollision(maxImpactThisFrame);
    }

    // 4. 清理已合成球体并触发合成回调
    if (pendingMerges.length > 0) {
      this.bodies = this.bodies.filter((b) => !b.merged);
      for (const [a, b] of pendingMerges) {
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        this.onMerge(a, b, mx, my);
      }
    }

    // 5. 更新所有球体的视觉形变与表情状态
    for (const b of this.bodies) {
      b.updateVisuals(clampedDt);
      // 如果球体靠近警戒线且已静止过，露出流汗紧张表情
      if (b.hasCollided && b.age > 0.8 && b.y - b.radius < GAME_CONFIG.DANGER_LINE_Y + 26) {
        b.setMood('nervous', 0.25);
      }
    }
  }

  // 检查是否有已经落稳的球体超过警戒线
  hasDangerOverflow() {
    for (const b of this.bodies) {
      if (b.hasCollided && b.age > 0.9 && b.y - b.radius < GAME_CONFIG.DANGER_LINE_Y) {
        return true;
      }
    }
    return false;
  }

  // 查找点击坐标命中的球体（给魔法棒用）
  findBodyAt(px, py) {
    for (let i = this.bodies.length - 1; i >= 0; i--) {
      const b = this.bodies[i];
      const dx = px - b.x;
      const dy = py - b.y;
      if (dx * dx + dy * dy <= (b.radius + 6) * (b.radius + 6)) {
        return b;
      }
    }
    return null;
  }
}
