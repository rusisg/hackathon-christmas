import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import {
  PALETTE,
  PLAYER_CONFIG,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';
import { Player } from '../entities/Player';
import { InputManager } from '../systems/InputManager';
import { SnowGrid } from '../systems/SnowGrid';
import { uiManager } from '../ui/UIManager';

/**
 * Main 1600x1600 Bright Toybox Diorama Arena Scene.
 */
export class GameScene extends Phaser.Scene {
  private snowGrid!: SnowGrid;
  private player!: Player;
  private inputManager!: InputManager;

  constructor() {
    super({ key: 'GameScene' });
  }

  public create(): void {
    // 1. Build 1600x1600 Snowy Toybox Arena & Spatial Zones
    this.snowGrid = new SnowGrid(this);

    // 2. Populate Toybox Diorama Landmarks, Hearths & Perimeter Scenery
    this.createHearthPropsAndEmbers();
    this.createPerimeterScenery();

    // 3. Spawn Nutcracker Hero in the central snowy courtyard
    this.player = new Player(
      this,
      PLAYER_CONFIG.SPAWN_X,
      PLAYER_CONFIG.SPAWN_Y
    );

    // 4. Initialize InputManager & register automatic cleanup on scene restart/shutdown
    this.inputManager = new InputManager();
    const onResize = (gameSize: Phaser.Structs.Size): void => {
      this.applyResponsiveCameraZoom(gameSize.width, gameSize.height);
    };
    this.scale.on(Phaser.Scale.Events.RESIZE, onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, onResize);
      this.inputManager.destroy();
    });

    // 5. Configure smooth camera follow within the 1600x1600 world
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    cam.setBackgroundColor(PALETTE.SNOW_FLOOR_HEX);
    this.applyResponsiveCameraZoom(this.scale.width, this.scale.height);
    cam.startFollow(this.player.container, false, 0.12, 0.12);
    cam.fadeIn(180, 234, 246, 255);

    // Sync HUD terrain badge immediately
    uiManager.setTerrainZone(this.player.getTerrainZone());
  }

  private applyResponsiveCameraZoom(viewW: number, viewH: number): void {
    const zoom = Phaser.Math.Clamp(
      Math.max(viewW / 1220, viewH / 820),
      0.9,
      1.85
    );
    this.cameras.main.setZoom(zoom);
  }

  private createHearthPropsAndEmbers(): void {
    for (const hz of this.snowGrid.heatZones) {
      const hearth = this.add
        .image(hz.x, hz.y, 'prop_hearth')
        .setOrigin(0.5, 0.6)
        .setScale(0.5)
        .setDepth(hz.y);

      // Lively cozy flame flicker tween
      this.tweens.add({
        targets: hearth,
        scaleX: { from: 0.48, to: 0.53 },
        scaleY: { from: 0.52, to: 0.475 },
        duration: 420 + Math.round(hz.phaseOffset * 55),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // Rising warm golden sparks & embers
      this.add
        .particles(hz.x, hz.y - 10, 'particle_ember', {
          x: { min: -22, max: 22 },
          y: { min: -8, max: 8 },
          speedY: { min: -48, max: -20 },
          speedX: { min: -14, max: 14 },
          scale: { start: 0.75, end: 0 },
          alpha: { start: 0.9, end: 0 },
          lifespan: { min: 650, max: 1150 },
          frequency: 130,
        })
        .setDepth(hz.y + 2);
    }
  }

  private createPerimeterScenery(): void {
    // Snow-covered Karaganda Terrikon landmark in the scenic upper-right overlook
    this.add
      .image(1445, 138, 'prop_terrikon')
      .setOrigin(0.5, 0.85)
      .setScale(0.5)
      .setDepth(138);

    // Festive snow-dusted Pine Trees framing the 1600x1600 Toybox border
    const treePositions: Array<{ x: number; y: number; scale?: number }> = [
      { x: 110, y: 118, scale: 1.0 },
      { x: 420, y: 86, scale: 0.92 },
      { x: 960, y: 88, scale: 0.95 },
      { x: 1245, y: 92, scale: 0.9 },
      { x: 86, y: 460, scale: 0.96 },
      { x: 84, y: 960, scale: 1.02 },
      { x: 108, y: 1485, scale: 1.0 },
      { x: 520, y: 1528, scale: 0.94 },
      { x: 1050, y: 1528, scale: 0.96 },
      { x: 1495, y: 1490, scale: 1.02 },
      { x: 1515, y: 1040, scale: 0.95 },
      { x: 1515, y: 560, scale: 0.94 },
    ];

    for (const pos of treePositions) {
      this.add
        .image(pos.x, pos.y, 'prop_pine')
        .setOrigin(0.5, 0.9)
        .setScale((pos.scale ?? 1) * 0.5)
        .setDepth(pos.y);
    }

    // Toybox Gift Blocks tucked near corner snowbanks
    const giftPositions: Array<{ x: number; y: number }> = [
      { x: 168, y: 132 },
      { x: 156, y: 1498 },
      { x: 1438, y: 1502 },
      { x: 755, y: 92 },
    ];

    for (const gp of giftPositions) {
      this.add
        .image(gp.x, gp.y, 'prop_gift')
        .setOrigin(0.5, 0.88)
        .setScale(0.5)
        .setDepth(gp.y);
    }
  }

  public update(time: number, delta: number): void {
    // Instant Restart on 'R'
    if (this.inputManager.consumeRestartPressed()) {
      audioManager.playRestartChime();
      uiManager.showRestartToast();
      this.scene.restart();
      return;
    }

    const dt = Math.min(delta / 1000, 0.05);

    // Animate pulsing golden Heat Zone glow rings
    this.snowGrid.update(time);

    // Update Nutcracker movement, ski-drift physics & squash-and-stretch tilt
    const moveDir = this.inputManager.getMovementVector();
    const activeZone = this.player.update(dt, moveDir, this.snowGrid);

    // Update HTML/CSS Toybox HUD badge
    uiManager.setTerrainZone(activeZone);
  }
}
