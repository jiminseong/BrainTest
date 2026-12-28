import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import styled from 'styled-components';
import RichText from '../../../i18n/RichText';
import { getMessages, locale } from '../../../i18n';
import { localePrefix } from '../../../i18n/locale';

interface QrCodeProps {
    type: number;
    name: string;
}

// VITE_URL이 없으면 현재 접속한 주소를 그대로 사용한다 (프리뷰·프로덕션 모두 동작)
const getBaseUrl = () => import.meta.env.VITE_URL || window.location.origin;

const QrCode: React.FC<QrCodeProps> = ({ type, name }) => {
    const url = `${getBaseUrl()}${localePrefix(locale)}/save/${type}/${encodeURIComponent(name)}`;

    return (
        <QrCodeWrapper>
            <QRCodeSVG bgColor="transparent" value={url} />
            <Text>
                <RichText text={getMessages().print.qr} />
            </Text>
        </QrCodeWrapper>
    );
};

export default QrCode;

const QrCodeWrapper = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.25em;
    height: auto;
`;
const Text = styled.div`
    color: #070707;
    text-align: center;
    font-size: 1.225em;
    font-weight: 700;
`;
