import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { Input } from './ui/Input';
import StatusBar from './ui/StatusBar';
import SelectButton from './ui/SelectButton';
import { Button } from '../../component/button/Button';
import { useSurveyStore } from '../../store/store';
import PageLogo from './ui/PageLogo';
import NavigationButton from '../../component/button/NavigationButton';
import ResultLoading from './ui/ResultLoading';
import calculateResultType from './model/calculateResultType';
import questionTypeMapping from './model/questionMapping';
import AlertModal from './ui/AlertModal';
import RichText from '../../i18n/RichText';
import { fill, getMessages } from '../../i18n';
import { loadResultSheet, saveResultSheet } from '../../model/resultSheet';
import { isMobile } from '../../model/isMobile';
import { trackEvent } from '../../model/analytics';

// 화면에 띄우는 문항 수와, 실제로 점수에 반영되는 문항 수는 다르다.
// questionMapping이 채점의 기준이다.
const SCORED_QUESTION_COUNT = questionTypeMapping.length;

const TestContentPage = () => {
    const [currentProgress, setCurrentProgress] = useState(0); // 퍼센티지
    const [currentName, setCurrentName] = useState('');
    const [nameCheck, setNameCheck] = useState(false);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [modalDisplay1, setModalDsiplay1] = useState(false);
    const [modalDisplay2, setModalDsiplay2] = useState(false);

    const [page, setPage] = useState(0); // 현재 페이지
    const [loading, setLoading] = useState(false);
    const [animate, setAnimate] = useState(false);

    const navigate = useNavigate();

    const [ResultPng, setResultPng] = useState<string | null>(null);
    const imageRef = useRef<HTMLDivElement>(null);
    const { common, test, questions } = getMessages();
    const LAST_QUESTION_INDEX = questions.length - 1;

    const { setName, setResult, saveAnswer, answers, name } = useSurveyStore();

    const handleLoading = () => {
        return new Promise<void>((resolve) => {
            setLoading(true);
            setTimeout(() => {
                setLoading(false);
                resolve(); // Promise를 완료시켜 .then을 실행
            }, 4400); // 4.4초 후에 resolve
        });
    };

    const handleAnimate = () => {
        return new Promise<void>((resolve) => {
            setAnimate(true);
            setTimeout(() => {
                setAnimate(false);
                resolve();
            }, 600);
        });
    };

    const submitName = () => {
        if (currentName === '') {
            //이름이 비어있을시
            setModalDsiplay1(true);
        } else if (currentName.length > test.nameMax) {
            // 이름이 언어별 최대 글자 수를 넘을 때
            setModalDsiplay2(true);
        } else {
            setName(currentName);
            setNameCheck(true);
            trackEvent({ name: 'test_start' });
            handleLoading().then(() => {
                setPage(1);
            });
            setCurrentProgress((prev) => prev + 2.5);
        }
    };

    const goBack = () => {
        if (questionIndex === 0) {
            // 첫 문항에서 돌아가면 이름 입력으로. 문항 번호는 0에 둬야 다시 시작했을 때 빈 문항이 안 나온다.
            setNameCheck(false);
            setPage(0);
        } else {
            const previousIndex = questionIndex - 1;
            setQuestionIndex(previousIndex);
            setPage(previousIndex <= 9 ? 1 : previousIndex <= 21 ? 2 : 3);
        }
        setCurrentProgress((prev) => prev - 2.5); // 진행률 업데이트
    };

    const handleAnswer = (answer: number) => {
        // 채점 범위는 questionMapping에서 끌어온다. 매핑에 1~38번만 있어서 화면에
        // 나오는 39번째 문항('욕구를 참기가 어렵다')의 답변은 점수에 반영되지 않는다.
        // 의도인지 누락인지 확인이 필요한데, 채점하려면 questionMapping에
        // { questionIndex: 39, ... } 한 줄만 추가하면 여기도 같이 따라온다.
        if (0 <= questionIndex && questionIndex < SCORED_QUESTION_COUNT) saveAnswer(questionIndex, answer);

        if (questionIndex === 9 || questionIndex === 21) {
            setPage(questionIndex === 9 ? 2 : 3);
            handleLoading();
            setQuestionIndex((prevIndex) => prevIndex + 1);
            setCurrentProgress((prev) => prev + 2.5);
        } else if (questionIndex === LAST_QUESTION_INDEX) {
            setQuestionIndex((prevIndex) => prevIndex + 1);
            setCurrentProgress((prev) => prev + 2.5);

            console.log(answers);

            const resultType = calculateResultType();
            setResult(resultType);
            trackEvent({ name: 'test_complete', params: { result_type: resultType } });

            if (!isMobile()) {
                handleLoading().then(() => {
                    loadResultSvg();
                });
            } else {
                handleMobileResult(resultType).then(() => {
                    handleLoading().then(() => {
                        loadResultPng();
                    });
                });
            }
        } else {
            handleAnimate();
            setQuestionIndex((prevIndex) => prevIndex + 1);
            setCurrentProgress((prev) => prev + 2.5);
        }
    };

    const handleMobileResult = (resultType: number): Promise<void> => {
        return loadResultSheet(resultType)
            .then(setResultPng)
            .catch((err) => {
                console.error('PNG 로드 에러:', err);
                setLoading(false); // 에러가 발생해도 로딩 해제
            });
    };

    const renderQuestion = (text: string | undefined) => {
        if (!text) {
            console.error('Invalid question text:', text);
            return null;
        }
        return <RichText text={text} />;
    };

    const loadResultSvg = async () => {
        try {
            const resultType = calculateResultType();

            setLoading(false);

            navigate(`/test/result/${resultType}/${encodeURIComponent(name)}`, { replace: true });
            setTimeout(() => {
                window.scrollTo({
                    top: window.innerHeight * 0.86,
                    behavior: 'smooth',
                });
            }, 100);
        } catch (err) {
            console.error('에러 발생:', err);
            setLoading(false);
        }
    };

    const loadResultPng = async () => {
        try {
            const resultType = calculateResultType();

            // 이동하면 저장할 영역이 화면에서 사라지므로 저장이 끝날 때까지 기다린다.
            // 저장에 실패해도 결과 페이지로는 넘어간다.
            if (imageRef.current) {
                await saveResultSheet(imageRef.current, name, resultType).catch((err) =>
                    console.error('결과지 저장 에러:', err),
                );
            }

            navigate(`/test/result/${resultType}/${encodeURIComponent(name)}`, { replace: true });
            setTimeout(() => {
                window.scrollTo({
                    top: window.innerHeight * 0.5,
                    behavior: 'smooth',
                });
            }, 100);
            setTimeout(() => {
                location.reload();
            }, 500);
        } catch (err) {
            console.error('에러 발생:', err);
            setLoading(false);
        }
    };

    return (
        <>
            {modalDisplay1 && <AlertModal alertText={test.nameEmpty} onStop={() => setModalDsiplay1(false)} />}
            {modalDisplay2 && (
                <AlertModal alertText={test.nameTooLong} onStop={() => setModalDsiplay2(false)} />
            )}
            <PageWrapper>
                <StatusBar status={currentProgress} loading={loading} />

                <Column>
                    {nameCheck === false && (
                        <ContentColumn>
                            <NavigationButton top="5em" onClick={() => navigate('/')} home />
                            <Column2>
                                <Text>{test.askName}</Text>
                                <Input value={currentName} onChange={(e) => setCurrentName(e.target.value)} />
                            </Column2>
                            <TextContentButton onClick={() => submitName()}>{test.next}</TextContentButton>
                        </ContentColumn>
                    )}

                    {nameCheck === true && loading === true && page === 0 && (
                        <LoadingWrapper>
                            <PageLogo rotate={true} width="16%" mobileWidth="50%" page={1} />
                            <PageIndexText>{test.section1}</PageIndexText>
                            <LoadingText>loading...</LoadingText>
                        </LoadingWrapper>
                    )}

                    {/* 마지막 문항 이후에는 loading 값과 무관하게 문항 화면을 그리지 않는다.
                        그렇지 않으면 로딩 전후로 질문 없는 빈 문항 화면이 깜빡인다. */}
                    {loading === false && page >= 1 && questionIndex <= LAST_QUESTION_INDEX && (
                        <ContentColumn>
                            {currentProgress >= 2.5 && !loading && (
                                <>
                                    <NavigationButton
                                        top="3.3125em"
                                        right="3em"
                                        mobileLeft="1.125em"
                                        onClick={() => goBack()}
                                    />
                                    <NavigationButton
                                        top="5em"
                                        mobileRight="1.125em"
                                        onClick={() => navigate('/')}
                                        home
                                    />
                                </>
                            )}
                            <PageLogo width="8%" page={page} mobileWidth="30%" />
                            <AnimationQuestionText animate={animate}>
                                {renderQuestion(questions[questionIndex])} {}
                            </AnimationQuestionText>

                            <SelectButton
                                onClickOne={() => handleAnswer(1)}
                                onClickTwo={() => handleAnswer(2)}
                                onClickThree={() => handleAnswer(3)}
                                onClickFour={() => handleAnswer(4)}
                                onClickFive={() => handleAnswer(5)}
                            />
                        </ContentColumn>
                    )}

                    {page >= 2 && loading && questionIndex < 39 && (
                        <LoadingWrapper>
                            <PageLogo rotate={true} width="16%" page={page} mobileWidth="50%" />
                            <PageIndexText>
                                {page === 2 ? test.section2 : test.section3}
                            </PageIndexText>
                            <LoadingText>loading...</LoadingText>
                        </LoadingWrapper>
                    )}

                    {questionIndex > LAST_QUESTION_INDEX && (
                        <SubmitLoadingWrapper>
                            <ResultLoading />
                        </SubmitLoadingWrapper>
                    )}
                </Column>
            </PageWrapper>

            <SaveContainer ref={imageRef}>
                <MobileName>{fill(common.brainTypeOf, { name })}</MobileName>
                {ResultPng && <StyledResultPng src={ResultPng} alt={common.resultAlt} />}
            </SaveContainer>
        </>
    );
};

