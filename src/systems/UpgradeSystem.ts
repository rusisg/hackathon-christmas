import { UpgradeId } from '../i18n/i18n';

export interface UpgradeCardOption {
  id: UpgradeId;
  currentLevel: number;
  nextLevel: number;
  maxLevel: number;
  isConsumable: boolean;
  accentColor: string;
  iconSvg: string;
}

export interface UpgradeModifiers {
  snowballRadiusMult: number;
  snowballOrbitSpeedMult: number;
  snowballDamageMult: number;
  snowballKnockbackMult: number;
  iceSpeedBonus: number;
  frostShockwaveLevel: number;
  ramScaleMult: number;
  ramRangeBonus: number;
  ramDamageMult: number;
  ramIceWidthBonus: number;
  ramCooldownMult: number;
  twinWallCount: number;
  buranLevel: number;
  buranInterval: number;
  buranRadius: number;
  buranDamage: number;
  buranFreezeDuration: number;
  dombraLevel: number;
  dombraInterval: number;
  dombraRadius: number;
  dombraDamage: number;
  shanyrakLevel: number;
  shanyrakRadius: number;
  shanyrakTickDamage: number;
}

export interface UpgradeApplyEffect {
  healPct: number;
  surgeSeconds: number;
  triggerBuranNow: boolean;
  triggerDombraNow: boolean;
}

interface UpgradeDefinition {
  id: UpgradeId;
  maxLevel: number;
  isConsumable: boolean;
  accentColor: string;
  iconSvg: string;
}

