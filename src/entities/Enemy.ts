import Phaser from 'phaser';
import {
  ARENA_PADDING,
  DifficultyMode,
  DIFFICULTY_CONFIG,
  ENEMY_CAP,
  PALETTE,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';
import { SnowGrid } from '../systems/SnowGrid';

export type EnemyType = 'scout' | 'armored' | 'candle' | 'boss';

type BossPhase = 'stalk' | 'telegraph' | 'charge' | 'recover';

export class Enemy {
  public id = 0;
  public active = false;
  public type: EnemyType = 'scout';
  public x = 0;
  public y = 0;
  public hp = 20;
  public maxHp = 20;
  public speed = 50;
  public contactDamage = 8;
  public radius = 7;
  public xpValue = 10;
  public knockbackResist = 0;

  public kbVx = 0;
  public kbVy = 0;
  public freezeTimer = 0;
  private hitFlashTimer = 0;

  public readonly sprite: Phaser.GameObjects.Sprite;
  public readonly shadow: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    this.shadow = scene.add
      .image(0, 0, 'px_shadow')
      .setOrigin(0.5, 0.5)
      .setVisible(false)
      .setActive(false);

    this.sprite = scene.add
      .sprite(0, 0, 'mouse_scout', 0)
      .setOrigin(0.5, 0.9)
      .setVisible(false)
      .setActive(false);
  }

  public spawn(
    id: number,
    type: EnemyType,
    x: number,
    y: number,
    difficulty: DifficultyMode = 'normal'
  ): void {
    const diffCfg = DIFFICULTY_CONFIG[difficulty];
    this.id = id;
    this.active = true;
    this.type = type;
    this.x = x;
    this.y = y;
    this.kbVx = 0;
    this.kbVy = 0;
    this.freezeTimer = 0;
    this.hitFlashTimer = 0;

    let animKey = 'mouse_scout_run';
    let shadowKey = 'px_shadow';

    switch (type) {
      case 'armored':
        this.maxHp = Math.round(68 * diffCfg.enemyHpMult);
        this.speed = Math.round(38 * diffCfg.enemySpeedMult);
        this.contactDamage = 14;
        this.radius = 9;
        this.xpValue = 25;
        this.knockbackResist = 0.45;
        animKey = 'mouse_armored_march';
        break;
      case 'candle':
        this.maxHp = Math.round(34 * diffCfg.enemyHpMult);
        this.speed = Math.round(50 * diffCfg.enemySpeedMult);
        this.contactDamage = 12;
        this.radius = 8;
        this.xpValue = 20;
        this.knockbackResist = 0.1;
        animKey = 'mouse_candle_run';
        break;
      case 'boss':
        this.maxHp = diffCfg.bossHp;
        this.speed = Math.round(48 * diffCfg.enemySpeedMult);
        this.contactDamage = 22;
        this.radius = 16;
        this.xpValue = 500;
        this.knockbackResist = 0.85;
        animKey = 'mouse_king_anim';
        shadowKey = 'px_shadow_lg';
        break;
      default:
        this.maxHp = Math.round(22 * diffCfg.enemyHpMult);
        this.speed = Math.round(54 * diffCfg.enemySpeedMult);
        this.contactDamage = 8;
        this.radius = 7;
        this.xpValue = 10;
        this.knockbackResist = 0;
        animKey = 'mouse_scout_run';
        break;
    }

    this.hp = this.maxHp;

    this.shadow.setTexture(shadowKey);
    this.shadow.setVisible(true).setActive(true);
    this.sprite.clearTint();
    this.sprite.setVisible(true).setActive(true);
    this.sprite.play(animKey, true);
    this.syncVisuals();
  }

  public applyHit(
    damage: number,
    kbDirX: number,
    kbDirY: number,
    knockbackStrength: number
  ): boolean {
    if (!this.active) return false;
    this.hp -= damage;
    this.hitFlashTimer = 0.065;
    this.sprite.setTintFill(0xffffff);

    const kbMult = 1 - this.knockbackResist;
    const len = Math.hypot(kbDirX, kbDirY) || 1;
    this.kbVx += (kbDirX / len) * knockbackStrength * kbMult;
    this.kbVy += (kbDirY / len) * knockbackStrength * kbMult;

    if (this.hp <= 0) {
      this.hp = 0;
      return true;
    }
    return false;
  }

  public applyFreeze(seconds: number): void {
    if (!this.active) return;
    this.freezeTimer = Math.max(this.freezeTimer, seconds);
    if (this.hitFlashTimer <= 0) {
      this.sprite.setTint(0x5cebff);
    }
  }

  public tickFlash(dt: number, keepCustomTint = false): void {
    if (this.freezeTimer > 0) {
      this.freezeTimer = Math.max(0, this.freezeTimer - dt);
    }

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= dt;
      if (this.hitFlashTimer <= 0 && !keepCustomTint) {
        if (this.freezeTimer > 0) {
          this.sprite.setTint(0x5cebff);
        } else {
          this.sprite.clearTint();
        }
      }
    } else if (!keepCustomTint) {
      if (this.freezeTimer > 0) {
        this.sprite.setTint(0x5cebff);
      } else {
        this.sprite.clearTint();
      }
    }
  }

  public syncVisuals(): void {
    const sx = Math.round(this.x);
    const sy = Math.round(this.y);
    this.sprite.setPosition(sx, sy);
    this.sprite.setDepth(this.y);
    this.shadow.setPosition(sx, sy + 1);
    this.shadow.setDepth(4);
  }

  public deactivate(): void {
    this.active = false;
    this.sprite.clearTint();
    this.sprite.setVisible(false).setActive(false);
    this.shadow.setVisible(false).setActive(false);
  }

  public destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}

