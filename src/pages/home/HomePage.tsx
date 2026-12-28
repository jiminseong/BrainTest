import styled from 'styled-components';
import FirstNeuron from './ui/FirstNeuron';
import SecondNeuron from './ui/SecondNeuron';
import ThirdNeuron from './ui/ThirdNeuron';
import Logo from '../../assets/icons/Logo.svg?react';
import TestStartButton from '../../assets/images/testStartButton.svg?react';
import RightIcon from '../../assets/icons/rightIcon.svg?react';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import cursorIcon from '/cursorIcon2.svg';
import { isMobile } from '../../model/isMobile';
import { getMessages, locale } from '../../i18n';
import { LOCALES, LOCALE_LABEL, localizedPath } from '../../i18n/locale';

const HomePage = () => {
    const navigate = useNavigate();
    const [buttonDisplay, setButtonDisplay] = useState(false);
    const [animationStopState, setAnimationStop] = useState(false);
    const [typedText, setTypedText] = useState<string[]>([]);
    const { content } = getMessages().home;
    // 모바일에서는 화면이 좁아 7·8번째 문장을 뺀다
    const contentToUse = isMobile() ? content.filter((_, index) => index !== 6 && index !== 7) : content;
    const typingRef = useRef<ReturnType<typeof setInterval>>();

    useEffect(() => {
        let i = 0; // 문장 인덱스
        let j = 0; // 글자 인덱스
        let currentText = ''; // 현재 타이핑 중인 문장
        const intervalId = setInterval(() => {
            if (i < contentToUse.length) {
                if (j < contentToUse[i].length) {
                    currentText += contentToUse[i][j]; // 한 글자씩 추가
                    setTypedText((prev) => {
                        const updatedText = [...prev];
                        updatedText[i] = currentText; // 현재 문장 업데이트
                        return updatedText;
                    });
                    j++;
                } else {
                    i++;
                    j = 0;
                    currentText = '';
                    if (i === contentToUse.length) {
                        clearInterval(intervalId); // 모든 문장이 출력되면 인터벌 종료
                        setButtonDisplay(true);
                    }
                }
            }
        }, 50); // 50ms 지연 시간
        typingRef.current = intervalId;

        return () => clearInterval(intervalId); // 컴포넌트 언마운트 시 인터벌 클리어
    }, []);

    /** 화면을 한 번 누르면 타이핑을 건너뛰고 전체 문구와 시작 버튼을 바로 보여준다. */
    const skipTyping = () => {
        if (buttonDisplay) return;
        clearInterval(typingRef.current);
        setTypedText(contentToUse);
        setButtonDisplay(true);
    };

    const handleMouseEnter = () => setAnimationStop(true);
    const handleMouseLeave = () => setAnimationStop(false);

    return (
        <HomePageWrapper onClick={skipTyping}>
            <FirstNeuron stop={animationStopState} />
            <SecondNeuron stop={animationStopState} />
            <ThirdNeuron stop={animationStopState} />
            <StyledLogo />
            <TypesNavigationButton to="/types/1">
                TYPES
                <RightIcon />
            </TypesNavigationButton>
            {/* 언어를 바꾸면 주소가 달라지므로 라우터 이동이 아니라 새로 연다 */}
            <LanguageNav aria-label="Language">
                {LOCALES.map((item) => (
                    <LanguageLink
                        key={item}
                        href={localizedPath(item, '/')}
                        lang={item}
                        hrefLang={item}
                        aria-current={item === locale ? 'page' : undefined}
                    >
                        {LOCALE_LABEL[item]}
                    </LanguageLink>
                ))}
            </LanguageNav>

            <FirstGreenContainer>
                <Title>brain type test 100%</Title>

                {typedText.map((text, index) => (
                    <ContentText key={index}>
                        {text}
                        <br />
                    </ContentText> // 각각의 문장을 span으로 출력
                ))}

                {buttonDisplay && (
                    <ButtonWrapper
                        onClick={() => navigate('/caution')}
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                    >
                        <StyledTestStartButton />
                    </ButtonWrapper>
                )}
            </FirstGreenContainer>
        </HomePageWrapper>
    );
};

