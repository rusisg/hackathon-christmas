import { TerrainZone } from '../constants';

export type LanguageCode = 'EN' | 'RU' | 'KK';

export type UpgradeId =
  | 'avalanche_roller'
  | 'turbo_ski_blades'
  | 'mega_snow_ram'
  | 'twin_wall_punch'
  | 'karaganda_buran'
  | 'hot_tea_baursak';

export interface UpgradeLocaleText {
  name: string;
  desc: string;
}

export interface LocaleStrings {
  gameTitle: string;
  gameSubtitle: string;
  playButton: string;
  bestScoreLabel: string;
  bestTimeLabel: string;
  comic1: string;
  comic2: string;
  comic3: string;

  tutMoveSki: string;
  tutRollSnow: string;
  tutPunchWall: string;

  levelUpTitle: string;
  levelUpSub: string;
  maxBadge: string;
  instantBadge: string;
  cardPickHint: string;
  upgrades: Record<UpgradeId, UpgradeLocaleText>;

  hpLabel: string;
  snowLabel: string;
  levelPrefix: string;
  killsLabel: string;
  readyBadge: string;
  bossName: string;
  bossWarning: string;
  victoryTitle: string;
  gameOverTitle: string;
  newRecordBadge: string;
  restartPrompt: string;
  playAgainBtn: string;
  statsKills: string;
  statsRams: string;
  statsLevel: string;
  statsTime: string;
  statsScore: string;
  moveHint: string;
  spaceHint: string;
  restartHint: string;
  muteHint: string;
  restartedToast: string;
  zones: Record<TerrainZone, string>;
}

