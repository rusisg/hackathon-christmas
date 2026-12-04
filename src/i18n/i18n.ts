import { TerrainZone } from '../constants';

export type LanguageCode = 'EN' | 'RU' | 'KZ';

export interface LocaleStrings {
  title: string;
  moveHint: string;
  restartHint: string;
  restartedToast: string;
  zones: Record<TerrainZone, string>;
}

export const TRANSLATIONS: Record<LanguageCode, LocaleStrings> = {
  EN: {
    title: 'NUTCRACKER: SNOWSTORM SURVIVORS',
    moveHint: 'Move & Ski-Drift',
    restartHint: 'Instant Restart',
    restartedToast: 'ARENA RESET!',
    zones: {
      snow: 'CRISP SNOW',
      deep_snow: 'DEEP SNOWDRIFT',
      ice: 'TURBO ICE SKI +48%',
      heat: 'WARM HEARTH ZONE',
    },
  },
  RU: {
    title: 'ЩЕЛКУНЧИК: СНЕЖНЫЙ ШТОРМ',
    moveHint: 'Движение и дрифт',
    restartHint: 'Быстрый рестарт',
    restartedToast: 'АРЕНА ОБНОВЛЕНА!',
    zones: {
      snow: 'СВЕЖИЙ СНЕГ',
      deep_snow: 'ГЛУБОКИЙ СУГРОБ',
      ice: 'ТУРБО-ЛЁД +48%',
      heat: 'ТЕПЛО КАМИНА',
    },
  },
  KZ: {
    title: 'ЩЕЛКУНЧИК: ҚАРЛЫ ДАУЫЛ',
    moveHint: 'Қозғалу және сырғанау',
    restartHint: 'Жылдам қайта бастау',
    restartedToast: 'АРЕНА ЖАҢАРТЫЛДЫ!',
    zones: {
      snow: 'ТАЗА ҚАР',
      deep_snow: 'ҚАЛЫҢ КҮРТІК ҚАР',
      ice: 'ТУРБО МҰЗ +48%',
      heat: 'ЖЫЛЫ ОШАҚ АЙМАҒЫ',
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
