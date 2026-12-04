import { PALETTE, TerrainZone } from '../constants';
import { i18n } from '../i18n/i18n';

const ZONE_SWATCH_COLORS: Record<TerrainZone, string> = {
  snow: PALETTE.GROUND_MID_HEX,
  deep_snow: PALETTE.SNOW_BRIGHT_HEX,
  ice: PALETTE.ICE_BRIGHT_HEX,
  heat: PALETTE.HEAT_AMBER_HEX,
};

/**
 * Controls the Vampire Survivors-style 16-bit Pixel HUD overlay.
 * Caches previously rendered values so DOM writes only fire on actual changes.
 */
export class UIManager {
  private readonly xpFillEl = document.getElementById('hud-xp-fill');
  private readonly levelEl = document.getElementById('hud-level');
  private readonly hpLabelEl = document.getElementById('hud-hp-label');
  private readonly hpFillEl = document.getElementById('hud-hp-fill');
  private readonly hpValueEl = document.getElementById('hud-hp-value');
  private readonly snowLabelEl = document.getElementById('hud-snow-label');
  private readonly snowFillEl = document.getElementById('hud-snow-fill');
  private readonly snowValueEl = document.getElementById('hud-snow-value');
  private readonly timerEl = document.getElementById('hud-timer');
  private readonly terrainStripEl = document.getElementById('hud-terrain');
  private readonly terrainSwatchEl =
    document.getElementById('hud-terrain-swatch');
  private readonly terrainLabelEl =
    document.getElementById('hud-terrain-label');
  private readonly moveHintEl = document.getElementById('hud-move-hint');
  private readonly spaceHintEl = document.getElementById('hud-space-hint');
  private readonly restartHintEl = document.getElementById('hud-restart-hint');
  private readonly restartToastEl =
    document.getElementById('hud-restart-toast');

  private currentZone: TerrainZone | null = null;
  private lastTimerText = '';
  private lastHpText = '';
  private lastHpPct = -1;
  private lastSnowPct = -1;
  private lastXpPct = -1;
  private lastLevelText = '';
  private toastTimeoutId: number | null = null;

  constructor() {
    this.refreshStaticLabels();
    this.setTerrainZone('snow');
  }

  public refreshStaticLabels(): void {
    const s = i18n.t();
    if (this.hpLabelEl) this.hpLabelEl.textContent = s.hpLabel;
    if (this.snowLabelEl) this.snowLabelEl.textContent = s.snowLabel;
    if (this.moveHintEl) this.moveHintEl.textContent = s.moveHint;
    if (this.spaceHintEl) this.spaceHintEl.textContent = s.spaceHint;
    if (this.restartHintEl) this.restartHintEl.textContent = s.restartHint;
    if (this.restartToastEl) this.restartToastEl.textContent = s.restartedToast;

    if (this.currentZone) {
      const zone = this.currentZone;
      this.currentZone = null;
      this.setTerrainZone(zone);
    }
  }

  public setTimer(remainingSeconds: number): void {
    const total = Math.max(0, Math.ceil(remainingSeconds));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    const text = `${String(mins).padStart(2, '0')}:${String(secs).padStart(
      2,
      '0'
    )}`;
    if (text === this.lastTimerText) return;
    this.lastTimerText = text;
    if (this.timerEl) {
      this.timerEl.textContent = text;
    }
  }

  public setVitals(hp: number, maxHp: number, snowMeter: number): void {
    const clampedHp = Math.max(0, Math.round(hp));
    const safeMax = Math.max(1, Math.round(maxHp));
    const hpPct = Math.round((clampedHp / safeMax) * 100);
    const hpText = `${clampedHp}/${safeMax}`;

    if (hpPct !== this.lastHpPct) {
      this.lastHpPct = hpPct;
      if (this.hpFillEl) {
        this.hpFillEl.style.width = `${hpPct}%`;
      }
    }
    if (hpText !== this.lastHpText) {
      this.lastHpText = hpText;
      if (this.hpValueEl) {
        this.hpValueEl.textContent = hpText;
      }
    }

    const snowPct = Math.max(0, Math.min(100, Math.round(snowMeter)));
    if (snowPct !== this.lastSnowPct) {
      this.lastSnowPct = snowPct;
      if (this.snowFillEl) {
        this.snowFillEl.style.width = `${snowPct}%`;
      }
      if (this.snowValueEl) {
        this.snowValueEl.textContent = `${snowPct}%`;
      }
    }
  }

  public setXp(xp: number, maxXp: number, level: number): void {
    const safeMax = Math.max(1, maxXp);
    const xpPct = Math.max(0, Math.min(100, Math.round((xp / safeMax) * 100)));
    const levelText = `${i18n.t().levelPrefix} ${level}`;

    if (xpPct !== this.lastXpPct) {
      this.lastXpPct = xpPct;
      if (this.xpFillEl) {
        this.xpFillEl.style.width = `${xpPct}%`;
      }
    }
    if (levelText !== this.lastLevelText) {
      this.lastLevelText = levelText;
      if (this.levelEl) {
        this.levelEl.textContent = levelText;
      }
    }
  }

  public setTerrainZone(zone: TerrainZone): void {
    if (this.currentZone === zone) return;
    this.currentZone = zone;

    if (this.terrainStripEl) {
      this.terrainStripEl.dataset.zone = zone;
    }
    if (this.terrainSwatchEl) {
      this.terrainSwatchEl.style.backgroundColor = ZONE_SWATCH_COLORS[zone];
    }
    if (this.terrainLabelEl) {
      this.terrainLabelEl.textContent = i18n.t().zones[zone];
    }
  }

  public showRestartToast(): void {
    if (!this.restartToastEl) return;
    this.restartToastEl.textContent = i18n.t().restartedToast;
    this.restartToastEl.classList.add('visible');

    if (this.toastTimeoutId !== null) {
      window.clearTimeout(this.toastTimeoutId);
    }
    this.toastTimeoutId = window.setTimeout(() => {
      this.restartToastEl?.classList.remove('visible');
      this.toastTimeoutId = null;
    }, 950);
  }
}

export const uiManager = new UIManager();
