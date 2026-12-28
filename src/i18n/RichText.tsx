import { Fragment } from 'react';
import MobileBr from '../component/box/MobileBr';

/** '\n'은 항상 줄바꿈, '{{mobileBr}}'는 모바일에서만 줄바꿈. */
const RichText = ({ text }: { text: string }) => (
    <>
        {text.split(/(\n|\{\{mobileBr\}\})/).map((part, index) => (
            <Fragment key={index}>{part === '\n' ? <br /> : part === '{{mobileBr}}' ? <MobileBr /> : part}</Fragment>
        ))}
    </>
);

export default RichText;
