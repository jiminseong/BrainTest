import type ko from './ko';
import { detectLocale, localePrefix } from './locale';

export type Messages = typeof ko;

/**
 * 언어는 페이지를 여는 순간 주소로 정해지고, 바꿀 때는 다른 주소로 새로 연다.
 * 그래서 Context 없이 모듈 값으로 두고, main.tsx가 첫 렌더 전에 loadMessages()를 끝낸다.
 */
export const locale = detectLocale(typeof window === 'undefined' ? '/' : window.location.pathname);
export const basename = localePrefix(locale) || '/';

let messages: Messages;

export const loadMessages = async () => {
    const loaders = { ko: () => import('./ko'), en: () => import('./en'), ja: () => import('./ja') };
    messages = (await loaders[locale]()).default;
};

export const getMessages = () => messages;

/** '{name}님은' 같은 문구의 자리표시를 채운다. */
export const fill = (text: string, values: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? String(values[key]) : whole));