interface BossLantern {
  active: boolean;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  elapsed: number;
  duration: number;
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Image;
}

/**
 * High-performance object pool for up to 85+ Mouse Army enemies + Mouse King Boss
 * and his tossed flame-lantern hazards.
 */
export class EnemyPool {
  public readonly regularPool: Enemy[] = [];
  public readonly boss: Enemy;
  private readonly lanterns: BossLantern[] = [];
  private readonly telegraphGfx: Phaser.GameObjects.Graphics;

  private nextEnemyId = 1;
  private bossPhase: BossPhase = 'stalk';
  private bossPhaseTimer = 2.5;
  private bossLanternTimer = 1.6;
  private bossLanternCooldown = 2.1;
  private bossChargeDirX = 1;
  private bossChargeDirY = 0;

  constructor(scene: Phaser.Scene, poolSize = 100) {
    for (let i = 0; i < poolSize; i++) {
      this.regularPool.push(new Enemy(scene));
    }
    this.boss = new Enemy(scene);

    for (let i = 0; i < 8; i++) {
      const shadow = scene.add
        .image(0, 0, 'px_shadow')
        .setOrigin(0.5, 0.5)
        .setScale(0.75)
        .setVisible(false);
      const sprite = scene.add
        .sprite(0, 0, 'boss_lantern', 0)
        .setOrigin(0.5, 0.5)
        .setVisible(false);
      this.lanterns.push({
        active: false,
        startX: 0,
        startY: 0,
        targetX: 0,
        targetY: 0,
        elapsed: 0,
        duration: 0.72,
        sprite,
        shadow,
      });
    }

    this.telegraphGfx = scene.add.graphics().setDepth(5);
  }

  public getActiveCount(): number {
    let count = 0;
    for (let i = 0; i < this.regularPool.length; i++) {
      if (this.regularPool[i].active) count++;
    }
    return count;
  }

  public spawnRegular(
    type: Exclude<EnemyType, 'boss'>,
    x: number,
    y: number,
    difficulty: DifficultyMode = 'normal'
  ): Enemy | null {
    if (this.getActiveCount() >= ENEMY_CAP) return null;
    for (let i = 0; i < this.regularPool.length; i++) {
      const e = this.regularPool[i];
      if (!e.active) {
        e.spawn(this.nextEnemyId++, type, x, y, difficulty);
        return e;
      }
    }
    return null;
  }

