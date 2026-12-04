import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import {
  ARENA_PADDING,
  PALETTE,
  PLAYER_CONFIG,
  TerrainZone,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';
import { HeatZoneDef, SnowGrid } from '../systems/SnowGrid';

/**
 * The Nutcracker Hero!
 * Features:
 *  - Crisp Toybox silhouette (#FF2E54 crimson, #FFD166 gold, bold #1E1B2E outlines)
 *  - Squash-and-stretch bouncy run cycle & directional tilt
 *  - Responsive speed boost (+48%) + low-friction ski-drift momentum on #38E8FF cyan ice
 *  - Frost crystal particles on ice & snow-puff footsteps in #CBE4FF deep snowdrifts
 */
export class Player {
  public readonly container: Phaser.GameObjects.Container;
  public x: number;
  public y: number;
  public vx = 0;
  public vy = 0;

  private readonly shadowEllipse: Phaser.GameObjects.Ellipse;
  private readonly skiGlowGraphics: Phaser.GameObjects.Graphics;
  private readonly sprite: Phaser.GameObjects.Image;

  private readonly frostEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly snowFootstepEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly baseSpriteScale = 0.5;

  private currentZone: TerrainZone = 'snow';
  private walkPhase = 0;
  private idleTime = 0;
  private visualTilt = 0;
  private scalePop = 0;
  private residualIceTimer = 0;
  private frostSpawnAccum = 0;
  private snowStepAccum = 0;

  constructor(scene: Phaser.Scene, startX: number, startY: number) {
    this.x = startX;
    this.y = startY;

    // Frost sparkle emitter for electric-cyan ice ski-drifting
    this.frostEmitter = scene.add
      .particles(0, 0, 'particle_frost', {
        lifespan: { min: 280, max: 520 },
        speed: { min: 28, max: 95 },
        scale: { start: 0.85, end: 0 },
        alpha: { start: 0.95, end: 0 },
        rotate: { min: 0, max: 180 },
        emitting: false,
      })
      .setDepth(8);

    // Snow-puff emitter for deep snowdrifts & crisp turns
    this.snowFootstepEmitter = scene.add
      .particles(0, 0, 'particle_snow', {
        lifespan: { min: 240, max: 420 },
        speed: { min: 15, max: 55 },
        scale: { start: 0.72, end: 0.1 },
        alpha: { start: 0.85, end: 0 },
        emitting: false,
      })
      .setDepth(7);

    // Hero display container (depth updated dynamically by Y position for 2.5D sorting)
    this.container = scene.add.container(startX, startY);

    // Crisp ground contact shadow
    this.shadowEllipse = scene.add.ellipse(
      0,
      4,
      42,
      15,
      PALETTE.OUTLINE,
      0.24
    );

    // Dynamic cyan ski-blades / glow ring under boots when skating on ice
    this.skiGlowGraphics = scene.add.graphics();

    // Nutcracker sprite anchored at his boots (0.5, 0.88) so squash & tilt pivot from the ground
    this.sprite = scene.add
      .image(0, 4, 'nutcracker')
      .setOrigin(0.5, 0.88)
      .setScale(this.baseSpriteScale);

    this.container.add([
      this.shadowEllipse,
      this.skiGlowGraphics,
      this.sprite,
    ]);
    this.container.setDepth(this.y);
  }

  public getTerrainZone(): TerrainZone {
    return this.currentZone;
  }

  public update(
    dt: number,
    inputDir: Phaser.Math.Vector2,
    snowGrid: SnowGrid
  ): TerrainZone {
    const prevZone = this.currentZone;
    const zone = snowGrid.getTerrainAt(this.x, this.y);
    this.currentZone = zone;

    const hasInput = inputDir.lengthSq() > 0.001;

    // Trigger instant tactile boost & frost burst when stepping onto Electric-Cyan Ice!
    if (zone === 'ice' && prevZone !== 'ice') {
      audioManager.playIceWhoosh();
      this.scalePop = 0.16;
      this.frostEmitter.explode(10, this.x, this.y);

      const boostDirX = hasInput ? inputDir.x : Math.sign(this.vx);
      const boostDirY = hasInput ? inputDir.y : Math.sign(this.vy);
      const boostLen = Math.hypot(boostDirX, boostDirY);
      if (boostLen > 0) {
        const targetIceSpeed =
          PLAYER_CONFIG.BASE_SPEED * PLAYER_CONFIG.ICE_SPEED_MULT;
        this.vx =
          this.vx * 0.35 + (boostDirX / boostLen) * targetIceSpeed * 0.72;
        this.vy =
          this.vy * 0.35 + (boostDirY / boostLen) * targetIceSpeed * 0.72;
      }
    }

    if (zone === 'ice') {
      this.residualIceTimer = 0.32;
    } else if (zone === 'heat') {
      // Heat immediately melts away residual ice glide
      this.residualIceTimer = 0;
    } else if (this.residualIceTimer > 0) {
      this.residualIceTimer = Math.max(0, this.residualIceTimer - dt);
    }

    // Compute target top speed for current terrain
    let speedMult = 1.0;
    if (zone === 'ice') {
      speedMult = PLAYER_CONFIG.ICE_SPEED_MULT;
    } else if (zone === 'deep_snow') {
      speedMult = PLAYER_CONFIG.DEEP_SNOW_SPEED_MULT;
    } else if (zone === 'heat') {
      speedMult = PLAYER_CONFIG.HEAT_SPEED_MULT;
    } else if (this.residualIceTimer > 0) {
      // Smooth momentum carry-off right after leaving an ice patch
      speedMult = 1 + (PLAYER_CONFIG.ICE_SPEED_MULT - 1) * (this.residualIceTimer / 0.32);
    }

    const maxSpeed = PLAYER_CONFIG.BASE_SPEED * speedMult;

    // Frame-rate independent velocity integration (snappy on snow, low-friction ski-drift on ice)
    if (zone === 'ice' || this.residualIceTimer > 0.08) {
      if (hasInput) {
        const desiredVx = inputDir.x * maxSpeed;
        const desiredVy = inputDir.y * maxSpeed;
        const carveFactor = 1 - Math.exp(-5.4 * dt);
        this.vx = Phaser.Math.Linear(this.vx, desiredVx, carveFactor);
        this.vy = Phaser.Math.Linear(this.vy, desiredVy, carveFactor);
      } else {
        // Low-friction ski-glide coasting
        const glideDecay = Math.exp(-1.25 * dt);
        this.vx *= glideDecay;
        this.vy *= glideDecay;
      }
    } else {
      if (hasInput) {
        const desiredVx = inputDir.x * maxSpeed;
        const desiredVy = inputDir.y * maxSpeed;
        const accelFactor = 1 - Math.exp(-16.5 * dt);
        this.vx = Phaser.Math.Linear(this.vx, desiredVx, accelFactor);
        this.vy = Phaser.Math.Linear(this.vy, desiredVy, accelFactor);
      } else {
        const stopFactor = Math.exp(-18.5 * dt);
        this.vx *= stopFactor;
        this.vy *= stopFactor;
      }
    }

    if (Math.hypot(this.vx, this.vy) < 4 && !hasInput) {
      this.vx = 0;
      this.vy = 0;
    }

    // Apply displacement
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Gentle solid collision against stone hearth braziers at center of Heat Zones
    this.resolveHearthCollisions(snowGrid.heatZones);

    // Clamp cleanly to the 1600x1600 playable Toybox Diorama border
    const minBound = ARENA_PADDING + PLAYER_CONFIG.BODY_RADIUS + 4;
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

    // Update squash-and-stretch, run tilt, ski visuals & particles
    this.updateVisualJuice(dt, zone);

    this.container.setPosition(this.x, this.y);
    this.container.setDepth(this.y);

    return zone;
  }

  private resolveHearthCollisions(heatZones: readonly HeatZoneDef[]): void {
    const minDist = PLAYER_CONFIG.BODY_RADIUS + 24;
    for (const hz of heatZones) {
      const dx = this.x - hz.x;
      const dy = this.y - hz.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > 0 && distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;
        this.x = hz.x + nx * minDist;
        this.y = hz.y + ny * minDist;

        // Remove inward velocity component so hero slides smoothly around hearth
        const vn = this.vx * nx + this.vy * ny;
        if (vn < 0) {
          this.vx -= vn * nx;
          this.vy -= vn * ny;
        }
      }
    }
  }

  private updateVisualJuice(dt: number, zone: TerrainZone): void {
    const speed = Math.hypot(this.vx, this.vy);
    const baseSpeed = PLAYER_CONFIG.BASE_SPEED;
    const speedRatio = Phaser.Math.Clamp(speed / baseSpeed, 0, 1.6);

    this.idleTime += dt;
    this.scalePop = Math.max(0, this.scalePop - dt * 1.1);

    let targetTilt = 0;
    let targetScaleX = 1;
    let targetScaleY = 1;
    let hopOffsetY = 0;

    if (zone === 'ice' && speed > 45) {
      // Dynamic Ski-Drift Carve Pose: lean into horizontal velocity & speed stretch!
      targetTilt = Phaser.Math.Clamp(
        (this.vx / (baseSpeed * PLAYER_CONFIG.ICE_SPEED_MULT)) * 0.24,
        -0.26,
        0.26
      );
      const skiBob = Math.sin(this.idleTime * 11) * 0.025;
      targetScaleX = 0.95 + skiBob - this.scalePop * 0.4;
      targetScaleY = 1.06 - skiBob + this.scalePop * 0.7;
      hopOffsetY = -2;

      // Emit sparkling frost trail + snow spray behind skates
      this.frostSpawnAccum += dt * (22 + speedRatio * 18);
      while (this.frostSpawnAccum >= 1) {
        this.frostSpawnAccum -= 1;
        const jitterX = Phaser.Math.FloatBetween(-12, 12);
        const jitterY = Phaser.Math.FloatBetween(-5, 7);
        this.frostEmitter.emitParticleAt(this.x + jitterX, this.y + jitterY, 1);
      }
    } else if (speed > 18) {
      // Bouncy Toybox Soldier Walk Cycle with Squash-and-Stretch & Left/Right Tilt
      const freq = zone === 'deep_snow' ? 12.5 : 15.0;
      this.walkPhase += dt * freq * Math.min(1.15, speedRatio + 0.25);

      const wave = Math.sin(this.walkPhase);
      const absWave = Math.abs(wave);

      const tiltAmp = zone === 'deep_snow' ? 0.165 : 0.135;
      const dirLean = (this.vx / baseSpeed) * 0.05;
      targetTilt = wave * tiltAmp + dirLean;

      // Volume-conserving squash at footstrike, stretch at mid-hop
      const stretch = (absWave - 0.5) * 0.16;
      targetScaleX = 1 - stretch * 0.75;
      targetScaleY = 1 + stretch;
      hopOffsetY = -absWave * (zone === 'deep_snow' ? 6.5 : 4.8);

      // Emit snow-puff footsteps (denser in deep snowdrifts!)
      const stepRate = zone === 'deep_snow' ? 13 : 5.5;
      this.snowStepAccum += dt * stepRate * speedRatio;
      while (this.snowStepAccum >= 1) {
        this.snowStepAccum -= 1;
        const offsetX = Phaser.Math.FloatBetween(-9, 9);
        this.snowFootstepEmitter.emitParticleAt(this.x + offsetX, this.y + 3, 1);
      }
    } else {
      // Cozy idle toy breathing
      this.walkPhase = 0;
      const breathe = Math.sin(this.idleTime * 3.4);
      targetTilt = 0;
      targetScaleX = 1 + breathe * 0.022;
      targetScaleY = 1 - breathe * 0.022;
      hopOffsetY = 0;
    }

    const smooth = 1 - Math.exp(-20 * dt);
    this.visualTilt = Phaser.Math.Linear(this.visualTilt, targetTilt, smooth);

    this.sprite.setRotation(this.visualTilt);
    this.sprite.setScale(
      Phaser.Math.Linear(
        this.sprite.scaleX,
        targetScaleX * this.baseSpriteScale,
        smooth
      ),
      Phaser.Math.Linear(
        this.sprite.scaleY,
        targetScaleY * this.baseSpriteScale,
        smooth
      )
    );
    this.sprite.y = 4 + hopOffsetY;

    // Scale ground shadow inversely with hop height
    const shadowScale = 1 - Math.abs(hopOffsetY) * 0.022;
    this.shadowEllipse.setScale(shadowScale, shadowScale);

    // Draw glossy cyan ski aura under boots when gliding on ice
    this.skiGlowGraphics.clear();
    if (zone === 'ice' || this.residualIceTimer > 0.05) {
      const alpha = zone === 'ice' ? 0.75 : (this.residualIceTimer / 0.32) * 0.6;
      this.skiGlowGraphics.lineStyle(3, PALETTE.WHITE, alpha);
      this.skiGlowGraphics.strokeEllipse(0, 3, 48, 18);
      this.skiGlowGraphics.fillStyle(PALETTE.ICE_CYAN, alpha * 0.45);
      this.skiGlowGraphics.fillEllipse(0, 3, 52, 20);
    }
  }
}
