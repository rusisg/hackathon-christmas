import { PALETTE, TerrainZone } from '../constants';
import { LanguageCode, UpgradeId, i18n } from '../i18n/i18n';
import { BestRecord, formatMmSs } from '../systems/ScoreStorage';
import { UpgradeCardOption } from '../systems/UpgradeSystem';

const ZONE_SWATCH_COLORS: Record<TerrainZone, string> = {
  snow: PALETTE.GROUND_MID_HEX,
  deep_snow: PALETTE.SNOW_BRIGHT_HEX,
  ice: PALETTE.ICE_BRIGHT_HEX,
  heat: PALETTE.HEAT_AMBER_HEX,
};

export interface EndScreenStats {
  kills: number;
  snowRamsPunched: number;
  level: number;
  elapsedSeconds: number;
  score: number;
  isNewRecord: boolean;
}

/**
 * Controls the 16-bit Pixel HUD, Start Screen Comic, 3-Card Level-Up Modal,
 * Mute Toggle, and Victory / Game Over Screens.
 */
export class UIManager {
  private readonly xpFillEl = document.getElementById('hud-xp-fill');
  private readonly levelEl = document.getElementById('hud-level');
  private readonly hpLabelEl = document.getElementById('hud-hp-label');
  private readonly hpFillEl = document.getElementById('hud-hp-fill');
  private readonly hpValueEl = document.getElementById('hud-hp-value');
  private readonly snowLabelEl = document.getElementById('hud-snow-label');
  private readonly snowTrackEl = document.getElementById('hud-snow-track');
  private readonly snowFillEl = document.getElementById('hud-snow-fill');
  private readonly snowValueEl = document.getElementById('hud-snow-value');
  private readonly timerEl = document.getElementById('hud-timer');
  private readonly terrainStripEl = document.getElementById('hud-terrain');
  private readonly terrainSwatchEl =
    document.getElementById('hud-terrain-swatch');
  private readonly terrainLabelEl =
    document.getElementById('hud-terrain-label');
  private readonly killsLabelEl = document.getElementById('hud-kills-label');
  private readonly killsValueEl = document.getElementById('hud-kills-value');

  private readonly muteBtnEl = document.getElementById('hud-mute-btn');
  private readonly muteIconEl = document.getElementById('hud-mute-icon');

  private readonly bossWrapEl = document.getElementById('hud-boss-wrap');
  private readonly bossTitleEl = document.getElementById('hud-boss-title');
  private readonly bossFillEl = document.getElementById('hud-boss-fill');
  private readonly bossWarningEl = document.getElementById('hud-boss-warning');

  private readonly moveHintEl = document.getElementById('hud-move-hint');
  private readonly spaceHintEl = document.getElementById('hud-space-hint');
  private readonly restartHintEl = document.getElementById('hud-restart-hint');
  private readonly restartToastEl =
    document.getElementById('hud-restart-toast');

  // Start Screen elements
  private readonly startOverlayEl =
    document.getElementById('hud-start-overlay');
  private readonly startSubtitleEl = document.getElementById('start-subtitle');
  private readonly startTitleEl = document.getElementById('start-title');
  private readonly comicCap1El = document.getElementById('comic-cap-1');
  private readonly comicCap2El = document.getElementById('comic-cap-2');
  private readonly comicCap3El = document.getElementById('comic-cap-3');
  private readonly startBestScoreLabelEl = document.getElementById(
    'start-best-score-label'
  );
  private readonly startBestScoreEl =
    document.getElementById('start-best-score');
  private readonly startBestTimeLabelEl = document.getElementById(
    'start-best-time-label'
  );
  private readonly startBestTimeEl = document.getElementById('start-best-time');
  private readonly startPlayBtnEl = document.getElementById('start-play-btn');
  private readonly langSwitcherEl = document.getElementById(
    'start-lang-switcher'
  );

  // Level-Up Modal elements
  private readonly levelUpOverlayEl = document.getElementById(
    'hud-levelup-overlay'
  );
  private readonly levelUpTitleEl = document.getElementById('levelup-title');
  private readonly levelUpSubEl = document.getElementById('levelup-sub');
  private readonly levelUpGridEl =
    document.getElementById('levelup-cards-grid');