  public spawnBoss(
    x: number,
    y: number,
    difficulty: DifficultyMode = 'normal'
  ): Enemy {
    this.boss.spawn(this.nextEnemyId++, 'boss', x, y, difficulty);
    this.bossPhase = 'stalk';
    this.bossPhaseTimer = 2.5;
    this.bossLanternCooldown = DIFFICULTY_CONFIG[difficulty].bossLanternCd;
    this.bossLanternTimer = 1.4;
    return this.boss;
  }

  public forEachActive(cb: (enemy: Enemy) => void): void {
    for (let i = 0; i < this.regularPool.length; i++) {
      const e = this.regularPool[i];
      if (e.active) cb(e);
    }
    if (this.boss.active) {
      cb(this.boss);
    }
  }

  private launchBossLantern(targetX: number, targetY: number): void {
    for (let i = 0; i < this.lanterns.length; i++) {
      const l = this.lanterns[i];
      if (!l.active) {
        l.active = true;
        l.startX = this.boss.x;
        l.startY = this.boss.y - 10;
        const minB = ARENA_PADDING + 24;
        l.targetX = Phaser.Math.Clamp(targetX, minB, WORLD_WIDTH - minB);
        l.targetY = Phaser.Math.Clamp(targetY, minB, WORLD_HEIGHT - minB);
        l.elapsed = 0;
        l.duration = 0.72;
        l.shadow
          .setPosition(Math.round(l.startX), Math.round(l.startY + 10))
          .setVisible(true);
        l.sprite
          .setPosition(Math.round(l.startX), Math.round(l.startY))
          .setVisible(true)
          .play('boss_lantern_burn', true);
        return;
      }
    }
  }

