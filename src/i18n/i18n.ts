import { TerrainZone } from '../constants';

export type LanguageCode = 'EN' | 'RU' | 'KZ';

export interface LocaleStrings {
  hpLabel: string;
  snowLabel: string;
  levelPrefix: string;
  moveHint: string;
  spaceHint: string;
  restartHint: string;
  restartedToast: string;
  zones: Record<TerrainZone, string>;
}

export const TRANSLATIONS: Record<LanguageCode, LocaleStrings> = {
  EN: {
    hpLabel: 'HP',
    snowLabel: 'SNOW',
    levelPrefix: 'LV',
    moveHint: 'MOVE/SKI',
    spaceHint: 'SNOW WALL',
    restartHint: 'RESTART',
    restartedToast: 'ARENA RESET!',
    zones: {
      snow: 'MOONLIT SNOW',
      deep_snow: 'DEEP SNOWDRIFT',
      ice: 'TURBO ICE +52%',
      heat: 'HEARTH MELT ZONE',
    },
  },
  RU: {
    hpLabel: 'ХП',
    snowLabel: 'СНЕГ',
    levelPrefix: 'УР',
    moveHint: 'ХОД/ЛЁД',
    spaceHint: 'СТЕНА',
    restartHint: 'РЕСТАРТ',
    restartedToast: 'АРЕНА ОБНОВЛЕНА!',
    zones: {
      snow: 'НОЧНОЙ СНЕГ',
      deep_snow: 'ГЛУБОКИЙ СУГРОБ',
      ice: 'ТУРБО-ЛЁД +52%',
      heat: 'ЗОНА ТАЯНИЯ',
    },
  },
  KZ: {
    hpLabel: 'HP',
    snowLabel: 'ҚАР',
    levelPrefix: 'ДЕҢ',
    moveHint: 'ЖҮРУ/МҰЗ',
    spaceHint: 'ҚАР ҚАБЫРҒА',
    restartHint: 'ҚАЙТА',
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