  // End Screen elements
  private readonly endOverlayEl = document.getElementById('hud-end-overlay');
  private readonly endTitleEl = document.getElementById('hud-end-title');
  private readonly endNewRecordEl = document.getElementById('hud-new-record');
  private readonly endKillsLabelEl = document.getElementById(
    'hud-end-kills-label'
  );
  private readonly endKillsEl = document.getElementById('hud-end-kills');
  private readonly endRamsLabelEl =
    document.getElementById('hud-end-rams-label');
  private readonly endRamsEl = document.getElementById('hud-end-rams');
  private readonly endLevelLabelEl = document.getElementById(
    'hud-end-level-label'
  );
  private readonly endLevelEl = document.getElementById('hud-end-level');
  private readonly endTimeLabelEl =
    document.getElementById('hud-end-time-label');
  private readonly endTimeEl = document.getElementById('hud-end-time');
  private readonly endScoreLabelEl = document.getElementById(
    'hud-end-score-label'
  );
  private readonly endScoreEl = document.getElementById('hud-end-score');
  private readonly endPlayAgainBtnEl =
    document.getElementById('hud-end-play-again');

  private currentZone: TerrainZone | null = null;
  private lastTimerText = '';
  private lastHpText = '';
  private lastHpPct = -1;
  private lastSnowPct = -1;
  private lastSnowReady: boolean | null = null;
  private lastXpPct = -1;
  private lastLevelText = '';
  private lastKillsText = '';
  private lastBossVisible: boolean | null = null;
  private lastBossPct = -1;
  private currentMuted = false;

  private toastTimeoutId: number | null = null;
  private bossWarnTimeoutId: number | null = null;

  private activeCards: UpgradeCardOption[] = [];
  private activeCardSelectCb: ((id: UpgradeId) => void) | null = null;
  private playHandler: (() => void) | null = null;
  private langChangeHandler: ((lang: LanguageCode) => void) | null = null;
  private playAgainHandler: (() => void) | null = null;
  private muteToggleHandler: (() => void) | null = null;

  private lastEndKind: 'victory' | 'gameover' | null = null;
  private lastEndStats: EndScreenStats | null = null;

  constructor() {
    this.bindStaticDomListeners();
    this.refreshStaticLabels();
    this.setTerrainZone('snow');
    this.setMuted(false);
  }