  public update(
    dt: number,
    playerX: number,
    playerY: number,
    snowGrid: SnowGrid
  ): void {
    const minB = ARENA_PADDING + 8;
    const maxBX = WORLD_WIDTH - minB;
    const maxBY = WORLD_HEIGHT - minB;

    // 1. Update regular pooled mice
    for (let i = 0; i < this.regularPool.length; i++) {
      const e = this.regularPool[i];
      if (!e.active) continue;

      e.tickFlash(dt);

      const moveSpeed = e.freezeTimer > 0 ? 0 : e.speed;
      const dx = playerX - e.x;
      const dy = playerY - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const vx = (dx / dist) * moveSpeed + e.kbVx;
      const vy = (dy / dist) * moveSpeed + e.kbVy;

      e.x = Phaser.Math.Clamp(e.x + vx * dt, minB, maxBX);
      e.y = Phaser.Math.Clamp(e.y + vy * dt, minB, maxBY);

      const kbDecay = Math.exp(-10 * dt);
      e.kbVx *= kbDecay;
      e.kbVy *= kbDecay;

      if (moveSpeed > 0 && Math.abs(dx) > 2) {
        e.sprite.setFlipX(dx < 0);
      }
    }

    // 2. Lightweight neighbor separation so mouse swarms spread cleanly
    for (let i = 0; i < this.regularPool.length; i++) {
      const a = this.regularPool[i];
      if (!a.active) continue;
      for (let j = i + 1; j < this.regularPool.length; j++) {
        const b = this.regularPool[j];
        if (!b.active) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minSep = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq > 0.01 && distSq < minSep * minSep) {
          const dist = Math.sqrt(distSq);
          const push = (minSep - dist) * 0.35;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
      a.syncVisuals();
    }

    // 3. Update Mouse King Boss AI
    this.telegraphGfx.clear();
    if (this.boss.active) {
      this.updateBoss(dt, playerX, playerY, minB, maxBX, maxBY);
    }

    // 4. Update tossed Boss Flame-Lanterns -> spawn temporary Melt Zones on impact
    for (let i = 0; i < this.lanterns.length; i++) {
      const l = this.lanterns[i];
      if (!l.active) continue;
      l.elapsed += dt;
      const t = Math.min(1, l.elapsed / l.duration);
      const gx = Phaser.Math.Linear(l.startX, l.targetX, t);
      const gy = Phaser.Math.Linear(l.startY, l.targetY, t);
      const arc = Math.sin(t * Math.PI) * 28;

      l.shadow.setPosition(Math.round(gx), Math.round(gy + 2));
      l.shadow.setDepth(4);
      l.sprite.setPosition(Math.round(gx), Math.round(gy - arc));
      l.sprite.setDepth(gy + 8);

      if (t >= 1) {
        l.active = false;
        l.sprite.setVisible(false);
        l.shadow.setVisible(false);
        snowGrid.spawnTempHeatZone(l.targetX, l.targetY, 42, 5.5);
      }
    }
  }

  private updateBoss(
    dt: number,
    playerX: number,
    playerY: number,
    minB: number,
    maxBX: number,
    maxBY: number
  ): void {
    const boss = this.boss;
    const isTelegraphing = this.bossPhase === 'telegraph';
    boss.tickFlash(dt, isTelegraphing);
    this.bossPhaseTimer -= dt;

    const chillMult = boss.freezeTimer > 0 ? 0.35 : 1.0;
    const dx = playerX - boss.x;
    const dy = playerY - boss.y;
    const dist = Math.hypot(dx, dy) || 1;

    if (this.bossPhase === 'stalk') {
      boss.x += ((dx / dist) * boss.speed * chillMult + boss.kbVx) * dt;
      boss.y += ((dy / dist) * boss.speed * chillMult + boss.kbVy) * dt;
      if (Math.abs(dx) > 2) boss.sprite.setFlipX(dx < 0);

      this.bossLanternTimer -= dt;
      if (this.bossLanternTimer <= 0) {
        this.bossLanternTimer = this.bossLanternCooldown;
        this.launchBossLantern(playerX, playerY);
      }

      if (this.bossPhaseTimer <= 0) {
        this.bossPhase = 'telegraph';
        this.bossPhaseTimer = 0.75;
        this.bossChargeDirX = dx / dist;
        this.bossChargeDirY = dy / dist;
      }
    } else if (this.bossPhase === 'telegraph') {
      // Crisp pixel-style red/gold dash telegraph line
      const lineLen = 155;
      const endX = boss.x + this.bossChargeDirX * lineLen;
      const endY = boss.y + this.bossChargeDirY * lineLen;
      const flashGold = Math.floor(this.bossPhaseTimer * 14) % 2 === 0;
      this.telegraphGfx.lineStyle(
        4,
        flashGold ? PALETTE.HERO_GOLD : PALETTE.HERO_CRIMSON,
        0.85
      );
      this.telegraphGfx.lineBetween(
        Math.round(boss.x),
        Math.round(boss.y),
        Math.round(endX),
        Math.round(endY)
      );
      if (flashGold) {
        boss.sprite.setTint(PALETTE.HERO_GOLD);
      } else {
        boss.sprite.clearTint();
      }

      if (this.bossPhaseTimer <= 0) {
        boss.sprite.clearTint();
        this.bossPhase = 'charge';
        this.bossPhaseTimer = 0.65;
      }
    } else if (this.bossPhase === 'charge') {
      const chargeSpeed = 195;
      boss.x += this.bossChargeDirX * chargeSpeed * dt;
      boss.y += this.bossChargeDirY * chargeSpeed * dt;
      if (Math.abs(this.bossChargeDirX) > 0.05) {
        boss.sprite.setFlipX(this.bossChargeDirX < 0);
      }

      if (this.bossPhaseTimer <= 0) {
        this.bossPhase = 'recover';
        this.bossPhaseTimer = 0.8;
      }
    } else {
      // Recover pause after dash
      boss.x += boss.kbVx * dt;
      boss.y += boss.kbVy * dt;
      if (this.bossPhaseTimer <= 0) {
        this.bossPhase = 'stalk';
        this.bossPhaseTimer = 2.5;
      }
    }

    const kbDecay = Math.exp(-10 * dt);
    boss.kbVx *= kbDecay;
    boss.kbVy *= kbDecay;

    boss.x = Phaser.Math.Clamp(boss.x, minB + 12, maxBX - 12);
    boss.y = Phaser.Math.Clamp(boss.y, minB + 12, maxBY - 12);
    boss.syncVisuals();
  }

  public destroy(): void {
    for (const e of this.regularPool) e.destroy();
    this.boss.destroy();
    for (const l of this.lanterns) {
      l.sprite.destroy();
      l.shadow.destroy();
    }
    this.telegraphGfx.destroy();
  }
}