export default TestContentPage;

const PageIndexText = styled.div`
    color: #fff;
    text-align: center;
    font-size: 1.725em;
    font-weight: 700;
    @media (max-width: 1023px) {
        font-size: 1.25em;
    }
`;

const PageWrapper = styled.div`
    background-color: #070707;
    height: 100%;
    overflow: hidden;
    position: relative;
`;

const fade = keyframes`
    0% {
        opacity: 0;
        
    }
    100% {
        opacity: 1;
        
    }
`;

const LoadingText = styled.div`
    position: absolute;
    bottom: 4em;
    left: 3em;
    font-size: 1.5em;
    font-weight: 700;
    color: #727272;
`;

const LoadingWrapper = styled.div`
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    margin-top: -10em;
    gap: 3em;
    align-items: center;
    justify-content: center;
    background-color: #070707;
    animation: ${fade} 0.6s ease-in-out;
`;

const SubmitLoadingWrapper = styled(LoadingWrapper)`
    margin-top: 0em;
    gap: 5em;
`;

const Column = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    position: relative;
`;

const Column2 = styled(Column)`
    height: 60%;
    width: 100%;
`;
const ContentColumn = styled(Column)`
    box-sizing: border-box;
    width: 100%;
    height: 60%;
    justify-content: space-between;
    @media (max-width: 768px) {
        height: 80%;
    }
