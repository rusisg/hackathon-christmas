import Phaser from 'phaser';
import { PALETTE, TILE_SIZE } from '../constants';

type PixelPalette = Record<string, string>;

/**
 * Generates 100% integer pixel-by-pixel `fillRect` textures at 1x native resolution.
 * Zero smooth vector curves, arcs, ellipses, or radial gradients.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public create(): void {
    this.createWinterTileset();
    this.createNutcrackerSheet();
    this.createMouseScoutSheet();
    this.createMouseArmoredSheet();
    this.createMouseCandleSheet();
    this.createMouseKingSheet();
    this.createSnowballTextures();
    this.createSnowWallTexture();
    this.createWaterPuddleSheet();
    this.createBossLanternSheet();
    this.createXpGemTextures();
    this.createBaursakPickupTexture();
    this.createQurtPickupTexture();
    this.createYurtSheet();
    this.createShanyrakRingTexture();
    this.createBrazierFireSheet();
    this.createHeatGlowSheet();
    this.createPineTreeSheet();
    this.createGiftTextures();
    this.createFenceTextures();
    this.createTerrikonSheet();
    this.createPixelParticlesAndShadow();

    this.scene.start('GameScene');
  }

  private createCanvas(
    key: string,
    width: number,
    height: number
  ): { tex: Phaser.Textures.CanvasTexture; ctx: CanvasRenderingContext2D } | null {
    if (this.textures.exists(key)) return null;
    const tex = this.textures.createCanvas(key, width, height);
    if (!tex) return null;
    const ctx = tex.context;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    return { tex, ctx };
  }

  private drawPixelGrid(
    ctx: CanvasRenderingContext2D,
    grid: readonly string[],
    palette: PixelPalette,
    ox = 0,
    oy = 0
  ): void {
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }

  private registerHorizontalFrames(
    tex: Phaser.Textures.CanvasTexture,
    frameCount: number,
    frameW: number,
    frameH: number
  ): void {
    for (let i = 0; i < frameCount; i++) {
      tex.add(i, 0, i * frameW, 0, frameW, frameH);
    }
    tex.refresh();
  }

  private createWinterTileset(): void {
    const surface = this.createCanvas('winter_tileset', 256, 64);
    if (!surface) return;
    const { tex, ctx } = surface;

    const tilePalette: PixelPalette = {
      // Night snow base
      a: '#243052',
      b: '#2F406B',
      c: '#445B8F',
      s: '#9EC2EA',
      d: '#7EA6D9',
      // Cobble peeking
      k: '#1B233D',
      l: '#6E89BD',
      // Melted dark cobble
      m: '#1C2236',
      n: '#293048',
      o: '#3E3238',
      h: '#FF9F1C',
      // Deep snowdrifts
      D: '#CBE6FF',
      E: '#EAF6FF',
      W: '#FFFFFF',
      S: '#7EA6D9',
      N: '#18203B',
      // Crystal ice
      I: '#1CC8E8',
      B: '#5CEBFF',
      G: '#D8FFFF',
      R: '#0F597A',
      C: '#1196B8',
      // Perimeter wall & courtyard
      P: '#182038',
      Q: '#34456E',
      U: '#2B3A63',
      V: '#3D5285',
    };

    const drawTile = (col: number, row: number, grid: readonly string[]): void => {
      this.drawPixelGrid(ctx, grid, tilePalette, col * TILE_SIZE, row * TILE_SIZE);
    };

    // --- ROW 0: Moonlit Winter Ground & Melted Cobble (0..5) ---
    drawTile(0, 0, [
      'aaaaaaaaaaaaaaaa',
      'aabbaaaaaaaaaaaa',
      'abccbaaaaaasaaaa',
      'aabbaaaaaaaaaaaa',
      'aaaaaaaaaabbaaaa',
      'aaaaaaaaabccbaaa',
      'aaasaaaaaabbaaaa',
      'aaaaaaaaaaaaaaaa',
      'aaaaaabbaaaaaaaa',
      'aaaaabccbaaaaaaa',
      'aaaaaabbaaaasaaa',
      'aaaaaaaaaaaaaaaa',
      'asaaaaaaaaaabbaa',
      'aaaaaaaaaaabccba',
      'aaaaaaaaaaaabbaa',
      'aaaaaaaaaaaaaaaa',
    ]);

    drawTile(1, 0, [
      'aaaaaaaaaaaaaaaa',
      'aaaaasaaaaaaaaaa',
      'aaaaaaaaaabbaaaa',
      'aaaaaaaaabccbaaa',
      'aabbaaaaaabbaaaa',
      'abccbaaaaaaaaaaa',
      'aabbaaaaaaaaasaa',
      'aaaaaaaaaaaaaaaa',
      'aaaaaaaaaaabbaaa',
      'aasaaaaaaabccbaa',
      'aaaaaaaaaaabbaaa',
      'aaaaaaaaaaaaaaaa',
      'aaaaabbaaaaaaaaa',
      'aaaabccbaaaaaaaa',
      'aaaaabbaaaaasaaa',
      'aaaaaaaaaaaaaaaa',
    ]);

    drawTile(2, 0, [
      'aaaaaaaaaaaaaaaa',
      'aaadaaaaaaabbaaa',
      'aadsdaaaaabccbaa',
      'aaadaaaaaaabbaaa',
      'aaaaaaaaaaaaaaaa',
      'aaaaaabbaaaaaaaa',
      'aaaaabccbaaaaaaa',
      'aaaaaabbaaaadaaa',
      'aaaaaaaaaaadsdaa',
      'aasaaaaaaaaadaaa',
      'aaaaaaaaaaaaaaaa',
      'aaabbaaaaaaaaaaa',
      'aabccbaaaaaaaaaa',
      'aaabbaaaaasaaaaa',
      'aaaaaaaaaaaaaaaa',
      'aaaaaaaaaaaaaaaa',
    ]);

    // Tile 3: Cobblestone peeking through moonlit snow A
    drawTile(3, 0, [
      'aaaaaaaaaaaaaaaa',
      'aakkkkkaaaabbbba',
      'akllllkkaaabccba',
      'akcccckkaaaaaaa',
      'akbbbbkkaakkkkka',
      'aakkkkkaakllllka',
      'aaaaaaaaakccccka',
      'aaabbbbaakbbbbka',
      'aabccbaaaakkkkka',
      'aaabbaaaaaaaaaaa',
      'aakkkkkkaaaasaaa',
      'aklllllkaaaaaaaa',
      'akccccckaakkkkka',
      'akbbbbbkaabbbkka',
      'aakkkkkkaakkkkka',
      'aaaaaaaaaaaaaaaa',
    ]);

    // Tile 4: Brick/Cobble peeking through snow B
    drawTile(4, 0, [
      'aaaaaaaaaaaaaaaa',
      'aaabbbkaaaasaaaa',
      'aabccbaaaaaaaaaa',
      'aaabbaaaakkkkkka',
      'aaaaaaaaakllllka',
      'aakkkkkaakccccka',
      'akllllkaakbbbbka',
      'akcccckaakkkkkka',
      'akbbbbkaaaaaaaaa',
      'aakkkkkaaaabbbaa',
      'aaaaaaaaaabccbaa',
      'aaasaaaaaaabbaaa',
      'aaaaakkkkkkaaaaa',
      'aaaaakllllkaaaaa',
      'aaaaakcccckaaaaa',
      'aaaaakkkkkkaaaaa',
    ]);

    // Tile 5: Melted dark cobblestone for Heat Zones
    drawTile(5, 0, [
      'mmmmmmmmmmmmmmmm',
      'mnnnnmmmnnnnmmmn',
      'mnooommmnnoonmmn',
      'mnnnnmmmnnnnmmmn',
      'mmmmmmmmmmmmmmmm',
      'mmmnnnnmmmnnnnmm',
      'mmmnnoonmmnnoomm',
      'mmmnnnnmmmnnnnmm',
      'mmmmmmmmmmmmmmmm',
      'mnnnnmmmnnnnmmmn',
      'mnnoommmmnnhnmmn',
      'mnnnnmmmnnnnmmmn',
      'mmmmmmmmmmmmmmmm',
      'mmmnnnnmmmnnnnmm',
      'mmmnnoonmmnnoomm',
      'mmmnnnnmmmnnnnmm',
    ]);

    // --- ROW 1: Raised Deep Snowdrifts (16..22) ---
    // Tile 16: Deep snow interior A
    drawTile(0, 1, [
      'DDDDDDDDDDDDDDDD',
      'DEEEEDDDDDDWDDDD',
      'DEWWEDDDDDDDDDDD',
      'DEEEEDDDSDDDDDDD',
      'DDDDDDDDDDDDDDDD',
      'DDDDDDDEEEEDDDDD',
      'DDSDDDDEWWEDDDDD',
      'DDDDDDDEEEEDDDDS',
      'DDDDDDDDDDDDDDDD',
      'DDWDDDDDDDDDDDDD',
      'DDDDDDDDDEEEEDDD',
      'DDDDDDDDDEWWEDDD',
      'DDDDDSDDDEEEEDDD',
      'DDDDDDDDDDDDDDDD',
      'DEEEEDDDDDDDDDDD',
      'DDDDDDDDDSDDDDDD',
    ]);

    // Tile 17: Deep snow interior B
    drawTile(1, 1, [
      'DDDDDDDDDDDDDDDD',
      'DDDDDSDDDDEEEEDD',
      'DDDDDDDDDDEWWEDD',
      'DDWDDDDDDDEEEEDD',
      'DDDDDDDDDDDDDDDD',
      'DDEEEEDDDDDDDDDD',
      'DDEWWEDDDDDDSDDD',
      'DDEEEEDDDDDDDDDD',
      'DDDDDDDDDDWDDDDD',
      'DDDDDSDDDDDDDDDD',
      'DDDDDDDDDDDDDDDD',
      'DDDEEEEDDDDDDDDD',
      'DDDEWWEDDDDDDSDD',
      'DDDEEEEDDDDDDDDD',
      'DDDDDDDDDWDDDDDD',
      'DDDDDDDDDDDDDDDD',
    ]);

    // Tile 18: Deep snow north top ridge
    drawTile(2, 1, [
      'aaaaaaaaaaaaaaaa',
      'aaaaaabbaaaaaaaa',
      'aaSSSSDDDDSSSSaa',
      'aSDDWWWWWWWWDDSS',
      'SDWWWEEEEEEWWWDS',
      'DEEEEDDDDDDEEEED',
      'DDDDDDDDWDDDDDDD',
      'DDDDDSDDDDDDDDDD',
      'DDDDDDDDDDDDDDDD',
      'DDDEEEEDDDDDDDDD',
      'DDDEWWEDDDDDDSDD',
      'DDDEEEEDDDDDDDDD',
      'DDDDDDDDDDDDDDDD',
      'DDDDDDDDDEEEEDDD',
      'DDDDDDDDDEEEEDDD',
      'DDDDDDDDDDDDDDDD',
    ]);

    // Tile 19: Deep snow south raised drop-ledge
    drawTile(3, 1, [
      'DDDDDDDDDDDDDDDD',
      'DEEEEDDDDDDWDDDD',
      'DEWWEDDDDDDDDDDD',
      'DEEEEDDDSDDDDDDD',
      'DDDDDDDDDDDDDDDD',
      'DDDDDDDEEEEDDDDD',
      'DDDDDDDDDDDDDDDD',
      'DDWDDDDDDDDDDDDD',
      'DDDDDSDDDDDDSDDD',
      'SDDDDDSSDDDDDDSS',
      'SSSSSSSSSSSSSSSS',
      'SSSSSScSSSSScSSS',
      'cccccccccccccccc',
      'NNNNNNNNNNNNNNNN',
      'aaaaaabbaaaaaaaa',
      'aaaaaaaaaaaaaaaa',
    ]);

    // Tile 20: Deep snow west dithered edge
    drawTile(4, 1, [
      'aaSSDDDDDDDDDDDD',
      'aaSDDDDDDEEEEDDD',
      'aaSDDDDDDEWWEDDD',
      'aSDDDDDDDEEEEDDD',
      'aSDDDWDDDDDDDDDD',
      'aaSDDDDDDDDDDSDD',
      'aaSSDDDDDDDDDDDD',
      'aaSDDDDDEEEEDDDD',
      'aSDDDDDDEWWEDDDD',
      'aSDDDDDDEEEEDDDD',
      'aaSDDDDDDDDDDDDD',
      'aaSSDDDDWDDDDDDD',
      'aaSDDDDDDDDDDSDD',
      'aSDDDDDDDDDDDDDD',
      'aSDDDEEEEDDDDDDD',
      'aaSSDDDDDDDDDDDD',
    ]);

    // Tile 21: Deep snow east dithered edge
    drawTile(5, 1, [
      'DDDDDDDDDDDDSSaa',
      'DDDEEEEDDDDDDSaa',
      'DDDEWWEDDDDDDSaa',
      'DDDEEEEDDDDDDDSa',
      'DDDDDDDDDWDDDDSa',
      'DDSDDDDDDDDDDSaa',
      'DDDDDDDDDDDDSSaa',
      'DDDDEEEEDDDDDSaa',
      'DDDDEWWEDDDDDDSa',
      'DDDDEEEEDDDDDDSa',
      'DDDDDDDDDDDDDSaa',
      'DDDDDDDWDDDDSSaa',
      'DDSDDDDDDDDDDSaa',
      'DDDDDDDDDDDDDDSa',
      'DDDDDDDEEEEDDDSa',
      'DDDDDDDDDDDDSSaa',
    ]);

    // Tile 22: Deep snow outer corner/bank
    drawTile(6, 1, [
      'aaaaaaaaaaaaaaaa',
      'aaSSSSDDDDSSSSaa',
      'aSDDWWWWWWWWDDSS',
      'aSDDEEEEEEEEDDDS',
      'aSDDDDDWDDDDDDDS',
      'aaSDDDDDDDDDDSaa',
      'aSDDDDEEEEDDDDSa',
      'aSDDDDEWWEDDDDSa',
      'aSDDDDEEEEDDDDSa',
      'aaSDDDDDDDDDDSaa',
      'aSDDDDDDSDDDDDSa',
      'SSSSSSSSSSSSSSSS',
      'cccccccccccccccc',
      'NNNNNNNNNNNNNNNN',
      'aaaaaaaaaaaaaaaa',
      'aaaaaaaaaaaaaaaa',
    ]);

    // --- ROW 2: Glossy Frozen Crystal Ice (32..38) ---
    // Tile 32: Crystal ice interior A
    drawTile(0, 2, [
      'IIIIIIIIIIIIIIII',
      'IBBBIIIIIIIIIIII',
      'IGGBBIIIIIIIIIII',
      'IIGGBBIIIIICIIII',
      'IIIGGBBIIICICIII',
      'IIIIIGBBIICIIIII',
      'IIIIIIIIICIIIIII',
      'IIIIIIIIIIIIIIII',
      'IIICIIIIIIIIIBBI',
      'IICICIIIIIIIBGGI',
      'IICIIIIIIIIIBBII',
      'IIIIIIIIIIIIIIII',
      'IIIIIIBBIIIIIIII',
      'IIIIIBGGBIIIIIII',
      'IIIIIBBBIIIIIIII',
      'IIIIIIIIIIIIIIII',
    ]);

    // Tile 33: Crystal ice interior B
    drawTile(1, 2, [
      'IIIIIIIIIIIIIIII',
      'IIIIIGIIIIIIIIII',
      'IIIIGGGIIIIIIIII',
      'IIIIIGIIIIIIIIII',
      'IIIIIIIIIIICIIII',
      'IIIIIIIIIICICIII',
      'IIIIIIIIICIIIIII',
      'IBBBIIIIIIIIIIII',
      'IGGGBIIIIIIIIIII',
      'IBBBIIIIIIIIIIII',
      'IIIIIIIIIIIBBBII',
      'IIIIIIIIIIIBGGBI',
      'IIIIIIIIIIIIBBII',
      'IIICIIIIIIIIIIII',
      'IICICIIIIIIIIIII',
      'IIIIIIIIIIIIIIII',
    ]);

    // Tile 34: Ice jagged north shoreline
    drawTile(2, 2, [
      'aaaaaaaaaaaaaaaa',
      'aaaRRRRaaRRRRaaa',
      'aaRGGGGRRGGGGRaa',
      'aRGGGBBGGGBBGGRa',
      'RGGIIIIIIIIIIIGR',
      'IIIIIBBBIIIIIIII',
      'IIIIIGGGBIIIIIII',
      'IIIIIBBBIIIIIIII',
      'IIIIIIIIIIICIIII',
      'IIIIIIIIICICIIII',
      'IIIIIIIICIIIIIII',
      'IIBBIIIIIIIIIIII',
      'IBGGBIIIIIIIIIII',
      'IIBBIIIIIIIIIIII',
      'IIIIIIIIIIIIIIII',
      'IIIIIIIIIIIIIIII',
    ]);

    // Tile 35: Ice jagged south shoreline
    drawTile(3, 2, [
      'IIIIIIIIIIIIIIII',
      'IIIBBBIIIIIIIIII',
      'IIIGGGBIIIIIIIII',
      'IIIBBBIIIIICIIII',
      'IIIIIIIIIICICIII',
      'IIIIIIIIICIIIIII',
      'IIIIIIIIIIIIIIII',
      'IIIIIIBBBIIIIIII',
      'IIIIIBGGBIIIIIII',
      'IIIIIIBBIIIIIIII',
      'GGGIIIIIIIIIIIGG',
      'RGGGGBBGGGGBBGGG',
      'aRRRRGGRRRRGGGRa',
      'aaaaRRRRaaRRRRaa',
      'aaaaaaaaaaaaaaaa',
      'aaaaaaaaaaaaaaaa',
    ]);

    // Tile 36: Ice jagged west shoreline
    drawTile(4, 2, [
      'aaRGIIIIIIIIIIII',
      'aRGGIIIIIIIIIIII',
      'aRGBIIIIIIIIIIII',
      'RGGIIIIBBBIIIIII',
      'RGIICCCGGGBIIIII',
      'aRGIIIIBBBIIIIII',
      'aaRGIIIIIIIIIIII',
      'aRGGIIIIIIIIICII',
      'RGGIIIIIIIIICICI',
      'RGIIIIBBIIIICIII',
      'aRGIIGGGBIIIIIII',
      'aaRGIIGBIIIIIIII',
      'aRGGIIIIIIIIIIII',
      'RGGIIIIIIBBBIIII',
      'aRGGIIIIIGGGBIII',
      'aaRGIIIIIIIIIIII',
    ]);

    // Tile 37: Ice jagged east shoreline
    drawTile(5, 2, [
      'IIIIIIIIIIIIIGRa',
      'IIIIIIIIIIIIIGGR',
      'IIIIIIIIIIIIIBGR',
      'IIIIIIBBBIIIIGGR',
      'IIIIIBGGGCCCIIIG',
      'IIIIIIBBBIIIIGRa',
      'IIIIIIIIIIIIIGRa',
      'IICIIIIIIIIIIGGR',
      'ICICIIIIIIIIIGGR',
      'IIICIIIIBBIIIIGR',
      'IIIIIIIBGGGIGRaa',
      'IIIIIIIIBGIIGRaa',
      'IIIIIIIIIIIIIGGR',
      'IIIIBBBIIIIIIGGR',
      'IIIBGGGIIIIIGGRa',
      'IIIIIIIIIIIIIGRa',
    ]);

    // Tile 38: Ice jagged corner/pond edge
    drawTile(6, 2, [
      'aaaaaaaaaaaaaaaa',
      'aaRRRRRRRRRRRRaa',
      'aRGGGGBBBBGGGGRa',
      'RGGIIIIIIIIIIIGR',
      'RGIIGGBBIIIIIGGR',
      'RGIIIGGBBIIICIGR',
      'aRGIIGBBIIIICGRa',
      'RGGIIIIIIIIIGGRa',
      'RGIIIICIIIIIGGRa',
      'aRGIIICICIIIGGRa',
      'RGGIIIIIIIIIGGRa',
      'RGGGGBBBBGGGGGRa',
      'aRRRRRRRRRRRRRaa',
      'aaaaaaaaaaaaaaaa',
      'aaaaaaaaaaaaaaaa',
      'aaaaaaaaaaaaaaaa',
    ]);

    // --- ROW 3: Arena Borders & Courtyard (48..50) ---
    // Tile 48: Perimeter snow-capped stone wall block
    drawTile(0, 3, [
      'EEEEEEEEEEEEEEEE',
      'EWWWWWWWWWWWWWWE',
      'DDDDDDDDDDDDDDDD',
      'DDSSDDDDSSDDDDSS',
      'PPPPPPPPPPPPPPPP',
      'PQQQQQQPPQQQQQQP',
      'PQQccQQPPQQccQQP',
      'PPPPPPPPPPPPPPPP',
      'PPPPQQQQQQPPPPQQ',
      'PQQPQQccQQPPPPcc',
      'PccPQQQQQQPPPPQQ',
      'PPPPPPPPPPPPPPPP',
      'PQQQQQQPPQQQQQQP',
      'PQQccQQPPQQccQQP',
      'PPPPPPPPPPPPPPPP',
      'NNNNNNNNNNNNNNNN',
    ]);

    // Tile 49: Central courtyard decorative winter cobble
    drawTile(1, 3, [
      'dddddddddddddddd',
      'dUUUUUUddUUUUUUd',
      'dUVVVVUdduVVVVUd',
      'dUVVVVUdduVVVVUd',
      'dUUUUUUddUUUUUUd',
      'dddddddddddddddd',
      'UUUUdUUUUUUdUUUU',
      'VVVUdUVVVVUdUVVV',
      'VVVUdUVVVVUdUVVV',
      'UUUUdUUUUUUdUUUU',
      'dddddddddddddddd',
      'dUUUUUUddUUUUUUd',
      'dUVVVVUdduVVVVUd',
      'dUVVVVUdduVVVVUd',
      'dUUUUUUddUUUUUUd',
      'dddddddddddddddd',
    ]);

    // Tile 50: Melted cobblestone outer transition tile
    drawTile(2, 3, [
      'aaaaaaammmmmmaaa',
      'aannnnamnnnnaaaa',
      'amnnommmnnnnoaaa',
      'amnnnmmmnnnnmaaa',
      'ammmmmmmmmmmmaaa',
      'amnnnnmmmnnnnaaa',
      'dmnnommmmnnomaaa',
      'dmnnnmmmnnnnaaaa',
      'ammmmmmmmmmmaaaa',
      'aannnmmmnnnnaadd',
      'amnnommmmnnoaadd',
      'amnnnmmmnnnnaaaa',
      'ammmmmmmmmmmaaaa',
      'aaannnnmmnnnnaaa',
      'aaannoommnnooaaa',
      'aaaaammmmmmaaaaa',
    ]);

    tex.refresh();
  }

  private createNutcrackerSheet(): void {
    // 2004 film ("Щелкунчик и мышиный король") 24x28 pixel hero
    const frameW = 24;
    const frameH = 28;
    const frameCount = 6;
    const surface = this.createCanvas(
      'nutcracker_sheet',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629', // Crisp 1px outline
      N: '#1A233E', // Navy Napoleon bicorne
      M: '#2B3A66', // Bicorne highlight
      G: PALETTE.HERO_GOLD_HEX, // Gold trim, epaulets, frog-braids
      R: PALETTE.HERO_CRIMSON_HEX, // Scarlet hussar jacket & cockade
      D: '#B81436', // Scarlet shade
      W: '#FFFFFF', // Plume, teeth, cross-strap, eye whites
      E: '#EAF6FF', // Crisp white trousers
      H: '#5C3018', // Wavy dark-chestnut hair
      h: '#7D4422', // Chestnut hair highlight
      F: '#FFE0BC', // Wooden toy face
      P: '#FF5C7C', // Rosy round wooden cheeks
      J: '#E6BC94', // Hinged wooden jaw shade
      T: '#9BB0C9', // Tooth divider line
      B: '#161D33', // Boots
    };

    const frames: readonly string[][] = [
      // Frame 0: Idle A
      [
        '.........OOOOOO.........',
        '........ORWWRRWO........',
        '......OOONNNNNNOOO......',
        '....OONNNMMMMMMNNNOO....',
        '..OONNNMMNNNNNNMMNNNOO..',
        '.ONNNGGGGGGGGGGGGGGGNNO.',
        '.OOGGGGGGGGGGGGGGGGGGOO.',
        '..OOHhOFFFFFFFFFFOhHOO..',
        '..OHhOOFWOFFFOFWOFhHO...',
        '..OHOOFFOOFFFOFFOOFOO...',
        '..OOOFPPFFFFFFFFPPFOO...',
        '....OOFFJWWWWWWJFFOO....',
        '....OOJJJWWTWWTWJJOO....',
        '.....OJJJWWWWWWJJJO.....',
        '....OORRRRRRRRRRRROO....',
        '...OGGRRGGGRRGGGRRGGO...',
        '..OGGRRRWWRRRRWWWRRGGO..',
        '..OFRRRRGGGRRGGGRRRRFO..',
        '..OORRRRRWWRRRWWRRRROO..',
        '....OORRRRRRRRRRRROO....',
        '.....OGGGGGGGGGGGGO.....',
        '.....ODDDDGGGGDDDDO.....',
        '.....OEEEEEOOEEEEEO.....',
        '.....OEEEEEOOEEEEEO.....',
        '.....OBBBBBOOBBBBBO.....',
        '.....OBBBBBOOBBBBBO.....',
        '.....OOOOOOO.OOOOOOO....',
        '........................',
      ],
      // Frame 1: Idle B (1px breath)
      [
        '........................',
        '.........OOOOOO.........',
        '........ORWWRRWO........',
        '......OOONNNNNNOOO......',
        '....OONNNMMMMMMNNNOO....',
        '..OONNNMMNNNNNNMMNNNOO..',
        '.ONNNGGGGGGGGGGGGGGGNNO.',
        '.OOGGGGGGGGGGGGGGGGGGOO.',
        '..OOHhOFFFFFFFFFFOhHOO..',
        '..OHhOOFWOFFFOFWOFhHO...',
        '..OHOOFFOOFFFOFFOOFOO...',
        '..OOOFPPFFFFFFFFPPFOO...',
        '....OOFFJWWWWWWJFFOO....',
        '....OOJJJWWTWWTWJJOO....',
        '.....OJJJWWWWWWJJJO.....',
        '....OORRRRRRRRRRRROO....',
        '...OGGRRGGGRRGGGRRGGO...',
        '..OGGRRRWWRRRRWWWRRGGO..',
        '..OFRRRRGGGRRGGGRRRRFO..',
        '..OORRRRRWWRRRWWRRRROO..',
        '....OORRRRRRRRRRRROO....',
        '.....OGGGGGGGGGGGGO.....',
        '.....ODDDDGGGGDDDDO.....',
        '.....OEEEEEOOEEEEEO.....',
        '.....OBBBBBOOBBBBBO.....',
        '.....OBBBBBOOBBBBBO.....',
        '.....OOOOOOO.OOOOOOO....',
        '........................',
      ],
      // Frame 2: Walk L (left boot forward)
      [
        '........................',
        '.........OOOOOO.........',
        '........ORWWRRWO........',
        '......OOONNNNNNOOO......',
        '....OONNNMMMMMMNNNOO....',
        '..OONNNMMNNNNNNMMNNNOO..',
        '.ONNNGGGGGGGGGGGGGGGNNO.',
        '.OOGGGGGGGGGGGGGGGGGGOO.',
        '..OOHhOFFFFFFFFFFOhHOO..',
        '..OHhOOFWOFFFOFWOFhHO...',
        '..OHOOFFOOFFFOFFOOFOO...',
        '..OOOFPPFFFFFFFFPPFOO...',
        '....OOFFJWWWWWWJFFOO....',
        '....OOJJJWWTWWTWJJOO....',
        '.....OJJJWWWWWWJJJO.....',
        '....OORRRRRRRRRRRROO....',
        '...OGGRRGGGRRGGGRRGGO...',
        '..OGGRRRWWRRRRWWWRRGGO..',
        '..OFRRRRGGGRRGGGRRRRFO..',
        '..OORRRRRWWRRRWWRRRROO..',
        '....OORRRRRRRRRRRROO....',
        '.....OGGGGGGGGGGGGO.....',
        '....OEEEEEO..OEEEEEO....',
        '...OEEEEEO....OEEEEEO...',
        '...OBBBBBO....OBBBBBO...',
        '...OOOOOOO.....OOOOOO...',
        '........................',
        '........................',
      ],
      // Frame 3: Walk Passing Stride
      [
        '.........OOOOOO.........',
        '........ORWWRRWO........',
        '......OOONNNNNNOOO......',
        '....OONNNMMMMMMNNNOO....',
        '..OONNNMMNNNNNNMMNNNOO..',
        '.ONNNGGGGGGGGGGGGGGGNNO.',
        '.OOGGGGGGGGGGGGGGGGGGOO.',
        '..OOHhOFFFFFFFFFFOhHOO..',
        '..OHhOOFWOFFFOFWOFhHO...',
        '..OHOOFFOOFFFOFFOOFOO...',
        '..OOOFPPFFFFFFFFPPFOO...',
        '....OOFFJWWWWWWJFFOO....',
        '....OOJJJWWTWWTWJJOO....',
        '.....OJJJWWWWWWJJJO.....',
        '....OORRRRRRRRRRRROO....',
        '...OGGRRGGGRRGGGRRGGO...',
        '..OGGRRRWWRRRRWWWRRGGO..',
        '..OFRRRRGGGRRGGGRRRRFO..',
        '..OORRRRRWWRRRWWRRRROO..',
        '....OORRRRRRRRRRRROO....',
        '.....OGGGGGGGGGGGGO.....',
        '.....ODDDDGGGGDDDDO.....',
        '......OEEEEOOEEEEO......',
        '......OBBBBOOBBBBO......',
        '......OBBBBOOBBBBO......',
        '......OOOOOOOOOOOO......',
        '........................',
        '........................',
      ],
      // Frame 4: Walk R (right boot forward)
      [
        '........................',
        '.........OOOOOO.........',
        '........ORWWRRWO........',
        '......OOONNNNNNOOO......',
        '....OONNNMMMMMMNNNOO....',
        '..OONNNMMNNNNNNMMNNNOO..',
        '.ONNNGGGGGGGGGGGGGGGNNO.',
        '.OOGGGGGGGGGGGGGGGGGGOO.',
        '..OOHhOFFFFFFFFFFOhHOO..',
        '..OHhOOFWOFFFOFWOFhHO...',
        '..OHOOFFOOFFFOFFOOFOO...',
        '..OOOFPPFFFFFFFFPPFOO...',
        '....OOFFJWWWWWWJFFOO....',
        '....OOJJJWWTWWTWJJOO....',
        '.....OJJJWWWWWWJJJO.....',
        '....OORRRRRRRRRRRROO....',
        '...OGGRRGGGRRGGGRRGGO...',
        '..OGGRRRWWRRRRWWWRRGGO..',
        '..OFRRRRGGGRRGGGRRRRFO..',
        '..OORRRRRWWRRRWWRRRROO..',
        '....OORRRRRRRRRRRROO....',
        '.....OGGGGGGGGGGGGO.....',
        '.....OEEEEO..OEEEEO.....',
        '....OEEEEEO..OEEEEEO....',
        '....OBBBBBO..OBBBBBO....',
        '....OOOOOOO..OOOOOOO....',
        '........................',
        '........................',
      ],
      // Frame 5: Nutcracker Punch (wooden fist thrust forward with gold glint!)
      [
        '........................',
        '..........OOOOOO........',
        '.........ORWWRRWO.......',
        '.......OOONNNNNNOOO.....',
        '.....OONNNMMMMMMNNNOO...',
        '...OONNNMMNNNNNNMMNNNOO.',
        '..ONNNGGGGGGGGGGGGGGGNNO',
        '..OOGGGGGGGGGGGGGGGGGGOO',
        '...OOHhOFFFFFFFFFFOhHOO.',
        '...OHhOOFWOFFFOFWOFhHO..',
        '...OHOOFFOOFFFOFFOOFOO..',
        '...OOOFPPFFFFFFFFPPFOO..',
        '.....OOFFJWWWWWWJFFOO...',
        '.....OOJJJWWTWWTWJJOO...',
        '......OJJJWWWWWWJJJO....',
        '....OORRRRRRRRRRROOO..G.',
        '...OGGRRGGGRRGGGRROOOOGW',
        '...OORRRWWRRRRRRRRRFFFGO',
        '....ORRRRRGGGRRGGGGOOOOW',
        '....OORRRRRWWRRRWWRRO.G.',
        '.....OORRRRRRRRRRROO....',
        '......OGGGGGGGGGGO......',
        '.....OEEEEEO.OEEEEEO....',
        '....OEEEEEO...OEEEEEO...',
        '....OBBBBBO...OBBBBBO...',
        '....OOOOOOO...OOOOOOO...',
        '........................',
        '........................',
      ],
    ];

    frames.forEach((grid, idx) => {
      this.drawPixelGrid(ctx, grid, pal, idx * frameW, 0);
    });
    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('nutcracker_idle')) {
      this.anims.create({
        key: 'nutcracker_idle',
        frames: this.anims.generateFrameNumbers('nutcracker_sheet', {
          frames: [0, 1],
        }),
        frameRate: 3,
        repeat: -1,
      });
    }

    if (!this.anims.exists('nutcracker_walk')) {
      this.anims.create({
        key: 'nutcracker_walk',
        frames: this.anims.generateFrameNumbers('nutcracker_sheet', {
          frames: [2, 3, 4, 3],
        }),
        frameRate: 10,
        repeat: -1,
      });
    }

    if (!this.anims.exists('nutcracker_ski')) {
      this.anims.create({
        key: 'nutcracker_ski',
        frames: this.anims.generateFrameNumbers('nutcracker_sheet', {
          frames: [2, 4],
        }),
        frameRate: 8,
        repeat: -1,
      });
    }

    if (!this.anims.exists('nutcracker_punch')) {
      this.anims.create({
        key: 'nutcracker_punch',
        frames: this.anims.generateFrameNumbers('nutcracker_sheet', {
          frames: [5],
        }),
        frameRate: 12,
        repeat: 0,
      });
    }
  }

  private createMouseScoutSheet(): void {
    const frameW = 16;
    const frameH = 16;
    const frameCount = 2;
    const surface = this.createCanvas('mouse_scout', frameW * frameCount, frameH);
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629',
      F: '#6C5CE7', // Scrappy purple-grey fur
      D: '#4B3F72', // Dark purple shade
      I: '#FF8FAB', // Inner pink ear & sharp snout
      Y: PALETTE.MOUSE_EYE_HEX, // Glowing yellow eyes
      T: '#A88EC9', // Tail
    };

    const frames: readonly string[][] = [
      [
        '................',
        '..OOO......OOO..',
        '.OFIIO....OIIFO.',
        '.OFIFFOOOOFFIFO.',
        '.OFFFFFFFFFFFDO.',
        '..OFFYFFFFYFFDO.',
        '..OFFFFFFFFDDDO.',
        '...OFFFFFFFDIIO.',
        '..OOFFFFFFFDOOO.',
        '.OTTFFFFFFFDDO..',
        'OOT.OFFFFFFDDO..',
        'OO..OODDFFFDO...',
        '.....ODD..ODD...',
        '....OIIO..OIIO..',
        '....OOOO..OOOO..',
        '................',
      ],
      [
        '................',
        '................',
        '..OOO......OOO..',
        '.OFIIO....OIIFO.',
        '.OFIFFOOOOFFIFO.',
        '.OFFFFFFFFFFFDO.',
        '..OFFYFFFFYFFDO.',
        '..OFFFFFFFFDDDO.',
        'OO.OFFFFFFFDIIO.',
        'OTOOFFFFFFFDOOO.',
        '.OOTFFFFFFFDDO..',
        '....OODDFFFDO...',
        '....ODD....ODD..',
        '...OIIO....OIIO.',
        '...OOOO....OOOO.',
        '................',
      ],
    ];

    frames.forEach((grid, idx) => {
      this.drawPixelGrid(ctx, grid, pal, idx * frameW, 0);
    });
    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('mouse_scout_run')) {
      this.anims.create({
        key: 'mouse_scout_run',
        frames: this.anims.generateFrameNumbers('mouse_scout', { frames: [0, 1] }),
        frameRate: 8,
        repeat: -1,
      });
    }
  }

  private createMouseArmoredSheet(): void {
    const frameW = 18;
    const frameH = 18;
    const frameCount = 2;
    const surface = this.createCanvas(
      'mouse_armored',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629',
      S: '#94A3B8', // Steel helmet
      L: '#E2E8F0', // Steel highlight
      F: '#4A2574', // Indigo guard fur
      M: '#9B236E', // Magenta armor tunic
      Y: PALETTE.MOUSE_EYE_HEX,
      P: '#FF8FAB', // Snout
      W: '#8D5524', // Wooden shield
      B: '#B0723C', // Shield highlight
      I: '#CBD5E1', // Shield boss
    };

    const frames: readonly string[][] = [
      [
        '..................',
        '.....OOOOOOOO.....',
        '....OSSSSSSSSO....',
        '...OSLLLLLLLLSO...',
        '...OSSSSSSSSSSO...',
        '..OFFFFFFFFFFFFO..',
        '..OFFYFFFFFYFFPFO.',
        '..OFFFFFFFFFFPPPO.',
        '..OMMMMMMMMMMOOO..',
        '.OMMMMWWBBBBWWO...',
        '.OMMMMWBIIIIBWO...',
        '.OMMMMWBBBBBBWO...',
        '..OMMMWWBBBBWWO...',
        '..OFFFFOOOOOFO....',
        '...OFFF....OFFF...',
        '...OSSO....OSSO...',
        '...OOOO....OOOO...',
        '..................',
      ],
      [
        '..................',
        '..................',
        '.....OOOOOOOO.....',
        '....OSSSSSSSSO....',
        '...OSLLLLLLLLSO...',
        '...OSSSSSSSSSSO...',
        '..OFFFFFFFFFFFFO..',
        '..OFFYFFFFFYFFPFO.',
        '..OFFFFFFFFFFPPPO.',
        '..OMMMMMMMMMMOOO..',
        '.OMMMMWWBBBBWWO...',
        '.OMMMMWBIIIIBWO...',
        '.OMMMMWBBBBBBWO...',
        '..OMMMWWBBBBWWO...',
        '...OFFFOOOOFO.....',
        '..OFFFO....OFFFO..',
        '..OSSOO....OSSOO..',
        '..OOOOO....OOOOO..',
      ],
    ];

    frames.forEach((grid, idx) => {
      this.drawPixelGrid(ctx, grid, pal, idx * frameW, 0);
    });
    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('mouse_armored_march')) {
      this.anims.create({
        key: 'mouse_armored_march',
        frames: this.anims.generateFrameNumbers('mouse_armored', {
          frames: [0, 1],
        }),
        frameRate: 6,
        repeat: -1,
      });
    }
  }

  private createMouseCandleSheet(): void {
    const frameW = 16;
    const frameH = 18;
    const frameCount = 2;
    const surface = this.createCanvas(
      'mouse_candle',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629',
      A: PALETTE.HEAT_AMBER_HEX,
      Q: PALETTE.HEAT_ORANGE_HEX,
      G: PALETTE.HEAT_GOLD_HEX,
      W: '#FFF3D6', // Cream wax candle
      C: '#DEC094', // Wax drip
      F: '#6C5CE7',
      D: '#4B3F72',
      I: '#FF8FAB',
      Y: PALETTE.MOUSE_EYE_HEX,
    };

    const frames: readonly string[][] = [
      [
        '.......QA.......',
        '......QAGQ......',
        '.......AA.......',
        '......OWWO......',
        '......OWCO......',
        '..OOOOWWWOOOO...',
        '.OFIIOOWWOIIFO..',
        '.OFIFFFFFFFFIFO.',
        '..OFFYFFFFYFFDO.',
        '..OFFFFFFFFFDDO.',
        '...OFFFFFFFDIIO.',
        '..OOFFFFFFFDOOO.',
        '.ODFFFFFFFFDDO..',
        '..OODDFFFFDDO...',
        '....ODD..ODD....',
        '...OIIO..OIIO...',
        '...OOOO..OOOO...',
        '................',
      ],
      [
        '......AQ........',
        '......QGAQ......',
        '.......AA.......',
        '......OWWO......',
        '......OCWO......',
        '..OOOOWWWOOOO...',
        '.OFIIOOWWOIIFO..',
        '.OFIFFFFFFFFIFO.',
        '..OFFYFFFFYFFDO.',
        '..OFFFFFFFFFDDO.',
        '...OFFFFFFFDIIO.',
        '..OOFFFFFFFDOOO.',
        '.ODFFFFFFFFDDO..',
        '..OODDFFFFDDO...',
        '...ODD....ODD...',
        '..OIIO....OIIO..',
        '..OOOO....OOOO..',
        '................',
      ],
    ];

    frames.forEach((grid, idx) => {
      this.drawPixelGrid(ctx, grid, pal, idx * frameW, 0);
    });
    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('mouse_candle_run')) {
      this.anims.create({
        key: 'mouse_candle_run',
        frames: this.anims.generateFrameNumbers('mouse_candle', {
          frames: [0, 1],
        }),
        frameRate: 8,
        repeat: -1,
      });
    }
  }

  private createMouseKingSheet(): void {
    // 2004 film Mouse King Boss: 36x36 x 3 frames
    const frameW = 36;
    const frameH = 36;
    const frameCount = 3;
    const surface = this.createCanvas(
      'mouse_king',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629',
      G: PALETTE.HERO_GOLD_HEX, // Tall crooked gold crown
      g: '#D99B26', // Crown shade
      R: PALETTE.HERO_CRIMSON_HEX, // Crown ruby
      F: '#5B4A8A', // Mouse King slate-purple fur
      f: '#3F3163', // Fur shade
      P: '#FF7EB3', // Ears & long snout tip
      Y: PALETTE.MOUSE_EYE_HEX, // Glowing yellow eyes
      W: '#EAF6FF', // Whiskers & ermine trim
      C: PALETTE.MOUSE_CAPE_HEX, // Tattered regal crimson-purple cape
      c: '#6B1035', // Cape dark fold
      S: '#64748B', // Dark iron saber
      s: '#E2E8F0', // Saber edge
    };

    const drawRectOutline = (
      ox: number,
      x: number,
      y: number,
      w: number,
      h: number,
      fill: string
    ): void => {
      ctx.fillStyle = pal.O;
      ctx.fillRect(ox + x - 1, y - 1, w + 2, h + 2);
      ctx.fillStyle = fill;
      ctx.fillRect(ox + x, y, w, h);
    };

    for (let f = 0; f < frameCount; f++) {
      const ox = f * frameW;
      const bob = f === 1 ? 1 : 0;
      const capeShift = f === 2 ? -1 : f === 1 ? 1 : 0;

      // 1. Tattered regal crimson-purple cape behind body
      for (let r = 0; r < 17; r++) {
        const y = 14 + r + bob;
        const leftX = 7 - Math.floor(r * 0.25) + capeShift;
        const w = 18 + Math.floor(r * 0.45);
        ctx.fillStyle = pal.O;
        ctx.fillRect(ox + leftX - 1, y, w + 2, 1);
        for (let px = 0; px < w; px++) {
          const isTatter = r >= 15 && (px + f) % 3 === 0;
          if (isTatter) continue;
          ctx.fillStyle = px < 6 || px > w - 5 ? pal.c : pal.C;
          ctx.fillRect(ox + leftX + px, y, 1, 1);
        }
      }
      // White ermine cape collar
      drawRectOutline(ox, 10, 14 + bob, 14, 3, pal.W);

      // 2. Ragged round mouse ears
      drawRectOutline(ox, 8, 7 + bob, 6, 6, pal.F);
      ctx.fillStyle = pal.P;
      ctx.fillRect(ox + 9, 8 + bob, 4, 4);

      drawRectOutline(ox, 20, 7 + bob, 6, 6, pal.F);
      ctx.fillStyle = pal.P;
      ctx.fillRect(ox + 21, 8 + bob, 4, 4);

      // 3. Tall crooked multi-point Gold Crown
      ctx.fillStyle = pal.O;
      ctx.fillRect(ox + 12, 1 + bob, 11, 7);
      // 3 crooked crown spikes
      ctx.fillStyle = pal.G;
      ctx.fillRect(ox + 12, 2 + bob, 2, 5);
      ctx.fillRect(ox + 16, 1 + bob, 3, 6);
      ctx.fillRect(ox + 21, 2 + bob, 2, 5);
      ctx.fillStyle = pal.g;
      ctx.fillRect(ox + 12, 6 + bob, 11, 2);
      ctx.fillStyle = pal.R;
      ctx.fillRect(ox + 17, 5 + bob, 1, 2);

      // 4. Head + Long Pointed Snout + Fierce Glowing Yellow Eyes + Whiskers
      drawRectOutline(ox, 12, 9 + bob, 12, 8, pal.F);
      // Pointed snout stretching right
      drawRectOutline(ox, 22, 12 + bob, 7, 4, pal.f);
      ctx.fillStyle = pal.P;
      ctx.fillRect(ox + 28, 12 + bob, 2, 2); // Pink nose tip
      // Glowing yellow eyes
      ctx.fillStyle = pal.Y;
      ctx.fillRect(ox + 16, 11 + bob, 2, 2);
      ctx.fillRect(ox + 21, 11 + bob, 2, 2);
      // Crisp white whiskers
      ctx.fillStyle = pal.W;
      ctx.fillRect(ox + 24, 15 + bob, 5, 1);
      ctx.fillRect(ox + 25, 17 + bob, 4, 1);

      // 5. Royal Armored Torso & Sash
      drawRectOutline(ox, 11, 17 + bob, 12, 11, pal.f);
      ctx.fillStyle = pal.F;
      ctx.fillRect(ox + 13, 18 + bob, 8, 9);
      ctx.fillStyle = pal.G;
      ctx.fillRect(ox + 12, 22 + bob, 10, 2); // Gold royal belt

      // 6. Dark Iron Saber / Scepter raised on right side
      const saberLift = f === 2 ? -2 : f === 1 ? -1 : 0;
      ctx.fillStyle = pal.O;
      ctx.fillRect(ox + 28, 8 + saberLift, 4, 14);
      ctx.fillStyle = pal.S;
      ctx.fillRect(ox + 29, 9 + saberLift, 2, 10);
      ctx.fillStyle = pal.s;
      ctx.fillRect(ox + 30, 9 + saberLift, 1, 9);
      ctx.fillStyle = pal.G;
      ctx.fillRect(ox + 27, 19 + saberLift, 5, 2); // Gold crossguard

      // 7. Boots / Stride
      const stepL = f === 0 ? 0 : f === 2 ? -1 : 1;
      const stepR = f === 0 ? 0 : f === 2 ? 1 : -1;
      drawRectOutline(ox, 11, 29 + stepL, 5, 4, pal.f);
      drawRectOutline(ox, 19, 29 + stepR, 5, 4, pal.f);
    }

    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('mouse_king_anim')) {
      this.anims.create({
        key: 'mouse_king_anim',
        frames: this.anims.generateFrameNumbers('mouse_king', {
          frames: [0, 1, 2],
        }),
        frameRate: 6,
        repeat: -1,
      });
    }
  }

  private createSnowballTextures(): void {
    const pal: PixelPalette = {
      O: '#111629',
      W: '#FFFFFF',
      B: '#EAF6FF',
      S: '#CBE6FF',
      D: '#7EA6D9',
      C: '#5CEBFF',
    };

    // Tier 1: 12x12
    const s1 = this.createCanvas('snowball_1', 12, 12);
    if (s1) {
      this.drawPixelGrid(
        s1.ctx,
        [
          '...OOOOOO...',
          '..OWWWWWBO..',
          '.OWWWWWWWBO.',
          'OWWWWWBBBBSO',
          'OWWWWBBBBBSO',
          'OBBBBBBSSDSO',
          'OBBBBBSSSDSO',
          'OSSBBSSSDDSO',
          '.OSSSSDDDDO.',
          '..ODDDDDDO..',
          '...OOOOOO...',
          '............',
        ],
        pal,
        0,
        0
      );
      s1.tex.refresh();
    }

    // Tier 2: 18x18
    const s2 = this.createCanvas('snowball_2', 18, 18);
    if (s2) {
      const r = 8;
      const cx = 9;
      const cy = 9;
      for (let y = 0; y < 18; y++) {
        for (let x = 0; x < 18; x++) {
          const dSq = (x - cx + 0.5) ** 2 + (y - cy + 0.5) ** 2;
          if (dSq <= (r + 0.7) ** 2 && dSq > (r - 0.5) ** 2) {
            s2.ctx.fillStyle = pal.O;
            s2.ctx.fillRect(x, y, 1, 1);
          } else if (dSq <= (r - 0.5) ** 2) {
            const shade = x + y;
            let col = pal.B;
            if (x < 7 && y < 7) col = pal.W;
            else if (shade > 20) col = pal.D;
            else if (shade > 16) col = pal.S;
            if (x === 5 && y === 5) col = pal.W;
            s2.ctx.fillStyle = col;
            s2.ctx.fillRect(x, y, 1, 1);
          }
        }
      }
      s2.tex.refresh();
    }

    // Tier 3: 26x26 (Giant Snowball with icy crystal core glint)
    const s3 = this.createCanvas('snowball_3', 26, 26);
    if (s3) {
      const r = 11.5;
      const cx = 13;
      const cy = 13;
      for (let y = 0; y < 26; y++) {
        for (let x = 0; x < 26; x++) {
          const dSq = (x - cx + 0.5) ** 2 + (y - cy + 0.5) ** 2;
          if (dSq <= (r + 0.9) ** 2 && dSq > (r - 0.4) ** 2) {
            s3.ctx.fillStyle = pal.O;
            s3.ctx.fillRect(x, y, 1, 1);
          } else if (dSq <= (r - 0.4) ** 2) {
            const shade = x + y;
            let col = pal.B;
            if (x < 10 && y < 10) col = pal.W;
            else if (shade > 31) col = pal.D;
            else if (shade > 24) col = pal.S;
            if ((x === 9 || x === 10) && (y === 8 || y === 15)) col = pal.C;
            s3.ctx.fillStyle = col;
            s3.ctx.fillRect(x, y, 1, 1);
          }
        }
      }
      s3.tex.refresh();
    }
  }

  private createSnowWallTexture(): void {
    const surface = this.createCanvas('snow_wall', 28, 28);
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629',
      G: '#D8FFFF', // Crystal ice spike tips
      C: '#5CEBFF', // Cyan ice armor
      I: '#1CC8E8', // Cyan ice shade
      W: '#FFFFFF',
      B: '#EAF6FF',
      S: '#CBE6FF',
      D: '#7EA6D9',
    };

    this.drawPixelGrid(
      ctx,
      [
        '....OOO......OO......OOO....',
        '...OGGGO....OGGO....OGGGO...',
        '..OGCCGOO..OGCCGO..OOGCCGO..',
        '.OOCIIICCOOCIIICCOOCIIICCOO.',
        '.OIIIIIIIIIIIIIIIIIIIIIIIIO.',
        'OOWWWWWWWWWWWWWWWWWWWWWWWWOO',
        'OWWWWWWWBBBWWWWWWWWBBBWWWWWO',
        'OWWBBBBBBBBBBBBBBBBBBBBBBBWO',
        'OBBBBBSSSOOBBBBBBBBSSSOOBBBO',
        'OBBBBSSSSSSBBBBBBBBSSSSBBBBO',
        'OSSSSSSSSSSSSSSSSSSSSSSSSSSO',
        'OSSSDDDSSSSSSSSSSSSSDDDSSSSO',
        'OSSSSDDDDDDDDSSDDDDDDDDSSSSO',
        'OOBBBBBBBBBBBBBBBBBBBBBBBBOO',
        'OBBWWWWWWBBBBBBBBBBWWWWWWBBO',
        'OBBBBBSSSSSSBBBBSSSSSSBBBBBO',
        'OSSSSSSSSSSDDDDDDSSSSSSSSSSO',
        'OSSSSDDDDDDDDDDDDDDDDDDSSSSO',
        'ODDDDDDDDDDDDDDDDDDDDDDDDDDO',
        'OCCCCCCCCCCCCCCCCCCCCCCCCCCO',
        'OIIIIIIIIIIIIIIIIIIIIIIIIIIO',
        '.OOOOOOOOOOOOOOOOOOOOOOOOOO.',
        '............................',
        '............................',
        '............................',
        '............................',
        '............................',
        '............................',
      ],
      pal,
      0,
      3
    );
    tex.refresh();
  }

  private createWaterPuddleSheet(): void {
    const frameW = 24;
    const frameH = 20;
    const frameCount = 2;
    const surface = this.createCanvas(
      'water_puddle',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#0F3854',
      B: '#1572A1',
      L: '#38B6FF',
      G: '#A8F5FF',
      W: '#EAF6FF',
    };

    const frames: readonly string[][] = [
      [
        '........................',
        '......W.........W.......',
        '.......W.......W........',
        '........................',
        '......OOOOOOOOOOOO......',
        '....OOBBBBBBBBBBBBOO....',
        '..OOBBBBLLLLLLBBBBBOO...',
        '.OBBBBLLGGGGGGLLBBBBBO..',
        'OOBBBLLBBBBBBBBLLBBBBOO.',
        'OBBBBBBBBBBBBBBBBBBBBBO.',
        'OBBBBLLLLBBBBBBBBBBBBBO.',
        'OOBBBLGGLBBBBBBBBBBBBOO.',
        '.OOBBBBBBBBBBBLLLLBBOO..',
        '..OOBBBBBBBBBBBBBBBBOO..',
        '....OOOOOOOOOOOOOOOO....',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
      [
        '.......W.......W........',
        '........W.....W.........',
        '........................',
        '........................',
        '......OOOOOOOOOOOO......',
        '....OOBBBBBBBBBBBBOO....',
        '..OOBBBBLLLLLLBBBBBOO...',
        '.OBBBBBLLLLLLLLBBBBBBO..',
        'OOBBBBBBBBLLBBBBBBBBBOO.',
        'OBBBLLGGGGGGLLBBBBBBBBO.',
        'OBBBBBBBBBBBBBBBBBBBBBO.',
        'OOBBBBBBBBBLLLLBBBBBOO..',
        '.OOBBBBBBBBLGGLBBBBBOO..',
        '..OOBBBBBBBBBBBBBBBBOO..',
        '....OOOOOOOOOOOOOOOO....',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    ];

    frames.forEach((grid, idx) => {
      this.drawPixelGrid(ctx, grid, pal, idx * frameW, 2);
    });
    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('puddle_steam')) {
      this.anims.create({
        key: 'puddle_steam',
        frames: this.anims.generateFrameNumbers('water_puddle', {
          frames: [0, 1],
        }),
        frameRate: 5,
        repeat: -1,
      });
    }
  }

  private createBossLanternSheet(): void {
    const frameW = 12;
    const frameH = 14;
    const frameCount = 2;
    const surface = this.createCanvas(
      'boss_lantern',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629',
      I: '#475569',
      A: PALETTE.HEAT_AMBER_HEX,
      F: PALETTE.HEAT_ORANGE_HEX,
      Y: '#FFF7D6',
    };

    const frames: readonly string[][] = [
      [
        '....OOOO....',
        '...OIIIIO...',
        '..OOOOOOOO..',
        '..OIFAAFOO..',
        '..OIAYYAIO..',
        '..OIFAAFOO..',
        '..OIFAAFOO..',
        '..OOOOOOOO..',
        '...OIIIIO...',
        '....OOOO....',
        '............',
        '............',
        '............',
        '............',
      ],
      [
        '....OOOO....',
        '...OIIIIO...',
        '..OOOOOOOO..',
        '..OIAAFFOO..',
        '..OIFYYAIO..',
        '..OIAYYAIO..',
        '..OIAAFFOO..',
        '..OOOOOOOO..',
        '...OIIIIO...',
        '....OOOO....',
        '............',
        '............',
        '............',
        '............',
      ],
    ];

    frames.forEach((grid, idx) => {
      this.drawPixelGrid(ctx, grid, pal, idx * frameW, 2);
    });
    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('boss_lantern_burn')) {
      this.anims.create({
        key: 'boss_lantern_burn',
        frames: this.anims.generateFrameNumbers('boss_lantern', {
          frames: [0, 1],
        }),
        frameRate: 8,
        repeat: -1,
      });
    }
  }

  private createXpGemTextures(): void {
    const cyan = this.createCanvas('xp_gem_cyan', 8, 10);
    if (cyan) {
      this.drawPixelGrid(
        cyan.ctx,
        [
          '...OO...',
          '..OWBO..',
          '.OWCBBO.',
          'OWCCCCBO',
          'OBCCCCBO',
          'OBCCCCBO',
          '.OBCCBO.',
          '..OBBO..',
          '...OO...',
          '........',
        ],
        {
          O: '#111629',
          W: '#FFFFFF',
          B: '#A8F5FF',
          C: '#38E8FF',
        },
        0,
        0
      );
      cyan.tex.refresh();
    }

    const gold = this.createCanvas('xp_gem_gold', 10, 12);
    if (gold) {
      this.drawPixelGrid(
        gold.ctx,
        [
          '....OO....',
          '...OWYO...',
          '..OWYYYO..',
          '.OWGGGGYO.',
          'OWGGGGGGYO',
          'OYGGGGGGYO',
          'OYGGGGGGYO',
          '.OYGGGGYO.',
          '..OYGGYO..',
          '...OYYO...',
          '....OO....',
          '..........',
        ],
        {
          O: '#111629',
          W: '#FFFFFF',
          Y: '#FFF7D6',
          G: PALETTE.HERO_GOLD_HEX,
        },
        0,
        0
      );
      gold.tex.refresh();
    }
  }

  private createBaursakPickupTexture(): void {
    const surface = this.createCanvas('pickup_baursak', 16, 16);
    if (!surface) return;
    const { tex, ctx } = surface;

    // Steaming turquoise Kazakh piala tea bowl beside golden puffed Baursak
    this.drawPixelGrid(
      ctx,
      [
        '....W.....W.....',
        '.....W...W......',
        '................',
        '..OOOOOOOOOO....',
        '.OCCCCCCCCCCO...',
        '.OCGGGGGGGGCO...',
        '.OCBBBBBBBBCOOOO',
        '..OCCCCCCCCBYYYO',
        '..OCCCCCCCCBGGGO',
        '...OCCCCCCBGGGGO',
        '....OOOOOOBGGADO',
        '....OGGGGOOAAADO',
        '.....OOOO.OOOOO.',
        '................',
        '................',
        '................',
      ],
      {
        O: '#111629',
        W: '#EAF6FF',
        C: '#38E8FF',
        G: PALETTE.HERO_GOLD_HEX,
        B: '#1CC8E8',
        Y: '#FFF7D6',
        A: PALETTE.HEAT_AMBER_HEX,
        D: '#C96D12',
      },
      0,
      1
    );
    tex.refresh();
  }

  private createQurtPickupTexture(): void {
    const surface = this.createCanvas('pickup_qurt', 10, 10);
    if (!surface) return;
    const { tex, ctx } = surface;

    this.drawPixelGrid(
      ctx,
      [
        '..OOOOOO..',
        '.OWWWWWBO.',
        'OWWWWWWWBO',
        'OWWBBBBBSO',
        'OBBBBBSSSO',
        'OBBBBSSSSO',
        '.OSSSSSSO.',
        '..OOOOOO..',
      ],
      {
        O: '#111629',
        W: '#FFFFFF',
        B: '#FFF7E6',
        S: '#CBD5E1',
      },
      0,
      1
    );
    tex.refresh();
  }

  private createYurtSheet(): void {
    // Festive Snowy Yurt (48x40 x 2 frames) with golden Shanyrak crown, Oyu-Ornek band & blinking lights
    const frameW = 48;
    const frameH = 40;
    const frameCount = 2;
    const surface = this.createCanvas(
      'pixel_yurt',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    for (let f = 0; f < frameCount; f++) {
      const ox = f * frameW;

      // 1. Snow-dusted dome silhouette
      for (let row = 0; row < 20; row++) {
        const y = 5 + row;
        const halfW = Math.min(22, Math.floor(Math.sqrt(row) * 4.9) + 3);
        const x0 = 24 - halfW;
        const w = halfW * 2;
        ctx.fillStyle = '#111629';
        ctx.fillRect(ox + x0 - 1, y, w + 2, 1);

        for (let px = 0; px < w; px++) {
          let col = '#EAF6FF';
          if (row >= 12) col = '#CBE6FF';
          else if (px > w - 5) col = '#B5D6FA';
          // Turquoise & Gold Oyu-Ornek dome trim band
          if (row === 16 || row === 17) {
            col = (px + row) % 4 < 2 ? '#38E8FF' : '#FFD166';
          }
          ctx.fillStyle = col;
          ctx.fillRect(ox + x0 + px, y, 1, 1);
        }
      }

      // 2. Cylindrical felt wall + Oyu-Ornek patterned frieze
      ctx.fillStyle = '#111629';
      ctx.fillRect(ox + 1, 25, 46, 13);
      ctx.fillStyle = '#EAF6FF';
      ctx.fillRect(ox + 2, 25, 44, 12);
      ctx.fillStyle = '#CBE6FF';
      ctx.fillRect(ox + 2, 33, 44, 4);

      for (let px = 2; px < 46; px++) {
        ctx.fillStyle = px % 4 < 2 ? '#38E8FF' : '#FFD166';
        ctx.fillRect(ox + px, 27, 1, 2);
      }

      // 3. Carved warm wooden doorway
      ctx.fillStyle = '#111629';
      ctx.fillRect(ox + 18, 25, 12, 13);
      ctx.fillStyle = '#8D5524';
      ctx.fillRect(ox + 19, 26, 10, 11);
      ctx.fillStyle = '#B0723C';
      ctx.fillRect(ox + 20, 27, 8, 9);
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(ox + 22, 30, 4, 3); // Warm glowing lantern inside doorway

      // 4. Glowing Golden Shanyrak roof crown (top rows 1..6)
      ctx.fillStyle = '#111629';
      ctx.fillRect(ox + 16, 1, 16, 6);
      ctx.fillStyle = f === 0 ? '#FFD166' : '#FFF7D6';
      ctx.fillRect(ox + 17, 2, 14, 4);
      ctx.fillStyle = '#FF9F1C';
      ctx.fillRect(ox + 20, 3, 8, 2);
      ctx.fillStyle = '#38E8FF';
      ctx.fillRect(ox + 23, 2, 2, 4);

      // 5. Blinking Festive Holiday Lights along the Oyu eaves
      const colorsA = [
        PALETTE.LIGHT_RED,
        PALETTE.LIGHT_GOLD,
        PALETTE.LIGHT_CYAN,
        PALETTE.LIGHT_GREEN,
      ];
      for (let i = 0; i < 9; i++) {
        const lx = 5 + i * 5;
        const ly = i % 2 === 0 ? 22 : 24;
        ctx.fillStyle = colorsA[(i + f * 2) % colorsA.length];
        ctx.fillRect(ox + lx, ly, 2, 2);
      }
    }

    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('yurt_glow')) {
      this.anims.create({
        key: 'yurt_glow',
        frames: this.anims.generateFrameNumbers('pixel_yurt', {
          frames: [0, 1],
        }),
        frameRate: 2.2,
        repeat: -1,
      });
    }
  }

  private createShanyrakRingTexture(): void {
    const size = 72;
    const surface = this.createCanvas('shanyrak_ring', size, size);
    if (!surface) return;
    const { tex, ctx } = surface;

    const c = 35.5;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - c;
        const dy = y - c;
        const r = Math.sqrt(dx * dx + dy * dy);

        // Outer icy frost ring (r ~ 32..34)
        if (r >= 31.5 && r <= 34.2) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#38E8FF' : '#D8FFFF';
          ctx.fillRect(x, y, 1, 1);
          continue;
        }

        // Inner golden Shanyrak rim (r ~ 19..21.5)
        if (r >= 18.8 && r <= 21.5) {
          ctx.fillStyle = (x + y) % 3 === 0 ? '#FFF7D6' : '#FFD166';
          ctx.fillRect(x, y, 1, 1);
          continue;
        }

        // Shanyrak traditional cross-lattice spokes inside r < 19
        if (r < 18.8) {
          const onAxis = Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2;
          const onDiag = Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.3;
          if (onAxis || onDiag) {
            ctx.fillStyle = '#FFD166';
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }
    tex.refresh();
  }

  private createBrazierFireSheet(): void {
    const frameW = 24;
    const frameH = 28;
    const frameCount = 3;
    const surface = this.createCanvas(
      'brazier_fire',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629',
      I: '#3A4666', // Ornate iron
      M: '#5A698E', // Iron highlight
      G: PALETTE.HERO_GOLD_HEX,
      F: PALETTE.HEAT_ORANGE_HEX,
      A: PALETTE.HEAT_AMBER_HEX,
      Y: '#FFE066',
      W: '#FFF7D6',
      L: '#7A4420', // Glowing logs
    };

    const baseBowl = [
      '..OOOOOOOOOOOOOOOOOOOO..',
      '.OIMMMMMMMMMMMMMMMMMMIO.',
      '.OIIIIIIIIIIIIIIIIIIIIO.',
      '..OOGGGGGGGGGGGGGGGGOO..',
      '...OIIIIIIIIIIIIIIIIO...',
      '....OOIIIIIIIIIIIIOO....',
      '......OIIIIIIIIIIGO.....',
      '.....OOIIIIIIIIIIIOO....',
      '....OIIIIIIIIIIIIIIIO...',
      '....OOOOOOOOOOOOOOOOO...',
    ];

    const fireFrames: readonly string[][] = [
      // Fire frame 0
      [
        '...........A............',
        '..........AFA...........',
        '.........AFYFA..........',
        '....F....AYYYA..........',
        '........FFYWYYF....A....',
        '.......FAYWWWWYA........',
        '......FFAYWWWWYAF.......',
        '......FAYYYWWYYYAF......',
        '.....FFAYYYYYYYYAF......',
        '.....FAYYYYYYYYYYAF.....',
        '....FFAAYYYYYYYYAAFF....',
        '....FFAAYYYYYYYYAAFF....',
        '....FAAAAAYYYYAAAAAF....',
        '...FFAAAAAAAAAAAAAAFF...',
        '...FLLLLLLLLLLLLLLLLF...',
        '..OOLLLLLLLLLLLLLLLLOO..',
        '..OILLLLLLLLLLLLLLLLIO..',
        '..OIIIIIIIIIIIIIIIIIIO..',
      ],
      // Fire frame 1
      [
        '.........A..............',
        '........AFA.......F.....',
        '........AYFA............',
        '.......FFYYFA...........',
        '......FAYWYYFA..........',
        '....A..AYWWWWYF.........',
        '......FAYWWWWYAF........',
        '.....FFAYYWWYYYAF..A....',
        '.....FAYYYYYYYYYAF......',
        '....FFAYYYYYYYYYYAF.....',
        '....FAAAAYYYYYYAAAAF....',
        '....FFAAYYYYYYYYAAFF....',
        '...FFAAAAAYYYYAAAAAFF...',
        '...FFAAAAAAAAAAAAAAFF...',
        '...FLLLLLLLLLLLLLLLLF...',
        '..OOLLLLLLLLLLLLLLLLOO..',
        '..OILLLLLLLLLLLLLLLLIO..',
        '..OIIIIIIIIIIIIIIIIIIO..',
      ],
      // Fire frame 2
      [
        '..............A.........',
        '.............AFA........',
        '......F.....AFYFA.......',
        '...........AAYYYF.......',
        '..........FAYWWYYF......',
        '.........FAYWWWWYAF.....',
        '.......A.FAYWWWWYAF.....',
        '......FFAAYYWWYYYAF.....',
        '.....FFAAYYYYYYYYAFF....',
        '.....FAAAAYYYYYYAAAF....',
        '....FFAAYYYYYYYYAAFF....',
        '....FAAAAAYYYYAAAAAF....',
        '....FFAAAAAAAAAAAAFF....',
        '...FFAAAAAAAAAAAAAAFF...',
        '...FLLLLLLLLLLLLLLLLF...',
        '..OOLLLLLLLLLLLLLLLLOO..',
        '..OILLLLLLLLLLLLLLLLIO..',
        '..OIIIIIIIIIIIIIIIIIIO..',
      ],
    ];

    fireFrames.forEach((topGrid, idx) => {
      const ox = idx * frameW;
      this.drawPixelGrid(ctx, topGrid, pal, ox, 0);
      this.drawPixelGrid(ctx, baseBowl, pal, ox, 18);
    });
    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('brazier_burn')) {
      this.anims.create({
        key: 'brazier_burn',
        frames: this.anims.generateFrameNumbers('brazier_fire', {
          frames: [0, 1, 2],
        }),
        frameRate: 7,
        repeat: -1,
      });
    }
  }

  private createHeatGlowSheet(): void {
    const size = 128;
    const frameCount = 3;
    const surface = this.createCanvas('heat_glow', size * frameCount, size);
    if (!surface) return;
    const { tex, ctx } = surface;

    const radiiOffsets = [-2, 0, 2];

    for (let f = 0; f < frameCount; f++) {
      const ox = f * size;
      const cx = size / 2;
      const cy = size / 2;
      const dr = radiiOffsets[f];

      const rInner = 20 + dr;
      const rMid = 38 + dr;
      const rOuter = 54 + dr;

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const dx = x - cx;
          const dy = y - cy;
          const distSq = dx * dx + dy * dy;

          if (distSq <= rInner * rInner) {
            // Inner warm golden-amber pixel dither
            const checker = (x + y) % 2 === 0;
            ctx.fillStyle = checker
              ? 'rgba(255, 209, 102, 0.36)'
              : 'rgba(255, 159, 28, 0.34)';
            ctx.fillRect(ox + x, y, 1, 1);
          } else if (distSq <= rMid * rMid) {
            // Mid 50% checkerboard dither (#FF9F1C / #FF5E1A)
            if ((x + y) % 2 === 0) {
              ctx.fillStyle = 'rgba(255, 159, 28, 0.28)';
              ctx.fillRect(ox + x, y, 1, 1);
            } else if ((x + y * 2) % 4 === 1) {
              ctx.fillStyle = 'rgba(255, 94, 26, 0.22)';
              ctx.fillRect(ox + x, y, 1, 1);
            }
          } else if (distSq <= rOuter * rOuter) {
            // Outer 25% sparse pixel dither
            if (x % 2 === 0 && y % 2 === 0) {
              ctx.fillStyle = 'rgba(255, 94, 26, 0.20)';
              ctx.fillRect(ox + x, y, 1, 1);
            }
          }
        }
      }
    }

    this.registerHorizontalFrames(tex, frameCount, size, size);

    if (!this.anims.exists('heat_glow_pulse')) {
      this.anims.create({
        key: 'heat_glow_pulse',
        frames: this.anims.generateFrameNumbers('heat_glow', {
          frames: [0, 1, 2, 1],
        }),
        frameRate: 5,
        repeat: -1,
      });
    }
  }

  private createPineTreeSheet(): void {
    const frameW = 24;
    const frameH = 32;
    const frameCount = 2;
    const surface = this.createCanvas(
      'pine_tree',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629',
      E: '#155E5A', // Deep winter pine
      M: '#1F8A7B', // Mid pine
      B: '#2EC4B6', // Bright pine tip
      S: '#CBE6FF', // Snow cap shade
      W: '#EAF6FF', // Crisp snow cap
      T: '#6E3F1C', // Trunk
      L: '#8D5524', // Trunk highlight
      // Blinking Christmas lights (set 1: 1/2/3/4, set 2: 5/6/7/8)
      1: PALETTE.LIGHT_RED,
      2: PALETTE.LIGHT_GOLD,
      3: PALETTE.LIGHT_CYAN,
      4: PALETTE.LIGHT_GREEN,
    };

    const baseGrid = [
      '...........OO...........',
      '..........OGGO..........',
      '..........OSSO..........',
      '.........OWWWWO.........',
      '........OOWSSWOO........',
      '........OEEBBEEO........',
      '.......OEEEMMEEEO.......',
      '......OOWWWSSWWWOO......',
      '......OWWWWWWWWWWO......',
      '.....OOSSEEMMEESSOO.....',
      '.....OEEEMMMMMMEEEO.....',
      '....OEEEEMMMMMMEEEEO....',
      '...OOWWWWSSSSSSWWWWOO...',
      '...OWWWWWWWWWWWWWWWWO...',
      '..OOSSSEEMMMMMMEESSSOO..',
      '..OEEEEMMMMMMMMMMEEEEO..',
      '.OEEEEEMMMMMMMMMMEEEEEO.',
      '.OOWWWWWSSSSSSSSWWWWWO..',
      'OOWWWWWWWWWWWWWWWWWWWWOO',
      'OSSSEEMMMMMMMMMMMMEESSSO',
      'OEEEMMMMMMMMMMMMMMMMEEEO',
      'OEEEEMMMMMMMMMMMMMMEEEEO',
      'OOOOOOOOOOOOOOOOOOOOOOOO',
      '.........OTLLTO.........',
      '.........OTLLTO.........',
      '.........OTLLTO.........',
      '.........OTLLTO.........',
      '.........OTLLTO.........',
      '.........OOOOOO.........',
      '........................',
      '........................',
      '........................',
    ];

    const lightOffsetsFrame0: Array<{ x: number; y: number; c: string }> = [
      { x: 11, y: 1, c: PALETTE.LIGHT_GOLD },
      { x: 12, y: 1, c: PALETTE.LIGHT_GOLD },
      { x: 9, y: 6, c: PALETTE.LIGHT_RED },
      { x: 14, y: 6, c: PALETTE.LIGHT_CYAN },
      { x: 7, y: 11, c: PALETTE.LIGHT_GREEN },
      { x: 12, y: 11, c: PALETTE.LIGHT_GOLD },
      { x: 16, y: 11, c: PALETTE.LIGHT_RED },
      { x: 5, y: 16, c: PALETTE.LIGHT_CYAN },
      { x: 10, y: 16, c: PALETTE.LIGHT_RED },
      { x: 15, y: 16, c: PALETTE.LIGHT_GOLD },
      { x: 19, y: 16, c: PALETTE.LIGHT_GREEN },
      { x: 4, y: 21, c: PALETTE.LIGHT_GOLD },
      { x: 9, y: 21, c: PALETTE.LIGHT_GREEN },
      { x: 14, y: 21, c: PALETTE.LIGHT_CYAN },
      { x: 19, y: 21, c: PALETTE.LIGHT_RED },
    ];

    const lightOffsetsFrame1: Array<{ x: number; y: number; c: string }> = [
      { x: 11, y: 1, c: '#FFF7D6' },
      { x: 12, y: 1, c: '#FFF7D6' },
      { x: 9, y: 6, c: PALETTE.LIGHT_CYAN },
      { x: 14, y: 6, c: PALETTE.LIGHT_GOLD },
      { x: 7, y: 11, c: PALETTE.LIGHT_RED },
      { x: 12, y: 11, c: PALETTE.LIGHT_CYAN },
      { x: 16, y: 11, c: PALETTE.LIGHT_GREEN },
      { x: 5, y: 16, c: PALETTE.LIGHT_GOLD },
      { x: 10, y: 16, c: PALETTE.LIGHT_GREEN },
      { x: 15, y: 16, c: PALETTE.LIGHT_CYAN },
      { x: 19, y: 16, c: PALETTE.LIGHT_RED },
      { x: 4, y: 21, c: PALETTE.LIGHT_RED },
      { x: 9, y: 21, c: PALETTE.LIGHT_GOLD },
      { x: 14, y: 21, c: PALETTE.LIGHT_RED },
      { x: 19, y: 21, c: PALETTE.LIGHT_CYAN },
    ];

    const drawFrame = (
      idx: number,
      lights: Array<{ x: number; y: number; c: string }>
    ): void => {
      const ox = idx * frameW;
      this.drawPixelGrid(ctx, baseGrid, pal, ox, 0);
      for (const l of lights) {
        ctx.fillStyle = l.c;
        ctx.fillRect(ox + l.x, l.y, 1, 1);
      }
    };

    drawFrame(0, lightOffsetsFrame0);
    drawFrame(1, lightOffsetsFrame1);
    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('pine_blink')) {
      this.anims.create({
        key: 'pine_blink',
        frames: this.anims.generateFrameNumbers('pine_tree', {
          frames: [0, 1],
        }),
        frameRate: 2.2,
        repeat: -1,
      });
    }
  }

  private createGiftTextures(): void {
    const makeGift = (
      key: string,
      boxColor: string,
      shadeColor: string,
      ribbonColor: string
    ): void => {
      const surface = this.createCanvas(key, 14, 14);
      if (!surface) return;
      const { tex, ctx } = surface;

      const pal: PixelPalette = {
        O: '#111629',
        B: boxColor,
        D: shadeColor,
        R: ribbonColor,
        W: '#FFFFFF',
      };

      this.drawPixelGrid(
        ctx,
        [
          '..OOO....OOO..',
          '.ORWRO..ORWRO.',
          '.ORROOOOOORRO.',
          'OOOOOOOOOOOOOO',
          'OBBBBRRRRBBBBO',
          'OBWWBRRRRBBBBO',
          'OOOOOOOOOOOOOO',
          '.OBBBRRRRBBDO.',
          '.OBBBRRRRBBDO.',
          '.ORRRRRRRRRRO.',
          '.OBBBRRRRBBDO.',
          '.ODDDRRRRDDDO.',
          '.OOOOOOOOOOOO.',
          '..............',
        ],
        pal,
        0,
        0
      );
      tex.refresh();
    };

    makeGift(
      'pixel_gift_red',
      PALETTE.HERO_CRIMSON_HEX,
      '#B81436',
      PALETTE.HERO_GOLD_HEX
    );
    makeGift(
      'pixel_gift_cyan',
      PALETTE.ICE_BASE_HEX,
      '#0F597A',
      PALETTE.HERO_GOLD_HEX
    );
  }

  private createFenceTextures(): void {
    const pal: PixelPalette = {
      O: '#111629',
      W: '#8D5524',
      L: '#B0723C',
      D: '#5C3414',
      S: '#EAF6FF',
      C: '#CBE6FF',
    };

    const hSurface = this.createCanvas('pixel_fence_h', 16, 16);
    if (hSurface) {
      this.drawPixelGrid(
        hSurface.ctx,
        [
          '................',
          '................',
          '.OOOO......OOOO.',
          '.OSSO......OSSO.',
          '.OCCO......OCCO.',
          'OLLLLOOOOOOLLLLO',
          'OWWWWOLLLLOWWWWO',
          'ODDDDOOOOOODDDDO',
          '.OWWO......OWWO.',
          'OLLLLOOOOOOLLLLO',
          'OWWWWOWWWWOWWWWO',
          'ODDDDOOOOOODDDDO',
          '.ODDO......ODDO.',
          '.ODDO......ODDO.',
          '.OOOO......OOOO.',
          '................',
        ],
        pal,
        0,
        0
      );
      hSurface.tex.refresh();
    }

    const vSurface = this.createCanvas('pixel_fence_v', 16, 16);
    if (vSurface) {
      this.drawPixelGrid(
        vSurface.ctx,
        [
          '......OOOO......',
          '......OSSO......',
          '......OCCO......',
          '......OLLO......',
          '......OWWO......',
          '......OWWO......',
          '......ODDO......',
          '......OOOO......',
          '......OSSO......',
          '......OCCO......',
          '......OLLO......',
          '......OWWO......',
          '......ODDO......',
          '......ODDO......',
          '......OOOO......',
          '................',
        ],
        pal,
        0,
        0
      );
      vSurface.tex.refresh();
    }
  }

  private createTerrikonSheet(): void {
    const frameW = 64;
    const frameH = 44;
    const frameCount = 2;
    const surface = this.createCanvas(
      'pixel_terrikon',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629',
      S: '#344163', // Dark coal-terrikon slate
      L: '#4D5F8A', // Lit slate slope
      W: '#EAF6FF', // Snow cap bright
      C: '#CBE6FF', // Snow cap mid
      D: '#7EA6D9', // Snow cap dither
      G: PALETTE.HERO_GOLD_HEX,
      Y: '#FFF7D6',
    };

    const drawTerrikon = (ox: number, starBright: boolean): void => {
      // Base pixel silhouette built cleanly with fillRect rows
      // Secondary right peak (center x=44, apex y=14)
      for (let row = 0; row < 26; row++) {
        const y = 14 + row;
        const halfW = Math.floor(row * 0.72) + 1;
        const x0 = 44 - halfW;
        const w = halfW * 2;
        ctx.fillStyle = pal.O;
        ctx.fillRect(ox + x0 - 1, y, w + 2, 1);
        for (let px = 0; px < w; px++) {
          let col = px < halfW ? pal.L : pal.S;
          if (row < 11) {
            col = px < halfW ? pal.W : pal.C;
            if (row >= 8 && (px + row) % 2 === 0) col = pal.D;
          }
          ctx.fillStyle = col;
          ctx.fillRect(ox + x0 + px, y, 1, 1);
        }
      }

      // Main left-center Karaganda Terrikon peak (center x=25, apex y=7)
      for (let row = 0; row < 33; row++) {
        const y = 7 + row;
        const halfW = Math.floor(row * 0.72) + 1;
        const x0 = 25 - halfW;
        const w = halfW * 2;
        ctx.fillStyle = pal.O;
        ctx.fillRect(ox + x0 - 1, y, w + 2, 1);
        for (let px = 0; px < w; px++) {
          let col = px < halfW ? pal.L : pal.S;
          if (row < 14) {
            col = px < halfW ? pal.W : pal.C;
            if (row >= 11 && (px + row) % 2 === 0) col = pal.D;
          }
          ctx.fillStyle = col;
          ctx.fillRect(ox + x0 + px, y, 1, 1);
        }
      }

      // Bottom outline
      ctx.fillStyle = pal.O;
      ctx.fillRect(ox + 1, 40, 62, 1);

      // Summit festive gold star at x=25, y=3..6
      const starColor = starBright ? pal.Y : pal.G;
      ctx.fillStyle = pal.O;
      ctx.fillRect(ox + 23, 2, 5, 5);
      ctx.fillStyle = starColor;
      ctx.fillRect(ox + 25, 2, 1, 5);
      ctx.fillRect(ox + 23, 4, 5, 1);
      if (starBright) {
        ctx.fillStyle = pal.G;
        ctx.fillRect(ox + 24, 3, 3, 3);
      }
    };

    drawTerrikon(0, false);
    drawTerrikon(frameW, true);
    this.registerHorizontalFrames(tex, frameCount, frameW, frameH);

    if (!this.anims.exists('terrikon_star')) {
      this.anims.create({
        key: 'terrikon_star',
        frames: this.anims.generateFrameNumbers('pixel_terrikon', {
          frames: [0, 1],
        }),
        frameRate: 2,
        repeat: -1,
      });
    }
  }

  private createPixelParticlesAndShadow(): void {
    // 3x3 square snow puff particle
    const snow = this.createCanvas('px_snow', 3, 3);
    if (snow) {
      snow.ctx.fillStyle = PALETTE.SNOW_BRIGHT_HEX;
      snow.ctx.fillRect(0, 0, 3, 3);
      snow.ctx.fillStyle = PALETTE.WHITE_HEX;
      snow.ctx.fillRect(1, 1, 1, 1);
      snow.tex.refresh();
    }

    // 3x3 square cyan ice-skate spark
    const ice = this.createCanvas('px_ice', 3, 3);
    if (ice) {
      ice.ctx.fillStyle = PALETTE.ICE_BRIGHT_HEX;
      ice.ctx.fillRect(0, 0, 3, 3);
      ice.ctx.fillStyle = PALETTE.ICE_GLINT_HEX;
      ice.ctx.fillRect(0, 0, 2, 2);
      ice.tex.refresh();
    }

    // 2x2 square warm amber ember
    const ember = this.createCanvas('px_ember', 2, 2);
    if (ember) {
      ember.ctx.fillStyle = PALETTE.HEAT_AMBER_HEX;
      ember.ctx.fillRect(0, 0, 2, 2);
      ember.ctx.fillStyle = PALETTE.HEAT_GOLD_HEX;
      ember.ctx.fillRect(0, 0, 1, 1);
      ember.tex.refresh();
    }

    // 1x1 & 2x2 falling pixel snowflakes
    const flake1 = this.createCanvas('px_flake_1', 1, 1);
    if (flake1) {
      flake1.ctx.fillStyle = PALETTE.SNOW_BRIGHT_HEX;
      flake1.ctx.fillRect(0, 0, 1, 1);
      flake1.tex.refresh();
    }

    const flake2 = this.createCanvas('px_flake_2', 2, 2);
    if (flake2) {
      flake2.ctx.fillStyle = PALETTE.DEEP_SNOW_HEX;
      flake2.ctx.fillRect(0, 0, 2, 2);
      flake2.ctx.fillStyle = PALETTE.WHITE_HEX;
      flake2.ctx.fillRect(0, 0, 1, 1);
      flake2.tex.refresh();
    }

    // 14x5 stepped pixel ground shadow
    const shadow = this.createCanvas('px_shadow', 14, 5);
    if (shadow) {
      shadow.ctx.fillStyle = 'rgba(13, 18, 36, 0.52)';
      shadow.ctx.fillRect(3, 0, 8, 1);
      shadow.ctx.fillRect(1, 1, 12, 3);
      shadow.ctx.fillRect(3, 4, 8, 1);
      shadow.tex.refresh();
    }

    // 28x8 large boss pixel ground shadow
    const shadowLg = this.createCanvas('px_shadow_lg', 28, 8);
    if (shadowLg) {
      shadowLg.ctx.fillStyle = 'rgba(13, 18, 36, 0.56)';
      shadowLg.ctx.fillRect(6, 0, 16, 1);
      shadowLg.ctx.fillRect(3, 1, 22, 1);
      shadowLg.ctx.fillRect(1, 2, 26, 4);
      shadowLg.ctx.fillRect(3, 6, 22, 1);
      shadowLg.ctx.fillRect(6, 7, 16, 1);
      shadowLg.tex.refresh();
    }

    // 3x3 gold impact spark
    const gold = this.createCanvas('px_gold', 3, 3);
    if (gold) {
      gold.ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
      gold.ctx.fillRect(0, 0, 3, 3);
      gold.ctx.fillStyle = PALETTE.WHITE_HEX;
      gold.ctx.fillRect(1, 1, 1, 1);
      gold.tex.refresh();
    }

    // 2x2 steam puff
    const steam = this.createCanvas('px_steam', 2, 2);
    if (steam) {
      steam.ctx.fillStyle = '#D8ECFC';
      steam.ctx.fillRect(0, 0, 2, 2);
      steam.ctx.fillStyle = PALETTE.WHITE_HEX;
      steam.ctx.fillRect(0, 0, 1, 1);
      steam.tex.refresh();
    }

    // 2x2 purple hit spark
    const purple = this.createCanvas('px_purple', 2, 2);
    if (purple) {
      purple.ctx.fillStyle = PALETTE.MOUSE_PURPLE_HEX;
      purple.ctx.fillRect(0, 0, 2, 2);
      purple.ctx.fillStyle = '#FF8FAB';
      purple.ctx.fillRect(0, 0, 1, 1);
      purple.tex.refresh();
    }
  }
}
