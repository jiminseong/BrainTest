import { useEffect, useState, useRef } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { isValidResultType } from '../../model/resultType';
import styled from 'styled-components';
import { Button } from '../../component/button/Button';
import ResultLoading from '../test-content/ui/ResultLoading';
import { trackEvent } from '../../model/analytics';
import { fill, getMessages } from '../../i18n';
import { loadResultSheet, saveResultSheet } from '../../model/resultSheet';

const SavePage = () => {
    const { type, name = '' } = useParams();
    const resultType = Number(type);
    const [ResultPng, setResultPng] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const imageRef = useRef<HTMLDivElement>(null);
    const { common, save } = getMessages();
    const navigate = useNavigate();

    const downloadImage = async () => {
        if (imageRef.current) {
            trackEvent({ name: 'result_save', params: { result_type: resultType, method: 'image' } });
            await saveResultSheet(imageRef.current, name, resultType);
        }
    };

    useEffect(() => {
        const loadImage = async () => {
            try {
                setResultPng(await loadResultSheet(resultType));
            } catch (err) {
                console.error('PNG 로드 에러:', err);
            } finally {
                setLoading(false);
            }
        };

        loadImage();
    }, [resultType]);

    // 없는 유형으로 직접 접근하면 이미지 로드가 실패하므로 홈으로 돌려보낸다
    if (!isValidResultType(resultType)) {
        return <Navigate to="/" replace />;
    }

    return (
        <>
            {loading ? (
                <ResultLoading content={save.loading} marginTop="10%" />
            ) : (
                <PageWrapper>
                    <RowWrapper>
                        <SaveButton onClick={downloadImage}>{save.save}</SaveButton>
                        <SaveButton onClick={() => navigate('/')}>{save.goHome}</SaveButton>
                    </RowWrapper>
                    <SaveContainer ref={imageRef}>
                        <Name>{fill(common.brainTypeOf, { name })}</Name>
                        {ResultPng && <StyledResultPng src={ResultPng} alt={common.resultAlt} />}
                    </SaveContainer>
                </PageWrapper>
            )}
        </>
    );
};

export default SavePage;

const RowWrapper = styled.div`
    display: flex;
    justify-content: center;
    gap: 2em;
    width: 50%;
    @media (max-width: 1023px) {
        width: 90%;
    }
`;

const SaveButton = styled(Button)`
    padding: 1em 1em;
    width: 100%;
    @media (max-width: 1023px) {
        font-size: 1em;
    }
`;

const PageWrapper = styled.div`
    position: absolute;
    width: 100%;
    height: 100%;
    overflow-y: scroll;
    display: flex;
    flex-direction: column;
    align-items: center;

    padding: 1em;

    scrollbar-width: none;
    -ms-overflow-style: none;
    ::-webkit-scrollbar {
        display: none;
    }
`;

const SaveContainer = styled.div`
    position: relative;
    width: 50%;

    top: 5%;
    box-shadow: 0px 4px 12.5px 9px rgba(0, 0, 0, 0.16);

    @media (max-width: 1023px) {
        width: 90%;

        top: 5%;
    }
`;

const Name = styled.div`
    position: absolute;
    /* left: 50% 때문에 폭이 절반으로 줄어 이름이 길면 두 줄로 꺾이고 TYPE 글자와 겹친다 */
    white-space: nowrap;
    font-size: 1.625em;
    font-weight: 800;
    left: 50%;
    top: 4%;
    color: #231815;
    transform: translate(-50%, -50%);
    @media (max-width: 390px) {
        font-size: 1em;
        font-weight: 800;
    }
    @media (max-width: 820px) {
        font-size: 1.125em;
        font-weight: 800;
    }
`;

const StyledResultPng = styled.img`
    width: 100%;
    height: 100%;
`;