`;

const fadeInUp = keyframes`
    0% {
        opacity: 0;
        transform: translateY(20px);
    }
    100% {
        opacity: 1;
        transform: translateY(0);
    }
`;

const AnimationQuestionText = styled.div<{ animate: boolean }>`
    color: #fff;
    text-align: center;
    font-size: 1.75em;
    font-weight: 700;
    animation: ${({ animate }) => (animate ? fadeInUp : 'none')} 0.6s ease-in-out;
    @media (max-width: 1023px) {
        position: absolute;
        margin-top: 30%;
        font-size: 1.25em;
        width: 78%;
    }
    @media (max-width: 768px) {
        position: absolute;
        margin-top: 40%;
        font-size: 1.25em;
        width: 78%;
    }
`;

const Text = styled.div`
    color: #fff;
    text-align: center;
    font-size: 1.725em;
    font-weight: 700;
    margin-bottom: 2em;
    @media (max-width: 1023px) {
        font-size: 1.5em;
    }
`;
const TextContentButton = styled(Button)`
    margin-top: 10%;
    font-size: 1.125em;
    @meida (max-width : 768px) {
        font-sizne: 0.8125em;
    }
`;

const MobileName = styled.div`
    position: absolute;
    /* left: 50% 때문에 폭이 절반으로 줄어 이름이 길면 두 줄로 꺾이고 TYPE 글자와 겹친다 */
    white-space: nowrap;
    font-size: 1rem;
    font-weight: 800;
    left: 50%;
    top: 3em;
    color: #231815;
    transform: translate(-50%, -50%);
`;
const SaveContainer = styled.div`
    /* 화면 밖에만 둔다. html2canvas는 opacity가 0인 요소를 그리지 않아 빈 이미지가 저장된다. */
    position: fixed;
    left: -9999px;
    top: -9999px;
    width: 50%;
    pointer-events: none;

    @media (max-width: 1023px) {
        width: 90%;
    }
`;

const StyledResultPng = styled.img`
    width: 100%;
    height: 100%;
`;
