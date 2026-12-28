/**
 * vite build 뒤에 실행한다. 검색에 노출하는 페이지마다 언어별 HTML을 dist에 만든다.
 *
 * - 첫 HTML의 #root에 그 페이지의 실제 문구와 링크를 넣는다. 자바스크립트를 실행하지 않는
 *   검색 로봇도 내용을 읽을 수 있다. 화면이 뜨면 React가 이 내용을 바꿔 그린다.
 * - 그 밖의 주소(결과·저장·프린트, 없는 주소)는 app.html로 보내고 noindex를 붙인다.
 *   vercel.json의 rewrites가 언어별 app.html을 가리킨다.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createServer, loadEnv } from 'vite';

const env = loadEnv('production', process.cwd(), 'VITE_');
const site = env.VITE_SITE_URL;
if (!site) throw new Error('VITE_SITE_URL이 없습니다.');

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(path);
const { LOCALES, LOCALE_LABEL, localizedPath, localePrefix } = await load('/src/i18n/locale.ts');
const { INDEXED_PATHS, OG_LOCALE, SITE_NAME, TYPE_PATHS, alternates, pageMeta, typeName } = await load('/src/seo/pages.ts');
const messagesOf = Object.fromEntries(
    await Promise.all(LOCALES.map(async (locale) => [locale, (await load(`/src/i18n/${locale}.ts`)).default])),
);
await server.close();

const template = readFileSync('dist/index.html', 'utf8');
const escape = (text) =>
    String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paragraphs = (text) =>
    text
        .replaceAll('{{mobileBr}}', ' ')
        .split(/\n+/)
        .map((line) => `<p>${escape(line.replace(/\s+/g, ' ').trim())}</p>`)
        .join('');
const link = (locale, path, text) => `<a href="${localizedPath(locale, path)}">${escape(text)}</a>`;

const typeLinks = (locale) => {
    const messages = messagesOf[locale];
    const items = TYPE_PATHS.map((path, i) => `<li>${link(locale, path, `Type ${i + 1} ${typeName(messages, i + 1)}`)}</li>`);
    return `<h2>${escape(messages.seo.allTypes)}</h2><ul>${items.join('')}</ul>`;
};

/** 화면에 나오는 문구와 같은 내용만 넣는다. */
const bodyOf = (locale, path) => {
    const messages = messagesOf[locale];
    const languages = LOCALES.map((item) => `<a href="${localizedPath(item, path)}" lang="${item}">${LOCALE_LABEL[item]}</a>`);
    const nav = `<nav>${link(locale, '/', SITE_NAME)} ${languages.join(' ')}</nav>`;
    const type = Number(/^\/types\/(\d+)$/.exec(path)?.[1]);

    if (type) {
        const { firstTitle, secondTitle } = messages.titles[type - 1];
        const { firstContent, secondContent, thirdContent } = messages.results[type - 1];
        return `${nav}<h1>Type ${type} ${escape(typeName(messages, type))}</h1><p>${escape(`${firstTitle} ${secondTitle}`)}</p>${paragraphs(
            [firstContent, secondContent, thirdContent].join('\n'),
        )}${paragraphs(messages.result.notice)}${typeLinks(locale)}`;
    }
    if (path === '/caution') {
        const { titleFirst, first, titleSecond, second, start } = messages.caution;
        return `${nav}<h1>${escape(titleFirst)}</h1>${paragraphs(first)}<h2>${escape(titleSecond)}</h2>${paragraphs(second)}<p>${link(locale, '/test/content', start)}</p>`;
    }
    if (path === '/test/content') return `${nav}<h1>${escape(messages.seo.testName)}</h1><p>${escape(messages.test.askName)}</p>`;
    return `${nav}<h1>${escape(messages.seo.testName)}</h1>${paragraphs(messages.home.content.join('\n'))}<p>${link(locale, '/caution', messages.caution.start)}</p>${typeLinks(locale)}`;
};

