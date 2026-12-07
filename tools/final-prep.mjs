import fs from 'node:fs';
import path from 'node:path';

const types = ['계산형', '정오형', '서술형', '선택형'];
const topics = ['선도·선물과 헤지', '옵션 전략과 무차익', '이항모형과 행사', 'Black–Scholes와 Greeks'];
const mockNames = { A: '모의고사 A', B: '모의고사 B' };

export function readFinalPrep(root, slideIds) {
  const questions = [];
  const ids = new Set();
  for (const [file, assignment] of [['final-assignment.md', true], ['final-practice.md', false]]) {
    const source = fs.readFileSync(path.join(root, 'content', file), 'utf8').replaceAll('\r\n', '\n');
    for (const entry of source.trim().split(/(?=^## )/m)) {
      const [heading, metadata, ...lines] = entry.trim().split('\n');
      const match = heading.match(/^## ([ap]\d{2}) · ([^$]+)$/);
      if (!match || !metadata) throw new Error(`${file}: invalid question heading ${heading}`);
      const [, id, title] = match;
      if (ids.has(id) || id.startsWith('a') !== assignment) throw new Error(`${file}: invalid or duplicate ID ${id}`);
      const [type, topic, mock, slides, answer, extra] = metadata.split(' | ');
      const related = slides?.split(', ');
      if (!types.includes(type) || !topics.includes(topic) || !['-', 'A', 'B'].includes(mock)
          || !related?.length || !related.every(slide => slideIds.has(slide)) || extra !== undefined
          || (type === '정오형' ? !['O', 'X'].includes(answer) : answer !== '-')) {
        throw new Error(`${file}: invalid metadata for ${id}`);
      }
      const [prompt, solution, duplicate] = lines.join('\n').trim().split(/^### 해설\s*$/m).map(text => text.trim());
      if (!prompt || !solution || duplicate !== undefined) throw new Error(`${file}: missing prompt or solution for ${id}`);
      ids.add(id);
      questions.push({ id, title, type, topic, mock, related, answer, assignment, prompt, solution });
    }
  }
  return questions;
}

export function renderFinalPrep(questions, htmlWithMath, esc) {
  const optionList = values => values.map(label => `<option>${esc(label)}</option>`).join('');
  const cards = questions.map(q => {
    const related = q.related.map(id => {
      const [chapter, slide] = id.split('-');
      return `<a href="lecture/${chapter}.html#s${slide}">${Number(chapter)}장 ${Number(slide)}번</a>`;
    }).join('');
    const quiz = q.type === '정오형' ? `<div class="prep-quiz" data-prep-quiz data-answer="${q.answer}" hidden>
      <button type="button" data-pick="O" aria-pressed="false" aria-label="옳다">O</button>
      <button type="button" data-pick="X" aria-pressed="false" aria-label="틀리다">X</button>
      <span class="prep-feedback" role="status"></span>
    </div>` : '';
    return `<article class="prep-question" id="question-${q.id}" data-question="${q.id}" data-type="${q.type}" data-topic="${q.topic}" data-assignment="${q.assignment}" data-mock="${q.mock}">
      <header class="prep-question-head">
        <div><p class="prep-meta">${q.assignment ? '<strong>과제 응용</strong><span aria-hidden="true">·</span>' : ''}<span>${q.type}</span><span aria-hidden="true">·</span><span>${q.topic}</span></p>
        <h3>${esc(q.title)}</h3></div>
        <button class="prep-review" type="button" data-review aria-pressed="false" hidden>다시 풀기</button>
      </header>
      <div class="explanation prep-prompt">${htmlWithMath(q.prompt)}</div>${quiz}
      <details class="prep-solution"><summary>정답과 해설 보기</summary><div class="explanation">${htmlWithMath(q.solution)}
        <nav class="prep-related" aria-label="관련 강의"><span>관련 강의</span>${related}</nav>
      </div></details>
    </article>`;
  }).join('');
  const assignmentCount = questions.filter(q => q.assignment).length;
  const mocks = Object.entries(mockNames).map(([key, name]) => {
    const count = questions.filter(q => q.mock === key).length;
    return `<a href="#practice" data-prep-set="${key}"><strong>${name}</strong><span>${count}문제 · 권장 60분</span></a>`;
  }).join('');

  return `<main class="prep-main">
    <header class="prep-hero">
      <div><a class="prep-back" href="index.html">강의 목차</a><h1>기말고사 대비</h1>
        <p>선물 정산, 옵션 가격, 헤지 수량을 직접 계산하고 그 결과가 어떤 거래로 이어지는지 설명해 보세요.</p>
        <a class="primary-button" href="#practice">문제 풀기</a>
      </div>
      <nav class="prep-start" aria-label="연습 묶음">
        <a href="#practice" data-prep-set="assignment"><strong>중간고사 대체 과제 응용</strong><span>${assignmentCount}문제 · 선물·헤지·차익거래</span></a>${mocks}
      </nav>
    </header>
    <section class="prep-patterns" aria-labelledby="patterns-heading">
      <h2 id="patterns-heading">기출에서 자주 쓰는 풀이</h2>
      <dl>
        <div><dt>현금흐름을 날짜별로 적기</dt><dd>일일손익을 증거금 잔고에 반영하고, 선물 만기를 바꿀 때 수량을 확인한다. <a href="#question-p40">지수선물 정산</a> · <a href="#question-p31">롤오버</a></dd></div>
        <div><dt>상태별 지급액을 가격에 연결하기</dt><dd>이항나무에서 한 단계마다 두 지급액을 가중한다. 일부 노드 가격을 알면 반대로 지급액을 구할 수 있다. <a href="#question-p32">노드 가격 역산</a> · <a href="#question-p07">배당과 조기행사</a></dd></div>
        <div><dt>위험을 거래 수량으로 바꾸기</dt><dd>어떤 가격에서 보호가 시작되는지 정하고, 선물이나 옵션을 몇 계약 거래할지 계산한다. <a href="#question-p34">지수 풋 보험</a> · <a href="#question-p35">베타 헤지</a> · <a href="#question-p26">델타 재조정</a></dd></div>
      </dl>
    </section>
    <section id="practice" aria-labelledby="practice-heading">
      <div class="prep-bank-heading"><h2 id="practice-heading" tabindex="-1">연습 문제</h2><p data-prep-count role="status">${questions.length}문제</p></div>
      <form class="prep-controls" data-prep-controls hidden>
        <label>연습 묶음<select name="set"><option value="all">전체 문제</option><option value="assignment">과제 응용</option><option value="A">${mockNames.A}</option><option value="B">${mockNames.B}</option></select></label>
        <label>문제 유형<select name="type"><option value="all">모든 유형</option>${optionList(types)}</select></label>
        <label>주제<select name="topic"><option value="all">모든 주제</option>${optionList(topics)}</select></label>
        <label class="prep-review-filter"><input type="checkbox" name="review"> 표시한 문제만</label>
      </form>
      <p class="prep-mock-note" data-prep-mock-note hidden>계산형·정오형·서술형 각 3문제입니다. 계산형에서는 식의 가정과 단위를 적고, 정오형과 서술형에서는 판단 근거를 현금흐름이나 위험의 변화와 연결해 보세요.</p>
      <div class="prep-questions">${cards}</div>
      <p class="prep-empty" data-prep-empty hidden>이 조건에 맞는 문제가 없습니다. 다른 묶음이나 유형을 골라 보세요.</p>
    </section>
  </main><footer class="site-footer">주식, 채권, 파생금융상품 3: 실증</footer>`;
}
