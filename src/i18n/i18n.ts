import { TerrainZone } from '../constants';

export type LanguageCode = 'EN' | 'RU' | 'KK';

export type StoryActKey = 'act1' | 'act2' | 'act3' | 'act4';
export type StorySpeaker = 'marie' | 'drosselmeyer' | 'mouseking' | 'nutcracker';

export type UpgradeId =
  | 'avalanche_roller'
  | 'turbo_ski_blades'
  | 'mega_snow_ram'
  | 'twin_wall_punch'
  | 'karaganda_buran'
  | 'hot_tea_baursak'
  | 'dombra_kuy'
  | 'shanyrak_aura';

export interface UpgradeLocaleText {
  name: string;
  desc: string;
}

export interface StoryActLocale {
  actTag: string;
  speaker: StorySpeaker;
  speakerName: string;
  line: string;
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

  storyActs: Record<StoryActKey, StoryActLocale>;
  epilogue1: string;
  epilogue2: string;

  modeNormal: string;
  modeHardcore: string;
  modeNormalShort: string;
  modeHardcoreShort: string;
  modeHardcoreHint: string;

  topScoresTitle: string;
  colRank: string;
  colScore: string;
  colKills: string;
  colMode: string;
  noScoresYet: string;

  tutMoveSki: string;
  tutRollSnow: string;
  tutPunchWall: string;

  levelUpTitle: string;
  levelUpSub: string;
  newUpgradePrefix: string;
  maxBadge: string;
  instantBadge: string;
  cardPickHint: string;
  levelUpToast: string;
  upgrades: Record<UpgradeId, UpgradeLocaleText>;

  hpLabel: string;
  snowLabel: string;
  hpUnit: string;
  snowUnit: string;
  levelPrefix: string;
  killsLabel: string;
  readyBadge: string;
  audioOn: string;
  audioOff: string;
  touchLabel: string;
  touchOn: string;
  touchOff: string;
  punchBtnLabel: string;

  bossName: string;
  bossWarning: string;
  victoryTitle: string;
  gameOverTitle: string;
  newRecordBadge: string;
  terriconTribute: string;
  terrikonPopup: string;
  baursakPickupBanner: string;
  yurtHospitality: string;
  qurtPickup: string;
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
    comic1: '1. DROSSELMEYER GIFTS MARIE THE NUTCRACKER!',
    comic2: '2. MOUSE KING CURSES HIM & STEALS THE STAR!',
    comic3: '3. TOYS AWAKEN IN SNOW TO BREAK THE SPELL!',

    storyActs: {
      act1: {
        actTag: 'ACT I — MIDNIGHT STRIKES',
        speaker: 'marie',
        speakerName: 'MARIE',
        line: 'THE CLOCK STRUCK TWELVE! THE TOYS ARE ALIVE AND MICE ARE SWARMING!',
      },
      act2: {
        actTag: 'ACT II — TOY GUARD MARCH',
        speaker: 'drosselmeyer',
        speakerName: 'DROSSELMEYER',
        line: 'USE THE WINTER MAGIC! ROLL SNOWDRIFTS & SMASH SNOW-RAMS ON ICE!',
      },
      act3: {
        actTag: 'ACT III — ROYAL FLAMES',
        speaker: 'mouseking',
        speakerName: 'MOUSE KING',
        line: 'CANDLE-BEARERS, FORWARD! MELT EVERY SNOW WALL TO ASH!',
      },
      act4: {
        actTag: 'ACT IV — BREAKING THE CURSE',
        speaker: 'nutcracker',
        speakerName: 'NUTCRACKER',
        line: 'YOUR CROWN FALLS TONIGHT! SNOW DECIDES EVERYTHING!',
      },
    },
    epilogue1: '1. THE MOUSE KING’S CROWN SHATTERS IN THE SNOW!',
    epilogue2: '2. CURSE BROKEN! PRINCE & MARIE UNDER THE RESTORED STAR!',

    modeNormal: 'NORMAL (4:00)',
    modeHardcore: 'BURAN HARDCORE (1.5x)',
    modeNormalShort: 'NORM',
    modeHardcoreShort: 'HARD',
    modeHardcoreHint: 'FASTER HORDES & STRONGER MOUSE KING!',

    topScoresTitle: 'TOP-5 HIGH SCORES',
    colRank: '#',
    colScore: 'SCORE',
    colKills: 'KILLS',
    colMode: 'MODE',
    noScoresYet: 'NO RUNS RECORDED YET — HIT PLAY!',

