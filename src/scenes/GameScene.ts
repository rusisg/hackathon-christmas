import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import {
  PALETTE,
  PLAYER_CONFIG,
  RUN_DURATION_SECONDS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';
import { Player } from '../entities/Player';
import { InputManager } from '../systems/InputManager';
import { SnowGrid } from '../systems/SnowGrid';
import { uiManager } from '../ui/UIManager';

/**
 * Main 1600x1600 16-bit Pixel Art Winter Night Arena Scene.
 */
export class GameScene extends Phaser.Scene {
  private snowGrid!: SnowGrid;
  private player!: Player;
  private inputManager!: InputManager;

  private snowOverlayNear!: Phaser.GameObjects.Particles.ParticleEmitter;
  private snowOverlayFar!: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly snowSpawnBounds = { left: 0, top: 0, width: 480 };

  private remainingSeconds = RUN_DURATION_SECONDS;
  private xp = 0;
  private maxXp = 100;
  private level = 1;

  constructor() {
    super({ key: 'GameScene' });
  }

  public create(): void {
    this.remainingSeconds = RUN_DURATION_SECONDS;
    this.xp = 0;
    this.maxXp = 100;
    this.level = 1;

    // 1. Build 16x16 Pixel Tilemap Winter Arena
    this.snowGrid = new SnowGrid(this);

    // 2. Animated Heat Zone Pixel Braziers, Dithered Glow & Props
    this.createHearthBraziers();
    this.createArenaScenery();

    // 3. Spawn Animated 20x24 Pixel Nutcracker Hero
    this.player = new Player(
      this,
      PLAYER_CONFIG.SPAWN_X,
      PLAYER_CONFIG.SPAWN_Y
    );

    // 4. Camera setup with crisp integer zoom (3x desktop, 2x compact) & roundPixels
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    cam.setBackgroundColor(PALETTE.NIGHT_VOID_HEX);
    cam.setRoundPixels(true);
    const initialZoom = this.applyResponsiveCameraZoom(
      this.scale.width,
      this.scale.height
    );
    cam.startFollow(this.player.container, true, 0.14, 0.14);
    cam.fadeIn(160, 25, 33, 56);

    // 5. Drifting screen-space pixel snowflakes
    this.createSnowfallOverlay(this.scale.width, this.scale.height, initialZoom);

    // 6. InputManager & Resize/Shutdown hooks
    this.inputManager = new InputManager();
    const onResize = (gameSize: Phaser.Structs.Size): void => {
      const z = this.applyResponsiveCameraZoom(gameSize.width, gameSize.height);
      this.updateSnowfallBounds(gameSize.width, gameSize.height, z);
    };
    this.scale.on(Phaser.Scale.Events.RESIZE, onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, onResize);
      this.inputManager.destroy();
    });

    // 7. Initial HUD sync
    uiManager.setTimer(this.remainingSeconds);
    uiManager.setVitals(
      this.player.getHp(),
      this.player.getMaxHp(),
      this.player.getSnowMeter()
    );
    uiManager.setXp(this.xp, this.maxXp, this.level);
    uiManager.setTerrainZone(this.player.getTerrainZone());
  }

  private applyResponsiveCameraZoom(viewW: number, viewH: number): number {
    const zoom = viewW >= 900 && viewH >= 540 ? 3 : 2;
    this.cameras.main.setZoom(zoom);
    return zoom;
  }

  private createHearthBraziers(): void {
    for (const hz of this.snowGrid.heatZones) {
      // Concentric pixel-dithered amber/orange glow on the ground
      this.add
        .sprite(hz.x, hz.y, 'heat_glow', 0)
        .setOrigin(0.5, 0.5)
        .setDepth(2)
        .play('heat_glow_pulse');

      // Ornate iron fire-brazier with 3-frame animated pixel fire
      this.add
        .sprite(hz.x, hz.y + 4, 'brazier_fire', 0)
        .setOrigin(0.5, 0.8)
        .setDepth(hz.y)
        .play('brazier_burn');

      // Rising 2x2 square pixel embers
      this.add
        .particles(hz.x, hz.y - 6, 'px_ember', {
          x: { min: -7, max: 7 },
          y: { min: -4, max: 2 },
          speedY: { min: -24, max: -12 },
          speedX: { min: -6, max: 6 },
          alpha: { start: 1, end: 0 },
          lifespan: { min: 450, max: 900 },
          frequency: 170,
        })
        .setDepth(hz.y + 2);
    }
  }

  private createArenaScenery(): void {
    // Snow-covered pixel Karaganda Terrikon landmark in northeast overlook
    this.add
      .sprite(1184, 304, 'pixel_terrikon', 0)
      .setOrigin(0.5, 0.9)
      .setDepth(304)
      .play('terrikon_star');

    // Blinking pixel pine trees (including one tucked near spawn vista!)
    const pineCoords: Array<{ x: number; y: number }> = [
      { x: 696, y: 888 }, // Visible right near spawn!
      { x: 960, y: 720 },
      { x: 120, y: 120 },
      { x: 400, y: 96 },
      { x: 760, y: 96 },
      { x: 1120, y: 96 },
      { x: 1460, y: 120 },
      { x: 96, y: 420 },
      { x: 96, y: 780 },
      { x: 96, y: 1160 },
      { x: 120, y: 1480 },
      { x: 480, y: 1504 },
      { x: 960, y: 1504 },
      { x: 1460, y: 1480 },
      { x: 1504, y: 1120 },
      { x: 1504, y: 680 },
      { x: 1504, y: 320 },
      { x: 592, y: 360 },
      { x: 1020, y: 1240 },
    ];

    pineCoords.forEach((p, idx) => {
      const tree = this.add
        .sprite(p.x, p.y, 'pine_tree', idx % 2)
        .setOrigin(0.5, 0.9)
        .setDepth(p.y);
      tree.play({ key: 'pine_blink', startFrame: idx % 2 });
    });

    // Wrapped pixel gifts near spawn tree & corner snowbanks
    const gifts: Array<{ x: number; y: number; key: string }> = [
      { x: 682, y: 893, key: 'pixel_gift_red' },
      { x: 710, y: 894, key: 'pixel_gift_cyan' },
      { x: 140, y: 130, key: 'pixel_gift_cyan' },
      { x: 1442, y: 1490, key: 'pixel_gift_red' },
      { x: 142, y: 1488, key: 'pixel_gift_red' },
    ];

    for (const g of gifts) {
      this.add
        .image(g.x, g.y, g.key)
        .setOrigin(0.5, 0.9)
        .setDepth(g.y);
    }

    // Wooden snow-topped pixel fences framing sections of the courtyard
    const hFencePositions: Array<{ x: number; y: number }> = [
      { x: 760, y: 744 },
      { x: 776, y: 744 },
      { x: 824, y: 744 },
      { x: 840, y: 744 },
      { x: 760, y: 856 },
      { x: 776, y: 856 },
      { x: 824, y: 856 },
      { x: 840, y: 856 },
    ];
    for (const f of hFencePositions) {
      this.add
        .image(f.x, f.y, 'pixel_fence_h')
        .setOrigin(0.5, 0.85)
        .setDepth(f.y);
    }
  }

  private createSnowfallOverlay(
    viewW: number,
    viewH: number,
    zoom: number
  ): void {
    this.updateSnowfallBounds(viewW, viewH, zoom);

    const randomSnowSource: Phaser.Types.GameObjects.Particles.RandomZoneSource =
      {
        getRandomPoint: (point: Phaser.Types.Math.Vector2Like): void => {
          point.x =
            this.snowSpawnBounds.left +
            Math.random() * this.snowSpawnBounds.width;
          point.y = this.snowSpawnBounds.top + Math.random() * 4;
        },
      };

    this.snowOverlayFar = this.add
      .particles(0, 0, 'px_flake_1', {
        speedY: { min: 18, max: 32 },
        speedX: { min: -12, max: -4 },
        alpha: { start: 0.55, end: 0.1 },
        lifespan: 7500,
        frequency: 95,
        emitZone: { type: 'random', source: randomSnowSource },
      })
      .setScrollFactor(0)
      .setDepth(5000);

    this.snowOverlayNear = this.add
      .particles(0, 0, 'px_flake_2', {
        speedY: { min: 30, max: 48 },
        speedX: { min: -18, max: -7 },
        alpha: { start: 0.78, end: 0.2 },
        lifespan: 5500,
        frequency: 150,
        emitZone: { type: 'random', source: randomSnowSource },
      })
      .setScrollFactor(0)
      .setDepth(5001);

    // Seed initial screen flakes so snow is already drifting on frame 1
    const worldSpanW = viewW / zoom;
    const worldSpanH = viewH / zoom;
    const left = viewW * 0.5 - worldSpanW * 0.5;
    const top = viewH * 0.5 - worldSpanH * 0.5;
    for (let i = 0; i < 28; i++) {
      const fx = left + Math.random() * worldSpanW;
      const fy = top + Math.random() * worldSpanH;
      this.snowOverlayFar.emitParticleAt(fx, fy, 1);
      if (i % 2 === 0) {
        this.snowOverlayNear.emitParticleAt(fx, fy, 1);
      }
    }
  }

  private updateSnowfallBounds(
    viewW: number,
    viewH: number,
    zoom: number
  ): void {
    const spanW = viewW / zoom;
    const left = viewW * 0.5 - spanW * 0.5;
    const top = viewH * 0.5 - (viewH / zoom) * 0.5;

    this.snowSpawnBounds.left = left - 24;
    this.snowSpawnBounds.top = top - 8;
    this.snowSpawnBounds.width = spanW + 64;
  }

  public update(_time: number, delta: number): void {
    if (this.inputManager.consumeRestartPressed()) {
      audioManager.playRestartChime();
      uiManager.showRestartToast();
      this.scene.restart();
      return;
    }

    const dt = Math.min(delta / 1000, 0.05);
    this.remainingSeconds = Math.max(0, this.remainingSeconds - dt);

    const moveDir = this.inputManager.getMovementVector();
    const activeZone = this.player.update(dt, moveDir, this.snowGrid);

    uiManager.setTimer(this.remainingSeconds);
    uiManager.setVitals(
      this.player.getHp(),
      this.player.getMaxHp(),
      this.player.getSnowMeter()
    );
    uiManager.setTerrainZone(activeZone);
  }
}
