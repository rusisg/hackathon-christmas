import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import {
  ARENA_PADDING,
  PLAYER_CONFIG,
  TerrainZone,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';
import { HeatZoneDef, SnowGrid } from '../systems/SnowGrid';

export interface RamSpawnRequest {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
}

/**
 * 2004 Film Pixel Nutcracker Hero (24x28 spritesheet).
 * Supports idle, 4-frame walk, ice-ski, dedicated wooden-fist punch frame,
 * Snow-Ram energy meter, HP & 0.6s invulnerability blink, and level-up scaling.
 */
export class Player {
  public readonly container: Phaser.GameObjects.Container;
  public x: number;
  public y: number;
  public vx = 0;
  public vy = 0;

  private readonly shadowSprite: Phaser.GameObjects.Image;
  private readonly sprite: Phaser.GameObjects.Sprite;

  private readonly iceSparkEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly snowPuffEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly goldSparkEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  private currentZone: TerrainZone = 'snow';
  private facingLeft = false;
  private aimX = 1;
  private aimY = 0;
  private currentAnimKey = '';

  private residualIceTimer = 0;
  private iceSparkAccum = 0;
  private snowStepAccum = 0;
  private goldenSparkAccum = 0;

  private hp: number = PLAYER_CONFIG.MAX_HP;
  private maxHp: number = PLAYER_CONFIG.MAX_HP;
  private snowMeter = 40;
  private ramCooldown = 0;
  private punchAnimTimer = 0;
  private invulnTimer = 0;
  private goldenSurgeTimer = 0;

  private damageMult = 1.0;
  private moveSpeedMult = 1.0;

  constructor(scene: Phaser.Scene, startX: number, startY: number) {
    this.x = startX;
    this.y = startY;

    this.iceSparkEmitter = scene.add
      .particles(0, 0, 'px_ice', {
        lifespan: { min: 220, max: 420 },
        speed: { min: 18, max: 52 },
        alpha: { start: 1, end: 0 },
        emitting: false,
      })
      .setDepth(8);

    this.snowPuffEmitter = scene.add
      .particles(0, 0, 'px_snow', {
        lifespan: { min: 200, max: 360 },
        speed: { min: 10, max: 34 },
        alpha: { start: 0.95, end: 0 },
        emitting: false,
      })
      .setDepth(7);

    this.goldSparkEmitter = scene.add
      .particles(0, 0, 'px_gold', {
        lifespan: { min: 240, max: 420 },
        speed: { min: 14, max: 44 },
        alpha: { start: 1, end: 0 },
        emitting: false,
      })
      .setDepth(9);

    this.container = scene.add.container(
      Math.round(startX),
      Math.round(startY)
    );

    this.shadowSprite = scene.add
      .image(0, 1, 'px_shadow')
      .setOrigin(0.5, 0.5);

    this.sprite = scene.add
      .sprite(0, 2, 'nutcracker_sheet', 0)
      .setOrigin(0.5, 0.92);

    this.container.add([this.shadowSprite, this.sprite]);
    this.container.setDepth(this.y);
    this.playAnim('nutcracker_idle');
  }

  public getTerrainZone(): TerrainZone {
    return this.currentZone;
  }

  public isOnIce(): boolean {
    return this.currentZone === 'ice';
  }

  public getHp(): number {
    return this.hp;
  }

  public getMaxHp(): number {
    return this.maxHp;
  }

  public getSnowMeter(): number {
    return this.snowMeter;
  }

  public isSnowReady(): boolean {
    return this.snowMeter >= PLAYER_CONFIG.RAM_COST;
  }

  public canLaunchRam(): boolean {
    return (
      this.snowMeter >= PLAYER_CONFIG.RAM_COST && this.ramCooldown <= 0
    );
  }

  public getDamageMult(): number {
    return this.damageMult;
  }

  public isGoldenSurgeActive(): boolean {
    return this.goldenSurgeTimer > 0;
  }

  public healPercent(pct: number): number {
    const amount = Math.max(1, Math.round(this.maxHp * pct));
    const prev = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    return this.hp - prev;
  }

  public healFlat(amount: number): number {
    const prev = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + Math.max(0, Math.round(amount)));
    return this.hp - prev;
  }

  public addSnow(amount: number): void {
    this.snowMeter = Math.min(100, this.snowMeter + Math.max(0, amount));
  }

  public activateGoldenSurge(seconds: number): void {
    this.goldenSurgeTimer = Math.max(this.goldenSurgeTimer, seconds);
    this.goldSparkEmitter.explode(14, Math.round(this.x), Math.round(this.y));
  }

  public spendSnowForRam(cooldownMult = 1): RamSpawnRequest | null {
    if (!this.canLaunchRam()) return null;
    this.snowMeter = Math.max(0, this.snowMeter - PLAYER_CONFIG.RAM_COST);
    const surgeCdMult = this.goldenSurgeTimer > 0 ? 0.5 : 1;
    this.ramCooldown = PLAYER_CONFIG.RAM_COOLDOWN * cooldownMult * surgeCdMult;
    return {
      x: this.x,
      y: this.y,
      dirX: this.aimX,
      dirY: this.aimY,
    };
  }

  public triggerPunchAnim(dirX: number): void {
    if (Math.abs(dirX) > 0.05) {
      this.facingLeft = dirX < 0;
      this.sprite.setFlipX(this.facingLeft);
    }
    this.punchAnimTimer = 0.18;
    this.playAnim('nutcracker_punch');
  }

  public takeDamage(amount: number): boolean {
    if (this.invulnTimer > 0 || this.hp <= 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = PLAYER_CONFIG.INVULN_DURATION;
    audioManager.playPlayerHit();
    return true;
  }

  public applyLevelUpBonus(): void {
    this.maxHp += 10;
    this.hp = Math.min(this.maxHp, this.hp + 18);
    this.damageMult += 0.12;
    this.moveSpeedMult = Math.min(1.35, this.moveSpeedMult + 0.04);
  }

  private playAnim(key: string): void {
    if (this.currentAnimKey === key) return;
    this.currentAnimKey = key;
    this.sprite.play(key, true);
  }

  public update(
    dt: number,
    inputDir: Phaser.Math.Vector2,
    snowGrid: SnowGrid,
    iceSpeedBonus = 0
  ): { zone: TerrainZone; enteredIce: boolean } {
    if (this.ramCooldown > 0) {
      this.ramCooldown = Math.max(0, this.ramCooldown - dt);
    }
    if (this.punchAnimTimer > 0) {
      this.punchAnimTimer = Math.max(0, this.punchAnimTimer - dt);
    }
    if (this.goldenSurgeTimer > 0) {
      this.goldenSurgeTimer = Math.max(0, this.goldenSurgeTimer - dt);
      this.goldenSparkAccum += dt * 16;
      while (this.goldenSparkAccum >= 1) {
        this.goldenSparkAccum -= 1;
        this.goldSparkEmitter.emitParticleAt(
          Math.round(this.x + Phaser.Math.Between(-5, 5)),
          Math.round(this.y - 4 + Phaser.Math.Between(-4, 4)),
          1
        );
      }
    }
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      const blinkVisible = Math.floor(this.invulnTimer * 18) % 2 === 0;
      this.sprite.setAlpha(blinkVisible ? 0.35 : 1);
    } else if (this.sprite.alpha !== 1) {
      this.sprite.setAlpha(1);
    }

    const prevZone = this.currentZone;
    const zone = snowGrid.getTerrainAt(this.x, this.y);
    this.currentZone = zone;

    const hasInput = inputDir.lengthSq() > 0.001;
    if (hasInput) {
      const len = inputDir.length();
      this.aimX = inputDir.x / len;
      this.aimY = inputDir.y / len;
    }

    if (this.punchAnimTimer <= 0) {
      if (hasInput && Math.abs(inputDir.x) > 0.05) {
        this.facingLeft = inputDir.x < 0;
      } else if (Math.abs(this.vx) > 20) {
        this.facingLeft = this.vx < 0;
      }
      this.sprite.setFlipX(this.facingLeft);
    }

    const enteredIce = zone === 'ice' && prevZone !== 'ice';
    const effectiveIceMult = PLAYER_CONFIG.ICE_SPEED_MULT + iceSpeedBonus;

    if (enteredIce) {
      audioManager.playIceWhoosh();
      this.iceSparkEmitter.explode(8, Math.round(this.x), Math.round(this.y));

      const boostDirX = hasInput ? inputDir.x : Math.sign(this.vx);
      const boostDirY = hasInput ? inputDir.y : Math.sign(this.vy);
      const boostLen = Math.hypot(boostDirX, boostDirY);
      if (boostLen > 0) {
        const targetIceSpeed =
          PLAYER_CONFIG.BASE_SPEED * this.moveSpeedMult * effectiveIceMult;
        this.vx =
          this.vx * 0.35 + (boostDirX / boostLen) * targetIceSpeed * 0.72;
        this.vy =
          this.vy * 0.35 + (boostDirY / boostLen) * targetIceSpeed * 0.72;
      }
    }

    if (zone === 'ice') {
      this.residualIceTimer = 0.32;
    } else if (zone === 'heat') {
      this.residualIceTimer = 0;
    } else if (this.residualIceTimer > 0) {
      this.residualIceTimer = Math.max(0, this.residualIceTimer - dt);
    }

    let speedMult = 1.0;
    if (zone === 'ice') {
      speedMult = effectiveIceMult;
    } else if (zone === 'deep_snow') {
      speedMult = PLAYER_CONFIG.DEEP_SNOW_SPEED_MULT;
    } else if (zone === 'heat') {
      speedMult = PLAYER_CONFIG.HEAT_SPEED_MULT;
    } else if (this.residualIceTimer > 0) {
      speedMult =
        1 + (effectiveIceMult - 1) * (this.residualIceTimer / 0.32);
    }

    const surgeMult = this.goldenSurgeTimer > 0 ? 1.28 : 1.0;
    const maxSpeed =
      PLAYER_CONFIG.BASE_SPEED * this.moveSpeedMult * speedMult * surgeMult;

    if (zone === 'ice' || this.residualIceTimer > 0.08) {
      if (hasInput) {
        const desiredVx = inputDir.x * maxSpeed;
        const desiredVy = inputDir.y * maxSpeed;
        const carveFactor = 1 - Math.exp(-5.5 * dt);
        this.vx = Phaser.Math.Linear(this.vx, desiredVx, carveFactor);
        this.vy = Phaser.Math.Linear(this.vy, desiredVy, carveFactor);
      } else {
        const glideDecay = Math.exp(-1.25 * dt);
        this.vx *= glideDecay;
        this.vy *= glideDecay;
      }
    } else {
      if (hasInput) {
        const desiredVx = inputDir.x * maxSpeed;
        const desiredVy = inputDir.y * maxSpeed;
        const accelFactor = 1 - Math.exp(-17.0 * dt);
        this.vx = Phaser.Math.Linear(this.vx, desiredVx, accelFactor);
        this.vy = Phaser.Math.Linear(this.vy, desiredVy, accelFactor);
      } else {
        const stopFactor = Math.exp(-19.0 * dt);
        this.vx *= stopFactor;
        this.vy *= stopFactor;
      }
    }

    if (Math.hypot(this.vx, this.vy) < 3 && !hasInput) {
      this.vx = 0;
      this.vy = 0;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.resolveBrazierCollisions(snowGrid.heatZones);

    const minBound = ARENA_PADDING + PLAYER_CONFIG.BODY_RADIUS + 2;
    const maxBoundX = WORLD_WIDTH - minBound;
    const maxBoundY = WORLD_HEIGHT - minBound;

    if (this.x < minBound) {
      this.x = minBound;
      if (this.vx < 0) this.vx *= -0.25;
    } else if (this.x > maxBoundX) {
      this.x = maxBoundX;
      if (this.vx > 0) this.vx *= -0.25;
    }

    if (this.y < minBound) {
      this.y = minBound;
      if (this.vy < 0) this.vy *= -0.25;
    } else if (this.y > maxBoundY) {
      this.y = maxBoundY;
      if (this.vy > 0) this.vy *= -0.25;
    }

    const speed = Math.hypot(this.vx, this.vy);

    // Update Snow Meter: gather in Deep Snowdrifts, melt in permanent or temporary Heat Zones
    if (zone === 'deep_snow' && speed > 14) {
      this.snowMeter = Math.min(
        100,
        this.snowMeter + PLAYER_CONFIG.SNOW_FILL_RATE * dt
      );
    } else if (zone === 'heat' || snowGrid.isHeatAt(this.x, this.y)) {
      this.snowMeter = Math.max(
        0,
        this.snowMeter - PLAYER_CONFIG.SNOW_MELT_RATE * dt
      );
    }

    this.updateAnimationAndParticles(dt, zone, speed);

    this.container.setPosition(Math.round(this.x), Math.round(this.y));
    this.container.setDepth(this.y);

    return { zone, enteredIce };
  }

  private resolveBrazierCollisions(heatZones: readonly HeatZoneDef[]): void {
    for (const hz of heatZones) {
      const minDist = PLAYER_CONFIG.BODY_RADIUS + hz.coreRadius;
      const dx = this.x - hz.x;
      const dy = this.y - hz.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > 0 && distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;
        this.x = hz.x + nx * minDist;
        this.y = hz.y + ny * minDist;

        const vn = this.vx * nx + this.vy * ny;
        if (vn < 0) {
          this.vx -= vn * nx;
          this.vy -= vn * ny;
        }
      }
    }
  }

  private updateAnimationAndParticles(
    dt: number,
    zone: TerrainZone,
    speed: number
  ): void {
    const speedRatio = Phaser.Math.Clamp(
      speed / PLAYER_CONFIG.BASE_SPEED,
      0,
      1.6
    );

    if (this.punchAnimTimer > 0) {
      this.playAnim('nutcracker_punch');
      return;
    }

    if (zone === 'ice' && speed > 26) {
      this.playAnim('nutcracker_ski');
      this.iceSparkAccum += dt * (20 + speedRatio * 14);
      while (this.iceSparkAccum >= 1) {
        this.iceSparkAccum -= 1;
        const ox = Phaser.Math.Between(-5, 5);
        const oy = Phaser.Math.Between(-2, 2);
        this.iceSparkEmitter.emitParticleAt(
          Math.round(this.x + ox),
          Math.round(this.y + oy),
          1
        );
      }
    } else if (speed > 12) {
      this.playAnim('nutcracker_walk');
      const stepRate = zone === 'deep_snow' ? 14 : 5;
      this.snowStepAccum += dt * stepRate * speedRatio;
      while (this.snowStepAccum >= 1) {
        this.snowStepAccum -= 1;
        const ox = Phaser.Math.Between(-4, 4);
        this.snowPuffEmitter.emitParticleAt(
          Math.round(this.x + ox),
          Math.round(this.y + 1),
          1
        );
      }
    } else {
      this.playAnim('nutcracker_idle');
    }
  }

  public destroy(): void {
    this.iceSparkEmitter.destroy();
    this.snowPuffEmitter.destroy();
    this.goldSparkEmitter.destroy();
    this.container.destroy();
  }
}
