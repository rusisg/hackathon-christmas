import { PALETTE, TerrainZone } from '../constants';
import { i18n } from '../i18n/i18n';

const ZONE_SWATCH_COLORS: Record<TerrainZone, string> = {
  snow: PALETTE.SNOW_FLOOR_HEX,
  deep_snow: PALETTE.DEEP_SNOW_HEX,
  ice: PALETTE.ICE_HEX,
  heat: PALETTE.HEAT_HEX,
};

/**
 * Controls the Figma-friendly HTML/CSS overlay HUD above the Phaser canvas.
 */
export class UIManager {
  private terrainPill: HTMLElement | null;
  private terrainSwatch: HTMLElement | null;
  private terrainLabel: HTMLElement | null;
  private titleEl: HTMLElement | null;
  private moveHintEl: HTMLElement | null;
  private restartHintEl: HTMLElement | null;
  private restartToastEl: HTMLElement | null;

  private currentZone: TerrainZone | null = null;
  private toastTimeoutId: number | null = null;

  constructor() {
    this.terrainPill = document.getElementById('hud-terrain');
    this.terrainSwatch = document.getElementById('hud-terrain-swatch');
    this.terrainLabel = document.getElementById('hud-terrain-label');
    this.titleEl = document.getElementById('hud-title');
    this.moveHintEl = document.getElementById('hud-move-hint');
    this.restartHintEl = document.getElementById('hud-restart-hint');
    this.restartToastEl = document.getElementById('hud-restart-toast');

    this.refreshStaticLabels();
    this.setTerrainZone('snow');
  }

  public refreshStaticLabels(): void {
    const strings = i18n.t();
    if (this.titleEl) this.titleEl.textContent = strings.title;
    if (this.moveHintEl) this.moveHintEl.textContent = strings.moveHint;
    if (this.restartHintEl) this.restartHintEl.textContent = strings.restartHint;
    if (this.restartToastEl) this.restartToastEl.textContent = strings.restartedToast;
    if (this.currentZone) {
      const zone = this.currentZone;
      this.currentZone = null;
      this.setTerrainZone(zone);
    }
  }

  public setTerrainZone(zone: TerrainZone): void {
    if (this.currentZone === zone) return;
    this.currentZone = zone;

    const strings = i18n.t();
    if (this.terrainPill) {
      this.terrainPill.dataset.zone = zone;
    }
    if (this.terrainSwatch) {
      this.terrainSwatch.style.backgroundColor = ZONE_SWATCH_COLORS[zone];
    }
    if (this.terrainLabel) {
      this.terrainLabel.textContent = strings.zones[zone];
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
