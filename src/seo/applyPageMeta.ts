import { getMessages, locale } from '../i18n';
import { pageMeta } from './pages';

/** 첫 HTML에는 이미 들어 있고, 화면 안에서 이동했을 때 탭 제목을 맞춘다. */
export const applyPageMeta = (path: string) => {
    document.title = pageMeta(getMessages(), locale, path).title;
};
