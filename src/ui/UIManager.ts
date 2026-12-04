import { DifficultyMode, PALETTE, TerrainZone } from '../constants';
import {
  LanguageCode,
  StoryActKey,
  StorySpeaker,
  UpgradeId,
  i18n,
} from '../i18n/i18n';
import {
  BestRecord,
  TopScoreEntry,
  formatMmSs,
} from '../systems/ScoreStorage';
import { UpgradeCardOption } from '../systems/UpgradeSystem';
import { ConfettiEffect } from './ConfettiEffect';

const ZONE_SWATCH_COLORS: Record<TerrainZone, string> = {
  snow: PALETTE.GROUND_MID_HEX,
  deep_snow: PALETTE.SNOW_BRIGHT_HEX,
  ice: PALETTE.ICE_BRIGHT_HEX,
  heat: PALETTE.HEAT_AMBER_HEX,
};

const STORY_PORTRAIT_SVGS: Record<StorySpeaker, string> = {
  marie: `<svg viewBox="0 0 12 12" shape-rendering="crispEdges">
    <rect width="12" height="12" fill="#192138"/>
    <rect x="3" y="1" width="6" height="3" fill="#B87D3B"/>
    <rect x="2" y="3" width="2" height="5" fill="#B87D3B"/>
    <rect x="8" y="3" width="2" height="5" fill="#B87D3B"/>
    <rect x="3" y="4" width="6" height="5" fill="#FFE0BC"/>
    <rect x="4" y="6" width="1" height="1" fill="#111629"/>
    <rect x="7" y="6" width="1" height="1" fill="#111629"/>
    <rect x="2" y="9" width="8" height="3" fill="#FF8FAB"/>
  </svg>`,
  drosselmeyer: `<svg viewBox="0 0 12 12" shape-rendering="crispEdges">
    <rect width="12" height="12" fill="#192138"/>
    <rect x="2" y="1" width="8" height="2" fill="#242A48"/>
    <rect x="3" y="3" width="6" height="5" fill="#FFE0BC"/>
    <rect x="4" y="4" width="2" height="2" fill="#111629"/>
    <rect x="7" y="5" width="1" height="1" fill="#111629"/>
    <rect x="2" y="8" width="8" height="4" fill="#4A2574"/>
    <rect x="4" y="8" width="4" height="2" fill="#EAF6FF"/>
  </svg>`,
  mouseking: `<svg viewBox="0 0 12 12" shape-rendering="crispEdges">
    <rect width="12" height="12" fill="#22193B"/>
    <rect x="3" y="1" width="6" height="2" fill="#FFD166"/>
    <rect x="3" y="0" width="1" height="2" fill="#FFD166"/>
    <rect x="8" y="0" width="1" height="2" fill="#FFD166"/>
    <rect x="2" y="3" width="8" height="6" fill="#5B4A8A"/>
    <rect x="4" y="5" width="1" height="2" fill="#FFE66D"/>
    <rect x="7" y="5" width="1" height="2" fill="#FFE66D"/>
    <rect x="2" y="9" width="8" height="3" fill="#A8184B"/>
  </svg>`,
  nutcracker: `<svg viewBox="0 0 12 12" shape-rendering="crispEdges">
    <rect width="12" height="12" fill="#192138"/>
    <rect x="1" y="1" width="10" height="2" fill="#1A233E"/>
    <rect x="2" y="3" width="8" height="1" fill="#FFD166"/>
    <rect x="3" y="4" width="6" height="4" fill="#FFE0BC"/>
    <rect x="4" y="5" width="1" height="1" fill="#111629"/>
    <rect x="7" y="5" width="1" height="1" fill="#111629"/>
    <rect x="4" y="7" width="4" height="2" fill="#FFFFFF"/>
    <rect x="2" y="9" width="8" height="3" fill="#FF2E54"/>
  </svg>`,
};

export interface EndScreenStats {
  kills: number;
  snowRamsPunched: number;
  level: number;
  elapsedSeconds: number;
  score: number;
  isNewRecord: boolean;
  leaderboard: TopScoreEntry[];
  newEntryIndex: number;
}

/**
 * Controls the 16-bit Pixel HUD, Zero-Overlap Mobile Layout, Falling Confetti,
 * 4-Act Story Banner, Mobile Touch Controls, Start Screen, Level-Up & Result Screen.
 */