    tutMoveSki: '[WASD] SKI ON ICE!',
    tutRollSnow: 'ROLL IN DEEP SNOW -> 50%',
    tutPunchWall: '[SPACE] PUNCH SNOW-RAM!',

    levelUpTitle: 'LEVEL UP!',
    levelUpSub: 'CHOOSE AN UPGRADE [1 / 2 / 3]',
    newUpgradePrefix: 'NEW',
    maxBadge: 'MAX',
    instantBadge: 'INSTANT',
    cardPickHint: 'TAP OR PRESS',
    levelUpToast: 'LEVEL UP!',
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
      dombra_kuy: {
        name: 'DOMBRA KUY WAVE',
        desc: 'PENTATONIC KUY PLUCKS BLAST TURQUOISE-GOLD SOUND RINGS!',
      },
      shanyrak_aura: {
        name: 'SHANYRAK FROST AURA',
        desc: 'ROTATING GOLDEN SHANYRAK CHILLS & DAMAGES NEARBY MICE!',
      },
    },

    hpLabel: 'HP',
    snowLabel: 'SNOW',
    hpUnit: 'HP',
    snowUnit: 'SNOW',
    levelPrefix: 'LV',
    killsLabel: 'KILLS',
    readyBadge: 'READY!',
    audioOn: 'ON',
    audioOff: 'OFF',
    touchLabel: 'TOUCH',
    touchOn: 'ON',
    touchOff: 'OFF',
    punchBtnLabel: 'PUNCH',

    bossName: 'THE MOUSE KING',
    bossWarning: 'WARNING! THE MOUSE KING ARRIVES!',
    victoryTitle: 'VICTORY!',
    gameOverTitle: 'GAME OVER',
    newRecordBadge: 'NEW RECORD!',
    terriconTribute: 'TERRICON VALLEY TRIBUTE',
    terrikonPopup: 'KARAGANDA TERRIKON!',
    baursakPickupBanner: 'BAURSAK & SHAI!',
    yurtHospitality: 'HOSPITALITY! +15 HP',
    qurtPickup: 'QURT! +30% SNOW +50',
    restartPrompt: 'PRESS [R] OR TAP PLAY AGAIN',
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
    comic1: '1. ДРОССЕЛЬМЕЙЕР ДАРИТ МАРИ ЩЕЛКУНЧИКА!',
    comic2: '2. В ПОЛНОЧЬ МЫШИНЫЙ КОРОЛЬ КРАДЁТ ЗВЕЗДУ!',
    comic3: '3. ИГРУШКИ ОЖИВАЮТ В СНЕГУ — СНИМИ ЧАРЫ!',

    storyActs: {
      act1: {
        actTag: 'АКТ I — ПОЛНОЧЬ БЬЁТ',
        speaker: 'marie',
        speakerName: 'МАРИ',
        line: 'ЧАСЫ ПРОБИЛИ 12! ИГРУШКИ ОЖИЛИ, А ПОЛЧИЩА МЫШЕЙ УЖЕ ЗДЕСЬ!',
      },
      act2: {
        actTag: 'АКТ II — МАРШ ГВАРДИИ',
        speaker: 'drosselmeyer',
        speakerName: 'ДРОССЕЛЬМЕЙЕР',
        line: 'РАСКРОЙ ТАЙНУ СНЕГА: КАТАЙ СУГРОБЫ И ПРОБИВАЙ СНЕГО-ТАРАНЫ!',
      },
      act3: {
        actTag: 'АКТ III — ПЛАМЯ КОРОЛЯ',
        speaker: 'mouseking',
        speakerName: 'МЫШИНЫЙ КОРОЛЬ',
        line: 'МЫШИ-ФАКЕЛЬЩИКИ, ВПЕРЁД! РАСТОПИТЕ ВСЕ СНЕЖНЫЕ СТЕНЫ!',
      },
      act4: {
        actTag: 'АКТ IV — СНЯТИЕ ЧАР',
        speaker: 'nutcracker',
        speakerName: 'ЩЕЛКУНЧИК',
        line: 'ТВОЯ КОРОНА ПАДЁТ! ЗДЕСЬ ВСЁ РЕШАЕТ СНЕГ!',
      },
    },
    epilogue1: '1. КОРОНА МЫШИНОГО КОРОЛЯ РАССЫПАЛАСЬ В СНЕГУ!',
    epilogue2: '2. ЧАРЫ СНЯТЫ! ПРИНЦ И МАРИ ПОД СПАСЁННОЙ ЗВЕЗДОЙ!',

    modeNormal: 'ОБЫЧНЫЙ (4:00)',
    modeHardcore: 'БУРАН ХАРДКОР (1.5x)',
    modeNormalShort: 'НОРМ',
    modeHardcoreShort: 'ХАРД',
    modeHardcoreHint: 'БЫСТРЕЕ ОРДЫ И СИЛЬНЕЕ МЫШИНЫЙ КОРОЛЬ!',

    topScoresTitle: 'ТОП-5 РЕКОРДОВ',
    colRank: '#',
    colScore: 'СЧЁТ',
    colKills: 'МЫШИ',
    colMode: 'РЕЖИМ',
    noScoresYet: 'ПОКА НЕТ РЕКОРДОВ — ЖМИ ИГРАТЬ!',

    tutMoveSki: '[WASD] СКОЛЬЗИ ПО ЛЬДУ!',
    tutRollSnow: 'КАТАЙ В СУГРОБЕ -> 50%',
    tutPunchWall: '[SPACE] БЕЙ СНЕГО-ТАРАН!',

    levelUpTitle: 'НОВЫЙ УРОВЕНЬ!',
    levelUpSub: 'ВЫБЕРИ УЛУЧШЕНИЕ [1 / 2 / 3]',
    newUpgradePrefix: 'НОВ',
    maxBadge: 'МАКС',
    instantBadge: 'БОНУС',
    cardPickHint: 'КЛИК ИЛИ',
    levelUpToast: 'НОВЫЙ УРОВЕНЬ!',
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
      dombra_kuy: {
        name: 'ВОЛНА ДОМБРЫ',
        desc: 'ПЕНТАТОНИЧЕСКИЙ КЮЙ БЬЁТ БИРЮЗОВО-ЗОЛОТЫМИ КОЛЬЦАМИ!',
      },
      shanyrak_aura: {
        name: 'АУРА ШАНЫРАКА',
        desc: 'ЗОЛОТОЙ ШАНЫРАК МОРОЗИТ И БЬЁТ БЛИЖАЙШИХ МЫШЕЙ!',
      },
    },

    hpLabel: 'ХП',
    snowLabel: 'СНЕГ',
    hpUnit: 'ХП',
    snowUnit: 'СНЕГ',
    levelPrefix: 'УР',
    killsLabel: 'СЧЁТ',
    readyBadge: 'ГОТОВО!',
    audioOn: 'ВКЛ',
    audioOff: 'ВЫКЛ',
    touchLabel: 'СЕНС',
    touchOn: 'ВКЛ',
    touchOff: 'ВЫКЛ',
    punchBtnLabel: 'УДАР',

    bossName: 'МЫШИНЫЙ КОРОЛЬ',
    bossWarning: 'ТРЕВОГА! МЫШИНЫЙ КОРОЛЬ ИДЁТ!',
    victoryTitle: 'ПОБЕДА!',
    gameOverTitle: 'ПОРАЖЕНИЕ',
    newRecordBadge: 'НОВЫЙ РЕКОРД!',
    terriconTribute: 'ТЕРРИКОНОВАЯ ДОЛИНА',
    terrikonPopup: 'КАРАГАНДА / ТЕРРИКОН!',
    baursakPickupBanner: 'БАУРСАКИ И ЧАЙ!',
    yurtHospitality: 'ГОСТЕПРИИМСТВО! +15 ХП',
    qurtPickup: 'КУРТ! +30% СНЕГ +50',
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
    comic1: '1. ДРОССЕЛЬМЕЙЕР МАРИГЕ ЩЕЛКУНЧИК СЫЙЛАДЫ!',
    comic2: '2. ТҮНДЕ ТЫШҚАН ПАТША ЖҰЛДЫЗДЫ ҰРЛАДЫ!',
    comic3: '3. ОЙЫНШЫҚТАР ОЯНДЫ — СИҚЫРДЫ ЖОЙ!',

    storyActs: {
      act1: {
        actTag: 'I БӨЛІМ — ТҮН ОРТАСЫ',
        speaker: 'marie',
        speakerName: 'МАРИ',
        line: 'САҒАТ 12 СОҚТЫ! ОЙЫНШЫҚТАР ОЯНДЫ, ТЫШҚАНДАР ШАБУЫЛДАУДА!',
      },
      act2: {
        actTag: 'II БӨЛІМ — ҰЛАНДАР ШЕРУІ',
        speaker: 'drosselmeyer',
        speakerName: 'ДРОССЕЛЬМЕЙЕР',
        line: 'ҚАР СИҚЫРЫН ҚОЛДАН: КҮРТІК ЖИНАП, ҚАР-ТАРАН СОҚ!',
      },
      act3: {
        actTag: 'III БӨЛІМ — ОТТЫ ШАМДАР',
        speaker: 'mouseking',
        speakerName: 'ТЫШҚАН ПАТША',
        line: 'ШЫРАҚШЫ ТЫШҚАНДАР, АЛҒА! БАР ҚАР ҚАБЫРҒАНЫ ЕРІТІҢДЕР!',
      },
      act4: {
        actTag: 'IV БӨЛІМ — ДУАНЫ БҰЗУ',
        speaker: 'nutcracker',
        speakerName: 'ЩЕЛКУНЧИК',
        line: 'ТӘЖІҢ БҮГІН ҚҰЛАЙДЫ! БӘРІН ҚАР ШЕШЕДІ!',
      },
    },
    epilogue1: '1. ТЫШҚАН ПАТШАНЫҢ ТӘЖІ ҚАРДА ҚИРАДЫ!',
    epilogue2: '2. ДУА ЖОЙЫЛДЫ! ХАНЗАДА МЕН МАРИ ЖҰЛДЫЗ АСТЫНДА!',

    modeNormal: 'ҚАЛЫПТЫ (4:00)',
    modeHardcore: 'БОРАН ХАРДКОР (1.5x)',
    modeNormalShort: 'ҚАЛП',
    modeHardcoreShort: 'ХАРД',
    modeHardcoreHint: 'ЖЫЛДАМ ТОПТАР МЕН КҮШТІ ТЫШҚАН ПАТША!',

    topScoresTitle: 'ҮЗДІК 5 НӘТИЖЕ',
    colRank: '#',
    colScore: 'ҰПАЙ',
    colKills: 'ТЫШҚАН',
    colMode: 'РЕЖИМ',
    noScoresYet: 'ӘЗІРШЕ НӘТИЖЕ ЖОҚ — ОЙНАУДЫ БАС!',

    tutMoveSki: '[WASD] МҰЗДА СЫРҒАНА!',
    tutRollSnow: 'ҚАРДА ДӨҢГЕЛЕТ -> 50%',
    tutPunchWall: '[SPACE] ҚАР ТАРАН СОҚ!',

    levelUpTitle: 'ЖАҢА ДЕҢГЕЙ!',
    levelUpSub: 'КҮШЕЙТУ ТАҢДА [1 / 2 / 3]',
    newUpgradePrefix: 'ЖАҢА',
    maxBadge: 'МАКС',
    instantBadge: 'БОНУС',
    cardPickHint: 'БАСУ НЕМЕСЕ',
    levelUpToast: 'ЖАҢА ДЕҢГЕЙ!',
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
      dombra_kuy: {
        name: 'ДОМБЫРА КҮЙІ',
        desc: 'ПЕНТАТОНДЫ КҮЙ ӘУЕНІ КӨГІЛДІР-АЛТЫН ТОЛҚЫН ШАШАДЫ!',
      },
      shanyrak_aura: {
        name: 'ШАҢЫРАҚ ҚАЛҚАНЫ',
        desc: 'АЛТЫН ШАҢЫРАҚ ТЫШҚАНДАРДЫ МҰЗДАТЫП ЖОЯДЫ!',
      },
    },

    hpLabel: 'HP',
    snowLabel: 'ҚАР',
    hpUnit: 'HP',
    snowUnit: 'ҚАР',
    levelPrefix: 'ДЕҢ',
    killsLabel: 'ЖОЙЫЛДЫ',
    readyBadge: 'ДАЙЫН!',
    audioOn: 'ҚОС',
    audioOff: 'ӨШІР',
    touchLabel: 'СЕНС',
    touchOn: 'ҚОС',
    touchOff: 'ӨШІР',
    punchBtnLabel: 'СОҚҚЫ',

    bossName: 'ТЫШҚАН ПАТШАСЫ',
    bossWarning: 'ДАБЫЛ! ТЫШҚАН ПАТШАСЫ КЕЛДІ!',
    victoryTitle: 'ЖЕҢІС!',
    gameOverTitle: 'ОЙЫН АЯҚТАЛДЫ',
    newRecordBadge: 'ЖАҢА РЕКОРД!',
    terriconTribute: 'ТЕРРИКОН АЛҚАБЫ',
    terrikonPopup: 'ҚАРАҒАНДЫ / KARAGANDA!',
    baursakPickupBanner: 'БАУЫРСАҚ ПЕН ШАЙ!',
    yurtHospitality: 'ҚОНАҚЖАЙЛЫЛЫҚ! +15 HP',
    qurtPickup: 'ҚҰРТ! +30% ҚАР +50',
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
