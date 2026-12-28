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

/** 화면의 결과지 영역(이름 포함)을 PNG 파일로 만든다. */
export const renderResultSheet = async (element: HTMLElement, name: string, type: number): Promise<File> => {
    const { default: html2canvas } = await import('html2canvas');
    const canvas = await html2canvas(element, { backgroundColor: null });
    const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('PNG 변환 실패'))), 'image/png'),
    );
    const fileName = fill(getMessages().common.fileName, { name: name === '???' ? 'OOO' : name, type });
    return new File([blob], `${fileName}.png`, { type: 'image/png' });
};

const downloadFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.download = file.name;
    link.href = url;
    link.click();
    // 바로 해제하면 일부 브라우저에서 다운로드가 끊긴다
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

/** 화면의 결과지 영역을 PNG로 내려받는다. */
export const saveResultSheet = async (element: HTMLElement, name: string, type: number) =>
    downloadFile(await renderResultSheet(element, name, type));

// 아이패드 Safari는 UA가 Macintosh라 터치 지원 여부로 구분한다
const isIOS = () =>
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** 카카오톡·네이버·인스타그램 등 앱 안의 브라우저. a[download]가 동작하지 않는 경우가 많다. */
const isInAppBrowser = () => /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\/|; wv\)/i.test(navigator.userAgent);

/**
 * 사용자가 저장 버튼을 눌렀을 때 기기에 맞는 방법으로 저장한다.
 * - iOS: 다운로드하면 사진첩이 아니라 「파일」 앱에 들어가므로 공유창(이미지 저장)을 연다.
 *   공유창은 누른 직후에만 열 수 있어 파일을 미리 만들어 넘겨야 한다.
 * - 앱 안의 브라우저: 저장할 수 없어 'blocked'를 돌려준다. 화면에서 길게 누르기를 안내한다.
 */
export const saveFileForDevice = async (file: File): Promise<'done' | 'blocked'> => {
    if (isIOS() && navigator.canShare?.({ files: [file] })) {
        try {
            await navigator.share({ files: [file] });
            return 'done';
        } catch (err) {
            // 사용자가 공유창을 닫은 것은 실패가 아니다
            if (err instanceof DOMException && err.name === 'AbortError') return 'done';
            console.error('공유 에러:', err);
        }
    }
    if (isInAppBrowser()) return 'blocked';
    downloadFile(file);
    return 'done';
};
