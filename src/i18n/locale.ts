export const LOCALES = ['ko', 'en', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABEL: Record<Locale, string> = { ko: '한국어', en: 'English', ja: '日本語' };

/** 언어는 주소로만 정한다. 한국어는 접두어가 없고 영어는 /en, 일본어는 /ja 로 시작한다. */
export const detectLocale = (pathname: string): Locale => {
    const first = pathname.split('/')[1];
    return first === 'en' || first === 'ja' ? first : 'ko';
};

export const localePrefix = (locale: Locale) => (locale === 'ko' ? '' : `/${locale}`);

/** 접두어 없는 경로('/', '/caution')를 해당 언어의 실제 주소로 바꾼다. */
export const localizedPath = (locale: Locale, path: string) =>
    locale === 'ko' ? path : path === '/' ? `/${locale}` : `/${locale}${path}`;
