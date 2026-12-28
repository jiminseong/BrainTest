import styled from 'styled-components';
import { BlueButton, RedButton } from '../../component/button/Button';
import { useNavigate } from 'react-router-dom';
import BacKButton from '../../component/button/NavigationButton';
import { useState } from 'react';
import RichText from '../../i18n/RichText';
import { getMessages } from '../../i18n';

const CautionPage = () => {
    const navigate = useNavigate();

    const text = getMessages().caution;

    const [agreeState, setAgreeState] = useState(false);

    const handleCautionText = () => {
        setAgreeState(true);
    };

    const handleBackButton = () => {
        if (agreeState) {
            setAgreeState(false);
        } else {
            navigate('/');
        }
    };
    return (
        <PageWrapper>
            <BacKButton top="3em" mobileLeft="1em" left="3em" mobileTop="1.125em" onClick={() => handleBackButton()} />
            <ColumnWrapper>
                <Column>
                    <Title>{agreeState ? text.titleSecond : text.titleFirst}</Title>
                    <CautionText>
                        <RichText text={agreeState ? text.second : text.first} />
                    </CautionText>
                </Column>
                {agreeState ? (
                    <BlueButton onClick={() => navigate('/test/content')}>{text.start}</BlueButton>
                ) : (
                    <RowWrapper>
                        <BlueButton onClick={() => handleCautionText()}>{text.agree}</BlueButton>
                        <RedButton onClick={() => handleBackButton()}>{text.disagree}</RedButton>
                    </RowWrapper>
                )}
            </ColumnWrapper>
        </PageWrapper>
    );
};

export default CautionPage;

const Column = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
`;

// 본문이 20px로 커진 뒤 1280x720 같은 노트북 뷰포트에서 글이 버튼 밑으로 깔렸다.
// 높이를 고정(60%)하지 않고 최소 높이만 두어, 글이 길면 버튼이 아래로 밀리고 페이지가 스크롤된다.
const ColumnWrapper = styled(Column)`
    min-height: 60vh;
    justify-content: space-between;
    gap: 3em;
    @media (max-width: 1023px) {
        width: 80%;
        min-height: 80vh;
        gap: 2em;
    }
`;

const PageWrapper = styled.div`
    width: 100%;
    min-height: 100%;
    box-sizing: border-box;
    padding: 5em 0 3em;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background: #ffffff;
    @media (max-width: 1023px) {
        padding: 4em 0 2em;
    }
`;

const Title = styled.div`
    color: #666666;
    font-size: 2em;
    font-weight: 700;
    margin-bottom: 2em;
    @media (max-width: 1023px) {
        font-size: 1.6875em;
        margin-bottom: 1em;
    }
`;

const CautionText = styled.div`
    width: 100%;
    font-size: 1.25em;
    text-align: center;
    color: #111;
    font-weight: 500;
    line-height: 2em;
    @media (max-width: 1023px) {
        font-size: 0.9375em;
    }
    @media (max-width: 768px) {
        line-height: 1.25em;
    }
`;

const RowWrapper = styled.div`
    width: 100%;
    display: flex;
    gap: 8em;
    justify-content: center;

    @media (max-width: 1023px) {
        width: 100%;
        gap: 1em;
        justify-content: space-between;
    }
`;
