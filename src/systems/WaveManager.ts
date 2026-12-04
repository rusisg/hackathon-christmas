import Phaser from 'phaser';
import {
  ARENA_PADDING,
  BOSS_SPAWN_AT_REMAINING,
  DifficultyMode,
  DIFFICULTY_CONFIG,
  ENEMY_CAP,
  RUN_DURATION_SECONDS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';
import { EnemyPool, EnemyType } from '../entities/Enemy';

export interface WaveUpdateResult {
  bossJustSpawned: boolean;
}

/**
 * Drives the 04:00 -> 00:00 escalating Mouse Army wave schedule & Mouse King Boss arrival,
 * scaled cleanly by the selected DifficultyMode.
 */
export class WaveManager {
  private readonly difficulty: DifficultyMode;
  private spawnTimer = 0.65;
  private rushTimer = 25;
  private bossSpawned = false;

  constructor(difficulty: DifficultyMode = 'normal') {
    this.difficulty = difficulty;
  }

  public isBossSpawned(): boolean {
    return this.bossSpawned;
  }

  public update(
    dt: number,
    remainingSeconds: number,
    playerX: number,
    playerY: number,
    enemyPool: EnemyPool
  ): WaveUpdateResult {
    let bossJustSpawned = false;
    const intervalMult = DIFFICULTY_CONFIG[this.difficulty].spawnIntervalMult;

    // 00:30 — Mouse King Boss arrival!
    if (!this.bossSpawned && remainingSeconds <= BOSS_SPAWN_AT_REMAINING) {
      this.bossSpawned = true;
      const minB = ARENA_PADDING + 28;
      const bx = Phaser.Math.Clamp(playerX, minB, WORLD_WIDTH - minB);
      const by = Phaser.Math.Clamp(playerY - 125, minB, WORLD_HEIGHT - minB);
      enemyPool.spawnBoss(bx, by, this.difficulty);
      bossJustSpawned = true;
    }

    // Encirclement rush during Wave 2 & early Wave 3 (02:45 – 00:30)
    if (remainingSeconds <= 165 && remainingSeconds > BOSS_SPAWN_AT_REMAINING) {
      this.rushTimer -= dt;
      if (this.rushTimer <= 0) {
        this.rushTimer = 25 * intervalMult;
        this.spawnEncirclementRush(playerX, playerY, enemyPool);
      }
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) {
      return { bossJustSpawned };
    }

    if (enemyPool.getActiveCount() >= ENEMY_CAP) {
      this.spawnTimer = 0.25;
      return { bossJustSpawned };
    }

    if (remainingSeconds > 165) {
      // 04:00 – 02:45: Escalating Scout Mice swarms
      const progress =
        (RUN_DURATION_SECONDS - remainingSeconds) / (RUN_DURATION_SECONDS - 165);
      this.spawnTimer =
        Phaser.Math.Linear(1.05, 0.55, progress) * intervalMult;
      const count = progress > 0.65 ? 4 : progress > 0.3 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        this.spawnNearRing(playerX, playerY, 'scout', enemyPool);
      }
    } else if (remainingSeconds > 90) {
      // 02:45 – 01:30: Mixed Scouts + Armored Soldier Mice (30%)
      this.spawnTimer = 0.55 * intervalMult;
      const count = 3;
      for (let i = 0; i < count; i++) {
        const type: Exclude<EnemyType, 'boss'> =
          Math.random() < 0.3 ? 'armored' : 'scout';
        this.spawnNearRing(playerX, playerY, type, enemyPool);
      }
    } else if (remainingSeconds > BOSS_SPAWN_AT_REMAINING) {
      // 01:30 – 00:30: High-intensity mix (45% Scout, 30% Armored, 25% Candle-Bearer)
      this.spawnTimer = 0.45 * intervalMult;
      const count = 3;
      for (let i = 0; i < count; i++) {
        const r = Math.random();
        const type: Exclude<EnemyType, 'boss'> =
          r < 0.45 ? 'scout' : r < 0.75 ? 'armored' : 'candle';
        this.spawnNearRing(playerX, playerY, type, enemyPool);
      }
    } else {
      // 00:30 – 00:00: Light minion trickle during Mouse King Boss fight
      this.spawnTimer = 1.6 * intervalMult;
      const type: Exclude<EnemyType, 'boss'> =
        Math.random() < 0.7 ? 'scout' : 'candle';
      this.spawnNearRing(playerX, playerY, type, enemyPool);
    }

    return { bossJustSpawned };
  }

  private spawnNearRing(
    playerX: number,
    playerY: number,
    type: Exclude<EnemyType, 'boss'>,
    enemyPool: EnemyPool
  ): void {
    const angle = Math.random() * Math.PI * 2;
    const dist = 165 + Math.random() * 55;
    const minB = ARENA_PADDING + 14;
    const sx = Phaser.Math.Clamp(
      playerX + Math.cos(angle) * dist,
      minB,
      WORLD_WIDTH - minB
    );
    const sy = Phaser.Math.Clamp(
      playerY + Math.sin(angle) * dist,
      minB,
      WORLD_HEIGHT - minB
    );
    enemyPool.spawnRegular(type, sx, sy, this.difficulty);
  }

  private spawnEncirclementRush(
    playerX: number,
    playerY: number,
    enemyPool: EnemyPool
  ): void {
    const count = 12;
    const radius = 165;
    const minB = ARENA_PADDING + 14;
    for (let i = 0; i < count; i++) {
      if (enemyPool.getActiveCount() >= ENEMY_CAP) break;
      const angle = (i / count) * Math.PI * 2;
      const sx = Phaser.Math.Clamp(
        playerX + Math.cos(angle) * radius,
        minB,
        WORLD_WIDTH - minB
      );
      const sy = Phaser.Math.Clamp(
        playerY + Math.sin(angle) * radius,
        minB,
        WORLD_HEIGHT - minB
      );
      enemyPool.spawnRegular('scout', sx, sy, this.difficulty);
    }
  }
}
