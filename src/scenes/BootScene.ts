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
    const frameW = 20;
    const frameH = 24;
    const frameCount = 5;
    const surface = this.createCanvas(
      'nutcracker_sheet',
      frameW * frameCount,
      frameH
    );
    if (!surface) return;
    const { tex, ctx } = surface;

    const pal: PixelPalette = {
      O: '#111629', // 1px crisp dark outline
      W: '#FFFFFF', // Plume, mustache, white cross-belt
      G: PALETTE.HERO_GOLD_HEX, // Gold trim/epaulets/buckle
      R: PALETTE.HERO_CRIMSON_HEX, // Crimson coat
      D: '#B81436', // Darker crimson shade
      H: '#242A48', // Shako hat navy-charcoal
      F: '#FFD6B0', // Wooden toy face
      P: '#FF6B8B', // Rosy cheeks
      C: PALETTE.HERO_SCARF_HEX, // Bright cyan scarf
      T: '#15B2CC', // Cyan scarf shade
      B: '#1B223C', // Boots
    };

    const frames: readonly string[][] = [
      // Frame 0: Idle A
      [
        '.......OOOOOO.......',
        '......OWWWWWWO......',
        '......OWWWWWWO......',
        '.....OOHHHHHHOO.....',
        '.....OHRRRRRRHO.....',
        '.....OHHHGGHHHO.....',
        '.....OHHHHHHHHO.....',
        '....OOGGGGGGGGOO....',
        '.....OFFFFFFFFO.....',
        '.....OFOWFFWOFO.....',
        '.....OPFFFFFFPO.....',
        '....OOWWWWWWWWOO....',
        '...OOCCCCCCCCCCOO...',
        '..OOTCRRRRRRRRCGO...',
        '..OGRRWWRRRRWWRRGO..',
        '..ORRRRWWRRRRWWRRO..',
        '..OWORRRRRRRRRROWO..',
        '....OGGGGGGGGGGO....',
        '....ORRRRGGDDDDO....',
        '....OWWWWOOWWWWO....',
        '....OGGGGOOGGGGO....',
        '....OBBBBOOBBBBO....',
        '....OOOOOO.OOOOOO...',
        '....................',
      ],
      // Frame 1: Idle B (1px breath & scarf tip twitch)
      [
        '....................',
        '.......OOOOOO.......',
        '......OWWWWWWO......',
        '......OWWWWWWO......',
        '.....OOHHHHHHOO.....',
        '.....OHRRRRRRHO.....',
        '.....OHHHGGHHHO.....',
        '.....OHHHHHHHHO.....',
        '....OOGGGGGGGGOO....',
        '.....OFFFFFFFFO.....',
        '.....OFOWFFWOFO.....',
        '.....OPFFFFFFPO.....',
        '....OOWWWWWWWWOO....',
        '..OOOCCCCCCCCCCOO...',
        '.OOTCCRRRRRRRRCGO...',
        '..OGRRWWRRRRWWRRGO..',
        '..ORRRRWWRRRRWWRRO..',
        '..OWORRRRRRRRRROWO..',
        '....OGGGGGGGGGGO....',
        '....ORRRRGGDDDDO....',
        '....OWWWWOOWWWWO....',
        '....OGGGGOOGGGGO....',
        '....OBBBBOOBBBBO....',
        '....OOOOOO.OOOOOO...',
      ],
      // Frame 2: Walk Step L (left boot forward, 1px lift, scarf streaming)
      [
        '....................',
        '.......OOOOOO.......',
        '......OWWWWWWO......',
        '......OWWWWWWO......',
        '.....OOHHHHHHOO.....',
        '.....OHRRRRRRHO.....',
        '.....OHHHGGHHHO.....',
        '.....OHHHHHHHHO.....',
        '....OOGGGGGGGGOO....',
        '.....OFFFFFFFFO.....',
        '.....OFOWFFWOFO.....',
        '.....OPFFFFFFPO.....',
        '.OOOOOWWWWWWWWOO....',
        'OOTTTCCCCCCCCCCOO...',
        '.OOOGCRRRRRRRRCGO...',
        '..OGRRWWRRRRWWRRGO..',
        '..ORRRRWWRRRRWWRRO..',
        '...WORRRRRRRRRROWO..',
        '....OGGGGGGGGGGO....',
        '....ORRRRGGDDDDO....',
        '...OWWWWO..OWWWWO...',
        '...OGGGGO..OGGGGO...',
        '..OBBBBOO...OBBBBO..',
        '..OOOOOO.....OOOOO..',
      ],
      // Frame 3: Walk Passing Stride
      [
        '.......OOOOOO.......',
        '......OWWWWWWO......',
        '......OWWWWWWO......',
        '.....OOHHHHHHOO.....',
        '.....OHRRRRRRHO.....',
        '.....OHHHGGHHHO.....',
        '.....OHHHHHHHHO.....',
        '....OOGGGGGGGGOO....',
        '.....OFFFFFFFFO.....',
        '.....OFOWFFWOFO.....',
        '.....OPFFFFFFPO.....',
        '....OOWWWWWWWWOO....',
        '..OOOCCCCCCCCCCOO...',
        '.OOTCCRRRRRRRRCGO...',
        '..OGRRWWRRRRWWRRGO..',
        '..ORRRRWWRRRRWWRRO..',
        '..OWORRRRRRRRRROWO..',
        '....OGGGGGGGGGGO....',
        '....ORRRRGGDDDDO....',
        '.....OWWWOOWWWWO....',
        '.....OGGGOOGGGGO....',
        '.....OBBBOOBBBBO....',
        '.....OOOOOOOOOOO....',
        '....................',
      ],
      // Frame 4: Walk Step R (right boot forward, left back, scarf waving)
      [
        '....................',
        '.......OOOOOO.......',
        '......OWWWWWWO......',
        '......OWWWWWWO......',
        '.....OOHHHHHHOO.....',
        '.....OHRRRRRRHO.....',
        '.....OHHHGGHHHO.....',
        '.....OHHHHHHHHO.....',
        '....OOGGGGGGGGOO....',
        '.....OFFFFFFFFO.....',
        '.....OFOWFFWOFO.....',
        '.....OPFFFFFFPO.....',
        '..OOOOWWWWWWWWOO....',
        '.OOTCCCCCCCCCCCOO...',
        '..OOGCRRRRRRRRCGO...',
        '..OGRRWWRRRRWWRRGO..',
        '..ORRRRWWRRRRWWRRO..',
        '..OWORRRRRRRRRROW...',
        '....OGGGGGGGGGGO....',
        '....ORRRRGGDDDDO....',
        '....OWWWWO..OWWWWO..',
        '....OGGGGO..OGGGGO..',
        '...OBBBBO....OBBBBO.',
        '...OOOOO......OOOOO.',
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
        frameRate: 7,
        repeat: -1,
      });
    }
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
  }
}