const UPGRADE_DEFINITIONS: readonly UpgradeDefinition[] = [
  {
    id: 'avalanche_roller',
    maxLevel: 5,
    isConsumable: false,
    accentColor: '#EAF6FF',
    iconSvg: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">
      <rect x="4" y="2" width="8" height="12" fill="#111629"/>
      <rect x="2" y="4" width="12" height="8" fill="#111629"/>
      <rect x="3" y="3" width="10" height="10" fill="#111629"/>
      <rect x="4" y="3" width="8" height="10" fill="#CBE6FF"/>
      <rect x="3" y="4" width="10" height="8" fill="#CBE6FF"/>
      <rect x="4" y="4" width="5" height="5" fill="#EAF6FF"/>
      <rect x="5" y="4" width="3" height="2" fill="#FFFFFF"/>
      <rect x="8" y="9" width="4" height="3" fill="#7EA6D9"/>
      <rect x="6" y="7" width="2" height="2" fill="#5CEBFF"/>
    </svg>`,
  },
  {
    id: 'turbo_ski_blades',
    maxLevel: 5,
    isConsumable: false,
    accentColor: '#38E8FF',
    iconSvg: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">
      <rect x="4" y="2" width="6" height="8" fill="#111629"/>
      <rect x="5" y="3" width="4" height="6" fill="#FF2E54"/>
      <rect x="5" y="3" width="4" height="2" fill="#FFD166"/>
      <rect x="4" y="8" width="8" height="3" fill="#111629"/>
      <rect x="5" y="9" width="6" height="1" fill="#EAF6FF"/>
      <rect x="1" y="11" width="14" height="3" fill="#111629"/>
      <rect x="2" y="12" width="11" height="1" fill="#5CEBFF"/>
      <rect x="12" y="10" width="2" height="2" fill="#D8FFFF"/>
      <rect x="1" y="6" width="2" height="1" fill="#5CEBFF"/>
      <rect x="2" y="4" width="1" height="1" fill="#D8FFFF"/>
    </svg>`,
  },
  {
    id: 'mega_snow_ram',
    maxLevel: 5,
    isConsumable: false,
    accentColor: '#5CEBFF',
    iconSvg: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">
      <rect x="2" y="2" width="3" height="3" fill="#5CEBFF"/>
      <rect x="6" y="1" width="4" height="4" fill="#D8FFFF"/>
      <rect x="11" y="2" width="3" height="3" fill="#5CEBFF"/>
      <rect x="1" y="4" width="14" height="10" fill="#111629"/>
      <rect x="2" y="5" width="12" height="8" fill="#CBE6FF"/>
      <rect x="2" y="5" width="12" height="3" fill="#EAF6FF"/>
      <rect x="3" y="6" width="4" height="1" fill="#FFFFFF"/>
      <rect x="9" y="6" width="3" height="1" fill="#FFFFFF"/>
      <rect x="2" y="11" width="12" height="2" fill="#1CC8E8"/>
    </svg>`,
  },
  {
    id: 'twin_wall_punch',
    maxLevel: 3,
    isConsumable: false,
    accentColor: '#FF2E54',
    iconSvg: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">
      <rect x="1" y="2" width="6" height="5" fill="#111629"/>
      <rect x="2" y="3" width="4" height="3" fill="#5CEBFF"/>
      <rect x="9" y="2" width="6" height="5" fill="#111629"/>
      <rect x="10" y="3" width="4" height="3" fill="#5CEBFF"/>
      <rect x="5" y="8" width="6" height="6" fill="#111629"/>
      <rect x="6" y="9" width="4" height="4" fill="#FFE0BC"/>
      <rect x="4" y="10" width="2" height="3" fill="#FF2E54"/>
      <rect x="10" y="10" width="2" height="3" fill="#FF2E54"/>
      <rect x="7" y="7" width="2" height="1" fill="#FFD166"/>
    </svg>`,
  },
  {
    id: 'karaganda_buran',
    maxLevel: 5,
    isConsumable: false,
    accentColor: '#FFD166',
    iconSvg: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">
      <rect x="7" y="1" width="2" height="14" fill="#38E8FF"/>
      <rect x="1" y="7" width="14" height="2" fill="#38E8FF"/>
      <rect x="3" y="3" width="2" height="2" fill="#FFD166"/>
      <rect x="11" y="3" width="2" height="2" fill="#FFD166"/>
      <rect x="3" y="11" width="2" height="2" fill="#FFD166"/>
      <rect x="11" y="11" width="2" height="2" fill="#FFD166"/>
      <rect x="5" y="5" width="6" height="6" fill="#111629"/>
      <rect x="6" y="6" width="4" height="4" fill="#FFD166"/>
      <rect x="7" y="7" width="2" height="2" fill="#FFFFFF"/>
    </svg>`,
  },
  {
    id: 'dombra_kuy',
    maxLevel: 5,
    isConsumable: false,
    accentColor: '#38E8FF',
    iconSvg: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">
      <rect x="11" y="1" width="3" height="2" fill="#FFD166"/>
      <rect x="9" y="2" width="3" height="2" fill="#8D5524"/>
      <rect x="7" y="4" width="3" height="3" fill="#B0723C"/>
      <rect x="4" y="6" width="6" height="8" fill="#111629"/>
      <rect x="3" y="8" width="8" height="5" fill="#111629"/>
      <rect x="4" y="8" width="6" height="5" fill="#B0723C"/>
      <rect x="5" y="9" width="4" height="3" fill="#FFD166"/>
      <rect x="6" y="10" width="2" height="1" fill="#111629"/>
      <rect x="1" y="5" width="2" height="2" fill="#38E8FF"/>
      <rect x="12" y="11" width="2" height="2" fill="#38E8FF"/>
    </svg>`,
  },
  {
    id: 'shanyrak_aura',
    maxLevel: 5,
    isConsumable: false,
    accentColor: '#FFD166',
    iconSvg: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">
      <rect x="4" y="1" width="8" height="14" fill="#111629"/>
      <rect x="1" y="4" width="14" height="8" fill="#111629"/>
      <rect x="3" y="2" width="10" height="12" fill="#38E8FF"/>
      <rect x="2" y="3" width="12" height="10" fill="#38E8FF"/>
      <rect x="4" y="3" width="8" height="10" fill="#192138"/>
      <rect x="3" y="4" width="10" height="8" fill="#192138"/>
      <rect x="5" y="3" width="6" height="10" fill="#FFD166"/>
      <rect x="3" y="5" width="10" height="6" fill="#FFD166"/>
      <rect x="5" y="5" width="6" height="6" fill="#192138"/>
      <rect x="7" y="4" width="2" height="8" fill="#FFF7D6"/>
      <rect x="4" y="7" width="8" height="2" fill="#FFF7D6"/>
    </svg>`,
  },
  {
    id: 'hot_tea_baursak',
    maxLevel: 99,
    isConsumable: true,
    accentColor: '#FF9F1C',
    iconSvg: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">
      <rect x="4" y="1" width="1" height="3" fill="#EAF6FF"/>
      <rect x="8" y="2" width="1" height="2" fill="#EAF6FF"/>
      <rect x="2" y="5" width="8" height="9" fill="#111629"/>
      <rect x="10" y="7" width="2" height="4" fill="#111629"/>
      <rect x="3" y="6" width="6" height="7" fill="#38E8FF"/>
      <rect x="3" y="6" width="6" height="2" fill="#FF9F1C"/>
      <rect x="9" y="9" width="6" height="5" fill="#111629"/>
      <rect x="10" y="10" width="4" height="3" fill="#FFD166"/>
      <rect x="11" y="10" width="2" height="1" fill="#FFF7D6"/>
    </svg>`,
  },
];

export class UpgradeSystem {
  private levels: Record<UpgradeId, number> = {
    avalanche_roller: 0,
    turbo_ski_blades: 0,
    mega_snow_ram: 0,
    twin_wall_punch: 0,
    karaganda_buran: 0,
    hot_tea_baursak: 0,
    dombra_kuy: 0,
    shanyrak_aura: 0,
  };