const jsonLd = (locale, path) => {
    const { seo } = messagesOf[locale];
    const url = site + localizedPath(locale, path);
    const data = [];
    // 사이트 이름은 도메인 첫 페이지의 WebSite 데이터로만 정해진다 (구글 Site names 문서)
    if (path === '/' && locale === 'ko')
        data.push({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_NAME,
            alternateName: ['WHY ARE YOU NERVOUS', seo.testName],
            url: `${site}/`,
        });
    if (path === '/')
        data.push({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: SITE_NAME,
            alternateName: seo.testName,
            url,
            description: seo.homeDescription,
            applicationCategory: 'HealthApplication',
            operatingSystem: 'Any',
            inLanguage: locale,
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
        });
    return data.map((item) => `<script type="application/ld+json">${JSON.stringify(item).replace(/</g, '\\u003c')}</script>`).join('\n        ');
};

const render = (locale, path, indexed) => {
    const { seo } = messagesOf[locale];
    const { title, description } = pageMeta(messagesOf[locale], locale, path);
    const url = site + localizedPath(locale, path);
    const social = path === '/' ? seo.ogDescription : description;
    const tag = (attribute, name, content) => `<meta ${attribute}="${name}" content="${escape(content)}" />`;
    const head = [
        `<title>${escape(title)}</title>`,
        tag('name', 'description', description),
        ...(indexed
            ? [
                  `<link rel="canonical" href="${url}" />`,
                  ...alternates(site, path).map(({ hrefLang, href }) => `<link rel="alternate" hreflang="${hrefLang}" href="${href}" />`),
              ]
            : [tag('name', 'robots', 'noindex')]),
        tag('property', 'og:type', 'website'),
        tag('property', 'og:site_name', SITE_NAME),
        tag('property', 'og:title', title),
        tag('property', 'og:description', social),
        ...(indexed ? [tag('property', 'og:url', url)] : []),
        tag('property', 'og:image', `${site}/og-image.jpg`),
        tag('property', 'og:image:type', 'image/jpeg'),
        tag('property', 'og:image:width', '1200'),
        tag('property', 'og:image:height', '630'),
        tag('property', 'og:image:alt', seo.imageAlt),
        tag('property', 'og:locale', OG_LOCALE[locale]),
        ...LOCALES.filter((item) => item !== locale).map((item) => tag('property', 'og:locale:alternate', OG_LOCALE[item])),
        tag('name', 'twitter:card', 'summary_large_image'),
        tag('name', 'twitter:title', title),
        tag('name', 'twitter:description', social),
        tag('name', 'twitter:image', `${site}/og-image.jpg`),
        indexed ? jsonLd(locale, path) : '',
    ]
        .filter(Boolean)
        .join('\n        ');

    // 화면이 뜨기 전에 글이 번쩍이지 않게 1.5초 뒤에 보인다. 스크립트가 느리거나 꺼져 있으면 그대로 읽을 수 있다.
    const body = indexed ? `<div class="prerendered">${bodyOf(locale, path)}</div>` : '';
    const swap = (html, pattern, value) => {
        if (!pattern.test(html)) throw new Error(`index.html에서 ${pattern}을 찾지 못했습니다.`);
        return html.replace(pattern, () => value);
    };
    let html = swap(template, /<html lang="[^"]*">/, `<html lang="${locale}">`);
    html = swap(html, /<!-- seo:start -->[\s\S]*<!-- seo:end -->/, head);
    return swap(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`);
};

const write = (file, content) => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
};

for (const locale of LOCALES) {
    for (const path of INDEXED_PATHS) write(join('dist', localizedPath(locale, path), 'index.html'), render(locale, path, true));
    write(join('dist', localePrefix(locale), 'app.html'), render(locale, '/', false));
}

const urls = INDEXED_PATHS.flatMap((path) =>
    LOCALES.map((locale) => {
        const links = alternates(site, path).map(
            ({ hrefLang, href }) => `        <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${href}" />`,
        );
        return `    <url>\n        <loc>${site}${localizedPath(locale, path)}</loc>\n${links.join('\n')}\n    </url>`;
    }),
);
write(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`prerender: ${LOCALES.length}개 언어 × ${INDEXED_PATHS.length}개 페이지, sitemap ${urls.length}개 주소`);
