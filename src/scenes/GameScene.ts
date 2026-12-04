import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import {
  DifficultyMode,
  DIFFICULTY_CONFIG,
  PALETTE,
  PLAYER_CONFIG,
  RUN_DURATION_SECONDS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';
import { Enemy, EnemyPool } from '../entities/Enemy';
import { Player } from '../entities/Player';
import { QurtPool } from '../entities/QurtPool';
import { Snowball } from '../entities/Snowball';
import {
  SnowWallParticleKey,
  SnowWallProjectile,
} from '../entities/SnowWallProjectile';
import { XpGemPool } from '../entities/XpGem';
import { StoryActKey, UpgradeId, i18n } from '../i18n/i18n';
import { InputManager } from '../systems/InputManager';
import {
  loadBestRecord,
  loadLeaderboard,
  recordRun,
} from '../systems/ScoreStorage';
import { SnowGrid } from '../systems/SnowGrid';
import { UpgradeCardOption, UpgradeSystem } from '../systems/UpgradeSystem';
import { WaveManager } from '../systems/WaveManager';
import { uiManager } from '../ui/UIManager';

type RunState = 'title' | 'playing' | 'levelup' | 'victory' | 'gameover';

interface SceneInitData {
  autoStart?: boolean;
  difficulty?: DifficultyMode;
}

interface BaursakPickup {
  x: number;
  y: number;
  bobPhase: number;
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
}

const TERRIKON_X = 1056;
const TERRIKON_Y = 544;
const YURT_X = 544;
const YURT_Y = 992;

type PooledParticleKey = SnowWallParticleKey | 'px_purple';

const MAX_FRAME_PARTICLES = 20;
const IMPACT_JUICE_COOLDOWN_MS = 180;

interface FloatingTextSlot {
  active: boolean;
  elapsed: number;
  duration: number;
  x: number;
  y: number;
  text: Phaser.GameObjects.Text;
}

interface ShockwaveRing {
  gfx: Phaser.GameObjects.Graphics;
  x: number;
  y: number;
  elapsed: number;
  duration: number;
  maxRadius: number;
  primaryColor: number;
  secondaryColor: number;
}

/**
 * Main 1600x1600 16-bit Pixel Art Winter Night Arena & Vampire Survivors Combat Loop.
 */
export class GameScene extends Phaser.Scene {
  private autoStart = false;
  private difficulty: DifficultyMode = 'normal';
  private runState: RunState = 'title';

  private snowGrid!: SnowGrid;
  private player!: Player;
  private snowball!: Snowball;
  private inputManager!: InputManager;
  private enemyPool!: EnemyPool;
  private xpGemPool!: XpGemPool;
  private qurtPool!: QurtPool;
  private waveManager!: WaveManager;
  private upgradeSystem!: UpgradeSystem;
  private shanyrakAuraSprite!: Phaser.GameObjects.Image;

  private activeSnowWalls: SnowWallProjectile[] = [];
  private floatingTexts: FloatingTextSlot[] = [];
  private floatingTextCursor = 0;
  private shockwaveRings: ShockwaveRing[] = [];
  private pendingUpgradeCards: UpgradeCardOption[] = [];
  private pooledEmitters!: Record<
    PooledParticleKey,
    Phaser.GameObjects.Particles.ParticleEmitter
  >;
  private frameParticlesEmitted = 0;
  private lastHitStopAt = -1000;
  private lastShakeAt = -1000;

  private snowOverlayNear!: Phaser.GameObjects.Particles.ParticleEmitter;
  private snowOverlayFar!: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly snowSpawnBounds = { left: 0, top: 0, width: 480 };

  // Diegetic 0..15s tutorial prompts
  private tutMoveLabel!: Phaser.GameObjects.Text;
  private tutRollLabel!: Phaser.GameObjects.Text;
  private tutPunchLabel!: Phaser.GameObjects.Text;
  private tutMovedDone = false;
  private tutRolledDone = false;
  private tutPunchedDone = false;
  private tutorialElapsed = 0;

  private remainingSeconds = RUN_DURATION_SECONDS;
  private xp = 0;
  private maxXp = 80;
  private level = 1;
  private kills = 0;
  private snowRamsPunched = 0;
  private bonusScore = 0;
  private hitStopTimer = 0;

  private frostShockwaveCooldown = 0;
  private buranTimer = 0;
  private dombraTimer = 0;
  private shanyrakTickTimer = 0;
  private terrikonCooldown = 0;
  private yurtCooldown = 0;
  private baursakPickup: BaursakPickup | null = null;
  private readonly triggeredActs = new Set<StoryActKey>();

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data?: SceneInitData): void {
    this.autoStart = Boolean(data?.autoStart);
    this.difficulty = data?.difficulty ?? uiManager.getSelectedDifficulty();
  }

  public create(): void {
    this.remainingSeconds = RUN_DURATION_SECONDS;
    this.xp = 0;
    this.maxXp = 80;
    this.level = 1;
    this.kills = 0;
    this.snowRamsPunched = 0;
    this.bonusScore = 0;
    this.hitStopTimer = 0;
    this.frostShockwaveCooldown = 0;
    this.buranTimer = 0;
    this.dombraTimer = 0;
    this.shanyrakTickTimer = 0;
    this.terrikonCooldown = 0;
    this.yurtCooldown = 0;
    this.baursakPickup = null;
    this.triggeredActs.clear();

    this.tutMovedDone = false;
    this.tutRolledDone = false;
    this.tutPunchedDone = false;
    this.tutorialElapsed = 0;

    this.activeSnowWalls = [];
    this.floatingTexts = [];
    this.floatingTextCursor = 0;
    this.shockwaveRings = [];
    this.pendingUpgradeCards = [];
    this.frameParticlesEmitted = 0;
    this.lastHitStopAt = -1000;
    this.lastShakeAt = -1000;

    this.upgradeSystem = new UpgradeSystem();
    uiManager.resetForNewRun();

    // 1. Build 16x16 Pixel Tilemap Winter Arena
    this.snowGrid = new SnowGrid(this);

    // 2. Animated Heat Zone Pixel Braziers, Dithered Glow & Props
    this.createHearthBraziers();
    this.createArenaScenery();

    // 3. Spawn 2004 Film Pixel Nutcracker + Rolling Snowball + Pools
    this.player = new Player(
      this,
      PLAYER_CONFIG.SPAWN_X,
      PLAYER_CONFIG.SPAWN_Y
    );
    this.snowball = new Snowball(this, this.player.x, this.player.y);
    this.enemyPool = new EnemyPool(this, 100);
    this.xpGemPool = new XpGemPool(this, 120);
    this.qurtPool = new QurtPool(this, 16);
    this.waveManager = new WaveManager(this.difficulty);

    this.shanyrakAuraSprite = this.add
      .image(this.player.x, this.player.y, 'shanyrak_ring')
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .setAlpha(0.76)
      .setVisible(false);

    this.initFloatingTextPool();
    this.initPooledParticleEmitters();
    this.createTutorialPrompts();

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
    this.createSnowfallOverlay(
      this.scale.width,
      this.scale.height,
      initialZoom
    );

    // 6. InputManager, UI Callbacks & Resize/Shutdown hooks
    this.inputManager = new InputManager();

    uiManager.setMuteButtonHandler(() => {
      const muted = audioManager.toggleMute();
      uiManager.setMuted(muted);
    });
    uiManager.setMuted(audioManager.isMuted());

    uiManager.setEndPlayAgainHandler(() => {
      this.restartRun();
    });

    uiManager.setTouchInputHandlers(
      (dx, dy) => {
        this.inputManager.setVirtualMove(dx, dy);
      },
      () => {
        if (this.runState === 'playing') {
          this.inputManager.triggerVirtualAction();
        }
      }
    );

    const onResize = (gameSize: Phaser.Structs.Size): void => {
      const z = this.applyResponsiveCameraZoom(gameSize.width, gameSize.height);
      this.updateSnowfallBounds(gameSize.width, gameSize.height, z);
    };
    this.scale.on(Phaser.Scale.Events.RESIZE, onResize);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, onResize);
      this.inputManager.destroy();
      this.snowGrid.destroy();
      this.snowball.destroy();
      for (const wall of this.activeSnowWalls) wall.destroy();
      this.activeSnowWalls.length = 0;
      for (const ring of this.shockwaveRings) ring.gfx.destroy();
      this.shockwaveRings.length = 0;
      this.enemyPool.destroy();
      this.xpGemPool.destroy();
      this.qurtPool.destroy();
      this.shanyrakAuraSprite.destroy();
      this.player.destroy();
      for (const ft of this.floatingTexts) ft.text.destroy();
      this.floatingTexts.length = 0;
      for (const emitter of Object.values(this.pooledEmitters)) {
        emitter.destroy();
      }
      if (this.baursakPickup) {
        this.baursakPickup.sprite.destroy();
        this.baursakPickup.shadow.destroy();
        this.baursakPickup = null;
      }
    });

    // 7. Initial State: Start Screen Comic or Instant Restart into 'playing'
    this.syncHud();
    if (this.autoStart) {
      this.beginActivePlay();
    } else {
      this.runState = 'title';
      this.setTutorialVisibility(false);
      uiManager.showStartScreen(
        loadBestRecord(),
        loadLeaderboard(),
        () => {
          this.difficulty = uiManager.getSelectedDifficulty();
          this.waveManager = new WaveManager(this.difficulty);
          this.beginActivePlay();
        },
        () => {
          this.refreshTutorialLabels();
          this.syncHud();
        }
      );
    }
  }

  private beginActivePlay(): void {
    if (this.runState === 'playing') return;
    this.runState = 'playing';
    this.inputManager.clearTransientTriggers();
    uiManager.hideStartScreen();
    uiManager.setPlayingActive(true);
    audioManager.startBgm();
    this.refreshTutorialLabels();
    this.setTutorialVisibility(true);
    this.triggerStoryAct('act1');
  }

  private restartRun(): void {
    audioManager.playRestartChime();
    uiManager.showRestartToast();
    this.scene.restart({
      autoStart: true,
      difficulty: uiManager.getSelectedDifficulty(),
    });
  }

  private createTutorialPrompts(): void {
    const style: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '6px',
      color: '#FFD166',
      backgroundColor: '#13182B',
      stroke: '#0B0F1E',
      strokeThickness: 2,
      padding: { left: 4, right: 4, top: 3, bottom: 3 },
    };

    this.tutMoveLabel = this.add
      .text(800, 742, i18n.t().tutMoveSki, style)
      .setOrigin(0.5, 0.5)
      .setDepth(4200);

    this.tutRollLabel = this.add
      .text(660, 766, i18n.t().tutRollSnow, { ...style, color: '#CBE6FF' })
      .setOrigin(0.5, 0.5)
      .setDepth(4200);

    this.tutPunchLabel = this.add
      .text(800, 772, i18n.t().tutPunchWall, { ...style, color: '#5CEBFF' })
      .setOrigin(0.5, 0.5)
      .setDepth(4200)
      .setVisible(false);
  }

  private refreshTutorialLabels(): void {
    const s = i18n.t();
    this.tutMoveLabel?.setText(s.tutMoveSki);
    this.tutRollLabel?.setText(s.tutRollSnow);
    this.tutPunchLabel?.setText(s.tutPunchWall);
  }

  private setTutorialVisibility(show: boolean): void {
    if (!show) {
      this.tutMoveLabel?.setVisible(false);
      this.tutRollLabel?.setVisible(false);
      this.tutPunchLabel?.setVisible(false);
    }
  }

  private updateTutorialPrompts(dt: number): void {
    this.tutorialElapsed += dt;
    if (this.tutorialElapsed >= 15) {
      this.setTutorialVisibility(false);
      return;
    }

    const movedDist = Math.hypot(
      this.player.x - PLAYER_CONFIG.SPAWN_X,
      this.player.y - PLAYER_CONFIG.SPAWN_Y
    );
    if (movedDist > 36 || this.player.isOnIce()) {
      this.tutMovedDone = true;
    }
    if (this.player.isSnowReady()) {
      this.tutRolledDone = true;
    }
    if (this.snowRamsPunched > 0) {
      this.tutPunchedDone = true;
    }

    this.tutMoveLabel.setVisible(!this.tutMovedDone);
    this.tutRollLabel.setVisible(!this.tutRolledDone);

    const showPunch = this.player.isSnowReady() && !this.tutPunchedDone;
    this.tutPunchLabel.setVisible(showPunch);
    if (showPunch) {
      this.tutPunchLabel.setPosition(
        Math.round(this.player.x),
        Math.round(this.player.y - 28)
      );
    }
  }

  private initFloatingTextPool(): void {
    for (let i = 0; i < 48; i++) {
      const text = this.add
        .text(0, 0, '', {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '7px',
          color: '#FFFFFF',
          stroke: '#0B0F1E',
          strokeThickness: 2,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(4500)
        .setVisible(false);

      this.floatingTexts.push({
        active: false,
        elapsed: 0,
        duration: 0.55,
        x: 0,
        y: 0,
        text,
      });
    }
  }

  private spawnFloatingText(
    x: number,
    y: number,
    label: string,
    color = '#FFFFFF',
    duration = 0.55
  ): void {
    let slot: FloatingTextSlot | undefined;
    const len = this.floatingTexts.length;
    for (let i = 0; i < len; i++) {
      const idx = (this.floatingTextCursor + i) % len;
      if (!this.floatingTexts[idx].active) {
        slot = this.floatingTexts[idx];
        this.floatingTextCursor = (idx + 1) % len;
        break;
      }
    }
    if (!slot) {
      slot = this.floatingTexts[this.floatingTextCursor];
      this.floatingTextCursor = (this.floatingTextCursor + 1) % len;
    }

    slot.active = true;
    slot.elapsed = 0;
    slot.duration = duration;
    slot.x = x + Phaser.Math.Between(-5, 5);
    slot.y = y - 8;
    slot.text
      .setText(label)
      .setColor(color)
      .setAlpha(1)
      .setPosition(Math.round(slot.x), Math.round(slot.y))
      .setVisible(true);
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = 0; i < this.floatingTexts.length; i++) {
      const ft = this.floatingTexts[i];
      if (!ft.active) continue;
      ft.elapsed += dt;
      ft.y -= 24 * dt;
      const progress = ft.elapsed / ft.duration;
      if (progress >= 1) {
        ft.active = false;
        ft.text.setVisible(false);
      } else {
        ft.text.setPosition(Math.round(ft.x), Math.round(ft.y));
        if (progress > 0.55) {
          ft.text.setAlpha(1 - (progress - 0.55) / 0.45);
        }
      }
    }
  }

  private spawnShockwaveRing(
    x: number,
    y: number,
    maxRadius: number,
    primaryColor: number,
    secondaryColor: number,
    duration = 0.34
  ): void {
    const gfx = this.add.graphics().setDepth(9);
    this.shockwaveRings.push({
      gfx,
      x,
      y,
      elapsed: 0,
      duration,
      maxRadius,
      primaryColor,
      secondaryColor,
    });
  }

  private updateShockwaveRings(dt: number): void {
    for (let i = this.shockwaveRings.length - 1; i >= 0; i--) {
      const r = this.shockwaveRings[i];
      r.elapsed += dt;
      const t = r.elapsed / r.duration;
      if (t >= 1) {
        r.gfx.destroy();
        this.shockwaveRings.splice(i, 1);
        continue;
      }

      const radius = Math.max(8, Math.round(r.maxRadius * t));
      const alpha = Math.max(0.1, 1 - t * 0.85);
      r.gfx.clear();
      r.gfx.lineStyle(4, r.primaryColor, alpha);
      r.gfx.strokeCircle(Math.round(r.x), Math.round(r.y), radius);
      r.gfx.lineStyle(2, r.secondaryColor, alpha);
      r.gfx.strokeCircle(
        Math.round(r.x),
        Math.round(r.y),
        Math.max(4, radius - 5)
      );
    }
  }

  private applyResponsiveCameraZoom(viewW: number, viewH: number): number {
    const zoom = viewW >= 900 && viewH >= 540 ? 3 : 2;
    this.cameras.main.setZoom(zoom);
    return zoom;
  }

  private createHearthBraziers(): void {
    for (const hz of this.snowGrid.heatZones) {
      this.add
        .sprite(hz.x, hz.y, 'heat_glow', 0)
        .setOrigin(0.5, 0.5)
        .setDepth(2)
        .play('heat_glow_pulse');

      this.add
        .sprite(hz.x, hz.y + 4, 'brazier_fire', 0)
        .setOrigin(0.5, 0.8)
        .setDepth(hz.y)
        .play('brazier_burn');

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
    // Interactive Karaganda Terrikon landmark northeast of central courtyard
    this.add
      .sprite(TERRIKON_X, TERRIKON_Y, 'pixel_terrikon', 0)
      .setOrigin(0.5, 0.9)
      .setDepth(TERRIKON_Y)
      .play('terrikon_star');

    // Festive Snowy Yurt landmark southwest of central courtyard
    this.add
      .sprite(YURT_X, YURT_Y, 'pixel_yurt', 0)
      .setOrigin(0.5, 0.9)
      .setDepth(YURT_Y)
      .play('yurt_glow');

    const pineCoords: Array<{ x: number; y: number }> = [
      { x: 696, y: 888 },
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

    const gifts: Array<{ x: number; y: number; key: string }> = [
      { x: 682, y: 893, key: 'pixel_gift_red' },
      { x: 710, y: 894, key: 'pixel_gift_cyan' },
      { x: 140, y: 130, key: 'pixel_gift_cyan' },
      { x: 1442, y: 1490, key: 'pixel_gift_red' },
      { x: 142, y: 1488, key: 'pixel_gift_red' },
    ];

    for (const g of gifts) {
      this.add.image(g.x, g.y, g.key).setOrigin(0.5, 0.9).setDepth(g.y);
    }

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

  private initPooledParticleEmitters(): void {
    const makePool = (
      key: PooledParticleKey
    ): Phaser.GameObjects.Particles.ParticleEmitter =>
      this.add
        .particles(0, 0, key, {
          speed: { min: 14, max: 58 },
          alpha: { start: 1, end: 0 },
          lifespan: { min: 180, max: 320 },
          emitting: false,
        })
        .setDepth(4000);

    this.pooledEmitters = {
      px_snow: makePool('px_snow'),
      px_ice: makePool('px_ice'),
      px_gold: makePool('px_gold'),
      px_purple: makePool('px_purple'),
      px_steam: makePool('px_steam'),
    };
  }

  private triggerDebouncedShake(
    nowMs: number,
    duration = 85,
    intensity = 0.004
  ): void {
    if (nowMs - this.lastShakeAt < IMPACT_JUICE_COOLDOWN_MS) return;
    this.lastShakeAt = nowMs;
    this.cameras.main.shake(duration, intensity);
  }

  private triggerDebouncedHitStop(nowMs: number): void {
    if (nowMs - this.lastHitStopAt < IMPACT_JUICE_COOLDOWN_MS) return;
    this.lastHitStopAt = nowMs;
    this.hitStopTimer = 0.025;
  }

  private emitImpactBurst(
    x: number,
    y: number,
    textureKey: PooledParticleKey,
    count: number,
    ignoreFrameCap = false
  ): void {
    const allowed = ignoreFrameCap
      ? count
      : Math.min(count, MAX_FRAME_PARTICLES - this.frameParticlesEmitted);
    if (allowed <= 0) return;

    if (!ignoreFrameCap) {
      this.frameParticlesEmitted += allowed;
    }
    this.pooledEmitters[textureKey].explode(
      allowed,
      Math.round(x),
      Math.round(y)
    );
  }

  private handleEnemyDeath(enemy: Enemy): void {
    const ex = enemy.x;
    const ey = enemy.y;
    const type = enemy.type;
    const xpVal = enemy.xpValue;

    enemy.deactivate();
    this.kills += 1;
    this.xpGemPool.spawn(ex, ey, xpVal);

    this.emitImpactBurst(ex, ey - 4, 'px_purple', 2);
    this.emitImpactBurst(ex, ey - 4, 'px_snow', 1);

    if (type === 'candle') {
      this.snowGrid.spawnTempHeatZone(ex, ey, 28, 4.0);
      if (Math.random() < 0.28) {
        this.qurtPool.spawn(ex, ey);
      }
    } else if (type === 'armored') {
      if (Math.random() < 0.28) {
        this.qurtPool.spawn(ex, ey);
      }
    } else if (type === 'boss') {
      this.emitImpactBurst(ex, ey - 8, 'px_gold', 24, true);
      this.emitImpactBurst(ex, ey - 8, 'px_snow', 20, true);
      this.cameras.main.shake(260, 0.009);
      this.triggerEndState('victory');
    }
  }

  private triggerEndState(state: 'victory' | 'gameover'): void {
    if (this.runState !== 'playing' && this.runState !== 'levelup') return;
    this.runState = state;
    uiManager.hideLevelUpModal();
    audioManager.stopBgm();

    if (state === 'victory') {
      audioManager.playVictoryFanfare();
    } else {
      audioManager.playGameOverJingle();
    }

    const elapsedSeconds = RUN_DURATION_SECONDS - this.remainingSeconds;
    const baseScore =
      this.kills * 25 +
      this.snowRamsPunched * 40 +
      Math.floor(elapsedSeconds) * 5 +
      (state === 'victory' ? 1500 : 0);
    const score =
      Math.round(baseScore * DIFFICULTY_CONFIG[this.difficulty].scoreMult) +
      this.bonusScore;

    const { isNewRecord, leaderboard, newEntryIndex } = recordRun(
      score,
      elapsedSeconds,
      this.kills,
      this.difficulty,
      state === 'victory'
    );

    uiManager.showEndScreen(state, {
      kills: this.kills,
      snowRamsPunched: this.snowRamsPunched,
      level: this.level,
      elapsedSeconds,
      score,
      isNewRecord,
      leaderboard,
      newEntryIndex,
    });
  }

  private triggerFrostShockwave(level: number): void {
    const radius = 58 + level * 12;
    const dmg = Math.round((16 + level * 8) * this.player.getDamageMult());
    audioManager.playFrostShockwave();
    this.spawnShockwaveRing(
      this.player.x,
      this.player.y,
      radius,
      PALETTE.ICE_BRIGHT,
      PALETTE.ICE_GLINT,
      0.28
    );
    this.emitImpactBurst(this.player.x, this.player.y, 'px_ice', 10);

    const rSq = radius * radius;
    this.enemyPool.forEachActive((enemy) => {
      if (!enemy.active) return;
      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      if (dx * dx + dy * dy <= rSq) {
        const killed = enemy.applyHit(dmg, dx, dy, 125);
        this.spawnFloatingText(enemy.x, enemy.y - 8, `${dmg}`, '#5CEBFF');
        if (killed) {
          this.handleEnemyDeath(enemy);
        }
      }
    });
  }

  private triggerKaragandaBuran(): void {
    const mods = this.upgradeSystem.getModifiers();
    if (mods.buranLevel <= 0) return;

    audioManager.playBuranBlizzard();
    this.cameras.main.shake(120, 0.0045);
    this.spawnShockwaveRing(
      this.player.x,
      this.player.y,
      mods.buranRadius,
      PALETTE.HERO_SCARF,
      PALETTE.HERO_GOLD,
      0.42
    );
    this.emitImpactBurst(this.player.x, this.player.y - 4, 'px_ice', 10);
    this.emitImpactBurst(this.player.x, this.player.y - 4, 'px_gold', 8);

    const rSq = mods.buranRadius * mods.buranRadius;
    const dmg = Math.round(mods.buranDamage * this.player.getDamageMult());

    this.enemyPool.forEachActive((enemy) => {
      if (!enemy.active) return;
      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      if (dx * dx + dy * dy <= rSq) {
        enemy.applyFreeze(mods.buranFreezeDuration);
        const killed = enemy.applyHit(dmg, dx, dy, 90);
        this.spawnFloatingText(enemy.x, enemy.y - 10, `${dmg}*`, '#FFD166');
        if (killed) {
          this.handleEnemyDeath(enemy);
        }
      }
    });
  }

  private openLevelUpModal(): void {
    this.runState = 'levelup';
    this.pendingUpgradeCards = this.upgradeSystem.rollChoices(3);
    this.inputManager.clearTransientTriggers();
    audioManager.playLevelUp();
    uiManager.showLevelUpModal(this.pendingUpgradeCards, (id) => {
      this.selectUpgrade(id);
    });
  }

  private selectUpgrade(id: UpgradeId): void {
    if (this.runState !== 'levelup') return;
    const effect = this.upgradeSystem.applyUpgrade(id);
    uiManager.hideLevelUpModal();
    uiManager.setPlayingActive(true);
    this.pendingUpgradeCards = [];
    this.inputManager.clearTransientTriggers();
    this.runState = 'playing';

    if (effect.healPct > 0) {
      const healed = this.player.healPercent(effect.healPct);
      this.player.activateGoldenSurge(effect.surgeSeconds);
      audioManager.playBaursakSurge();
      this.spawnFloatingText(
        this.player.x,
        this.player.y - 18,
        `+${healed} ${i18n.t().hpUnit}!`,
        '#4ADE80',
        0.95
      );
    }

    if (effect.triggerBuranNow) {
      this.buranTimer = this.upgradeSystem.getModifiers().buranInterval;
      this.triggerKaragandaBuran();
    }

    if (effect.triggerDombraNow) {
      this.dombraTimer = this.upgradeSystem.getModifiers().dombraInterval;
      this.triggerDombraKuyWave();
    }

    this.syncHud();
  }

  private launchSnowRamFromInput(): void {
    const mods = this.upgradeSystem.getModifiers();
    const req = this.player.spendSnowForRam(mods.ramCooldownMult);
    if (!req) return;

    this.snowRamsPunched += 1;

    const anglesDeg =
      mods.twinWallCount === 1
        ? [0]
        : mods.twinWallCount === 2
          ? [-18, 18]
          : [-20, 0, 20];

    const baseAngle = Math.atan2(req.dirY, req.dirX);
    for (let i = 0; i < anglesDeg.length; i++) {
      const rad = baseAngle + Phaser.Math.DegToRad(anglesDeg[i]);
      const dx = Math.cos(rad);
      const dy = Math.sin(rad);
      const wall = new SnowWallProjectile(
        this,
        req.x,
        req.y,
        dx,
        dy,
        (launchDirX) => {
          this.player.triggerPunchAnim(launchDirX);
          this.triggerDebouncedShake(this.time.now, 85, 0.004);
        },
        {
          scaleMult: mods.ramScaleMult,
          extraRange: mods.ramRangeBonus,
          carveRadius: 16 + mods.ramIceWidthBonus,
          damageMult: mods.ramDamageMult,
          emitParticles: (px, py, key, count) => {
            this.emitImpactBurst(px, py, key, count);
          },
        }
      );
      this.activeSnowWalls.push(wall);
    }
  }

  private resolveCombatCollisions(timeMs: number): void {
    const onIce = this.player.isOnIce();
    const dmgMult = this.player.getDamageMult();
    const mods = this.upgradeSystem.getModifiers();

    this.enemyPool.forEachActive((enemy) => {
      if (!enemy.active) return;

      // 1. Orbiting Rolling Snowball vs Enemy
      const sbDist = this.snowball.getRadius(mods) + enemy.radius;
      const sdx = enemy.x - this.snowball.x;
      const sdy = enemy.y - this.snowball.y;
      if (
        sdx * sdx + sdy * sdy <= sbDist * sbDist &&
        this.snowball.canHitEnemy(enemy.id, timeMs)
      ) {
        this.snowball.markHitEnemy(enemy.id, timeMs);
        const dmg = this.snowball.getDamage(dmgMult, onIce, mods);
        const killed = enemy.applyHit(
          dmg,
          sdx,
          sdy,
          this.snowball.getKnockback(mods)
        );
        audioManager.playEnemyHit();
        this.emitImpactBurst(
          enemy.x,
          enemy.y - 4,
          onIce ? 'px_ice' : 'px_snow',
          2
        );
        this.spawnFloatingText(
          enemy.x,
          enemy.y - 6,
          `${dmg}`,
          onIce ? '#5CEBFF' : '#FFFFFF'
        );
        if (killed) {
          this.handleEnemyDeath(enemy);
          return;
        }
      }

      // 2. Launched Snow-Ram Wall vs Enemy
      for (let i = 0; i < this.activeSnowWalls.length; i++) {
        const wall = this.activeSnowWalls[i];
        if (!wall.active || wall.state !== 'launched') continue;
        if (wall.hasHitEnemy(enemy.id)) continue;

        const wDist = wall.radius + enemy.radius;
        const wdx = enemy.x - wall.x;
        const wdy = enemy.y - wall.y;
        if (wdx * wdx + wdy * wdy <= wDist * wDist) {
          wall.markHitEnemy(enemy.id);
          const ramDmg = Math.round(
            (enemy.type === 'boss' ? 68 : 48) * dmgMult * wall.damageMult
          );
          const killed = enemy.applyHit(ramDmg, wall.dirX, wall.dirY, 215);
          if (!wall.hasTriggeredImpactJuice) {
            wall.hasTriggeredImpactJuice = true;
            this.triggerDebouncedHitStop(timeMs);
            this.triggerDebouncedShake(timeMs, 80, 0.004);
          }
          audioManager.playEnemyHit();
          this.emitImpactBurst(enemy.x, enemy.y - 5, 'px_gold', 1);
          this.emitImpactBurst(enemy.x, enemy.y - 5, 'px_snow', 1);
          this.spawnFloatingText(enemy.x, enemy.y - 10, `${ramDmg}!`, '#FFD166');

          if (enemy.type === 'boss') {
            wall.shatter(true);
          }
          if (killed) {
            this.handleEnemyDeath(enemy);
            return;
          }
        }
      }

      // 3. Enemy Contact vs Player
      const pDist = PLAYER_CONFIG.BODY_RADIUS + enemy.radius;
      const pdx = this.player.x - enemy.x;
      const pdy = this.player.y - enemy.y;
      if (pdx * pdx + pdy * pdy <= pDist * pDist) {
        if (this.player.takeDamage(enemy.contactDamage)) {
          this.cameras.main.shake(110, 0.006);
          this.spawnFloatingText(
            this.player.x,
            this.player.y - 14,
            `-${enemy.contactDamage}`,
            '#FF2E54'
          );
          if (this.player.getHp() <= 0) {
            this.triggerEndState('gameover');
          }
        }
      }
    });
  }

  private triggerStoryAct(actKey: StoryActKey): void {
    if (this.triggeredActs.has(actKey)) return;
    this.triggeredActs.add(actKey);
    audioManager.playStoryChime();
    uiManager.showStoryBanner(actKey);
  }

  private triggerDombraKuyWave(): void {
    const mods = this.upgradeSystem.getModifiers();
    if (mods.dombraLevel <= 0) return;

    audioManager.playDombraKuy();
    this.spawnShockwaveRing(
      this.player.x,
      this.player.y,
      mods.dombraRadius,
      PALETTE.HERO_SCARF,
      PALETTE.HERO_GOLD,
      0.32
    );
    this.emitImpactBurst(this.player.x, this.player.y - 3, 'px_gold', 6);
    this.emitImpactBurst(this.player.x, this.player.y - 3, 'px_ice', 6);

    const rSq = mods.dombraRadius * mods.dombraRadius;
    const dmg = Math.round(mods.dombraDamage * this.player.getDamageMult());

    this.enemyPool.forEachActive((enemy) => {
      if (!enemy.active) return;
      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      if (dx * dx + dy * dy <= rSq) {
        const killed = enemy.applyHit(dmg, dx, dy, 150);
        this.spawnFloatingText(enemy.x, enemy.y - 8, `${dmg}`, '#38E8FF');
        if (killed) {
          this.handleEnemyDeath(enemy);
        }
      }
    });
  }

  private updateShanyrakAura(dt: number): void {
    const mods = this.upgradeSystem.getModifiers();
    if (mods.shanyrakLevel <= 0) {
      if (this.shanyrakAuraSprite.visible) {
        this.shanyrakAuraSprite.setVisible(false);
      }
      return;
    }

    this.shanyrakAuraSprite
      .setVisible(true)
      .setPosition(Math.round(this.player.x), Math.round(this.player.y))
      .setScale(mods.shanyrakRadius / 34);
    this.shanyrakAuraSprite.rotation += dt * 1.15;

    this.shanyrakTickTimer -= dt;
    if (this.shanyrakTickTimer > 0) return;
    this.shanyrakTickTimer = 0.45;

    const rSq = mods.shanyrakRadius * mods.shanyrakRadius;
    const dmg = Math.round(
      mods.shanyrakTickDamage * this.player.getDamageMult()
    );

    this.enemyPool.forEachActive((enemy) => {
      if (!enemy.active) return;
      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      if (dx * dx + dy * dy <= rSq) {
        enemy.applyFreeze(0.55);
        const killed = enemy.applyHit(dmg, dx, dy, 35);
        this.spawnFloatingText(enemy.x, enemy.y - 6, `${dmg}`, '#FFD166');
        if (killed) {
          this.handleEnemyDeath(enemy);
        }
      }
    });
  }

  private updateYurtLandmark(dt: number): void {
    if (this.yurtCooldown > 0) {
      this.yurtCooldown = Math.max(0, this.yurtCooldown - dt);
      return;
    }

    const dx = this.player.x - YURT_X;
    const dy = this.player.y - YURT_Y;
    if (dx * dx + dy * dy <= 44 * 44) {
      this.yurtCooldown = 22;
      this.player.healFlat(15);
      this.player.activateGoldenSurge(3.5);
      audioManager.playBaursakSurge();
      this.emitImpactBurst(YURT_X, YURT_Y - 12, 'px_gold', 10);
      this.emitImpactBurst(YURT_X, YURT_Y - 12, 'px_ice', 8);
      this.spawnFloatingText(
        YURT_X,
        YURT_Y - 30,
        i18n.t().yurtHospitality,
        '#FFD166',
        1.35
      );
    }
  }

  private updateTerrikonEasterEgg(dt: number): void {
    if (this.terrikonCooldown > 0) {
      this.terrikonCooldown = Math.max(0, this.terrikonCooldown - dt);
    }

    if (this.terrikonCooldown <= 0 && !this.baursakPickup) {
      const pdx = this.player.x - TERRIKON_X;
      const pdy = this.player.y - TERRIKON_Y;
      let triggered = pdx * pdx + pdy * pdy <= 52 * 52;

      if (!triggered) {
        for (let i = 0; i < this.activeSnowWalls.length; i++) {
          const w = this.activeSnowWalls[i];
          if (!w.active || w.state !== 'launched') continue;
          const wdx = w.x - TERRIKON_X;
          const wdy = w.y - TERRIKON_Y;
          if (wdx * wdx + wdy * wdy <= 58 * 58) {
            triggered = true;
            break;
          }
        }
      }

      if (triggered) {
        this.terrikonCooldown = 25;
        audioManager.playBaursakSurge();
        this.emitImpactBurst(TERRIKON_X, TERRIKON_Y - 12, 'px_ice', 10);
        this.emitImpactBurst(TERRIKON_X, TERRIKON_Y - 12, 'px_gold', 10);
        this.spawnFloatingText(
          TERRIKON_X,
          TERRIKON_Y - 32,
          i18n.t().terrikonPopup,
          '#38E8FF',
          1.35
        );

        const px = TERRIKON_X;
        const py = TERRIKON_Y + 24;
        const shadow = this.add
          .image(px, py + 4, 'px_shadow')
          .setOrigin(0.5, 0.5)
          .setDepth(5);
        const sprite = this.add
          .image(px, py, 'pickup_baursak')
          .setOrigin(0.5, 0.5)
          .setDepth(py + 2);

        this.baursakPickup = {
          x: px,
          y: py,
          bobPhase: 0,
          sprite,
          shadow,
        };
      }
    }

    if (this.baursakPickup) {
      const p = this.baursakPickup;
      p.bobPhase += dt * 4.5;
      p.sprite.setPosition(
        p.x,
        p.y + Math.round(Math.sin(p.bobPhase) * 2)
      );

      const dx = this.player.x - p.x;
      const dy = this.player.y - p.y;
      if (dx * dx + dy * dy <= 18 * 18) {
        const healed = this.player.healFlat(20);
        this.player.addSnow(25);
        this.bonusScore += 150;
        audioManager.playBaursakSurge();
        this.emitImpactBurst(p.x, p.y, 'px_gold', 10);
        this.emitImpactBurst(p.x, p.y, 'px_ice', 6);

        const s = i18n.t();
        this.spawnFloatingText(
          p.x,
          p.y - 12,
          `${s.baursakPickupBanner} +${healed} ${s.hpUnit} +150`,
          '#FFD166',
          1.25
        );

        p.sprite.destroy();
        p.shadow.destroy();
        this.baursakPickup = null;
      }
    }
  }

  private syncHud(): void {
    uiManager.setTimer(this.remainingSeconds);
    uiManager.setVitals(
      this.player.getHp(),
      this.player.getMaxHp(),
      this.player.getSnowMeter()
    );
    uiManager.setSnowReady(this.player.isSnowReady());
    uiManager.setXp(this.xp, this.maxXp, this.level);
    uiManager.setKills(this.kills);
    uiManager.setTerrainZone(this.player.getTerrainZone());
    uiManager.setBossHp(
      this.enemyPool.boss.active,
      this.enemyPool.boss.hp,
      this.enemyPool.boss.maxHp
    );
  }

  public update(time: number, delta: number): void {
    this.frameParticlesEmitted = 0;

    if (this.inputManager.consumeMutePressed()) {
      const muted = audioManager.toggleMute();
      uiManager.setMuted(muted);
    }

    if (this.runState !== 'title' && this.inputManager.consumeRestartPressed()) {
      this.restartRun();
      return;
    }

    const dt = Math.min(delta / 1000, 0.05);
    this.updateFloatingTexts(dt);
    this.updateShockwaveRings(dt);

    if (this.runState === 'title') {
      if (this.inputManager.consumeConfirmPressed()) {
        this.beginActivePlay();
      }
      return;
    }

    if (this.runState === 'levelup') {
      const choice = this.inputManager.consumeNumberChoice();
      if (choice !== null && this.pendingUpgradeCards[choice - 1]) {
        this.selectUpgrade(this.pendingUpgradeCards[choice - 1].id);
      }
      return;
    }

    if (this.runState !== 'playing') {
      return;
    }

    // Brief 35ms hit-stop on heavy Snow-Ram impacts
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      return;
    }

    this.remainingSeconds = Math.max(0, this.remainingSeconds - dt);

    // Build & Punch Snow-Ram (Space)
    if (this.inputManager.consumeActionPressed()) {
      this.launchSnowRamFromInput();
    }

    const mods = this.upgradeSystem.getModifiers();

    // Player movement & terrain zone
    const moveDir = this.inputManager.getMovementVector();
    const { zone: activeZone, enteredIce } = this.player.update(
      dt,
      moveDir,
      this.snowGrid,
      mods.iceSpeedBonus
    );
    const playerSpeed = Math.hypot(this.player.vx, this.player.vy);

    // Turbo Ski-Blades Frost Shockwave when entering/drifting on ice
    if (this.frostShockwaveCooldown > 0) {
      this.frostShockwaveCooldown = Math.max(0, this.frostShockwaveCooldown - dt);
    }
    if (
      mods.frostShockwaveLevel > 0 &&
      (enteredIce || (activeZone === 'ice' && playerSpeed > 40)) &&
      this.frostShockwaveCooldown <= 0
    ) {
      this.frostShockwaveCooldown = 1.2;
      this.triggerFrostShockwave(mods.frostShockwaveLevel);
    }

    // Karaganda Buran periodic blizzard ring
    if (mods.buranLevel > 0) {
      this.buranTimer -= dt;
      if (this.buranTimer <= 0) {
        this.buranTimer = mods.buranInterval;
        this.triggerKaragandaBuran();
      }
    }

    // Dombra Kuy rhythmic pentatonic wave
    if (mods.dombraLevel > 0) {
      this.dombraTimer -= dt;
      if (this.dombraTimer <= 0) {
        this.dombraTimer = mods.dombraInterval;
        this.triggerDombraKuyWave();
      }
    }

    // Shanyrak Frost Aura under Nutcracker
    this.updateShanyrakAura(dt);

    // 4-Act Non-Blocking Story Dialogue Beats
    if (this.remainingSeconds <= 165) this.triggerStoryAct('act2');
    if (this.remainingSeconds <= 90) this.triggerStoryAct('act3');
    if (this.remainingSeconds <= 30) this.triggerStoryAct('act4');

    // Rolling Snowball
    this.snowball.update(
      dt,
      this.player.x,
      this.player.y,
      playerSpeed,
      activeZone,
      this.snowGrid,
      mods,
      this.player.isGoldenSurgeActive()
    );

    // Snow-Ram Projectiles
    for (let i = this.activeSnowWalls.length - 1; i >= 0; i--) {
      const wall = this.activeSnowWalls[i];
      wall.update(dt, this.snowGrid);
      if (!wall.active) {
        this.activeSnowWalls.splice(i, 1);
      }
    }

    // Karaganda Terrikon & Snowy Yurt Landmarks
    this.updateTerrikonEasterEgg(dt);
    this.updateYurtLandmark(dt);

    // Dynamic Heat Zones & Refreezing Puddles
    this.snowGrid.update(dt);

    // Diegetic 0..15s In-World Tutorial Prompts
    this.updateTutorialPrompts(dt);

    // Escalating Waves & Mouse King Boss Arrival at 00:30
    const waveResult = this.waveManager.update(
      dt,
      this.remainingSeconds,
      this.player.x,
      this.player.y,
      this.enemyPool
    );
    if (waveResult.bossJustSpawned) {
      audioManager.playBossWarning();
      uiManager.showBossWarning();
      this.cameras.main.shake(220, 0.007);
    }

    // Enemy & Boss AI
    this.enemyPool.update(dt, this.player.x, this.player.y, this.snowGrid);

    // Combat Collisions
    this.resolveCombatCollisions(time);

    // Qurt Drops (+30% Snow + 50 Score)
    const collectedQurty = this.qurtPool.update(dt, this.player.x, this.player.y);
    if (collectedQurty.length > 0) {
      audioManager.playQurtPickup();
      for (let i = 0; i < collectedQurty.length; i++) {
        const q = collectedQurty[i];
        this.player.addSnow(30);
        this.bonusScore += 50;
        this.emitImpactBurst(q.x, q.y, 'px_snow', 4);
        this.spawnFloatingText(
          q.x,
          q.y - 10,
          i18n.t().qurtPickup,
          '#EAF6FF',
          0.95
        );
      }
    }

    // Magnetic XP Gems -> Pause & Open 3-Card Level-Up Modal
    const gainedXp = this.xpGemPool.update(dt, this.player.x, this.player.y);
    if (gainedXp > 0) {
      this.xp += gainedXp;
      if (this.xp >= this.maxXp) {
        this.xp -= this.maxXp;
        this.level += 1;
        this.maxXp = Math.round(this.maxXp * 1.35 + 25);
        this.player.applyLevelUpBonus();
        this.openLevelUpModal();
        return;
      }
    }

    this.syncHud();
  }
}
