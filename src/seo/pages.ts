import type { Messages } from '../i18n';
import { LOCALES, Locale, localizedPath } from '../i18n/locale';
import { TOTAL_RESULT_TYPES } from '../model/resultType';

export const SITE_NAME = 'whyrunervous';

export const TYPE_PATHS = Array.from({ length: TOTAL_RESULT_TYPES }, (_, index) => `/types/${index + 1}`);

/** 검색에 노출하는 페이지. 이름이 들어가는 결과·저장·프린트 주소는 넣지 않는다. */
export const INDEXED_PATHS = ['/', '/caution', '/test/content', ...TYPE_PATHS];

export const OG_LOCALE: Record<Locale, string> = { ko: 'ko_KR', en: 'en_US', ja: 'ja_JP' };

/** "'즉각 만족 전문가' 유형입니다." 같은 문장에서 유형 이름만 꺼낸다. */
export const typeName = (messages: Messages, type: number) => {
    const { firstTitle, secondTitle } = messages.titles[type - 1];
    return /['「](.+?)['」]/.exec(`${firstTitle} ${secondTitle}`)?.[1] ?? '';
};

const summarize = (text: string, max: number) => {
    const sentences = text.match(/[^.。]+[.。]\s*/g) ?? [text];
    let summary = sentences[0];
    for (const sentence of sentences.slice(1)) {
        if ((summary + sentence).trim().length > max) break;
        summary += sentence;
    }
    return summary.trim();
};

/** 경로별 제목과 설명. 빌드 때 만드는 HTML과 화면 이동 때 바꾸는 제목이 같은 값을 쓴다. */
export const pageMeta = (messages: Messages, locale: Locale, path: string) => {
    const { seo, results } = messages;
    const type = Number(/^\/types\/(\d+)$/.exec(path)?.[1]);

    if (type && results[type - 1]) {
        const name = typeName(messages, type);
        const title = locale === 'ko' ? `'${name}'` : locale === 'ja' ? `「${name}」` : name;
        return {
            title: seo.typeTitle.replace('{type}', String(type)).replace('{title}', title),
            description: summarize(results[type - 1].firstContent, locale === 'en' ? 160 : 110),
        };
    }
    if (path === '/caution') return { title: seo.cautionTitle, description: seo.homeDescription };
    if (path === '/test/content') return { title: seo.testTitle, description: seo.homeDescription };
    return { title: seo.homeTitle, description: seo.homeDescription };
};

/** 언어별 짝 페이지 주소. 맞는 언어가 없는 방문자에게는 영어를 보여 준다. */
export const alternates = (siteUrl: string, path: string) => [
    ...LOCALES.map((item) => ({ hrefLang: item as string, href: siteUrl + localizedPath(item, path) })),
    { hrefLang: 'x-default', href: siteUrl + localizedPath('en', path) },
];
