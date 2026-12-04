import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';

interface GemSlot {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  bobPhase: number;
  sprite: Phaser.GameObjects.Image;
}

/**
 * Object-pooled sparkling pixel XP Gems with magnetic collection.
 */
export class XpGemPool {
  private readonly pool: GemSlot[] = [];

  constructor(scene: Phaser.Scene, poolSize = 120) {
    for (let i = 0; i < poolSize; i++) {
      const sprite = scene.add
        .image(0, 0, 'xp_gem_cyan')
        .setOrigin(0.5, 0.5)
        .setVisible(false)
        .setActive(false);

      this.pool.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        value: 10,
        bobPhase: 0,
        sprite,
      });
    }
  }

  public spawn(x: number, y: number, value: number): void {
    let slot: GemSlot | undefined;
    for (let i = 0; i < this.pool.length; i++) {
      if (!this.pool[i].active) {
        slot = this.pool[i];
        break;
      }
    }
    if (!slot) {
      // Recycle oldest slot if saturated
      slot = this.pool[0];
    }

    const angle = Math.random() * Math.PI * 2;
    const speed = 28 + Math.random() * 34;

    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.vx = Math.cos(angle) * speed;
    slot.vy = Math.sin(angle) * speed;
    slot.value = value;
    slot.bobPhase = Math.random() * Math.PI * 2;

    slot.sprite.setTexture(value >= 20 ? 'xp_gem_gold' : 'xp_gem_cyan');
    slot.sprite.setVisible(true).setActive(true);
    slot.sprite.setPosition(Math.round(x), Math.round(y));
    slot.sprite.setDepth(y);
  }

  public update(dt: number, playerX: number, playerY: number): number {
    let collectedXp = 0;
    const magnetDistSq = 54 * 54;
    const pickupDistSq = 12 * 12;

    for (let i = 0; i < this.pool.length; i++) {
      const g = this.pool[i];
      if (!g.active) continue;

      g.bobPhase += dt * 5.2;

      const dx = playerX - g.x;
      const dy = playerY - g.y;
      const distSq = dx * dx + dy * dy;

      if (distSq <= pickupDistSq) {
        collectedXp += g.value;
        g.active = false;
        g.sprite.setVisible(false).setActive(false);
        audioManager.playGemPickup();
        continue;
      }

      if (distSq <= magnetDistSq) {
        const dist = Math.sqrt(distSq) || 1;
        const pullSpeed = 225;
        g.x += (dx / dist) * pullSpeed * dt;
        g.y += (dy / dist) * pullSpeed * dt;
      } else {
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        const damp = Math.exp(-8 * dt);
        g.vx *= damp;
        g.vy *= damp;
      }

      const bobY = Math.round(Math.sin(g.bobPhase) * 1.5);
      g.sprite.setPosition(Math.round(g.x), Math.round(g.y) + bobY);
      g.sprite.setDepth(g.y);
    }

    return collectedXp;
  }

  public destroy(): void {
    for (const g of this.pool) {
      g.sprite.destroy();
    }
    this.pool.length = 0;
  }
}