  public reset(): void {
    this.levels = {
      avalanche_roller: 0,
      turbo_ski_blades: 0,
      mega_snow_ram: 0,
      twin_wall_punch: 0,
      karaganda_buran: 0,
      hot_tea_baursak: 0,
      dombra_kuy: 0,
      shanyrak_aura: 0,
    };
  }

  public getLevel(id: UpgradeId): number {
    return this.levels[id];
  }

  public rollChoices(count = 3): UpgradeCardOption[] {
    const eligible = UPGRADE_DEFINITIONS.filter(
      (def) => def.isConsumable || this.levels[def.id] < def.maxLevel
    );

    const nonConsumables = eligible.filter((d) => !d.isConsumable);
    const consumables = eligible.filter((d) => d.isConsumable);

    for (let i = nonConsumables.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = nonConsumables[i];
      nonConsumables[i] = nonConsumables[j];
      nonConsumables[j] = tmp;
    }

    const pool = [...nonConsumables];
    if (consumables.length > 0) {
      const insertIdx = Math.min(
        pool.length,
        Math.floor(Math.random() * (pool.length + 1))
      );
      pool.splice(insertIdx, 0, consumables[0]);
    }

    const chosen = pool.slice(0, count);
    while (chosen.length < count && consumables.length > 0) {
      chosen.push(consumables[0]);
    }

    return chosen.map((def) => {
      const cur = this.levels[def.id];
      return {
        id: def.id,
        currentLevel: cur,
        nextLevel: def.isConsumable ? cur + 1 : Math.min(def.maxLevel, cur + 1),
        maxLevel: def.maxLevel,
        isConsumable: def.isConsumable,
        accentColor: def.accentColor,
        iconSvg: def.iconSvg,
      };
    });
  }

  public applyUpgrade(id: UpgradeId): UpgradeApplyEffect {
    const prev = this.levels[id];
    const def = UPGRADE_DEFINITIONS.find((d) => d.id === id);
    if (def) {
      this.levels[id] = def.isConsumable
        ? prev + 1
        : Math.min(def.maxLevel, prev + 1);
    }

    if (id === 'hot_tea_baursak') {
      return {
        healPct: 0.35,
        surgeSeconds: 4.0,
        triggerBuranNow: false,
        triggerDombraNow: false,
      };
    }

    if (id === 'karaganda_buran' && prev === 0) {
      return {
        healPct: 0,
        surgeSeconds: 0,
        triggerBuranNow: true,
        triggerDombraNow: false,
      };
    }

    if (id === 'dombra_kuy' && prev === 0) {
      return {
        healPct: 0,
        surgeSeconds: 0,
        triggerBuranNow: false,
        triggerDombraNow: true,
      };
    }

    return {
      healPct: 0,
      surgeSeconds: 0,
      triggerBuranNow: false,
      triggerDombraNow: false,
    };
  }

  public getModifiers(): UpgradeModifiers {
    const roller = this.levels.avalanche_roller;
    const ski = this.levels.turbo_ski_blades;
    const mega = this.levels.mega_snow_ram;
    const twin = this.levels.twin_wall_punch;
    const buran = this.levels.karaganda_buran;
    const dombra = this.levels.dombra_kuy;
    const shanyrak = this.levels.shanyrak_aura;

    return {
      snowballRadiusMult: 1 + roller * 0.18,
      snowballOrbitSpeedMult: 1 + roller * 0.16,
      snowballDamageMult: 1 + roller * 0.25,
      snowballKnockbackMult: 1 + roller * 0.25,

      iceSpeedBonus: ski * 0.12,
      frostShockwaveLevel: ski,

      ramScaleMult: 1 + mega * 0.22,
      ramRangeBonus: mega * 55,
      ramDamageMult: 1 + mega * 0.22,
      ramIceWidthBonus: mega * 5,
      ramCooldownMult: twin >= 3 ? 0.75 : 1.0,

      twinWallCount: twin === 0 ? 1 : twin === 1 ? 2 : 3,

      buranLevel: buran,
      buranInterval: buran > 0 ? Math.max(5.5, 11.5 - (buran - 1) * 1.4) : 99,
      buranRadius: buran > 0 ? 110 + buran * 22 : 0,
      buranDamage: buran > 0 ? 28 + buran * 14 : 0,
      buranFreezeDuration: 2.2,

      dombraLevel: dombra,
      dombraInterval: dombra > 0 ? Math.max(2.2, 4.4 - (dombra - 1) * 0.45) : 99,
      dombraRadius: dombra > 0 ? 84 + dombra * 16 : 0,
      dombraDamage: dombra > 0 ? 20 + dombra * 10 : 0,

      shanyrakLevel: shanyrak,
      shanyrakRadius: shanyrak > 0 ? 34 + shanyrak * 7 : 0,
      shanyrakTickDamage: shanyrak > 0 ? 8 + shanyrak * 5 : 0,
    };
  }
}
