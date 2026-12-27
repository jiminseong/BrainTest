import { fill, getMessages, locale } from '../i18n';

/** 모바일 저장용 결과지. 한국어는 원본, 영어·일본어는 언어별 폴더의 이미지를 쓴다. */
export const loadResultSheet = async (type: number): Promise<string> => {
    const module =
        locale === 'ko'
            ? await import(`../assets/images/typeResultPng/type_${type}_bill.webp`)
            : locale === 'en'
              ? await import(`../assets/images/typeResultPng/en/type_${type}_bill.webp`)
              : await import(`../assets/images/typeResultPng/ja/type_${type}_bill.webp`);
    return module.default;
};

/** 화면의 결과지 영역을 PNG로 내려받는다. 저장이 끝난 뒤 resolve 된다. */
export const saveResultSheet = async (element: HTMLElement, name: string, type: number) => {
    const { default: html2canvas } = await import('html2canvas');
    const canvas = await html2canvas(element, { backgroundColor: null });
    const link = document.createElement('a');
    link.download = `${fill(getMessages().common.fileName, { name: name === '???' ? 'OOO' : name, type })}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
};
