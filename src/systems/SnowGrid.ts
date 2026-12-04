import Phaser from 'phaser';
import {
  PUDDLE_REFREEZE_SECONDS,
  TILE_SIZE,
  TerrainZone,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';

export interface HeatZoneDef {
  x: number;
  y: number;
  col: number;
  row: number;
  radius: number;
  coreRadius: number;
}

interface TempHeatZone {
  x: number;
  y: number;
  radius: number;
  remaining: number;
  glowSprite: Phaser.GameObjects.Sprite;
  emberEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
}

interface MeltPuddle {
  x: number;
  y: number;
  radius: number;
  remaining: number;
  sprite: Phaser.GameObjects.Sprite;
  steamEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
}

const CELL_SNOW = 0;
const CELL_DEEP_SNOW = 1;
const CELL_ICE = 2;
const CELL_HEAT = 3;

// Tile indices matching winter_tileset (16 cols x 4 rows)
const TILE_SNOW_A = 0;
const TILE_SNOW_B = 1;
const TILE_SNOW_C = 2;
const TILE_COBBLE_A = 3;
const TILE_COBBLE_B = 4;
const TILE_MELTED_COBBLE = 5;

const TILE_DEEP_A = 16;
const TILE_DEEP_B = 17;
const TILE_DEEP_NORTH = 18;
const TILE_DEEP_SOUTH = 19;
const TILE_DEEP_WEST = 20;
const TILE_DEEP_EAST = 21;
const TILE_DEEP_CORNER = 22;

const TILE_ICE_A = 32;
const TILE_ICE_B = 33;
const TILE_ICE_NORTH = 34;
const TILE_ICE_SOUTH = 35;
const TILE_ICE_WEST = 36;
const TILE_ICE_EAST = 37;
const TILE_ICE_CORNER = 38;

const TILE_WALL = 48;
const TILE_COURTYARD = 49;
const TILE_MELTED_EDGE = 50;

/**
 * 16x16 pixel-art tilemap & spatial terrain lookup for the 1600x1600 winter arena.
 * Renders via Phaser.Tilemaps.Tilemap with edge-aware auto-tiling and supports
 * live ice carving for Milestone 2 Snow Walls.
 */
export class SnowGrid {
  private readonly scene: Phaser.Scene;
  private readonly cols: number;
  private readonly rows: number;
  private readonly cells: Uint8Array;
  private readonly tileData: number[][];
  private tilemap!: Phaser.Tilemaps.Tilemap;
  private groundLayer!: Phaser.Tilemaps.TilemapLayer;

  public readonly heatZones: HeatZoneDef[] = [];
  private readonly tempHeatZones: TempHeatZone[] = [];
  private readonly meltPuddles: MeltPuddle[] = [];
  private readonly iceRefreezeEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.cols = Math.ceil(WORLD_WIDTH / TILE_SIZE);
    this.rows = Math.ceil(WORLD_HEIGHT / TILE_SIZE);
    this.cells = new Uint8Array(this.cols * this.rows);
    this.tileData = Array.from({ length: this.rows }, () =>
      new Array<number>(this.cols).fill(TILE_SNOW_A)
    );

    this.iceRefreezeEmitter = scene.add
      .particles(0, 0, 'px_ice', {
        speed: { min: 14, max: 42 },
        alpha: { start: 1, end: 0 },
        lifespan: 300,
        emitting: false,
      })
      .setDepth(8);

    this.populateZones();
    this.buildAutoTiledMap();
  }

  private populateZones(): void {
    this.cells.fill(CELL_SNOW);

    // 1. Deep Snowdrift Banks (jagged pixel-stepped clusters)
    // Immediate bank west/north-west of spawn (tile 50,50)
    this.stampJaggedRect(37, 45, 8, 7, CELL_DEEP_SNOW, 11);
    this.stampJaggedRect(41, 43, 5, 4, CELL_DEEP_SNOW, 17);

    // Lower-right snowbank
    this.stampJaggedRect(56, 59, 9, 6, CELL_DEEP_SNOW, 23);
    this.stampJaggedRect(60, 56, 6, 5, CELL_DEEP_SNOW, 29);

    // Quadrant & perimeter snowdrifts
    this.stampJaggedRect(14, 15, 11, 8, CELL_DEEP_SNOW, 31);
    this.stampJaggedRect(42, 13, 12, 7, CELL_DEEP_SNOW, 37);
    this.stampJaggedRect(76, 18, 10, 8, CELL_DEEP_SNOW, 41);
    this.stampJaggedRect(15, 76, 10, 9, CELL_DEEP_SNOW, 43);
    this.stampJaggedRect(44, 80, 12, 7, CELL_DEEP_SNOW, 47);
    this.stampJaggedRect(78, 48, 9, 10, CELL_DEEP_SNOW, 53);
    this.stampJaggedRect(14, 46, 8, 9, CELL_DEEP_SNOW, 59);
    this.stampJaggedRect(76, 80, 11, 8, CELL_DEEP_SNOW, 61);

    // 2. Glossy Frozen Crystal Ice Ponds & Skating Ribbons
    // Immediately visible north/north-east of spawn!
    this.stampPixelRibbon(
      [
        { col: 46, row: 42 },
        { col: 54, row: 41 },
        { col: 60, row: 45 },
      ],
      2,
      CELL_ICE
    );
    this.stampJaggedRect(47, 40, 8, 4, CELL_ICE, 71);

    // Southern skating rink near spawn
    this.stampPixelRibbon(
      [
        { col: 41, row: 60 },
        { col: 49, row: 62 },
        { col: 56, row: 60 },
      ],
      2,
      CELL_ICE
    );

    // Western slalom ice track
    this.stampPixelRibbon(
      [
        { col: 18, row: 34 },
        { col: 21, row: 46 },
        { col: 25, row: 58 },
        { col: 22, row: 68 },
      ],
      2,
      CELL_ICE
    );

    // Northeast frozen pond
    this.stampJaggedRect(65, 19, 10, 7, CELL_ICE, 79);
    this.stampJaggedRect(68, 17, 6, 9, CELL_ICE, 83);

    // Southeast ice slide
    this.stampPixelRibbon(
      [
        { col: 66, row: 81 },
        { col: 75, row: 76 },
        { col: 83, row: 69 },
      ],
      2,
      CELL_ICE
    );

    // 3. Heat Zones (Ornate fire-braziers melting snow into dark cobblestone)
    const hearthCoords: Array<{ col: number; row: number }> = [
      { col: 57, row: 54 }, // Right near spawn (920, 872)!
      { col: 30, row: 30 },
      { col: 72, row: 32 },
      { col: 28, row: 72 },
      { col: 72, row: 72 },
      { col: 48, row: 22 },
    ];

    for (const hc of hearthCoords) {
      this.heatZones.push({
        x: hc.col * TILE_SIZE + TILE_SIZE / 2,
        y: hc.row * TILE_SIZE + TILE_SIZE / 2,
        col: hc.col,
        row: hc.row,
        radius: 56,
        coreRadius: 10,
      });
      this.stampSteppedDisc(hc.col, hc.row, 3, CELL_HEAT);
    }

    // Keep central spawn courtyard clear moonlit cobblestone (cols 48..52, rows 48..52)
    for (let r = 48; r <= 52; r++) {
      for (let c = 48; c <= 52; c++) {
        this.cells[r * this.cols + c] = CELL_SNOW;
      }
    }
  }

  private stampJaggedRect(
    startCol: number,
    startRow: number,
    width: number,
    height: number,
    cellType: number,
    seed: number
  ): void {
    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        const isCorner =
          (dx === 0 || dx === width - 1) && (dy === 0 || dy === height - 1);
        const edgeJitter =
          (dx === 0 || dx === width - 1 || dy === 0 || dy === height - 1) &&
          ((dx * 7 + dy * 13 + seed) % 5 === 0);
        if (isCorner || edgeJitter) continue;

        const c = startCol + dx;
        const r = startRow + dy;
        if (this.inPlayableGrid(c, r)) {
          this.cells[r * this.cols + c] = cellType;
        }
      }
    }
  }

  private stampPixelRibbon(
    points: Array<{ col: number; row: number }>,
    halfWidthTiles: number,
    cellType: number
  ): void {
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const steps = Math.max(
        Math.abs(b.col - a.col),
        Math.abs(b.row - a.row),
        1
      );
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const cc = Math.round(Phaser.Math.Linear(a.col, b.col, t));
        const rr = Math.round(Phaser.Math.Linear(a.row, b.row, t));
        this.stampSteppedDisc(cc, rr, halfWidthTiles, cellType);
      }
    }
  }

  private stampSteppedDisc(
    centerCol: number,
    centerRow: number,
    radiusTiles: number,
    cellType: number
  ): void {
    const maxSq = radiusTiles * radiusTiles + 1;
    for (let dr = -radiusTiles; dr <= radiusTiles; dr++) {
      for (let dc = -radiusTiles; dc <= radiusTiles; dc++) {
        if (dc * dc + dr * dr <= maxSq) {
          const c = centerCol + dc;
          const r = centerRow + dr;
          if (this.inPlayableGrid(c, r)) {
            this.cells[r * this.cols + c] = cellType;
          }
        }
      }
    }
  }

  private inPlayableGrid(col: number, row: number): boolean {
    return col >= 3 && col < this.cols - 3 && row >= 3 && row < this.rows - 3;
  }

  private getCell(col: number, row: number): number {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) {
      return CELL_SNOW;
    }
    return this.cells[row * this.cols + col];
  }

  private pickTileForCell(col: number, row: number): number {
    // 3-tile snow-capped perimeter stone border
    if (!this.inPlayableGrid(col, row)) {
      return TILE_WALL;
    }

    const cell = this.getCell(col, row);
    const n = this.getCell(col, row - 1);
    const s = this.getCell(col, row + 1);
    const w = this.getCell(col - 1, row);
    const e = this.getCell(col + 1, row);

    if (cell === CELL_HEAT) {
      if (
        n === CELL_HEAT &&
        s === CELL_HEAT &&
        w === CELL_HEAT &&
        e === CELL_HEAT
      ) {
        return TILE_MELTED_COBBLE;
      }
      return TILE_MELTED_EDGE;
    }

    if (cell === CELL_ICE) {
      const sameN = n === CELL_ICE;
      const sameS = s === CELL_ICE;
      const sameW = w === CELL_ICE;
      const sameE = e === CELL_ICE;

      if ((!sameN && !sameW) || (!sameN && !sameE) || (!sameS && !sameW) || (!sameS && !sameE)) {
        return TILE_ICE_CORNER;
      }
      if (!sameN) return TILE_ICE_NORTH;
      if (!sameS) return TILE_ICE_SOUTH;
      if (!sameW) return TILE_ICE_WEST;
      if (!sameE) return TILE_ICE_EAST;

      return (col * 17 + row * 31) % 3 === 0 ? TILE_ICE_B : TILE_ICE_A;
    }

    if (cell === CELL_DEEP_SNOW) {
      const sameN = n === CELL_DEEP_SNOW;
      const sameS = s === CELL_DEEP_SNOW;
      const sameW = w === CELL_DEEP_SNOW;
      const sameE = e === CELL_DEEP_SNOW;

      if ((!sameN && !sameW) || (!sameN && !sameE) || (!sameS && !sameW) || (!sameS && !sameE)) {
        return TILE_DEEP_CORNER;
      }
      if (!sameN) return TILE_DEEP_NORTH;
      if (!sameS) return TILE_DEEP_SOUTH;
      if (!sameW) return TILE_DEEP_WEST;
      if (!sameE) return TILE_DEEP_EAST;

      return (col * 13 + row * 23) % 2 === 0 ? TILE_DEEP_A : TILE_DEEP_B;
    }

    // Central spawn courtyard medallion
    if (col >= 48 && col <= 52 && row >= 48 && row <= 52) {
      return TILE_COURTYARD;
    }

    // Deterministic moonlit winter snow + occasional peeking cobblestone
    const hash = Math.abs((col * 73856093) ^ (row * 19349663)) % 29;
    if (hash === 0) return TILE_COBBLE_A;
    if (hash === 1) return TILE_COBBLE_B;
    if (hash < 8) return TILE_SNOW_C;
    if (hash < 18) return TILE_SNOW_B;
    return TILE_SNOW_A;
  }

  private buildAutoTiledMap(): void {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        this.tileData[r][c] = this.pickTileForCell(c, r);
      }
    }

    this.tilemap = this.scene.make.tilemap({
      data: this.tileData,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });

    const tileset = this.tilemap.addTilesetImage(
      'winter_tileset',
      'winter_tileset',
      TILE_SIZE,
      TILE_SIZE,
      0,
      0
    );

    if (tileset) {
      const layer = this.tilemap.createLayer(0, tileset, 0, 0);
      if (layer) {
        this.groundLayer = layer;
        this.groundLayer.setDepth(0);
      }
    }
  }

  /** Fast O(1) terrain lookup at world coordinates (x, y) */
  public getTerrainAt(x: number, y: number): TerrainZone {
    const col = Phaser.Math.Clamp(
      Math.floor(x / TILE_SIZE),
      0,
      this.cols - 1
    );
    const row = Phaser.Math.Clamp(
      Math.floor(y / TILE_SIZE),
      0,
      this.rows - 1
    );
    const cell = this.cells[row * this.cols + col];

    if (cell === CELL_HEAT || this.isInTempHeat(x, y)) {
      return 'heat';
    }

    switch (cell) {
      case CELL_ICE:
        return 'ice';
      case CELL_DEEP_SNOW:
        return 'deep_snow';
      default:
        return 'snow';
    }
  }

  private isInTempHeat(x: number, y: number): boolean {
    for (let i = 0; i < this.tempHeatZones.length; i++) {
      const hz = this.tempHeatZones[i];
      const dx = x - hz.x;
      const dy = y - hz.y;
      if (dx * dx + dy * dy <= hz.radius * hz.radius) {
        return true;
      }
    }
    return false;
  }

  public isHeatAt(x: number, y: number): boolean {
    return this.getTerrainAt(x, y) === 'heat';
  }

  public spawnTempHeatZone(
    x: number,
    y: number,
    radius: number,
    durationSeconds: number
  ): void {
    // Cap active temp heat zones to keep frame time steady
    if (this.tempHeatZones.length >= 18) {
      const oldest = this.tempHeatZones.shift();
      if (oldest) {
        oldest.glowSprite.destroy();
        oldest.emberEmitter.destroy();
      }
    }

    const scale = Phaser.Math.Clamp((radius * 2) / 112, 0.35, 1.1);
    const glowSprite = this.scene.add
      .sprite(Math.round(x), Math.round(y), 'heat_glow', 0)
      .setOrigin(0.5, 0.5)
      .setScale(scale)
      .setDepth(2)
      .play('heat_glow_pulse');

    const emberEmitter = this.scene.add
      .particles(Math.round(x), Math.round(y), 'px_ember', {
        x: { min: -Math.round(radius * 0.45), max: Math.round(radius * 0.45) },
        y: { min: -4, max: 4 },
        speedY: { min: -22, max: -10 },
        speedX: { min: -5, max: 5 },
        alpha: { start: 0.95, end: 0 },
        lifespan: { min: 350, max: 700 },
        frequency: 190,
      })
      .setDepth(Math.round(y) + 1);

    this.tempHeatZones.push({
      x,
      y,
      radius,
      remaining: durationSeconds,
      glowSprite,
      emberEmitter,
    });
  }

  public spawnMeltPuddle(x: number, y: number, radius = 24): void {
    const px = Math.round(x);
    const py = Math.round(y);

    const sprite = this.scene.add
      .sprite(px, py, 'water_puddle', 0)
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .play('puddle_steam');

    const steamEmitter = this.scene.add
      .particles(px, py - 2, 'px_steam', {
        x: { min: -8, max: 8 },
        y: { min: -3, max: 3 },
        speedY: { min: -22, max: -10 },
        speedX: { min: -5, max: 5 },
        alpha: { start: 0.9, end: 0 },
        lifespan: { min: 300, max: 560 },
        frequency: 110,
      })
      .setDepth(py + 2);

    this.meltPuddles.push({
      x: px,
      y: py,
      radius,
      remaining: PUDDLE_REFREEZE_SECONDS,
      sprite,
      steamEmitter,
    });
  }

  public update(dt: number): void {
    for (let i = this.tempHeatZones.length - 1; i >= 0; i--) {
      const hz = this.tempHeatZones[i];
      hz.remaining -= dt;
      if (hz.remaining <= 0) {
        hz.glowSprite.destroy();
        hz.emberEmitter.destroy();
        this.tempHeatZones.splice(i, 1);
      } else if (hz.remaining < 0.6) {
        hz.glowSprite.setAlpha(hz.remaining / 0.6);
      }
    }

    for (let i = this.meltPuddles.length - 1; i >= 0; i--) {
      const puddle = this.meltPuddles[i];
      puddle.remaining -= dt;
      if (puddle.remaining <= 0) {
        this.carveIceCircle(puddle.x, puddle.y, puddle.radius);
        this.iceRefreezeEmitter.explode(8, puddle.x, puddle.y);

        puddle.sprite.destroy();
        puddle.steamEmitter.destroy();
        this.meltPuddles.splice(i, 1);
      }
    }
  }

  public destroy(): void {
    this.iceRefreezeEmitter.destroy();

    for (const hz of this.tempHeatZones) {
      hz.glowSprite.destroy();
      hz.emberEmitter.destroy();
    }
    this.tempHeatZones.length = 0;

    for (const p of this.meltPuddles) {
      p.sprite.destroy();
      p.steamEmitter.destroy();
    }
    this.meltPuddles.length = 0;
  }

  /**
   * Live tilemap ice carving for Snow-Wall launches & refreezing puddles.
   * Skips tiles that are already ICE or HEAT and only refreshes dirty tiles.
   */
  public carveIceCircle(x: number, y: number, radiusPx: number): void {
    const centerCol = Math.floor(x / TILE_SIZE);
    const centerRow = Math.floor(y / TILE_SIZE);
    const radiusTiles = Math.max(1, Math.round(radiusPx / TILE_SIZE));
    const maxSq = radiusTiles * radiusTiles + 1;

    let anyChanged = false;
    let dirtyMinC = this.cols;
    let dirtyMaxC = -1;
    let dirtyMinR = this.rows;
    let dirtyMaxR = -1;

    for (let dr = -radiusTiles; dr <= radiusTiles; dr++) {
      for (let dc = -radiusTiles; dc <= radiusTiles; dc++) {
        if (dc * dc + dr * dr > maxSq) continue;
        const c = centerCol + dc;
        const r = centerRow + dr;
        if (!this.inPlayableGrid(c, r)) continue;

        const idx = r * this.cols + c;
        const current = this.cells[idx];
        // Never overwrite permanent heat or re-carve existing ice
        if (current === CELL_ICE || current === CELL_HEAT) continue;

        this.cells[idx] = CELL_ICE;
        anyChanged = true;
        if (c < dirtyMinC) dirtyMinC = c;
        if (c > dirtyMaxC) dirtyMaxC = c;
        if (r < dirtyMinR) dirtyMinR = r;
        if (r > dirtyMaxR) dirtyMaxR = r;
      }
    }

    if (!anyChanged || !this.groundLayer) return;

    const minC = Math.max(0, dirtyMinC - 1);
    const maxC = Math.min(this.cols - 1, dirtyMaxC + 1);
    const minR = Math.max(0, dirtyMinR - 1);
    const maxR = Math.min(this.rows - 1, dirtyMaxR + 1);

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (this.cells[r * this.cols + c] === CELL_HEAT) continue;
        const tileId = this.pickTileForCell(c, r);
        if (this.tileData[r][c] !== tileId) {
          this.tileData[r][c] = tileId;
          this.groundLayer.putTileAt(tileId, c, r);
        }
      }
    }
  }
}
