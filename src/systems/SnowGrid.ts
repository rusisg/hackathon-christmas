import Phaser from 'phaser';
import {
  ARENA_PADDING,
  PALETTE,
  TerrainZone,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';

interface CircleStamp {
  x: number;
  y: number;
  r: number;
}

export interface HeatZoneDef {
  x: number;
  y: number;
  radius: number;
  coreRadius: number;
  phaseOffset: number;
}

const CELL_SNOW = 0;
const CELL_DEEP_SNOW = 1;
const CELL_ICE = 2;
const CELL_HEAT = 3;

/**
 * Manages the 1600x1600 "Bright Toybox Diorama" snowy arena floor & spatial zones:
 *  - Crisp snowy ground (#EAF6FF)
 *  - Plump deep snowdrift banks (#CBE4FF)
 *  - Glossy electric-cyan ice patches & skating ribbons (#38E8FF)
 *  - Warm golden fireplace/candle heat zones (#FF9F1C) with soft pulsing glow
 *
 * Uses a fast 16px spatial lookup grid (100x100 Uint8Array) synchronized with
 * smooth vector Graphics layers, ready for dynamic Snow-Wall ice carving in Milestone 2.
 */
export class SnowGrid {
  private readonly scene: Phaser.Scene;
  private readonly cellSize = 16;
  private readonly cols: number;
  private readonly rows: number;
  private readonly cells: Uint8Array;

  private floorGraphics!: Phaser.GameObjects.Graphics;
  private deepSnowGraphics!: Phaser.GameObjects.Graphics;
  private iceGraphics!: Phaser.GameObjects.Graphics;
  private heatBaseGraphics!: Phaser.GameObjects.Graphics;
  private heatPulseGraphics!: Phaser.GameObjects.Graphics;
  private borderGraphics!: Phaser.GameObjects.Graphics;

  private readonly deepSnowClusters: CircleStamp[][] = [];
  private readonly icePatches: CircleStamp[][] = [];
  public readonly heatZones: HeatZoneDef[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.cols = Math.ceil(WORLD_WIDTH / this.cellSize);
    this.rows = Math.ceil(WORLD_HEIGHT / this.cellSize);
    this.cells = new Uint8Array(this.cols * this.rows);

    this.defineArenaLayout();
    this.bakeSpatialGrid();
    this.renderStaticLayers();
  }

  private defineArenaLayout(): void {
    // 1. Deep Snowdrift Clusters (#CBE4FF) — organic multi-circle snowbanks
    this.deepSnowClusters.push(
      // Near-left of spawn (immediately visible on start!)
      [
        { x: 540, y: 780, r: 92 },
        { x: 615, y: 745, r: 74 },
        { x: 485, y: 845, r: 70 },
      ],
      // Lower-right of spawn (immediately visible on start!)
      [
        { x: 965, y: 985, r: 88 },
        { x: 1045, y: 955, r: 72 },
        { x: 905, y: 1035, r: 66 },
      ],
      // North snowbank
      [
        { x: 790, y: 300, r: 105 },
        { x: 885, y: 320, r: 82 },
        { x: 700, y: 335, r: 76 },
      ],
      // Northwest snowbank
      [
        { x: 280, y: 320, r: 96 },
        { x: 365, y: 285, r: 78 },
        { x: 245, y: 405, r: 72 },
      ],
      // Northeast snowbank (below Terrikon)
      [
        { x: 1310, y: 380, r: 96 },
        { x: 1225, y: 350, r: 76 },
        { x: 1355, y: 465, r: 74 },
      ],
      // Southwest drift
      [
        { x: 295, y: 1290, r: 102 },
        { x: 385, y: 1330, r: 82 },
        { x: 240, y: 1200, r: 74 },
      ],
      // South-central drift
      [
        { x: 780, y: 1345, r: 95 },
        { x: 690, y: 1320, r: 75 },
        { x: 865, y: 1370, r: 72 },
      ],
      // East drift
      [
        { x: 1345, y: 835, r: 92 },
        { x: 1310, y: 920, r: 76 },
        { x: 1365, y: 745, r: 68 },
      ]
    );

    // 2. Glossy Electric-Cyan Ice Patches & Ribbons (#38E8FF)
    this.icePatches.push(
      // Signature Crescent Ice Ribbon curving just north-east & north-west of spawn!
      this.sampleRibbon(
        [
          { x: 640, y: 585 },
          { x: 740, y: 545 },
          { x: 850, y: 560 },
          { x: 935, y: 625 },
        ],
        64,
        16
      ),
      // Southern Turbo Ice Skating Rink (close to spawn!)
      this.sampleRibbon(
        [
          { x: 615, y: 1025 },
          { x: 710, y: 1065 },
          { x: 810, y: 1045 },
        ],
        68,
        14
      ),
      // Western Frozen Slalom Track
      this.sampleRibbon(
        [
          { x: 255, y: 640 },
          { x: 280, y: 765 },
          { x: 335, y: 885 },
          { x: 310, y: 1005 },
        ],
        62,
        18
      ),
      // Northeast Frozen Pond
      [
        { x: 1125, y: 315, r: 88 },
        { x: 1045, y: 355, r: 68 },
        { x: 1185, y: 375, r: 64 },
      ],
      // Southeast Express Ice Slide
      this.sampleRibbon(
        [
          { x: 1125, y: 1355 },
          { x: 1235, y: 1305 },
          { x: 1325, y: 1220 },
        ],
        66,
        14
      )
    );

    // 3. Warm Golden Fireplace / Giant Candle Heat Zones (#FF9F1C)
    this.heatZones.push(
      // Visible right near central spawn area!
      { x: 1065, y: 735, radius: 112, coreRadius: 26, phaseOffset: 0 },
      // Northwest Hearth
      { x: 475, y: 475, radius: 112, coreRadius: 26, phaseOffset: 1.6 },
      // Southwest Hearth
      { x: 505, y: 1165, radius: 112, coreRadius: 26, phaseOffset: 3.1 },
      // Southeast Hearth
      { x: 1165, y: 1095, radius: 112, coreRadius: 26, phaseOffset: 4.7 }
    );
  }

  /** Samples smooth overlapping circles along a polyline to form a curved skating ribbon */
  private sampleRibbon(
    points: Array<{ x: number; y: number }>,
    radius: number,
    stepsPerSegment: number
  ): CircleStamp[] {
    const stamps: CircleStamp[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      for (let s = 0; s <= stepsPerSegment; s++) {
        if (i > 0 && s === 0) continue;
        const t = s / stepsPerSegment;
        const wobble = Math.sin(t * Math.PI) * 5;
        stamps.push({
          x: Phaser.Math.Linear(a.x, b.x, t),
          y: Phaser.Math.Linear(a.y, b.y, t),
          r: radius + wobble,
        });
      }
    }
    return stamps;
  }

  private bakeSpatialGrid(): void {
    this.cells.fill(CELL_SNOW);

    for (const cluster of this.deepSnowClusters) {
      for (const c of cluster) {
        this.stampGridCircle(c.x, c.y, c.r, CELL_DEEP_SNOW);
      }
    }

    for (const patch of this.icePatches) {
      for (const c of patch) {
        this.stampGridCircle(c.x, c.y, c.r, CELL_ICE);
      }
    }

    for (const hz of this.heatZones) {
      this.stampGridCircle(hz.x, hz.y, hz.radius, CELL_HEAT);
    }
  }

  private stampGridCircle(
    cx: number,
    cy: number,
    radius: number,
    cellType: number
  ): void {
    const minCol = Math.max(0, Math.floor((cx - radius) / this.cellSize));
    const maxCol = Math.min(
      this.cols - 1,
      Math.floor((cx + radius) / this.cellSize)
    );
    const minRow = Math.max(0, Math.floor((cy - radius) / this.cellSize));
    const maxRow = Math.min(
      this.rows - 1,
      Math.floor((cy + radius) / this.cellSize)
    );
    const rSq = radius * radius;

    for (let row = minRow; row <= maxRow; row++) {
      const sampleY = (row + 0.5) * this.cellSize;
      const dy = sampleY - cy;
      for (let col = minCol; col <= maxCol; col++) {
        const sampleX = (col + 0.5) * this.cellSize;
        const dx = sampleX - cx;
        if (dx * dx + dy * dy <= rSq) {
          this.cells[row * this.cols + col] = cellType;
        }
      }
    }
  }

  private renderStaticLayers(): void {
    // 0. Crisp Snowy Ground (#EAF6FF)
    this.floorGraphics = this.scene.add.graphics().setDepth(0);
    this.floorGraphics.fillStyle(PALETTE.SNOW_FLOOR, 1);
    this.floorGraphics.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Subtle diorama snow-tile lines & snow crystal dots so camera motion feels super crisp
    this.floorGraphics.lineStyle(2, 0xd8ecfc, 0.55);
    const tileStep = 160;
    for (let x = tileStep; x < WORLD_WIDTH; x += tileStep) {
      this.floorGraphics.lineBetween(x, 0, x, WORLD_HEIGHT);
    }
    for (let y = tileStep; y < WORLD_HEIGHT; y += tileStep) {
      this.floorGraphics.lineBetween(0, y, WORLD_WIDTH, y);
    }

    // Deterministic decorative snow sparkles & soft tufts across the 1600x1600 floor
    for (let i = 0; i < 140; i++) {
      const sx = 90 + ((i * 293) % (WORLD_WIDTH - 180));
      const sy = 90 + ((i * 457 + 83) % (WORLD_HEIGHT - 180));
      if (i % 3 === 0) {
        this.floorGraphics.fillStyle(PALETTE.WHITE, 0.85);
        this.floorGraphics.fillCircle(sx, sy, 3.2);
      } else {
        this.floorGraphics.fillStyle(PALETTE.DEEP_SNOW, 0.7);
        this.floorGraphics.fillEllipse(sx, sy, 14, 6);
      }
    }

    // 1. Distinct Deep Snowdrift Zones (#CBE4FF)
    this.deepSnowGraphics = this.scene.add.graphics().setDepth(1);
    this.drawDeepSnowClusters();

    // 2. Glossy Electric-Cyan Ice Patches (#38E8FF)
    this.iceGraphics = this.scene.add.graphics().setDepth(2);
    this.drawIcePatches();

    // 3. Warm Golden Fireplace / Candle Heat Zones (#FF9F1C)
    this.heatBaseGraphics = this.scene.add.graphics().setDepth(3);
    this.heatPulseGraphics = this.scene.add.graphics().setDepth(4);
    this.drawStaticHeatZones();

    // 4. Toybox Diorama Perimeter Frame
    this.borderGraphics = this.scene.add.graphics().setDepth(5);
    this.drawArenaPerimeter();
  }

  private drawDeepSnowClusters(): void {
    const g = this.deepSnowGraphics;

    // Pass 1: Crisp Toybox Contour & 2.5D Bottom Lip Shadow
    for (const cluster of this.deepSnowClusters) {
      g.fillStyle(PALETTE.OUTLINE, 0.22);
      for (const c of cluster) {
        g.fillCircle(c.x, c.y + 5, c.r + 3.5);
      }
      g.fillStyle(PALETTE.DEEP_SNOW_SHADOW, 1);
      for (const c of cluster) {
        g.fillCircle(c.x, c.y + 4, c.r + 1);
      }
    }

    // Pass 2: Seamless #CBE4FF Deep Snowdrift Fill
    g.fillStyle(PALETTE.DEEP_SNOW, 1);
    for (const cluster of this.deepSnowClusters) {
      for (const c of cluster) {
        g.fillCircle(c.x, c.y, c.r);
      }
    }

    // Pass 3: Plump White Snow-Crest Highlights Inside Drifts
    for (const cluster of this.deepSnowClusters) {
      g.fillStyle(PALETTE.WHITE, 0.62);
      for (const c of cluster) {
        g.fillEllipse(c.x - c.r * 0.18, c.y - c.r * 0.22, c.r * 0.75, c.r * 0.36);
      }

      // Cute sculpted snow-ripple arcs
      const anchor = cluster[0];
      g.lineStyle(3, PALETTE.DEEP_SNOW_SHADOW, 0.85);
      g.beginPath();
      g.arc(anchor.x + 10, anchor.y + 12, 22, 0.25, Math.PI - 0.25, false);
      g.strokePath();
    }
  }

  private drawIcePatches(): void {
    const g = this.iceGraphics;

    // Pass 1: Crisp Dark Toybox Outline (#1E1B2E)
    g.fillStyle(PALETTE.OUTLINE, 0.85);
    for (const patch of this.icePatches) {
      for (const c of patch) {
        g.fillCircle(c.x, c.y, c.r + 3.5);
      }
    }

    // Pass 2: Deep Cyan Bevel Rim
    g.fillStyle(PALETTE.ICE_BORDER, 1);
    for (const patch of this.icePatches) {
      for (const c of patch) {
        g.fillCircle(c.x, c.y, c.r);
      }
    }

    // Pass 3: Electric-Cyan Ice Surface (#38E8FF)
    g.fillStyle(PALETTE.ICE_CYAN, 1);
    for (const patch of this.icePatches) {
      for (const c of patch) {
        g.fillCircle(c.x, c.y - 1.5, c.r - 4.5);
      }
    }

    // Pass 4: Glossy White Specular Streaks & Ice Glints
    for (const patch of this.icePatches) {
      for (let i = 0; i < patch.length; i += 5) {
        const c = patch[i];
        g.lineStyle(6, PALETTE.WHITE, 0.68);
        g.beginPath();
        g.moveTo(c.x - c.r * 0.42, c.y - c.r * 0.16);
        g.lineTo(c.x + c.r * 0.18, c.y - c.r * 0.46);
        g.strokePath();

        g.lineStyle(3, PALETTE.WHITE, 0.52);
        g.beginPath();
        g.moveTo(c.x - c.r * 0.12, c.y + c.r * 0.28);
        g.lineTo(c.x + c.r * 0.36, c.y + c.r * 0.02);
        g.strokePath();

        g.fillStyle(PALETTE.WHITE, 0.85);
        g.fillCircle(c.x + c.r * 0.28, c.y - c.r * 0.24, 3.5);
      }
    }
  }

  private drawStaticHeatZones(): void {
    const g = this.heatBaseGraphics;

    for (const hz of this.heatZones) {
      // Soft outer warm melt-halo on the snow
      g.fillStyle(PALETTE.HEAT_GOLD, 0.22);
      g.fillCircle(hz.x, hz.y, hz.radius + 10);

      // Distinct Golden Heat Zone Floor (#FF9F1C)
      g.fillStyle(PALETTE.HEAT_GOLD, 0.42);
      g.fillCircle(hz.x, hz.y, hz.radius);

      // Crisp Toybox Golden Boundary Ring
      g.lineStyle(3, PALETTE.HEAT_GOLD, 0.9);
      g.strokeCircle(hz.x, hz.y, hz.radius);

      // Warm Inner Amber Glow (#FFD166)
      g.fillStyle(PALETTE.HERO_GOLD, 0.45);
      g.fillCircle(hz.x, hz.y, hz.radius * 0.62);
    }
  }

  private drawArenaPerimeter(): void {
    const g = this.borderGraphics;
    const pad = ARENA_PADDING;

    // Outer Toybox Frame Margin (#CBE4FF snowbank rim + bold #1E1B2E boundary)
    g.fillStyle(PALETTE.DEEP_SNOW, 0.95);
    g.fillRect(0, 0, WORLD_WIDTH, pad);
    g.fillRect(0, WORLD_HEIGHT - pad, WORLD_WIDTH, pad);
    g.fillRect(0, pad, pad, WORLD_HEIGHT - pad * 2);
    g.fillRect(WORLD_WIDTH - pad, pad, pad, WORLD_HEIGHT - pad * 2);

    // Bold #1E1B2E Inner Playable Arena Outline + Festive Gold Trim
    g.lineStyle(6, PALETTE.OUTLINE, 1);
    g.strokeRoundedRect(
      pad,
      pad,
      WORLD_WIDTH - pad * 2,
      WORLD_HEIGHT - pad * 2,
      20
    );

    g.lineStyle(3, PALETTE.HERO_GOLD, 0.95);
    g.strokeRoundedRect(
      pad - 5,
      pad - 5,
      WORLD_WIDTH - (pad - 5) * 2,
      WORLD_HEIGHT - (pad - 5) * 2,
      24
    );

    // Central Spawn Courtyard Medallion (subtle snowy compass star at 800,800)
    const cx = WORLD_WIDTH / 2;
    const cy = WORLD_HEIGHT / 2;
    g.lineStyle(2.5, PALETTE.DEEP_SNOW, 0.9);
    g.strokeCircle(cx, cy, 52);
    g.fillStyle(PALETTE.WHITE, 0.65);
    g.fillCircle(cx, cy, 44);
  }

  /** Animates the soft pulsing golden glow rings on all Fireplace / Candle Heat Zones */
  public update(timeMs: number): void {
    const g = this.heatPulseGraphics;
    g.clear();

    for (const hz of this.heatZones) {
      const wave = 0.5 + 0.5 * Math.sin(timeMs * 0.0036 + hz.phaseOffset);
      const pulseRadius = hz.radius * (0.76 + wave * 0.24);
      const innerPulse = hz.radius * (0.38 + (1 - wave) * 0.16);

      // Soft breathing golden aura
      g.fillStyle(PALETTE.HEAT_GOLD, 0.14 + wave * 0.14);
      g.fillCircle(hz.x, hz.y, pulseRadius);

      g.lineStyle(3, PALETTE.HERO_GOLD, 0.55 - wave * 0.35);
      g.strokeCircle(hz.x, hz.y, pulseRadius);

      g.fillStyle(PALETTE.HERO_GOLD, 0.22 + (1 - wave) * 0.16);
      g.fillCircle(hz.x, hz.y, innerPulse);
    }
  }

  /** Fast O(1) terrain lookup at world coordinates (x, y) */
  public getTerrainAt(x: number, y: number): TerrainZone {
    const col = Phaser.Math.Clamp(
      Math.floor(x / this.cellSize),
      0,
      this.cols - 1
    );
    const row = Phaser.Math.Clamp(
      Math.floor(y / this.cellSize),
      0,
      this.rows - 1
    );
    const cell = this.cells[row * this.cols + col];

    switch (cell) {
      case CELL_HEAT:
        return 'heat';
      case CELL_ICE:
        return 'ice';
      case CELL_DEEP_SNOW:
        return 'deep_snow';
      default:
        return 'snow';
    }
  }

  /**
   * Ready for Milestone 2: carves a fresh Electric-Cyan Ice Trail at (x, y)
   * when a punched Snow Wall bulldozes across the arena or a puddle refreezes.
   */
  public carveIceCircle(x: number, y: number, radius: number): void {
    this.stampGridCircle(x, y, radius, CELL_ICE);
    this.iceGraphics.fillStyle(PALETTE.ICE_BORDER, 1);
    this.iceGraphics.fillCircle(x, y, radius);
    this.iceGraphics.fillStyle(PALETTE.ICE_CYAN, 1);
    this.iceGraphics.fillCircle(x, y, Math.max(4, radius - 4));
  }
}
