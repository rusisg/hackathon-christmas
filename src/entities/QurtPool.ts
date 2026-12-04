import Phaser from 'phaser';

interface QurtSlot {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  bobPhase: number;
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
}

export interface QurtCollectedEvent {
  x: number;
  y: number;
}

/**
 * Object-pooled white Qurt snow-sphere drops from Armored & Candle Mice.
 * Refills +30% Snow Meter and awards +50 bonus Score on pickup.
 */
export class QurtPool {
  private readonly pool: QurtSlot[] = [];

  constructor(scene: Phaser.Scene, poolSize = 16) {
    for (let i = 0; i < poolSize; i++) {
      const shadow = scene.add
        .image(0, 0, 'px_shadow')
        .setOrigin(0.5, 0.5)
        .setScale(0.65)
        .setVisible(false);

      const sprite = scene.add
        .image(0, 0, 'pickup_qurt')
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      this.pool.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        bobPhase: 0,
        sprite,
        shadow,
      });
    }
  }

  public spawn(x: number, y: number): void {
    let slot: QurtSlot | undefined;
    for (let i = 0; i < this.pool.length; i++) {
      if (!this.pool[i].active) {
        slot = this.pool[i];
        break;
      }
    }
    if (!slot) slot = this.pool[0];

    const angle = Math.random() * Math.PI * 2;
    const speed = 22 + Math.random() * 24;

    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.vx = Math.cos(angle) * speed;
    slot.vy = Math.sin(angle) * speed;
    slot.bobPhase = Math.random() * Math.PI * 2;

    slot.shadow.setPosition(Math.round(x), Math.round(y + 4)).setVisible(true);
    slot.sprite
      .setPosition(Math.round(x), Math.round(y))
      .setDepth(y + 2)
      .setVisible(true);
  }

  public update(
    dt: number,
    playerX: number,
    playerY: number
  ): QurtCollectedEvent[] {
    const collected: QurtCollectedEvent[] = [];
    const magnetSq = 40 * 40;
    const pickupSq = 18 * 18;

    for (let i = 0; i < this.pool.length; i++) {
      const q = this.pool[i];
      if (!q.active) continue;

      q.bobPhase += dt * 5;
      const dx = playerX - q.x;
      const dy = playerY - q.y;
      const distSq = dx * dx + dy * dy;

      if (distSq <= pickupSq) {
        q.active = false;
        q.sprite.setVisible(false);
        q.shadow.setVisible(false);
        collected.push({ x: q.x, y: q.y });
        continue;
      }

      if (distSq <= magnetSq) {
        const dist = Math.sqrt(distSq) || 1;
        q.x += (dx / dist) * 195 * dt;
        q.y += (dy / dist) * 195 * dt;
      } else {
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        const damp = Math.exp(-8 * dt);
        q.vx *= damp;
        q.vy *= damp;
      }

      const sx = Math.round(q.x);
      const sy = Math.round(q.y);
      q.shadow.setPosition(sx, sy + 4).setDepth(4);
      q.sprite
        .setPosition(sx, sy + Math.round(Math.sin(q.bobPhase) * 1.5))
        .setDepth(q.y + 2);
    }

    return collected;
  }

  public destroy(): void {
    for (const q of this.pool) {
      q.sprite.destroy();
      q.shadow.destroy();
    }
    this.pool.length = 0;
  }
}
