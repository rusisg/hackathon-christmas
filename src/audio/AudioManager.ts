/**
 * Procedural Web Audio API synthesizer for bouncy 16-bit Toybox SFX
 * + lightweight Tchaikovsky-inspired Nutcracker March chiptune loop.
 * Enforces per-sound polyphony cooldowns (65ms+) so crowd hits never spike CPU/audio.
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmPlaying = false;
  private bgmIntervalId: number | null = null;
  private bgmStep = 0;

  private readonly lastPlayedAt = new Map<string, number>();

  // Cheerful 16-bit Nutcracker March inspired 32-step eighth-note loop (Hz, 0 = rest)
  private readonly leadNotes: readonly number[] = [
    392.0, 0, 392.0, 392.0, 493.88, 0, 392.0, 0,
    587.33, 523.25, 493.88, 440.0, 392.0, 0, 293.66, 0,
    329.63, 0, 392.0, 0, 440.0, 493.88, 523.25, 0,
    587.33, 0, 659.25, 0, 587.33, 493.88, 440.0, 0,
  ];

  private readonly bassNotes: readonly number[] = [
    196.0, 0, 146.83, 0, 196.0, 0, 146.83, 0,
    196.0, 0, 164.81, 0, 196.0, 0, 146.83, 0,
    130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0,
    146.83, 0, 130.81, 0, 146.83, 0, 146.83, 0,
  ];

  constructor() {
    const unlock = (): void => {
      this.ensureContext();
    };
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('pointerdown', unlock, { passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private canPlay(key: string, cooldownMs = 65): boolean {
    if (this.muted) return false;
    const now = performance.now();
    const prev = this.lastPlayedAt.get(key) ?? -Infinity;
    if (now - prev < cooldownMs) return false;
    this.lastPlayedAt.set(key, now);
    return true;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.clearBgmTimer();
    } else if (this.bgmPlaying) {
      this.startBgmTimer();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public startBgm(): void {
    this.bgmPlaying = true;
    this.ensureContext();
    if (!this.muted) {
      this.startBgmTimer();
    }
  }

  public stopBgm(): void {
    this.bgmPlaying = false;
    this.clearBgmTimer();
  }

  private startBgmTimer(): void {
    if (this.bgmIntervalId !== null) return;
    this.bgmIntervalId = window.setInterval(() => {
      if (!this.bgmPlaying || this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const idx = this.bgmStep % this.leadNotes.length;
      const lead = this.leadNotes[idx];
      const bass = this.bassNotes[idx];
      this.bgmStep = (this.bgmStep + 1) % this.leadNotes.length;

      if (lead > 0) {
        this.playTone('square', lead, lead, 0.11, 0.022);
      }
      if (bass > 0) {
        this.playTone('triangle', bass, bass, 0.12, 0.032);
      }
    }, 155);
  }

  private clearBgmTimer(): void {
    if (this.bgmIntervalId !== null) {
      window.clearInterval(this.bgmIntervalId);
      this.bgmIntervalId = null;
    }
  }

  private playTone(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    peakGain: number,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, startFreq), t);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(30, endFreq),
        t + duration
      );
    }

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(peakGain, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }

  /** Crisp icy shimmer when entering a cyan ice patch */
  public playIceWhoosh(): void {
    if (!this.canPlay('ice_whoosh', 280)) return;
    this.playTone('triangle', 520, 1040, 0.15, 0.055);
  }

  /** Icy crystalline ring for Turbo Ski-Blades shockwave */
  public playFrostShockwave(): void {
    if (!this.canPlay('frost_shockwave', 65)) return;
    this.playTone('triangle', 880, 1480, 0.18, 0.055);
    this.playTone('sine', 1320, 660, 0.2, 0.04, 0.03);
  }

  /** Sweeping steppe blizzard + gold chime for Karaganda Buran */
  public playBuranBlizzard(): void {
    if (!this.canPlay('buran_blizzard', 65)) return;
    this.playTone('sawtooth', 420, 960, 0.24, 0.055, 0);
    this.playTone('triangle', 784, 1568, 0.26, 0.06, 0.05);
    this.playTone('sine', 1174.66, 1174.66, 0.22, 0.05, 0.12);
  }

  /** Warm rising chime for Hot Tea & Baursak */
  public playBaursakSurge(): void {
    const notes = [523.25, 659.25, 880, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone('triangle', f, f, 0.13, 0.06, idx * 0.045);
    });
  }

  /** Pentatonic Kazakh Dombra kuy-inspired pluck arpeggio */
  public playDombraKuy(): void {
    if (!this.canPlay('dombra_kuy', 65)) return;
    const notes = [293.66, 440.0, 392.0, 440.0, 587.33];
    notes.forEach((f, idx) => {
      this.playTone('triangle', f, f * 0.99, 0.095, 0.055, idx * 0.045);
    });
  }

  /** Playful bright double-pip chime for Qurt pickups */
  public playQurtPickup(): void {
    if (!this.canPlay('qurt_pickup', 65)) return;
    this.playTone('square', 659.25, 880, 0.075, 0.04, 0);
    this.playTone('triangle', 987.77, 1174.66, 0.09, 0.045, 0.05);
  }

  /** Gentle retro RPG dialogue chime for 4-Act Story Banners */
  public playStoryChime(): void {
    if (!this.canPlay('story_chime', 200)) return;
    this.playTone('triangle', 587.33, 659.25, 0.09, 0.035, 0);
    this.playTone('triangle', 783.99, 783.99, 0.1, 0.035, 0.06);
  }

  /** Chunky low snow-thump when slamming down the Snow Barricade */
  public playWallBuild(): void {
    if (!this.canPlay('wall_build', 65)) return;
    this.playTone('square', 175, 72, 0.09, 0.065);
  }

  /** Punchy crunch + forward whoosh when punching the Snow-Ram */
  public playWallPunch(): void {
    if (!this.canPlay('wall_punch', 65)) return;
    this.playTone('sawtooth', 290, 95, 0.14, 0.08);
    this.playTone('triangle', 480, 920, 0.16, 0.05, 0.02);
  }

  /** Crisp retro pop when snowball or Snow-Ram strikes an enemy */
  public playEnemyHit(): void {
    if (!this.canPlay('enemy_hit', 65)) return;
    this.playTone('square', 340, 150, 0.065, 0.04);
  }

  /** Short steam hiss when Snow-Ram hits a Heat Zone */
  public playMeltSizzle(): void {
    if (!this.canPlay('melt_sizzle', 120)) return;
    this.playTone('sawtooth', 920, 320, 0.13, 0.035);
  }

  /** Bright ascending blip on XP Gem pickup */
  public playGemPickup(): void {
    if (!this.canPlay('gem_pickup', 65)) return;
    this.playTone('triangle', 740, 1180, 0.075, 0.045);
  }

  /** Festive arpeggio on Level Up */
  public playLevelUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone('square', f, f, 0.11, 0.05, idx * 0.055);
    });
  }

  /** Low retro thud when Nutcracker takes damage */
  public playPlayerHit(): void {
    if (!this.canPlay('player_hit', 65)) return;
    this.playTone('sawtooth', 160, 65, 0.18, 0.09);
  }

  /** Dramatic 2-tone brass/saw horn when Mouse King arrives */
  public playBossWarning(): void {
    this.playTone('sawtooth', 220, 196, 0.28, 0.085, 0);
    this.playTone('sawtooth', 185, 130, 0.38, 0.09, 0.24);
  }

  /** Festive Victory fanfare */
  public playVictoryFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playTone('triangle', f, f, 0.2, 0.075, idx * 0.085);
    });
  }

  /** Retro Game Over jingle */
  public playGameOverJingle(): void {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((f, idx) => {
      this.playTone('sawtooth', f, f * 0.92, 0.22, 0.06, idx * 0.14);
    });
  }

  /** Bouncy two-note toybox chime on instant restart */
  public playRestartChime(): void {
    this.playTone('sine', 587.33, 587.33, 0.13, 0.07, 0);
    this.playTone('sine', 880, 880, 0.14, 0.07, 0.065);
  }
}

export const audioManager = new AudioManager();
