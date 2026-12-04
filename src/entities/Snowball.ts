import Phaser from 'phaser';
import { PLAYER_CONFIG, TerrainZone } from '../constants';
import { SnowGrid } from '../systems/SnowGrid';
import { UpgradeModifiers } from '../systems/UpgradeSystem';

/**
 * Core Mechanic 1: ROLL («Катать») — Growing Pixel Snowball.
 * Orbits the Nutcracker, grows in Deep Snowdrifts across 3 crisp pixel tiers,
 * scales via Avalanche Roller upgrades, gains +40% damage on ice, and shrinks in heat.
 */
export class Snowball {
  public x: number;
  public y: number;

  private readonly shadow: Phaser.GameObjects.Image;
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly iceTrailEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly steamEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  private mass = 15; // 0..100
  private tier: 1 | 2 | 3 = 1;
  private angle = 0;
  private hitCooldowns = new Map<number, number>();
  private sparkAccum = 0;
  private steamAccum = 0;
  private currentScaleMult = 1;

  constructor(scene: Phaser.Scene, startX: number, startY: number) {
    this.x = startX + 28;
    this.y = startY;

    this.shadow = scene.add
      .image(Math.round(this.x), Math.round(this.y + 4), 'px_shadow')
      .setOrigin(0.5, 0.5)
      .setDepth(5);

    this.sprite = scene.add
      .image(Math.round(this.x), Math.round(this.y), 'snowball_1')
      .setOrigin(0.5, 0.5)
      .setDepth(startY);

    this.iceTrailEmitter = scene.add
      .particles(0, 0, 'px_ice', {
        lifespan: { min: 180, max: 320 },
        speed: { min: 10, max: 28 },
        alpha: { start: 0.95, end: 0 },
        emitting: false,
      })
      .setDepth(8);

    this.steamEmitter = scene.add
      .particles(0, 0, 'px_steam', {
        lifespan: { min: 220, max: 380 },
        speedY: { min: -22, max: -10 },
        speedX: { min: -6, max: 6 },
        alpha: { start: 0.9, end: 0 },
        emitting: false,
      })
      .setDepth(9);
  }

  public getMass(): number {
    return this.mass;
  }

  public getTier(): 1 | 2 | 3 {
    return this.tier;
  }

  public getRadius(modifiers?: UpgradeModifiers): number {
    const base = this.tier === 3 ? 17 : this.tier === 2 ? 13 : 9;
    return Math.round(base * (modifiers?.snowballRadiusMult ?? 1));
  }

  public getKnockback(modifiers?: UpgradeModifiers): number {
    const base = this.tier === 3 ? 195 : this.tier === 2 ? 140 : 95;
    return Math.round(base * (modifiers?.snowballKnockbackMult ?? 1));
  }

  public getDamage(
    damageMult: number,
    playerOnIce: boolean,
    modifiers?: UpgradeModifiers
  ): number {
    const base = this.tier === 3 ? 38 : this.tier === 2 ? 24 : 14;
    const iceMult = playerOnIce ? PLAYER_CONFIG.ICE_SNOWBALL_DMG_MULT : 1;
    const upgMult = modifiers?.snowballDamageMult ?? 1;
    return Math.round(base * damageMult * iceMult * upgMult);
  }

  public canHitEnemy(enemyId: number, nowMs: number): boolean {
    const nextAllowed = this.hitCooldowns.get(enemyId);
    return nextAllowed === undefined || nowMs >= nextAllowed;
  }

  public markHitEnemy(enemyId: number, nowMs: number): void {
    this.hitCooldowns.set(enemyId, nowMs + 260);
    if (this.hitCooldowns.size > 160) {
      for (const [id, expiry] of this.hitCooldowns) {
        if (expiry <= nowMs) this.hitCooldowns.delete(id);
      }
    }
  }

  public update(
    dt: number,
    playerX: number,
    playerY: number,
    playerSpeed: number,
    playerZone: TerrainZone,
    snowGrid: SnowGrid,
    modifiers?: UpgradeModifiers,
    goldenSurgeActive = false
  ): void {
    const playerOnIce = playerZone === 'ice';
    const orbitMult =
      (modifiers?.snowballOrbitSpeedMult ?? 1) *
      (goldenSurgeActive ? 1.4 : 1);
    const angularSpeed = (playerOnIce ? 4.4 : 3.2) * orbitMult;
    this.angle = (this.angle + angularSpeed * dt) % (Math.PI * 2);

    const radiusMult = modifiers?.snowballRadiusMult ?? 1;
    const orbitRadius = 24 + this.tier * 4 + (radiusMult - 1) * 8;
    this.x = playerX + Math.cos(this.angle) * orbitRadius;
    this.y = playerY + Math.sin(this.angle) * orbitRadius * 0.82;

    const inHeat =
      playerZone === 'heat' || snowGrid.isHeatAt(this.x, this.y);

    if (inHeat) {
      this.mass = Math.max(0, this.mass - 28 * dt);
      this.steamAccum += dt * 10;
      while (this.steamAccum >= 1) {
        this.steamAccum -= 1;
        this.steamEmitter.emitParticleAt(
          Math.round(this.x + Phaser.Math.Between(-4, 4)),
          Math.round(this.y - 3),
          1
        );
      }
    } else if (playerZone === 'deep_snow' && playerSpeed > 14) {
      this.mass = Math.min(100, this.mass + 30 * dt);
    }

    const nextTier: 1 | 2 | 3 =
      this.mass >= 75 ? 3 : this.mass >= 35 ? 2 : 1;
    if (nextTier !== this.tier) {
      this.tier = nextTier;
      this.sprite.setTexture(`snowball_${nextTier}`);
    }

    const visualScale = 1 + (radiusMult - 1) * 0.65;
    if (Math.abs(visualScale - this.currentScaleMult) > 0.01) {
      this.currentScaleMult = visualScale;
      this.sprite.setScale(visualScale);
    }

    if (playerOnIce) {
      this.sparkAccum += dt * 16;
      while (this.sparkAccum >= 1) {
        this.sparkAccum -= 1;
        this.iceTrailEmitter.emitParticleAt(
          Math.round(this.x + Phaser.Math.Between(-4, 4)),
          Math.round(this.y + Phaser.Math.Between(-3, 3)),
          1
        );
      }
    }

    const sx = Math.round(this.x);
    const sy = Math.round(this.y);
    this.sprite.setPosition(sx, sy);
    this.sprite.setDepth(this.y + 2);

    this.shadow.setPosition(sx, sy + Math.round((this.tier * 2 + 2) * visualScale));
    this.shadow.setScale(
      (this.tier === 3 ? 1.35 : this.tier === 2 ? 1.1 : 0.85) * visualScale
    );
  }

  public destroy(): void {
    this.shadow.destroy();
    this.sprite.destroy();
    this.iceTrailEmitter.destroy();
    this.steamEmitter.destroy();
    this.hitCooldowns.clear();
  }
}