export class UIManager {
  private readonly xpFillEl = document.getElementById('hud-xp-fill');
  private readonly levelEl = document.getElementById('hud-level');
  private readonly levelMobileEl =
    document.getElementById('hud-level-mobile');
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
  private readonly touchBtnEl = document.getElementById('hud-touch-btn');
  private readonly touchLabelEl = document.getElementById('hud-touch-label');
  private readonly touchStateEl = document.getElementById('hud-touch-state');

  private readonly touchControlsEl = document.getElementById('touch-controls');
  private readonly joystickBaseEl = document.getElementById(
    'touch-joystick-base'
  );
  private readonly joystickKnobEl = document.getElementById(
    'touch-joystick-knob'
  );
  private readonly touchPunchBtnEl = document.getElementById('touch-punch-btn');
  private readonly touchPunchTitleEl =
    document.getElementById('touch-punch-title');

  private readonly bossWrapEl = document.getElementById('hud-boss-wrap');
  private readonly bossTitleEl = document.getElementById('hud-boss-title');
  private readonly bossFillEl = document.getElementById('hud-boss-fill');
  private readonly bossWarningEl = document.getElementById('hud-boss-warning');

  private readonly storyBannerEl = document.getElementById('hud-story-banner');
  private readonly storyPortraitEl = document.getElementById('story-portrait');
  private readonly storyActTagEl = document.getElementById('story-act-tag');
  private readonly storySpeakerEl = document.getElementById('story-speaker');
  private readonly storyLineEl = document.getElementById('story-line');

  private readonly moveHintEl = document.getElementById('hud-move-hint');
  private readonly spaceHintEl = document.getElementById('hud-space-hint');
  private readonly restartHintEl = document.getElementById('hud-restart-hint');
  private readonly restartToastEl =
    document.getElementById('hud-restart-toast');

  private readonly backdropEl = document.getElementById('hud-backdrop');
  private readonly confetti = new ConfettiEffect('confetti-canvas');

