import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import {
  ARENA_PADDING,
  PLAYER_CONFIG,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';
import { SnowGrid } from '../systems/SnowGrid';

export type SnowWallParticleKey = 'px_snow' | 'px_ice' | 'px_gold' | 'px_steam';

export type PooledParticleCallback = (
  x: number,
  y: number,
  key: SnowWallParticleKey,
  count: number
) => void;

export interface SnowWallOptions {
  scaleMult: number;
  extraRange: number;
  carveRadius: number;
  damageMult: number;
  emitParticles?: PooledParticleCallback;
}

const CARVE_MIN_DIST_SQ = 14 * 14;

/**
 * Core Mechanic 3: BUILD & PUNCH Snow-Ram («Строить и Пробивать»).
 * Step 1 (0.09s): Slams a chunky pixel Snow Barricade Wall in front of the hero.
 * Step 2: Nutcracker punches it forward into a piercing Snow-Ram battering wave
 * that plows through mouse hordes and carves a #38E8FF crystal ice trail
 * (throttled to every >= 14px moved, using pooled particles only).
 */
export class SnowWallProjectile {
  public x: number;
  public y: number;
  public readonly dirX: number;
  public readonly dirY: number;
  public active = true;
  public state: 'building' | 'launched' = 'building';
  public hasTriggeredImpactJuice = false;
  public readonly radius: number;
  public readonly damageMult: number;

  private readonly maxRange: number;
  private readonly carveRadius: number;
  private readonly targetScale: number;

  private readonly sprite: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly hitIds = new Set<number>();

  private buildTimer = PLAYER_CONFIG.RAM_BUILD_DELAY;
  private distanceTraveled = 0;
  private lastCarveX = Number.NaN;
  private lastCarveY = Number.NaN;

  private readonly onLaunchCallback: (dirX: number) => void;
  private readonly emitParticlesCallback?: PooledParticleCallback;

  constructor(
    scene: Phaser.Scene,
    originX: number,
    originY: number,
    dirX: number,
    dirY: number,
    onLaunch: (dirX: number) => void,
    options?: Partial<SnowWallOptions>
  ) {
    this.onLaunchCallback = onLaunch;
    this.emitParticlesCallback = options?.emitParticles;

    const scaleMult = options?.scaleMult ?? 1;
    this.targetScale = scaleMult;
    this.radius = Math.round(16 * scaleMult);
    this.maxRange = PLAYER_CONFIG.RAM_MAX_RANGE + (options?.extraRange ?? 0);
    this.carveRadius = options?.carveRadius ?? 16;
    this.damageMult = options?.damageMult ?? 1;

    const len = Math.hypot(dirX, dirY) || 1;
    this.dirX = dirX / len;
    this.dirY = dirY / len;

    this.x = originX + this.dirX * 24;
    this.y = originY + this.dirY * 24;

    this.shadow = scene.add
      .image(Math.round(this.x), Math.round(this.y + 8), 'px_shadow_lg')
      .setOrigin(0.5, 0.5)
      .setScale(scaleMult)
      .setDepth(5);

    this.sprite = scene.add
      .image(Math.round(this.x), Math.round(this.y), 'snow_wall')
      .setOrigin(0.5, 0.72)
      .setScale(0.75 * scaleMult)
      .setDepth(this.y);

    // Step 1: Instant build thump & pooled snow burst
    audioManager.playWallBuild();
    this.emitParticlesCallback?.(this.x, this.y, 'px_snow', 6);
    scene.tweens.add({
      targets: this.sprite,
      scaleX: scaleMult,
      scaleY: scaleMult,
      duration: 80,
      ease: 'Back.easeOut',
    });
  }

  public hasHitEnemy(enemyId: number): boolean {
    return this.hitIds.has(enemyId);
  }

  public markHitEnemy(enemyId: number): void {
    this.hitIds.add(enemyId);
  }

  public shatter(shatterToIce = false): void {
    if (!this.active) return;
    this.active = false;
    this.emitParticlesCallback?.(
      this.x,
      this.y,
      shatterToIce ? 'px_ice' : 'px_snow',
      8
    );
    this.destroy();
  }

  public update(dt: number, snowGrid: SnowGrid): void {
    if (!this.active) return;

    if (this.state === 'building') {
      this.buildTimer -= dt;
      if (this.buildTimer <= 0) {
        this.state = 'launched';
        this.sprite.setScale(this.targetScale);
        this.onLaunchCallback(this.dirX);
        audioManager.playWallPunch();
        this.emitParticlesCallback?.(this.x, this.y, 'px_gold', 5);
        this.emitParticlesCallback?.(this.x, this.y, 'px_snow', 5);
        snowGrid.carveIceCircle(this.x, this.y, this.carveRadius);
        this.lastCarveX = this.x;
        this.lastCarveY = this.y;
      }
      return;
    }

    const step = PLAYER_CONFIG.RAM_SPEED * dt;
    this.x += this.dirX * step;
    this.y += this.dirY * step;
    this.distanceTraveled += step;

    const dxCarve = this.x - this.lastCarveX;
    const dyCarve = this.y - this.lastCarveY;
    if (
      Number.isNaN(this.lastCarveX) ||
      dxCarve * dxCarve + dyCarve * dyCarve >= CARVE_MIN_DIST_SQ
    ) {
      snowGrid.carveIceCircle(this.x, this.y, this.carveRadius);
      this.lastCarveX = this.x;
      this.lastCarveY = this.y;
    }

    if (snowGrid.isHeatAt(this.x, this.y)) {
      audioManager.playMeltSizzle();
      this.emitParticlesCallback?.(this.x, this.y, 'px_steam', 6);
      snowGrid.spawnMeltPuddle(
        this.x,
        this.y,
        Math.max(24, this.carveRadius + 6)
      );
      this.active = false;
      this.destroy();
      return;
    }

    const minB = ARENA_PADDING + 10;
    if (
      this.distanceTraveled >= this.maxRange ||
      this.x < minB ||
      this.x > WORLD_WIDTH - minB ||
      this.y < minB ||
      this.y > WORLD_HEIGHT - minB
    ) {
      this.shatter(true);
      return;
    }

    const sx = Math.round(this.x);
    const sy = Math.round(this.y);
    this.sprite.setPosition(sx, sy);
    this.sprite.setDepth(this.y + 4);
    this.shadow.setPosition(sx, sy + 7);
  }

  public destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}
