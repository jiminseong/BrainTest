import ui from './ko/ui.json';
import question from '../pages/test-content/model/question.json';
import title from '../pages/test-result/model/title.json';
import result from '../pages/test-result/model/result.json';

export default { ...ui, questions: question.questions, titles: title.title, results: result.result };
