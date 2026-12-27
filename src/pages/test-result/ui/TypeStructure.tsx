import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { locale } from '../../../i18n';

const TypeStructure = ({ type }: { type: number }) => {
    const [structureUrl, setStructureUrl] = useState<string | null>(null);

    useEffect(() => {
        // 비동기 import로 이미지 로드
        // 관계도 안의 낱말이 이미지라 언어별로 따로 있다
        const image =
            locale === 'ko'
                ? import(`../../../assets/images/typeStructure/type_${type}_word.webp`)
                : locale === 'en'
                  ? import(`../../../assets/images/typeStructure/en/type_${type}_word.webp`)
                  : import(`../../../assets/images/typeStructure/ja/type_${type}_word.webp`);
        image
            .then((module) => setStructureUrl(module.default))
            .catch(() => {
                // 로드 실패 시 기본 이미지 사용
                import('../../../assets/images/typeStructure/type_2_word.webp').then((module) =>
                    setStructureUrl(module.default),
                );
            });
    }, [type]);

    // 로딩 중인 경우 대체 텍스트 표시
    if (!structureUrl) return <div>Loading...</div>;

    return (
        <ImageWrapper>
            <NeuronImage src={structureUrl} alt="Structure" />
        </ImageWrapper>
    );
};

export default TypeStructure;

const ImageWrapper = styled.div`
    display: flex;
    width: 100%;
    justify-content: center;
`;

const NeuronImage = styled.img`
    width: 50%;
    height: auto;
`;
