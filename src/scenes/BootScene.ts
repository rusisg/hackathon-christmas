import Phaser from 'phaser';
import { PALETTE } from '../constants';

/**
 * Generates all crisp Toybox Diorama vector/canvas textures procedurally at startup.
 * Zero external image/CDN requests — 100% offline, instant load, crisp bold #1E1B2E outlines.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public create(): void {
    this.createNutcrackerTexture();
    this.createFrostParticleTexture();
    this.createSnowParticleTexture();
    this.createEmberParticleTexture();
    this.createHearthPropTexture();
    this.createPineTreeTexture();
    this.createGiftBoxTexture();
    this.createTerrikonTexture();

    this.scene.start('GameScene');
  }

  private createHiDpiCanvas(
    key: string,
    logicalW: number,
    logicalH: number
  ): { tex: Phaser.Textures.CanvasTexture; ctx: CanvasRenderingContext2D } | null {
    if (this.textures.exists(key)) return null;
    const dpr = 2;
    const tex = this.textures.createCanvas(key, logicalW * dpr, logicalH * dpr);
    if (!tex) return null;
    const ctx = tex.context;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, logicalW, logicalH);
    return { tex, ctx };
  }

  private createNutcrackerTexture(): void {
    const width = 96;
    const height = 112;
    const surface = this.createHiDpiCanvas('nutcracker', width, height);
    if (!surface) return;

    const { tex, ctx } = surface;
    const cx = width / 2;
    const outline = PALETTE.OUTLINE_HEX;

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawRoundRect = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ): void => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.closePath();
    };

    // 1. Crimson coat-tails behind waist
    ctx.fillStyle = '#D81B43';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 20, 74);
    ctx.lineTo(cx + 20, 74);
    ctx.lineTo(cx + 25, 91);
    ctx.lineTo(cx - 25, 91);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Soldier Boots (left & right)
    const drawBoot = (bx: number): void => {
      drawRoundRect(bx - 8, 86, 16, 17, 6);
      ctx.fillStyle = outline;
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Gold boot cuff
      drawRoundRect(bx - 8, 85, 16, 5, 2.5);
      ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };
    drawBoot(cx - 11);
    drawBoot(cx + 11);

    // 3. Crisp white trousers
    drawRoundRect(cx - 17, 77, 14, 11, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    drawRoundRect(cx + 3, 77, 14, 11, 4);
    ctx.fill();
    ctx.stroke();

    // 4. Arms (Crimson sleeves + white cuffs + dark mittens)
    const drawArm = (side: -1 | 1): void => {
      ctx.save();
      ctx.translate(cx + side * 23, 60);
      ctx.rotate(side * 0.14);

      // Sleeve
      drawRoundRect(-6, -4, 12, 22, 6);
      ctx.fillStyle = PALETTE.HERO_CRIMSON_HEX;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.2;
      ctx.fill();
      ctx.stroke();

      // Gold cuff band
      drawRoundRect(-6, 12, 12, 4.5, 2);
      ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Mitten
      ctx.beginPath();
      ctx.arc(0, 20, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.stroke();

      ctx.restore();
    };
    drawArm(-1);
    drawArm(1);

    // 5. Soldier Coat Torso (#FF2E54)
    ctx.beginPath();
    ctx.moveTo(cx - 19, 53);
    ctx.lineTo(cx + 19, 53);
    ctx.lineTo(cx + 21, 81);
    ctx.quadraticCurveTo(cx, 84, cx - 21, 81);
    ctx.closePath();
    ctx.fillStyle = PALETTE.HERO_CRIMSON_HEX;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.fill();
    ctx.stroke();

    // Subtle coat highlight on left side
    ctx.beginPath();
    ctx.moveTo(cx - 15, 56);
    ctx.lineTo(cx - 7, 56);
    ctx.lineTo(cx - 9, 77);
    ctx.lineTo(cx - 16, 77);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fill();

    // Crisp White Cross-Belts
    ctx.strokeStyle = outline;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(cx - 14, 55);
    ctx.lineTo(cx + 14, 76);
    ctx.moveTo(cx + 14, 55);
    ctx.lineTo(cx - 14, 76);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx - 14, 55);
    ctx.lineTo(cx + 14, 76);
    ctx.moveTo(cx + 14, 55);
    ctx.lineTo(cx - 14, 76);
    ctx.stroke();

    // Dark Waist Belt + Bright Gold Buckle (#FFD166)
    drawRoundRect(cx - 20, 73, 40, 6.5, 3);
    ctx.fillStyle = outline;
    ctx.fill();

    drawRoundRect(cx - 6.5, 71.5, 13, 9.5, 3);
    ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    ctx.fill();
    ctx.stroke();

    // 6. Gold Epaulets on Shoulders (#FFD166)
    const drawEpaulet = (ex: number): void => {
      drawRoundRect(ex - 9.5, 50, 19, 8.5, 4.2);
      ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.fill();
      ctx.stroke();
    };
    drawEpaulet(cx - 19);
    drawEpaulet(cx + 19);

    // 7. Toy Wooden Head
    drawRoundRect(cx - 16.5, 34, 33, 23, 10);
    ctx.fillStyle = '#FFE3C8';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.4;
    ctx.fill();
    ctx.stroke();

    // Rosy Toybox Cheeks
    ctx.fillStyle = '#FF5C7C';
    ctx.beginPath();
    ctx.arc(cx - 10.5, 48.5, 3.6, 0, Math.PI * 2);
    ctx.arc(cx + 10.5, 48.5, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Expressive Eyes + White Sparkles
    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.arc(cx - 6.8, 44, 2.7, 0, Math.PI * 2);
    ctx.arc(cx + 6.8, 44, 2.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 7.5, 43.2, 1.0, 0, Math.PI * 2);
    ctx.arc(cx + 6.1, 43.2, 1.0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp White Eyebrows
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(cx - 11, 39.8);
    ctx.lineTo(cx - 3.5, 40.5);
    ctx.moveTo(cx + 11, 39.8);
    ctx.lineTo(cx + 3.5, 40.5);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 11, 39.8);
    ctx.lineTo(cx - 3.5, 40.5);
    ctx.moveTo(cx + 11, 39.8);
    ctx.lineTo(cx + 3.5, 40.5);
    ctx.stroke();

    // Iconic White Handlebar Mustache + Goatee
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;

    // Goatee beard tab
    drawRoundRect(cx - 4.2, 51.5, 8.4, 8, 3);
    ctx.fill();
    ctx.stroke();

    // Mustache wings
    ctx.beginPath();
    ctx.moveTo(cx, 50);
    ctx.quadraticCurveTo(cx - 9, 47, cx - 15.5, 52.5);
    ctx.quadraticCurveTo(cx - 9, 55.5, cx, 52.8);
    ctx.quadraticCurveTo(cx + 9, 55.5, cx + 15.5, 52.5);
    ctx.quadraticCurveTo(cx + 9, 47, cx, 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 8. Tall Nutcracker Shako Hat
    ctx.beginPath();
    ctx.moveTo(cx - 20, 16);
    ctx.lineTo(cx + 20, 16);
    ctx.lineTo(cx + 17.5, 36);
    ctx.lineTo(cx - 17.5, 36);
    ctx.closePath();
    ctx.fillStyle = '#26223B';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.fill();
    ctx.stroke();

    // Crimson Crown Band on Hat
    ctx.beginPath();
    ctx.moveTo(cx - 19.5, 17);
    ctx.lineTo(cx + 19.5, 17);
    ctx.lineTo(cx + 19, 23);
    ctx.lineTo(cx - 19, 23);
    ctx.closePath();
    ctx.fillStyle = PALETTE.HERO_CRIMSON_HEX;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Gold Hat Brim / Visor (#FFD166)
    ctx.beginPath();
    ctx.moveTo(cx - 19, 34.5);
    ctx.quadraticCurveTo(cx, 39.5, cx + 19, 34.5);
    ctx.quadraticCurveTo(cx, 32, cx - 19, 34.5);
    ctx.closePath();
    ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    // Gold Diamond Crest on Shako
    ctx.beginPath();
    ctx.moveTo(cx, 22);
    ctx.lineTo(cx + 5.5, 28);
    ctx.lineTo(cx, 33.5);
    ctx.lineTo(cx - 5.5, 28);
    ctx.closePath();
    ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
    ctx.lineWidth = 2.4;
    ctx.fill();
    ctx.stroke();

    // Fluffy White & Gold Plume on top of Shako
    ctx.beginPath();
    ctx.arc(cx, 11.5, 6.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, 15.5, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
    ctx.lineWidth = 2.4;
    ctx.fill();
    ctx.stroke();

    tex.refresh();
  }

  private createFrostParticleTexture(): void {
    const key = 'particle_frost';
    if (this.textures.exists(key)) return;

    const size = 24;
    const tex = this.textures.createCanvas(key, size, size);
    if (!tex) return;

    const ctx = tex.context;
    const c = size / 2;

    // Soft cyan glow
    const grad = ctx.createRadialGradient(c, c, 1, c, c, c);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.45, 'rgba(56, 232, 255, 0.92)');
    grad.addColorStop(1, 'rgba(56, 232, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Crisp 4-point ice sparkle star
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(c, 2);
    ctx.quadraticCurveTo(c + 2, c - 2, size - 2, c);
    ctx.quadraticCurveTo(c + 2, c + 2, c, size - 2);
    ctx.quadraticCurveTo(c - 2, c + 2, 2, c);
    ctx.quadraticCurveTo(c - 2, c - 2, c, 2);
    ctx.closePath();
    ctx.fill();

    tex.refresh();
  }

  private createSnowParticleTexture(): void {
    const key = 'particle_snow';
    if (this.textures.exists(key)) return;

    const size = 20;
    const tex = this.textures.createCanvas(key, size, size);
    if (!tex) return;

    const ctx = tex.context;
    const c = size / 2;

    ctx.beginPath();
    ctx.arc(c, c, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.DEEP_SNOW_HEX;
    ctx.stroke();

    tex.refresh();
  }

  private createEmberParticleTexture(): void {
    const key = 'particle_ember';
    if (this.textures.exists(key)) return;

    const size = 20;
    const tex = this.textures.createCanvas(key, size, size);
    if (!tex) return;

    const ctx = tex.context;
    const c = size / 2;

    const grad = ctx.createRadialGradient(c, c, 1, c, c, c - 1);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.35, PALETTE.HERO_GOLD_HEX);
    grad.addColorStop(0.7, PALETTE.HEAT_HEX);
    grad.addColorStop(1, 'rgba(255, 159, 28, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c, c, c - 1, 0, Math.PI * 2);
    ctx.fill();

    tex.refresh();
  }

  private createHearthPropTexture(): void {
    const size = 96;
    const surface = this.createHiDpiCanvas('prop_hearth', size, size);
    if (!surface) return;

    const { tex, ctx } = surface;
    const c = size / 2;
    const outline = PALETTE.OUTLINE_HEX;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Ornate Golden-Trimmed Stone Hearth Brazier Base
    ctx.beginPath();
    ctx.arc(c, c + 6, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#5C677D';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.fill();
    ctx.stroke();

    // Inner Gold Ring
    ctx.beginPath();
    ctx.arc(c, c + 6, 20, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
    ctx.lineWidth = 2.8;
    ctx.fill();
    ctx.stroke();

    // Dark Ember Bowl
    ctx.beginPath();
    ctx.arc(c, c + 6, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#3B2322';
    ctx.fill();

    // Crossed Cozy Logs
    ctx.save();
    ctx.translate(c, c + 7);
    for (const angle of [-0.45, 0.45]) {
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.roundRect(-14, -4, 28, 8, 4);
      ctx.fillStyle = '#8D5524';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.5;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Festive Giant Candle / Flame Core
    // Outer Orange Flame (#FF9F1C)
    ctx.beginPath();
    ctx.moveTo(c, 16);
    ctx.bezierCurveTo(c + 20, 34, c + 17, 58, c, 60);
    ctx.bezierCurveTo(c - 17, 58, c - 20, 34, c, 16);
    ctx.closePath();
    ctx.fillStyle = PALETTE.HEAT_HEX;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.fill();
    ctx.stroke();

    // Mid Bright Gold Flame (#FFD166)
    ctx.beginPath();
    ctx.moveTo(c, 26);
    ctx.bezierCurveTo(c + 12, 38, c + 10, 55, c, 57);
    ctx.bezierCurveTo(c - 10, 55, c - 12, 38, c, 26);
    ctx.closePath();
    ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
    ctx.fill();

    // Hot White Core
    ctx.beginPath();
    ctx.moveTo(c, 36);
    ctx.bezierCurveTo(c + 6, 44, c + 5, 53, c, 54);
    ctx.bezierCurveTo(c - 5, 53, c - 6, 44, c, 36);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    tex.refresh();
  }

  private createPineTreeTexture(): void {
    const w = 88;
    const h = 104;
    const surface = this.createHiDpiCanvas('prop_pine', w, h);
    if (!surface) return;

    const { tex, ctx } = surface;
    const cx = w / 2;
    const outline = PALETTE.OUTLINE_HEX;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Ground shadow
    ctx.beginPath();
    ctx.ellipse(cx, 93, 26, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(30, 27, 46, 0.16)';
    ctx.fill();

    // Trunk
    ctx.beginPath();
    ctx.roundRect(cx - 7, 76, 14, 17, 4);
    ctx.fillStyle = '#8D5524';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.fill();
    ctx.stroke();

    // Three bouncy pine tiers with snow caps
    const tiers = [
      { topY: 42, botY: 80, halfW: 33 },
      { topY: 24, botY: 59, halfW: 27 },
      { topY: 8, botY: 39, halfW: 20 },
    ];

    for (const tier of tiers) {
      ctx.beginPath();
      ctx.moveTo(cx, tier.topY);
      ctx.quadraticCurveTo(
        cx + tier.halfW * 0.65,
        (tier.topY + tier.botY) * 0.52,
        cx + tier.halfW,
        tier.botY
      );
      ctx.quadraticCurveTo(cx, tier.botY + 6, cx - tier.halfW, tier.botY);
      ctx.quadraticCurveTo(
        cx - tier.halfW * 0.65,
        (tier.topY + tier.botY) * 0.52,
        cx,
        tier.topY
      );
      ctx.closePath();
      ctx.fillStyle = '#2EC4B6';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.4;
      ctx.fill();
      ctx.stroke();

      // Snow cap on tier tip
      const snowBot = tier.topY + (tier.botY - tier.topY) * 0.44;
      const snowW = tier.halfW * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx, tier.topY + 2);
      ctx.lineTo(cx + snowW, snowBot);
      ctx.quadraticCurveTo(cx, snowBot + 4, cx - snowW, snowBot);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }

    // Festive Crimson & Gold Ornaments
    const ornaments = [
      { x: cx - 12, y: 66, color: PALETTE.HERO_CRIMSON_HEX },
      { x: cx + 14, y: 69, color: PALETTE.HERO_GOLD_HEX },
      { x: cx + 9, y: 48, color: PALETTE.HERO_CRIMSON_HEX },
      { x: cx - 8, y: 31, color: PALETTE.HERO_GOLD_HEX },
    ];
    for (const orn of ornaments) {
      ctx.beginPath();
      ctx.arc(orn.x, orn.y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = orn.color;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
      ctx.fill();
      ctx.stroke();
    }

    tex.refresh();
  }

  private createGiftBoxTexture(): void {
    const size = 56;
    const surface = this.createHiDpiCanvas('prop_gift', size, size);
    if (!surface) return;

    const { tex, ctx } = surface;
    const c = size / 2;
    const outline = PALETTE.OUTLINE_HEX;
    ctx.lineJoin = 'round';

    // Shadow
    ctx.beginPath();
    ctx.ellipse(c, 48, 20, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(30, 27, 46, 0.16)';
    ctx.fill();

    // Box Body (#FF2E54)
    ctx.beginPath();
    ctx.roundRect(11, 18, 34, 29, 6);
    ctx.fillStyle = PALETTE.HERO_CRIMSON_HEX;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.fill();
    ctx.stroke();

    // Gold Vertical & Horizontal Ribbons (#FFD166)
    ctx.beginPath();
    ctx.rect(c - 4.5, 18, 9, 29);
    ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.rect(11, 28, 34, 8);
    ctx.fill();
    ctx.stroke();

    // Lid
    ctx.beginPath();
    ctx.roundRect(9, 14, 38, 8, 4);
    ctx.fillStyle = PALETTE.HERO_CRIMSON_HEX;
    ctx.fill();
    ctx.stroke();

    // Gold Bow Loops
    ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
    ctx.beginPath();
    ctx.ellipse(c - 7, 11, 7, 4.5, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(c + 7, 11, 7, 4.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    tex.refresh();
  }

  private createTerrikonTexture(): void {
    const w = 176;
    const h = 116;
    const surface = this.createHiDpiCanvas('prop_terrikon', w, h);
    if (!surface) return;

    const { tex, ctx } = surface;
    const outline = PALETTE.OUTLINE_HEX;
    ctx.lineJoin = 'round';

    // Snow-covered Karaganda Terrikon twin-cone landmark!
    // Secondary cone (right)
    ctx.beginPath();
    ctx.moveTo(118, 34);
    ctx.lineTo(164, 98);
    ctx.quadraticCurveTo(118, 106, 74, 98);
    ctx.closePath();
    ctx.fillStyle = '#73829C';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.4;
    ctx.fill();
    ctx.stroke();

    // Snow cap on right cone
    ctx.beginPath();
    ctx.moveTo(118, 36);
    ctx.lineTo(143, 71);
    ctx.quadraticCurveTo(128, 76, 118, 69);
    ctx.quadraticCurveTo(106, 75, 95, 69);
    ctx.closePath();
    ctx.fillStyle = PALETTE.DEEP_SNOW_HEX;
    ctx.fill();

    // Main conical Terrikon (left-center)
    ctx.beginPath();
    ctx.moveTo(74, 18);
    ctx.lineTo(132, 100);
    ctx.quadraticCurveTo(74, 110, 14, 100);
    ctx.closePath();
    ctx.fillStyle = '#5C677D';
    ctx.fill();
    ctx.stroke();

    // Crisp Snow Blanket on Main Terrikon
    ctx.beginPath();
    ctx.moveTo(74, 20);
    ctx.lineTo(108, 68);
    ctx.quadraticCurveTo(92, 75, 76, 67);
    ctx.quadraticCurveTo(58, 76, 40, 68);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Festive Golden Star on Terrikon Peak
    ctx.beginPath();
    ctx.arc(74, 14, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.HERO_GOLD_HEX;
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();

    tex.refresh();
  }
}