  private bindStaticDomListeners(): void {
    this.startPlayBtnEl?.addEventListener('click', () => {
      this.playHandler?.();
    });

    this.endPlayAgainBtnEl?.addEventListener('click', () => {
      this.playAgainHandler?.();
    });

    this.muteBtnEl?.addEventListener('click', () => {
      this.muteToggleHandler?.();
    });

    this.langSwitcherEl?.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = (btn as HTMLElement).dataset.lang as LanguageCode | undefined;
        if (!lang) return;
        i18n.setLanguage(lang);
        this.refreshStaticLabels();
        this.langChangeHandler?.(lang);
      });
    });
  }

  public setMuteButtonHandler(onToggle: () => void): void {
    this.muteToggleHandler = onToggle;
  }

  public setEndPlayAgainHandler(onPlayAgain: () => void): void {
    this.playAgainHandler = onPlayAgain;
  }

  public setMuted(muted: boolean): void {
    this.currentMuted = muted;
    this.muteBtnEl?.classList.toggle('muted', muted);
    if (this.muteIconEl) {
      this.muteIconEl.textContent = muted ? 'OFF' : 'ON';
    }
  }

  public refreshStaticLabels(): void {
    const s = i18n.t();
    if (this.startSubtitleEl) this.startSubtitleEl.textContent = s.gameSubtitle;
    if (this.startTitleEl) this.startTitleEl.textContent = s.gameTitle;
    if (this.comicCap1El) this.comicCap1El.textContent = s.comic1;
    if (this.comicCap2El) this.comicCap2El.textContent = s.comic2;
    if (this.comicCap3El) this.comicCap3El.textContent = s.comic3;
    if (this.startBestScoreLabelEl)
      this.startBestScoreLabelEl.textContent = s.bestScoreLabel;
    if (this.startBestTimeLabelEl)
      this.startBestTimeLabelEl.textContent = s.bestTimeLabel;
    if (this.startPlayBtnEl) this.startPlayBtnEl.textContent = s.playButton;

    this.langSwitcherEl?.querySelectorAll('.lang-btn').forEach((btn) => {
      const btnLang = (btn as HTMLElement).dataset.lang;
      btn.classList.toggle('active', btnLang === i18n.lang);
    });

    if (this.levelUpTitleEl) this.levelUpTitleEl.textContent = s.levelUpTitle;
    if (this.levelUpSubEl) this.levelUpSubEl.textContent = s.levelUpSub;
    if (this.activeCards.length > 0 && this.activeCardSelectCb) {
      this.renderLevelUpCards(this.activeCards, this.activeCardSelectCb);
    }

    if (this.hpLabelEl) this.hpLabelEl.textContent = s.hpLabel;
    if (this.snowLabelEl) this.snowLabelEl.textContent = s.snowLabel;
    if (this.killsLabelEl) this.killsLabelEl.textContent = s.killsLabel;
    if (this.bossTitleEl) this.bossTitleEl.textContent = s.bossName;
    if (this.bossWarningEl) this.bossWarningEl.textContent = s.bossWarning;
    if (this.moveHintEl) this.moveHintEl.textContent = s.moveHint;
    if (this.spaceHintEl) this.spaceHintEl.textContent = s.spaceHint;
    if (this.restartHintEl) this.restartHintEl.textContent = s.restartHint;
    if (this.restartToastEl) this.restartToastEl.textContent = s.restartedToast;

    if (this.endNewRecordEl) this.endNewRecordEl.textContent = s.newRecordBadge;
    if (this.endKillsLabelEl) this.endKillsLabelEl.textContent = s.statsKills;
    if (this.endRamsLabelEl) this.endRamsLabelEl.textContent = s.statsRams;
    if (this.endLevelLabelEl) this.endLevelLabelEl.textContent = s.statsLevel;
    if (this.endTimeLabelEl) this.endTimeLabelEl.textContent = s.statsTime;
    if (this.endScoreLabelEl) this.endScoreLabelEl.textContent = s.statsScore;
    if (this.endPlayAgainBtnEl)
      this.endPlayAgainBtnEl.textContent = s.playAgainBtn;

    if (this.lastEndKind && this.lastEndStats && this.endTitleEl) {
      this.endTitleEl.textContent =
        this.lastEndKind === 'victory' ? s.victoryTitle : s.gameOverTitle;
    }

    if (this.currentZone) {
      const zone = this.currentZone;
      this.currentZone = null;
      this.setTerrainZone(zone);
    }
    this.setMuted(this.currentMuted);
  }

  public showStartScreen(
    bestRecord: BestRecord,
    onPlay: () => void,
    onLangChange?: (lang: LanguageCode) => void
  ): void {
    this.playHandler = onPlay;
    this.langChangeHandler = onLangChange ?? null;
    if (this.startBestScoreEl) {
      this.startBestScoreEl.textContent = String(bestRecord.bestScore);
    }
    if (this.startBestTimeEl) {
      this.startBestTimeEl.textContent = formatMmSs(bestRecord.bestTimeSeconds);
    }
    this.refreshStaticLabels();
    this.startOverlayEl?.classList.add('visible');
  }

  public hideStartScreen(): void {
    this.startOverlayEl?.classList.remove('visible');
  }

  public showLevelUpModal(
    cards: UpgradeCardOption[],
    onSelect: (id: UpgradeId) => void
  ): void {
    this.activeCards = cards;
    this.activeCardSelectCb = onSelect;
    this.renderLevelUpCards(cards, onSelect);
    this.levelUpOverlayEl?.classList.add('visible');
  }

  public hideLevelUpModal(): void {
    this.activeCards = [];
    this.activeCardSelectCb = null;
    this.levelUpOverlayEl?.classList.remove('visible');
  }

  private renderLevelUpCards(
    cards: UpgradeCardOption[],
    onSelect: (id: UpgradeId) => void
  ): void {
    if (!this.levelUpGridEl) return;
    const s = i18n.t();
    this.levelUpGridEl.innerHTML = '';

    cards.forEach((card, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-card';
      btn.style.setProperty('--accent', card.accentColor);

      const uText = s.upgrades[card.id];
      const lvLabel = card.isConsumable
        ? s.instantBadge
        : card.currentLevel === 0
          ? `NEW -> ${s.levelPrefix} 1`
          : `${s.levelPrefix} ${card.currentLevel} -> ${card.nextLevel}`;

      btn.innerHTML = `
        <div class="upgrade-card-top">
          <span class="upgrade-key">${idx + 1}</span>
          <span class="upgrade-lv">${lvLabel}</span>
        </div>
        <div class="upgrade-icon-box">${card.iconSvg}</div>
        <div class="upgrade-name">${uText.name}</div>
        <div class="upgrade-desc">${uText.desc}</div>
        <div class="upgrade-pick-hint">${s.cardPickHint} [${idx + 1}]</div>
      `;

      btn.addEventListener('click', () => onSelect(card.id));
      this.levelUpGridEl?.appendChild(btn);
    });
  }

  public resetForNewRun(): void {
    this.lastTimerText = '';
    this.lastHpText = '';
    this.lastHpPct = -1;
    this.lastSnowPct = -1;
    this.lastSnowReady = null;
    this.lastXpPct = -1;
    this.lastLevelText = '';
    this.lastKillsText = '';
    this.lastBossVisible = null;
    this.lastBossPct = -1;
    this.lastEndKind = null;
    this.lastEndStats = null;

    if (this.bossWarnTimeoutId !== null) {
      window.clearTimeout(this.bossWarnTimeoutId);
      this.bossWarnTimeoutId = null;
    }
    this.bossWarningEl?.classList.remove('visible');
    this.bossWrapEl?.classList.remove('visible');
    this.endOverlayEl?.classList.remove('visible');
    this.endNewRecordEl?.classList.remove('visible');
    this.hideLevelUpModal();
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
    const ready = snowPct >= 50;
    if (snowPct !== this.lastSnowPct || ready !== this.lastSnowReady) {
      this.lastSnowPct = snowPct;
      if (this.snowFillEl) {
        this.snowFillEl.style.width = `${snowPct}%`;
      }
      if (this.snowValueEl) {
        this.snowValueEl.textContent = ready
          ? `${snowPct}% ${i18n.t().readyBadge}`
          : `${snowPct}%`;
      }
    }
  }

  public setSnowReady(ready: boolean): void {
    if (ready === this.lastSnowReady) return;
    this.lastSnowReady = ready;
    if (this.snowTrackEl) {
      this.snowTrackEl.classList.toggle('snow-ready', ready);
    }
    if (this.snowValueEl && this.lastSnowPct >= 0) {
      this.snowValueEl.textContent = ready
        ? `${this.lastSnowPct}% ${i18n.t().readyBadge}`
        : `${this.lastSnowPct}%`;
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

  public setKills(kills: number): void {
    const text = String(kills).padStart(3, '0');
    if (text === this.lastKillsText) return;
    this.lastKillsText = text;
    if (this.killsValueEl) {
      this.killsValueEl.textContent = text;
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

  public showBossWarning(): void {
    if (!this.bossWarningEl) return;
    this.bossWarningEl.textContent = i18n.t().bossWarning;
    this.bossWarningEl.classList.add('visible');

    if (this.bossWarnTimeoutId !== null) {
      window.clearTimeout(this.bossWarnTimeoutId);
    }
    this.bossWarnTimeoutId = window.setTimeout(() => {
      this.bossWarningEl?.classList.remove('visible');
      this.bossWarnTimeoutId = null;
    }, 2800);
  }

  public setBossHp(visible: boolean, hp: number, maxHp: number): void {
    if (visible !== this.lastBossVisible) {
      this.lastBossVisible = visible;
      this.bossWrapEl?.classList.toggle('visible', visible);
    }
    if (!visible) return;
    const pct = Math.max(
      0,
      Math.min(100, Math.round((hp / Math.max(1, maxHp)) * 100))
    );
    if (pct !== this.lastBossPct) {
      this.lastBossPct = pct;
      if (this.bossFillEl) {
        this.bossFillEl.style.width = `${pct}%`;
      }
    }
  }

  public showEndScreen(
    kind: 'victory' | 'gameover',
    stats: EndScreenStats
  ): void {
    this.lastEndKind = kind;
    this.lastEndStats = stats;

    const s = i18n.t();
    if (this.endOverlayEl) {
      this.endOverlayEl.dataset.kind = kind;
      this.endOverlayEl.classList.add('visible');
    }
    if (this.endTitleEl) {
      this.endTitleEl.textContent =
        kind === 'victory' ? s.victoryTitle : s.gameOverTitle;
    }
    this.endNewRecordEl?.classList.toggle('visible', stats.isNewRecord);
    if (this.endKillsEl) this.endKillsEl.textContent = String(stats.kills);
    if (this.endRamsEl)
      this.endRamsEl.textContent = String(stats.snowRamsPunched);
    if (this.endLevelEl) this.endLevelEl.textContent = String(stats.level);
    if (this.endTimeEl) {
      this.endTimeEl.textContent = formatMmSs(stats.elapsedSeconds);
    }
    if (this.endScoreEl) {
      this.endScoreEl.textContent = String(stats.score);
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