export default HomePage;

const HomePageWrapper = styled.div`
    width: 100%;
    height: 100%;
    background-color: #070707;
    contain: paint;
`;

const ContentText = styled.p`
    background-color: #070707;
    width: fit-content;
    font-size: 1.25em;
    line-height: 1.5em;
    color: #ffffff;
    margin: 0.5em 0;
    white-space: pre-line;
    @media (max-width: 1023px) {
        font-size: 1.125em;
    }
    /* 노트북(1280x720 등) 높이에서는 문단 간격을 줄여 버튼이 화면 안에 들어오게 */
    @media (min-width: 1024px) and (max-height: 760px) {
        margin: 0.2em 0;
    }
`;

const StyledLogo = styled(Logo)`
    z-index: 10;
    position: absolute;
    width: 7%;
    top: 1em;
    min-width: 100px;

    right: 5%;
    @media (max-width: 1023px) {
        right: 1.25em;
    }
`;

const Title = styled.h1`
    font-weight: 400;
    font-size: 2em;
    background: #070707;
    color: #fff;
`;

const ButtonWrapper = styled.button`
    cursor: url(${cursorIcon}) 37 37, pointer;
    margin-top: 2em;
    background: #070707;
    width: fit-content;
    border: none;
    outline: none;
    @media (max-width: 1023px) {
        width: 90%;
    }
`;
const StyledTestStartButton = styled(TestStartButton)`
    transition: filter 0.5s ease, transform 0.5s ease;
    &:hover {
        filter: invert(1) brightness(2) contrast(1.1) drop-shadow(0px 0px 17px #7aff77);
        transform: scale(1.005);
    }
    @media (max-width: 1023px) {
        width: 90%;
        height: 30%;
    }
`;
const FirstGreenContainer = styled.div`
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: 0.25em;
    z-index: 10;
    color: #ffffff;
    min-width: 60%;
    min-height: 45%;
    /* 박스 높이(제목+본문 9줄+버튼)는 약 44em. 화면이 낮으면 35%보다 위로 올려
       시작 버튼까지 보이게 한다 (2026-10-06 피드백). 아무리 낮아도 TYPES 링크(top 5%) 아래. */
    top: clamp(calc(5% + 2.5em), calc(95% - 44em), 35%);
    left: 5%;
    box-shadow: 0 0 0 3px #7aff77 inset, 0px 0px 8.5px 1px #77ceff;
    @media (max-width: 1023px) {
        right: 5%;
        /* 모바일 박스 높이 약 34em (본문 7줄). 최소 6.5em은 우상단 로고 아래 */
        top: clamp(6.5em, calc(95% - 34em), 25%);
    }
`;

const TypesNavigationButton = styled(Link)`
    text-decoration: none;
    z-index: 10;
    position: absolute;
    top: 5%;
    left: 5%;
    display: flex;
    gap: 0.25em;
    justify-content: center;
    align-items: center;
    color: #fff;
    cursor: url(${cursorIcon}) 37 37, pointer;
    font-size: 1.125em;
    @media (max-width: 1023px) {
        font-size: 1em;
    }
`;

const LanguageNav = styled.nav`
    z-index: 10;
    position: absolute;
    /* TYPES 링크와 같은 줄, 바로 오른쪽 */
    top: 5%;
    left: calc(5% + 7em);
    display: flex;
    gap: 0.75em;
    font-size: 0.875em;
    line-height: 1.45em;
    @media (max-width: 1023px) {
        left: calc(5% + 6em);
        font-size: 0.8125em;
    }
`;

const LanguageLink = styled.a`
    color: rgba(255, 255, 255, 0.6);
    text-decoration: none;
    cursor: url(${cursorIcon}) 37 37, pointer;
    &:hover,
    &[aria-current] {
        color: #fff;
    }
`;
