interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  phase: number;
  spin: number;
  gravity: number;
  respawn: boolean;
}

const CONFETTI_COLORS = [
  '#FFD166',
  '#FF2E54',
  '#38E8FF',
  '#4ADE80',
  '#FFFFFF',
] as const;

const CONFETTI_SIZES: ReadonlyArray<readonly [number, number]> = [
  [4, 4],
  [6, 4],
  [4, 6],
  [8, 4],
];

/**
 * Dedicated full-screen 16-bit Pixel Confetti canvas overlay.
 * Runs via requestAnimationFrame independently of Phaser so confetti flutters
 * smoothly while the 3-Card Level-Up modal pauses gameplay, plus bursts fireworks on Victory.
 */
export class ConfettiEffect {
  private readonly canvas: HTMLCanvasElement | null;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly pieces: ConfettiPiece[] = [];

  private rafId: number | null = null;
  private lastTimeMs = 0;
  private continuous = false;
  private width = 0;
  private height = 0;

  constructor(canvasId = 'confetti-canvas') {
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.syncSize();
    window.addEventListener('resize', () => this.syncSize());
  }

  private syncSize(): void {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    if (this.canvas) {
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }
  }

  private makeFallingPiece(randomY: boolean): ConfettiPiece {
    const size =
      CONFETTI_SIZES[Math.floor(Math.random() * CONFETTI_SIZES.length)];
    return {
      x: Math.random() * Math.max(1, this.width),
      y: randomY ? Math.random() * this.height * 0.9 - 20 : -12 - Math.random() * 40,
      vx: (Math.random() - 0.5) * 65,
      vy: 95 + Math.random() * 115,
      w: size[0],
      h: size[1],
      color:
        CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      phase: Math.random() * Math.PI * 2,
      spin: 5 + Math.random() * 8,
      gravity: 0,
      respawn: true,
    };
  }

  private spawnFireworkBurst(originX: number, originY: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const size =
        CONFETTI_SIZES[Math.floor(Math.random() * CONFETTI_SIZES.length)];
      const angle = -Math.PI * (0.1 + Math.random() * 0.8);
      const speed = 170 + Math.random() * 260;
      this.pieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 60,
        vy: Math.sin(angle) * speed - 40,
        w: size[0],
        h: size[1],
        color:
          CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        phase: Math.random() * Math.PI * 2,
        spin: 8 + Math.random() * 10,
        gravity: 360,
        respawn: false,
      });
    }
  }

  public startContinuous(): void {
    this.syncSize();
    this.continuous = true;
    this.pieces.length = 0;

    for (let i = 0; i < 115; i++) {
      this.pieces.push(this.makeFallingPiece(true));
    }
    this.canvas?.classList.add('visible');
    this.ensureLoop();
  }

  public burstFireworks(): void {
    this.startContinuous();
    const w = Math.max(320, this.width);
    const h = Math.max(240, this.height);

    this.spawnFireworkBurst(w * 0.5, h * 0.62, 42);
    window.setTimeout(() => {
      if (!this.continuous) return;
      this.spawnFireworkBurst(w * 0.24, h * 0.55, 34);
    }, 180);
    window.setTimeout(() => {
      if (!this.continuous) return;
      this.spawnFireworkBurst(w * 0.76, h * 0.55, 34);
    }, 340);
  }

  public stop(): void {
    this.continuous = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.pieces.length = 0;
    this.canvas?.classList.remove('visible');
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  private ensureLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimeMs = performance.now();
    const tick = (nowMs: number): void => {
      const dt = Math.min((nowMs - this.lastTimeMs) / 1000, 0.05);
      this.lastTimeMs = nowMs;
      this.stepAndRender(dt);

      if (this.continuous || this.pieces.length > 0) {
        this.rafId = window.requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private stepAndRender(dt: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.pieces.length - 1; i >= 0; i--) {
      const p = this.pieces[i];
      p.phase += p.spin * dt;
      p.vy += p.gravity * dt;

      const sway = p.respawn ? Math.sin(p.phase * 0.65) * 32 : 0;
      p.x += (p.vx + sway) * dt;
      p.y += p.vy * dt;

      if (p.y > this.height + 16) {
        if (p.respawn && this.continuous) {
          const fresh = this.makeFallingPiece(false);
          this.pieces[i] = fresh;
        } else {
          this.pieces.splice(i, 1);
          continue;
        }
      }

      if (p.x < -16) p.x = this.width + 8;
      else if (p.x > this.width + 16) p.x = -8;

      const tumbleH = Math.max(2, Math.round(p.h * Math.abs(Math.cos(p.phase))));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, tumbleH);
    }
  }
}
