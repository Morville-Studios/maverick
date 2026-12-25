import {catalogKey} from './LocaleCatalog';

/** Nested or flat locale message dictionary. */
export type LocaleDictionary = { [key: string]: string | LocaleDictionary };

/**
 * Zero-dependency localization (i18n) manager supporting nested dotted keys,
 * `{variable}` interpolation, and fallback locales.
 */
export class LocalizationManager {
  private _locales: Map<string, LocaleDictionary> = new Map();
  private _currentLocale = 'en';
  private _fallbackLocale = 'en';

  constructor(defaultLocale = 'en', fallbackLocale = 'en') {
    this._currentLocale = defaultLocale;
    this._fallbackLocale = fallbackLocale;
  }

  /** Active locale code (e.g. `'en'`, `'ja'`, `'es'`). */
  get Locale(): string {
    return this._currentLocale;
  }

  /** Fallback locale used when a key is missing in the active locale. */
  get FallbackLocale(): string {
    return this._fallbackLocale;
  }

  /** Registers or merges translation entries for `locale`. */
  loadLocale(locale: string, messages: LocaleDictionary) {
    const existing = this._locales.get(locale) ?? {};
    this._locales.set(locale, { ...existing, ...messages });
  }

  /** Switches the active locale. */
  setLocale(locale: string) {
    this._currentLocale = locale;
  }

  /** Sets the fallback locale. */
  setFallbackLocale(locale: string) {
    this._fallbackLocale = locale;
  }

  /** Returns `true` if `key` exists in either the active or fallback locale. */
  has(key: string): boolean {
    return this.resolve(this._currentLocale, key) !== null || this.resolve(this._fallbackLocale, key) !== null;
  }

  /**
   * Translates `key` using the active locale (or fallback locale), interpolating `{param}` tokens.
   * Returns `key` unchanged if no translation is found.
   */
  t(key: string, params: Record<string, string | number> = {}): string {
    const template =
      this.resolve(this._currentLocale, key) ??
      this.resolve(this._fallbackLocale, key) ??
      key;

    return template.replace(/\{(\w+)\}/g, (_match, name: string) =>
      params[name] !== undefined ? String(params[name]) : `{${name}}`
    );
  }

  /** Context and plural lookup for importGettext dictionaries. */
  plural(id:string,count:number,context='',params:Record<string,string|number>={}) {
    for(const locale of [this._currentLocale,this._fallbackLocale]){
      const category=new Intl.PluralRules(locale).select(count);
      const template=this.resolve(locale,catalogKey(id,context,category))??this.resolve(locale,catalogKey(id,context,'other'));
      if(template!==null){
        const values:Record<string,string|number>={...params,count};
        return template.replace(/\{(\w+)\}/g,(match,key:string)=>Object.prototype.hasOwnProperty.call(values,key)?String(values[key]):match);
      }
    }
    return this.t(id,{...params,count});
  }

  private resolve(locale: string, key: string): string | null {
    const dict = this._locales.get(locale);
    if (!dict) return null;
    if (typeof dict[key] === 'string') return dict[key] as string;

    const parts = key.split('.');
    let cursor: string | LocaleDictionary | undefined = dict;
    for (let i = 0; i < parts.length; i += 1) {
      if (!cursor || typeof cursor === 'string') return null;
      cursor = cursor[parts[i]];
    }
    return typeof cursor === 'string' ? cursor : null;
  }
}
