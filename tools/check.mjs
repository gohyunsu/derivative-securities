import fs from 'node:fs';
import path from 'node:path';
import { readFinalPrep } from './final-prep.mjs';

const root = path.resolve(import.meta.dirname, '..');
const chapters = [
  ['01-introduction.md', 7],
  ['02-basics.md', 14],
  ['03-volatility-and-losses.md', 36],
  ['04-forward-futures-mechanics.md', 30],
  ['05-forward-pricing.md', 24],
  ['06-hedging-and-cfar.md', 24],
  ['07-option-basics.md', 22],
  ['08-option-strategies.md', 31],
  ['09-binomial-option-pricing.md', 27],
  ['10-continuous-time-and-pde.md', 15],
  ['11-black-scholes-pricing.md', 18],
  ['12-option-greeks-and-hedging.md', 25],
];
let total = 0;
const lecturePracticeLinks = new Map();
const clarificationSource = fs.readFileSync(path.join(root, 'content', 'clarifications.md'), 'utf8');
const clarificationIds = [...clarificationSource.matchAll(/^## (\d{2}-\d{2})$/gm)].map(m => m[1]);
const questionSummaries = new Map([...clarificationSource.matchAll(/^## (\d{2}-\d{2})\r?\n<details><summary>(.*?)<\/summary>/gm)]
  .map(m => [m[1], m[2]]));
const expectedClarifications = chapters.flatMap(([file, count]) =>
  Array.from({length: count}, (_, i) => `${file.slice(0, 2)}-${String(i+1).padStart(2, '0')}`));
const questionIds = new Set(clarificationIds);
if (questionIds.size !== clarificationIds.length ||
    questionSummaries.size !== clarificationIds.length ||
    JSON.stringify(clarificationIds) !== JSON.stringify(expectedClarifications.filter(id => questionIds.has(id)))) {
  throw new Error('Slide questions are duplicated, invalid, or out of order');
}
for (const [file, expected] of chapters) {
  const id = file.slice(0, 2);
  const source = fs.readFileSync(path.join(root, 'content', file), 'utf8');
  if (/^\\\[[ \t]*$/m.test(source) || /^\\\][ \t]*$/m.test(source)) {
    throw new Error(`${file}: use $$ delimiters for display math on the site`);
  }
  if ([...source.matchAll(/^## 슬라이드 .*$/gm)].some(m => m[0].includes('$'))) {
    throw new Error(`${file}: use plain text in slide headings`);
  }
  const numbers = [...source.matchAll(/^## 슬라이드 (\d{2}) · /gm)].map(m => Number(m[1]));
  const wanted = Array.from({length: expected}, (_, i) => i + 1);
  if (JSON.stringify(numbers) !== JSON.stringify(wanted)) {
    throw new Error(`${file}: section sequence is ${numbers.join(',')}`);
  }
  for (const page of wanted) {
    const target = path.join(root, 'docs', 'assets', 'slides', id, `${String(page).padStart(2, '0')}.webp`);
    if (!fs.existsSync(target) || fs.statSync(target).size < 1000) {
      throw new Error(`Missing or empty slide image: ${target}`);
    }
  }
  const lecturePage = path.join(root, 'docs', 'lecture', `${id}.html`);
  if (!fs.existsSync(lecturePage)) {
    throw new Error(`Missing lecture page: ${id}`);
  }
  const html = fs.readFileSync(lecturePage, 'utf8');
  lecturePracticeLinks.set(id, [...html.matchAll(/href="\.\.\/final\.html(#question-[^"]+)"/g)].map(m => m[1]));
  if (!html.includes('class="chapter-flow"') || /study-guide\.pdf|PDF 가이드/.test(html)) {
    throw new Error(`Missing chapter flow or outdated PDF link: ${id}`);
  }
  for (const page of wanted) {
    const questionId = `${id}-${String(page).padStart(2, '0')}`;
    if (questionSummaries.has(questionId) &&
        !html.includes(`<summary>${questionSummaries.get(questionId)}</summary>`)) {
      throw new Error(`Question missing from lecture page: ${questionId}`);
    }
  }
  total += expected;
}
const publicRoot = path.join(root, 'docs');
const finalQuestions = readFinalPrep(root, new Set(expectedClarifications));
const finalHtml = fs.readFileSync(path.join(publicRoot, 'final.html'), 'utf8');
const searchScript = fs.readFileSync(path.join(publicRoot, 'assets', 'search-index.js'), 'utf8').trim();
const searchItems = JSON.parse(searchScript.slice('window.GUIDE_SEARCH='.length, -1));
const practiceSearch = new Map(searchItems.filter(item => item.href).map(item => [item.href, item.title]));
const renderedQuestions = [...finalHtml.matchAll(/<article class="prep-question" id="question-([ap]\d{2})"[\s\S]*?<\/article>/g)];
if (renderedQuestions.length !== finalQuestions.length || practiceSearch.size !== finalQuestions.length) {
  throw new Error('Practice questions are missing from the final page or search');
}
const practiceAnchors = new Set(renderedQuestions.map(([, id]) => '#question-' + id));
lecturePracticeLinks.set('final', [...finalHtml.matchAll(/href="(#question-[^"]+)"/g)].map(m => m[1]));
for (const [page, anchors] of lecturePracticeLinks) {
  for (const anchor of anchors) {
    if (!practiceAnchors.has(anchor)) throw new Error('Broken practice link on ' + page + ': ' + anchor);
  }
}
for (const [index, question] of finalQuestions.entries()) {
  const [article, id] = renderedQuestions[index];
  if (id !== question.id || practiceSearch.get('final.html#question-' + id) !== question.title ||
      !article.includes('<details class="prep-solution">') ||
      !article.includes('data-mock="' + question.mock + '"') ||
      (question.type === '정오형' && !article.includes('data-answer="' + question.answer + '"'))) {
    throw new Error('Incorrect final practice markup for ' + question.id);
  }
  for (const related of question.related) {
    const [chapter, slide] = related.split('-');
    if (!article.includes('href="lecture/' + chapter + '.html#s' + slide + '"')) {
      throw new Error('Missing final practice link for ' + question.id + ': ' + related);
    }
  }
}
for (const key of ['A', 'B']) {
  const mockQuestions = finalQuestions.filter(question => question.mock === key);
  const requiredTypes = ['계산형', '정오형', '서술형'];
  if (mockQuestions.length !== 9 ||
      !requiredTypes.every(type => mockQuestions.filter(question => question.type === type).length === 3)) {
    throw new Error('Mock exam ' + key + ' must have three questions of each of the three practice formats');
  }
}
console.log('Verified ' + finalQuestions.length + ' final practice questions, search entries, and lecture links.');
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap(d => {
    const entry = path.join(dir, d.name);
    return d.isDirectory() ? walk(entry) : [entry];
  });
}
const forbidden = walk(publicRoot).filter(p => /\.(pdf|txt|tex|jpg|jpeg|png)$/i.test(p));
if (forbidden.length) throw new Error(`Unexpected source-like files in docs/: ${forbidden.join(', ')}`);
if (/study-guide\.pdf|PDF 가이드/.test(fs.readFileSync(path.join(publicRoot, 'index.html'), 'utf8'))) {
  throw new Error('Outdated PDF link on the home page');
}
console.log(`Verified ${chapters.length} lectures, ${total} slide sections and images, ${questionIds.size} selected questions; no source files in docs/.`);