  // Start Screen elements
  private readonly startOverlayEl =
    document.getElementById('hud-start-overlay');
  private readonly startSubtitleEl = document.getElementById('start-subtitle');
  private readonly startTitleEl = document.getElementById('start-title');
  private readonly comicCap1El = document.getElementById('comic-cap-1');
  private readonly comicCap2El = document.getElementById('comic-cap-2');
  private readonly comicCap3El = document.getElementById('comic-cap-3');
  private readonly diffGroupEl = document.getElementById('start-diff-group');
  private readonly diffBtnNormalEl = document.getElementById('diff-btn-normal');
  private readonly diffBtnHardcoreEl =
    document.getElementById('diff-btn-hardcore');
  private readonly diffHintEl = document.getElementById('start-diff-hint');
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
  private readonly startLeaderboardEl = document.getElementById(
    'start-leaderboard-box'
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
  private readonly endTributeEl = document.getElementById('hud-end-tribute');
  private readonly endNewRecordEl = document.getElementById('hud-new-record');
  private readonly endEpilogueEl = document.getElementById(
    'hud-victory-epilogue'
  );
  private readonly epilogueCap1El = document.getElementById('epilogue-cap-1');
  private readonly epilogueCap2El = document.getElementById('epilogue-cap-2');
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
  private readonly endLeaderboardEl = document.getElementById(
    'end-leaderboard-box'
  );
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

  private selectedDifficulty: DifficultyMode = 'normal';
  private touchManualOverride: boolean | null = null;
  private touchEnabled = false;
  private isPlayActive = false;
  private activeJoystickPointerId: number | null = null;

  private toastTimeoutId: number | null = null;
  private bossWarnTimeoutId: number | null = null;
  private storyTimeoutId: number | null = null;
  private activeStoryAct: StoryActKey | null = null;

  private activeCards: UpgradeCardOption[] = [];
  private activeCardSelectCb: ((id: UpgradeId) => void) | null = null;
  private playHandler: (() => void) | null = null;
  private langChangeHandler: ((lang: LanguageCode) => void) | null = null;
  private playAgainHandler: (() => void) | null = null;
  private muteToggleHandler: (() => void) | null = null;
  private virtualMoveHandler: ((dx: number, dy: number) => void) | null = null;
  private virtualPunchHandler: (() => void) | null = null;

  private cachedStartLeaderboard: TopScoreEntry[] = [];
  private lastEndKind: 'victory' | 'gameover' | null = null;
  private lastEndStats: EndScreenStats | null = null;

  constructor() {
    this.touchEnabled = this.detectAutoTouch();
    this.bindStaticDomListeners();
    this.bindTouchDomListeners();
    this.refreshStaticLabels();
    this.setTerrainZone('snow');
    this.setMuted(false);
    this.syncTouchUi();
  }

  private detectAutoTouch(): boolean {
    const hasTouch =
      'ontouchstart' in window || navigator.maxTouchPoints > 0;
    return hasTouch || window.innerWidth < 768;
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

    this.touchBtnEl?.addEventListener('click', () => {
      this.touchManualOverride = !this.touchEnabled;
      this.touchEnabled = this.touchManualOverride;
      this.syncTouchUi();
      this.refreshTouchButtonLabel();
    });

    this.diffGroupEl?.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = (btn as HTMLElement).dataset.mode as
          | DifficultyMode
          | undefined;
        if (!mode) return;
        this.selectedDifficulty = mode;
        this.refreshDifficultyUi();
      });
    });

    this.langSwitcherEl?.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = (btn as HTMLElement).dataset.lang as
          | LanguageCode
          | undefined;
        if (!lang) return;
        i18n.setLanguage(lang);
        this.refreshStaticLabels();
        this.langChangeHandler?.(lang);
      });
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth < 768) {
        if (!this.touchEnabled) {
          this.touchEnabled = true;
          this.syncTouchUi();
          this.refreshTouchButtonLabel();
        }
      } else if (this.touchManualOverride === null) {
        const next = this.detectAutoTouch();
        if (next !== this.touchEnabled) {
          this.touchEnabled = next;
          this.syncTouchUi();
          this.refreshTouchButtonLabel();
        }
      }
    });
  }

  private bindTouchDomListeners(): void {
    const base = this.joystickBaseEl;
    const knob = this.joystickKnobEl;

    const resetKnob = (): void => {
      this.activeJoystickPointerId = null;
      if (knob) knob.style.transform = 'translate(0px, 0px)';
      this.virtualMoveHandler?.(0, 0);
    };

    const updateStickFromPointer = (clientX: number, clientY: number): void => {
      if (!base) return;
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxRadius = rect.width * 0.36;

      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius && dist > 0) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }

      if (knob) {
        knob.style.transform = `translate(${Math.round(dx)}px, ${Math.round(
          dy
        )}px)`;
      }

      const normX = maxRadius > 0 ? dx / maxRadius : 0;
      const normY = maxRadius > 0 ? dy / maxRadius : 0;
      if (Math.hypot(normX, normY) < 0.14) {
        this.virtualMoveHandler?.(0, 0);
      } else {
        this.virtualMoveHandler?.(normX, normY);
      }
    };

    base?.addEventListener('pointerdown', (e: PointerEvent) => {
      e.preventDefault();
      this.activeJoystickPointerId = e.pointerId;
      try {
        base.setPointerCapture(e.pointerId);
      } catch {
        // Fallback if pointer capture isn't supported
      }
      updateStickFromPointer(e.clientX, e.clientY);
    });

    base?.addEventListener('pointermove', (e: PointerEvent) => {
      if (this.activeJoystickPointerId !== e.pointerId) return;
      e.preventDefault();
      updateStickFromPointer(e.clientX, e.clientY);
    });

    base?.addEventListener('pointerup', (e: PointerEvent) => {
      if (this.activeJoystickPointerId !== e.pointerId) return;
      resetKnob();
    });

    base?.addEventListener('pointercancel', () => {
      resetKnob();
    });

    this.touchPunchBtnEl?.addEventListener('pointerdown', (e: PointerEvent) => {
      e.preventDefault();
      this.virtualPunchHandler?.();
    });
  }

  public setTouchInputHandlers(
    onMove: (dx: number, dy: number) => void,
    onPunch: () => void
  ): void {
    this.virtualMoveHandler = onMove;
    this.virtualPunchHandler = onPunch;
  }

  public setPlayingActive(active: boolean): void {
    this.isPlayActive = active;
    if (!active) {
      if (this.joystickKnobEl) {
        this.joystickKnobEl.style.transform = 'translate(0px, 0px)';
      }
      this.activeJoystickPointerId = null;
      this.virtualMoveHandler?.(0, 0);
    }
    this.syncTouchUi();
  }

  private syncTouchUi(): void {
    const showControls = this.touchEnabled && this.isPlayActive;
    this.touchControlsEl?.classList.toggle('visible', showControls);
    document.body.classList.toggle('touch-active', this.touchEnabled);
    this.touchBtnEl?.classList.toggle('active', this.touchEnabled);
  }

  private refreshTouchButtonLabel(): void {
    const s = i18n.t();
    if (this.touchLabelEl) this.touchLabelEl.textContent = s.touchLabel;
    if (this.touchStateEl) {
      this.touchStateEl.textContent = this.touchEnabled ? s.touchOn : s.touchOff;
    }
    if (this.touchPunchTitleEl) {
      this.touchPunchTitleEl.textContent = s.punchBtnLabel;
    }
  }

  private refreshDifficultyUi(): void {
    const s = i18n.t();
    if (this.diffBtnNormalEl) {
      this.diffBtnNormalEl.textContent = s.modeNormal;
      this.diffBtnNormalEl.classList.toggle(
        'active',
        this.selectedDifficulty === 'normal'
      );
    }
    if (this.diffBtnHardcoreEl) {
      this.diffBtnHardcoreEl.textContent = s.modeHardcore;
      this.diffBtnHardcoreEl.classList.toggle(
        'active',
        this.selectedDifficulty === 'hardcore'
      );
    }
    if (this.diffHintEl) {
      this.diffHintEl.textContent =
        this.selectedDifficulty === 'hardcore' ? s.modeHardcoreHint : '';
    }
  }

  public getSelectedDifficulty(): DifficultyMode {
    return this.selectedDifficulty;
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
    this.muteBtnEl?.setAttribute('aria-pressed', String(muted));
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

    this.refreshDifficultyUi();
    this.renderLeaderboard(this.startLeaderboardEl, this.cachedStartLeaderboard);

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

    this.refreshTouchButtonLabel();

    if (this.activeStoryAct) {
      const act = s.storyActs[this.activeStoryAct];
      if (this.storyActTagEl) this.storyActTagEl.textContent = act.actTag;
      if (this.storySpeakerEl)
        this.storySpeakerEl.textContent = act.speakerName;
      if (this.storyLineEl) this.storyLineEl.textContent = act.line;
    }

    if (this.endNewRecordEl) this.endNewRecordEl.textContent = s.newRecordBadge;
    if (this.endTributeEl) this.endTributeEl.textContent = s.terriconTribute;
    if (this.epilogueCap1El) this.epilogueCap1El.textContent = s.epilogue1;
    if (this.epilogueCap2El) this.epilogueCap2El.textContent = s.epilogue2;
    if (this.endKillsLabelEl) this.endKillsLabelEl.textContent = s.statsKills;
    if (this.endRamsLabelEl) this.endRamsLabelEl.textContent = s.statsRams;
    if (this.endLevelLabelEl) this.endLevelLabelEl.textContent = s.statsLevel;
    if (this.endTimeLabelEl) this.endTimeLabelEl.textContent = s.statsTime;
    if (this.endScoreLabelEl) this.endScoreLabelEl.textContent = s.statsScore;
    if (this.endPlayAgainBtnEl)
      this.endPlayAgainBtnEl.textContent = s.playAgainBtn;

    if (this.lastEndKind && this.lastEndStats) {
      if (this.endTitleEl) {
        this.endTitleEl.textContent =
          this.lastEndKind === 'victory' ? s.victoryTitle : s.gameOverTitle;
      }
      this.renderLeaderboard(
        this.endLeaderboardEl,
        this.lastEndStats.leaderboard,
        this.lastEndStats.newEntryIndex
      );
    }

    if (this.currentZone) {
      const zone = this.currentZone;
      this.currentZone = null;
      this.setTerrainZone(zone);
    }
    this.setMuted(this.currentMuted);
  }

  private renderLeaderboard(
    container: HTMLElement | null,
    entries: TopScoreEntry[],
    highlightIndex = -1
  ): void {
    if (!container) return;
    const s = i18n.t();

    if (entries.length === 0) {
      container.innerHTML = `
        <div class="leaderboard-title">${s.topScoresTitle}</div>
        <div class="leaderboard-empty">${s.noScoresYet}</div>
      `;
      return;
    }

    const rowsHtml = entries
      .map((entry, idx) => {
        const modeLabel =
          entry.mode === 'hardcore' ? s.modeHardcoreShort : s.modeNormalShort;
        const rowClass = idx === highlightIndex ? ' class="highlight"' : '';
        return `
          <tr${rowClass}>
            <td>${idx + 1}</td>
            <td>${entry.score}</td>
            <td>${entry.kills}</td>
            <td>${modeLabel}</td>
          </tr>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="leaderboard-title">${s.topScoresTitle}</div>
      <table class="leaderboard-table">
        <thead>
          <tr>
            <th>${s.colRank}</th>
            <th>${s.colScore}</th>
            <th>${s.colKills}</th>
            <th>${s.colMode}</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;
  }

  public showStartScreen(
    bestRecord: BestRecord,
    leaderboard: TopScoreEntry[],
    onPlay: () => void,
    onLangChange?: (lang: LanguageCode) => void
  ): void {
    this.playHandler = onPlay;
    this.langChangeHandler = onLangChange ?? null;
    this.cachedStartLeaderboard = leaderboard;
    this.setPlayingActive(false);

    if (this.startBestScoreEl) {
      this.startBestScoreEl.textContent = String(bestRecord.bestScore);
    }
    if (this.startBestTimeEl) {
      this.startBestTimeEl.textContent = formatMmSs(bestRecord.bestTimeSeconds);
    }
    this.refreshStaticLabels();
    this.backdropEl?.classList.add('visible');
    this.startOverlayEl?.classList.add('visible');
  }

  public hideStartScreen(): void {
    this.startOverlayEl?.classList.remove('visible');
    this.backdropEl?.classList.remove('visible');
  }

  public showLevelUpModal(
    cards: UpgradeCardOption[],
    onSelect: (id: UpgradeId) => void
  ): void {
    this.activeCards = cards;
    this.activeCardSelectCb = onSelect;
    this.setPlayingActive(false);
    this.renderLevelUpCards(cards, onSelect);
    this.backdropEl?.classList.add('visible');
    this.levelUpOverlayEl?.classList.add('visible');
    this.confetti.startContinuous();
  }

  public hideLevelUpModal(): void {
    this.activeCards = [];
    this.activeCardSelectCb = null;
    this.levelUpOverlayEl?.classList.remove('visible');
    this.backdropEl?.classList.remove('visible');
    this.confetti.stop();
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
          ? `${s.newUpgradePrefix} -> ${s.levelPrefix} 1`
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

  public showStoryBanner(actKey: StoryActKey): void {
    const act = i18n.t().storyActs[actKey];
    this.activeStoryAct = actKey;
    if (this.storyPortraitEl) {
      this.storyPortraitEl.innerHTML = STORY_PORTRAIT_SVGS[act.speaker];
    }
    if (this.storyActTagEl) this.storyActTagEl.textContent = act.actTag;
    if (this.storySpeakerEl) this.storySpeakerEl.textContent = act.speakerName;
    if (this.storyLineEl) this.storyLineEl.textContent = act.line;

    this.storyBannerEl?.classList.add('visible');
    if (this.storyTimeoutId !== null) {
      window.clearTimeout(this.storyTimeoutId);
    }
    this.storyTimeoutId = window.setTimeout(() => {
      this.storyBannerEl?.classList.remove('visible');
      this.activeStoryAct = null;
      this.storyTimeoutId = null;
    }, 3500);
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
    this.activeStoryAct = null;

    if (this.bossWarnTimeoutId !== null) {
      window.clearTimeout(this.bossWarnTimeoutId);
      this.bossWarnTimeoutId = null;
    }
    if (this.storyTimeoutId !== null) {
      window.clearTimeout(this.storyTimeoutId);
      this.storyTimeoutId = null;
    }

    this.confetti.stop();
    this.backdropEl?.classList.remove('visible');
    this.storyBannerEl?.classList.remove('visible');
    this.bossWarningEl?.classList.remove('visible');
    this.bossWrapEl?.classList.remove('visible');
    this.endOverlayEl?.classList.remove('visible');
    this.endNewRecordEl?.classList.remove('visible');
    this.endTributeEl?.classList.remove('visible');
    this.endEpilogueEl?.classList.remove('visible');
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
    this.touchPunchBtnEl?.classList.toggle('ready', ready);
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
      if (this.levelMobileEl) {
        this.levelMobileEl.textContent = levelText;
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
    this.setPlayingActive(false);

    const s = i18n.t();
    this.backdropEl?.classList.add('visible');
    if (this.endOverlayEl) {
      this.endOverlayEl.dataset.kind = kind;
      this.endOverlayEl.classList.add('visible');
    }
    if (this.endTitleEl) {
      this.endTitleEl.textContent =
        kind === 'victory' ? s.victoryTitle : s.gameOverTitle;
    }
    this.endTributeEl?.classList.toggle('visible', kind === 'victory');
    this.endEpilogueEl?.classList.toggle('visible', kind === 'victory');
    if (this.epilogueCap1El) this.epilogueCap1El.textContent = s.epilogue1;
    if (this.epilogueCap2El) this.epilogueCap2El.textContent = s.epilogue2;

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
    this.renderLeaderboard(
      this.endLeaderboardEl,
      stats.leaderboard,
      stats.newEntryIndex
    );

    if (kind === 'victory') {
      this.confetti.burstFireworks();
    } else {
      this.confetti.stop();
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
