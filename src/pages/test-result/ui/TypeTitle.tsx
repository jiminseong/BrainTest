import styled from 'styled-components';
import { fill, getMessages } from '../../../i18n';
const TypeTitle = ({ type, name }: { type: number; name: string }) => {
    const { result, titles } = getMessages();
    return (
        <Title as="h1">
            <Title>{fill(result.nameLine, { name })}</Title>
            <Title>{titles[type - 1].firstTitle}</Title>
            <Title>{titles[type - 1].secondTitle}</Title>
        </Title>
    );
};

export default TypeTitle;

const Title = styled.div`
    color: #fff;
    text-align: center;
    font-family: SUIT;
    font-size: 3.5rem;
    font-style: normal;
    font-weight: 600;
    @media (max-width: 1023px) {
        width: 100%;
        font-size: 1em;
    }
`;