export const TRANSLATIONS: Record<LanguageCode, LocaleStrings> = {
  EN: {
    gameTitle: 'NUTCRACKER: SNOWSTORM SURVIVORS',
    gameSubtitle: 'SNOW DECIDES EVERYTHING',
    playButton: 'PLAY',
    bestScoreLabel: 'BEST SCORE',
    bestTimeLabel: 'BEST TIME',
    comic1: '1. MIDNIGHT CHIMES!',
    comic2: '2. MOUSE KING STEALS THE STAR!',
    comic3: '3. NUTCRACKER ROLLS OUT!',

    tutMoveSki: '[WASD] SKI ON ICE!',
    tutRollSnow: 'ROLL IN DEEP SNOW -> 50%',
    tutPunchWall: '[SPACE] PUNCH SNOW-RAM!',

    levelUpTitle: 'LEVEL UP!',
    levelUpSub: 'CHOOSE AN UPGRADE [1 / 2 / 3]',
    maxBadge: 'MAX',
    instantBadge: 'INSTANT',
    cardPickHint: 'CLICK OR PRESS',
    upgrades: {
      avalanche_roller: {
        name: 'AVALANCHE ROLLER',
        desc: 'BIGGER SNOWBALL, FASTER ORBIT, +25% KNOCKBACK & DMG.',
      },
      turbo_ski_blades: {
        name: 'TURBO SKI-BLADES',
        desc: '+12% ICE SPEED & FROST SHOCKWAVES WHEN SKIING!',
      },
      mega_snow_ram: {
        name: 'MEGA SNOW-RAM',
        desc: 'WIDER PUNCHED WALL, LONGER RANGE & WIDER ICE TRAIL!',
      },
      twin_wall_punch: {
        name: 'TWIN-WALL PUNCH',
        desc: 'LAUNCHES ANGLED SNOW-RAM WALLS IN V-FORMATION!',
      },
      karaganda_buran: {
        name: 'KARAGANDA BURAN',
        desc: 'STEPPE BLIZZARD RING FREEZES & CRUSHES NEARBY MICE!',
      },
      hot_tea_baursak: {
        name: 'HOT TEA & BAURSAK',
        desc: 'HEALS 35% HP + 4S GOLDEN SPEED & FIRE-RATE SURGE!',
      },
    },

    hpLabel: 'HP',
    snowLabel: 'SNOW',
    levelPrefix: 'LV',
    killsLabel: 'KILLS',
    readyBadge: 'READY!',
    bossName: 'THE MOUSE KING',
    bossWarning: 'WARNING! THE MOUSE KING ARRIVES!',
    victoryTitle: 'VICTORY!',
    gameOverTitle: 'GAME OVER',
    newRecordBadge: 'NEW RECORD!',
    restartPrompt: 'PRESS [R] OR CLICK TO PLAY AGAIN',
    playAgainBtn: 'PLAY AGAIN [R]',
    statsKills: 'MICE DEFEATED',
    statsRams: 'SNOW-RAMS',
    statsLevel: 'LEVEL',
    statsTime: 'SURVIVAL TIME',
    statsScore: 'FINAL SCORE',
    moveHint: 'MOVE/SKI',
    spaceHint: 'SNOW WALL',
    restartHint: 'RESTART',
    muteHint: 'MUTE',
    restartedToast: 'ARENA RESET!',
    zones: {
      snow: 'MOONLIT SNOW',
      deep_snow: 'DEEP SNOWDRIFT',
      ice: 'TURBO ICE +52%',
      heat: 'HEARTH MELT ZONE',
    },
  },
  RU: {
    gameTitle: 'ЩЕЛКУНЧИК: СНЕЖНЫЙ ШТОРМ',
    gameSubtitle: 'ВСЁ РЕШАЕТ СНЕГ',
    playButton: 'ИГРАТЬ',
    bestScoreLabel: 'РЕКОРД',
    bestTimeLabel: 'ЛУЧШЕЕ ВРЕМЯ',
    comic1: '1. ПОЛНОЧЬ БЬЁТ!',
    comic2: '2. МЫШИНЫЙ КОРОЛЬ УКРАЛ ЗВЕЗДУ!',
    comic3: '3. ЩЕЛКУНЧИК ВРЫВАЕТСЯ В БОЙ!',

    tutMoveSki: '[WASD] СКОЛЬЗИ ПО ЛЬДУ!',
    tutRollSnow: 'КАТАЙ В СУГРОБЕ -> 50%',
    tutPunchWall: '[SPACE] БЕЙ СНЕГО-ТАРАН!',

    levelUpTitle: 'НОВЫЙ УРОВЕНЬ!',
    levelUpSub: 'ВЫБЕРИ УЛУЧШЕНИЕ [1 / 2 / 3]',
    maxBadge: 'МАКС',
    instantBadge: 'БОНУС',
    cardPickHint: 'КЛИК ИЛИ',
    upgrades: {
      avalanche_roller: {
        name: 'ЛАВИННЫЙ КОМ',
        desc: 'КРУПНЕЕ КОМ, БЫСТРЕЕ ВРАЩЕНИЕ, +25% УРОН И ОТБРОС.',
      },
      turbo_ski_blades: {
        name: 'ТУРБО-КОНЬКИ',
        desc: '+12% СКОРОСТИ НА ЛЬДУ И ЛЕДЯНАЯ ВОЛНА ПРИ ВХОДЕ!',
      },
      mega_snow_ram: {
        name: 'МЕГА СНЕГО-ТАРАН',
        desc: 'ШИРЕ СТЕНА, ДАЛЬШЕ ПОЛЁТ И ШИРЕ ЛЕДЯНАЯ ТРАССА!',
      },
      twin_wall_punch: {
        name: 'ДВОЙНОЙ УДАР',
        desc: 'ЗАПУСКАЕТ ВЕЕР СНЕЖНЫХ СТЕН ПО [SPACE]!',
      },
      karaganda_buran: {
        name: 'КАРАГАНДИНСКИЙ БУРАН',
        desc: 'БИРЮЗОВО-ЗОЛОТОЙ БУРАН ЗАМОРАЖИВАЕТ И БЬЁТ МЫШЕЙ!',
      },
      hot_tea_baursak: {
        name: 'ЧАЙ И БАУРСАКИ',
        desc: '+35% ХП МГНОВЕННО И 4С ЗОЛОТОГО УСКОРЕНИЯ!',
      },
    },

    hpLabel: 'ХП',
    snowLabel: 'СНЕГ',
    levelPrefix: 'УР',
    killsLabel: 'СЧЁТ',
    readyBadge: 'ГОТОВО!',
    bossName: 'МЫШИНЫЙ КОРОЛЬ',
    bossWarning: 'ТРЕВОГА! МЫШИНЫЙ КОРОЛЬ ИДЁТ!',
    victoryTitle: 'ПОБЕДА!',
    gameOverTitle: 'ПОРАЖЕНИЕ',
    newRecordBadge: 'НОВЫЙ РЕКОРД!',
    restartPrompt: 'НАЖМИ [R] ЧТОБЫ СЫГРАТЬ СНОВА',
    playAgainBtn: 'ИГРАТЬ СНОВА [R]',
    statsKills: 'МЫШЕЙ ПОВЕРЖЕНО',
    statsRams: 'СНЕГО-ТАРАНОВ',
    statsLevel: 'УРОВЕНЬ',
    statsTime: 'ВРЕМЯ В БОЮ',
    statsScore: 'ИТОГОВЫЙ СЧЁТ',
    moveHint: 'ХОД/ЛЁД',
    spaceHint: 'СТЕНА',
    restartHint: 'РЕСТАРТ',
    muteHint: 'ЗВУК',
    restartedToast: 'АРЕНА ОБНОВЛЕНА!',
    zones: {
      snow: 'НОЧНОЙ СНЕГ',
      deep_snow: 'ГЛУБОКИЙ СУГРОБ',
      ice: 'ТУРБО-ЛЁД +52%',
      heat: 'ЗОНА ТАЯНИЯ',
    },
  },
  KK: {
    gameTitle: 'ЩЕЛКУНЧИК: ҚАРЛЫ ДАУЫЛ',
    gameSubtitle: 'БӘРІН ҚАР ШЕШЕДІ',
    playButton: 'ОЙНАУ',
    bestScoreLabel: 'ҮЗДІК ҰПАЙ',
    bestTimeLabel: 'ҮЗДІК УАҚЫТ',
    comic1: '1. ТҮН ОРТАСЫ СОҚТЫ!',
    comic2: '2. ТЫШҚАН ПАТША ЖҰЛДЫЗДЫ ҰРЛАДЫ!',
    comic3: '3. ЩЕЛКУНЧИК ШАЙҚАСҚА ШЫҚТЫ!',

    tutMoveSki: '[WASD] МҰЗДА СЫРҒАНА!',
    tutRollSnow: 'ҚАРДА ДӨҢГЕЛЕТ -> 50%',
    tutPunchWall: '[SPACE] ҚАР ТАРАН СОҚ!',

    levelUpTitle: 'ЖАҢА ДЕҢГЕЙ!',
    levelUpSub: 'КҮШЕЙТУ ТАҢДА [1 / 2 / 3]',
    maxBadge: 'МАКС',
    instantBadge: 'БОНУС',
    cardPickHint: 'БАСУ НЕМЕСЕ',
    upgrades: {
      avalanche_roller: {
        name: 'КӨШКІН ДОМАЛАҚ',
        desc: 'ҚАР ДОМАЛАҒЫ ҮЛКЕЙІП, +25% СОҚҚЫ МЕН ИТЕРУ БЕРЕДІ.',
      },
      turbo_ski_blades: {
        name: 'ТУРБО КОНЬКИ',
        desc: 'МҰЗДА +12% ЖЫЛДАМДЫҚ ЖӘНЕ МҰЗ ТОЛҚЫНЫН ШЫҒАРАДЫ!',
      },
      mega_snow_ram: {
        name: 'МЕГА ҚАР-ТАРАН',
        desc: 'КЕҢІРЕК ҚАБЫРҒА, АЛЫС ҰШУ ЖӘНЕ КЕҢ МҰЗ ЖОЛЫ!',
      },
      twin_wall_punch: {
        name: 'ҚОС СОҚҚЫ',
        desc: '[SPACE] БАСҚАНДА ҚИҒАШ ҚАБЫРҒАЛАР ҰШЫРАДЫ!',
      },
      karaganda_buran: {
        name: 'ҚАРАҒАНДЫ БОРАНЫ',
        desc: 'КӨГІЛДІР-АЛТЫН БОРАН ТЫШҚАНДАРДЫ ҚАТЫРЫП ҰРАДЫ!',
      },
      hot_tea_baursak: {
        name: 'ЫСТЫҚ ШАЙ МЕН БАУЫРСАҚ',
        desc: '35% HP ЕМДЕЙДІ + 4С АЛТЫН ЖЫЛДАМДЫҚ ПЕН КҮШ!',
      },
    },

    hpLabel: 'HP',
    snowLabel: 'ҚАР',
    levelPrefix: 'ДЕҢ',
    killsLabel: 'ЖОЙЫЛДЫ',
    readyBadge: 'ДАЙЫН!',
    bossName: 'ТЫШҚАН ПАТШАСЫ',
    bossWarning: 'ДАБЫЛ! ТЫШҚАН ПАТШАСЫ КЕЛДІ!',
    victoryTitle: 'ЖЕҢІС!',
    gameOverTitle: 'ОЙЫН АЯҚТАЛДЫ',
    newRecordBadge: 'ЖАҢА РЕКОРД!',
    restartPrompt: 'ҚАЙТА ОЙНАУ ҮШІН [R] БАСЫҢЫЗ',
    playAgainBtn: 'ҚАЙТА ОЙНАУ [R]',
    statsKills: 'ЖОЙЫЛҒАН ТЫШҚАН',
    statsRams: 'ҚАР-ТАРАНДАР',
    statsLevel: 'ДЕҢГЕЙ',
    statsTime: 'ТӨЗГЕН УАҚЫТ',
    statsScore: 'ҚОРЫТЫНДЫ ҰПАЙ',
    moveHint: 'ЖҮРУ/МҰЗ',
    spaceHint: 'ҚАР ҚАБЫРҒА',
    restartHint: 'ҚАЙТА',
    muteHint: 'ДЫБЫС',
    restartedToast: 'АРЕНА ЖАҢАРТЫЛДЫ!',
    zones: {
      snow: 'ТҮНГІ ҚАР',
      deep_snow: 'ҚАЛЫҢ КҮРТІК',
      ice: 'ТУРБО МҰЗ +52%',
      heat: 'ЕРІТУ АЙМАҒЫ',
    },
  },
};

class I18nService {
  private currentLang: LanguageCode = 'EN';

  public get lang(): LanguageCode {
    return this.currentLang;
  }

  public setLanguage(lang: LanguageCode): void {
    this.currentLang = lang;
  }

  public t(): LocaleStrings {
    return TRANSLATIONS[this.currentLang];
  }
}

export const i18n = new I18nService();
