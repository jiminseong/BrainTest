import styled from 'styled-components';
import { getMessages } from '../../../i18n';

const TypeContentText = ({ type }: { type: number }) => {
    const content = getMessages().results[type - 1];
    return (
        <TextWrapper>
            <Text>{content.firstContent}</Text>
            <Text>{content.secondContent}</Text>
            <Text>{content.thirdContent}</Text>
        </TextWrapper>
    );
};

export default TypeContentText;

const TextWrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 5em;
`;

const Text = styled.div`
    color: #000;
    font-size: 1.4em;
    font-weight: 500;
    line-height: 2em;
`;
