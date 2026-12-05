const controls = document.querySelector('[data-prep-controls]');
const questionCards = [...document.querySelectorAll('[data-question]')];
const count = document.querySelector('[data-prep-count]');
const empty = document.querySelector('[data-prep-empty]');
const mockNote = document.querySelector('[data-prep-mock-note]');
const setFilter = controls.elements.namedItem('set');
const typeFilter = controls.elements.namedItem('type');
const topicFilter = controls.elements.namedItem('topic');
const reviewFilter = controls.elements.namedItem('review');
const storageKey = 'derivative-securities-final-review-v1';
const reviewIds = new Set(readReviewIds());
const shortcuts = [...document.querySelectorAll('[data-prep-set]')];
let activeSet = 'all';

function readReviewIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function updateFilters() {
  const set = setFilter.value;
  const isMock = set === 'A' || set === 'B';
  let visible = 0;
  for (const card of questionCards) {
    if (isMock && activeSet !== set && card.dataset.mock === set) {
      card.querySelector('.prep-solution').open = false;
      card.querySelectorAll('[data-pick]').forEach(button => button.setAttribute('aria-pressed', 'false'));
      const feedback = card.querySelector('.prep-feedback');
      if (feedback) feedback.textContent = '';
    }
    const matchesSet = set === 'all' || (set === 'assignment' ? card.dataset.assignment === 'true' : card.dataset.mock === set);
    const matchesType = typeFilter.value === 'all' || card.dataset.type === typeFilter.value;
    const matchesTopic = topicFilter.value === 'all' || card.dataset.topic === topicFilter.value;
    card.hidden = !(matchesSet && matchesType && matchesTopic && (!reviewFilter.checked || reviewIds.has(card.dataset.question)));
    if (card.hidden) continue;
    visible += 1;
  }
  shortcuts.forEach(link => {
    if (link.dataset.prepSet === set) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  count.textContent = `${visible}문제`;
  empty.hidden = visible !== 0;
  mockNote.hidden = !isMock;
  activeSet = set;
}

for (const card of questionCards) {
  const review = card.querySelector('[data-review]');
  const id = card.dataset.question;
  review.hidden = false;
  review.setAttribute('aria-pressed', String(reviewIds.has(id)));
  review.addEventListener('click', () => {
    if (reviewIds.has(id)) reviewIds.delete(id);
    else reviewIds.add(id);
    review.setAttribute('aria-pressed', String(reviewIds.has(id)));
    try {
      localStorage.setItem(storageKey, JSON.stringify([...reviewIds]));
    } catch {
      // The current page still supports review when storage is disabled.
    }
    updateFilters();
    if (card.hidden) reviewFilter.focus();
  });

  const quiz = card.querySelector('[data-prep-quiz]');
  if (!quiz) continue;
  quiz.hidden = false;
  const choices = [...quiz.querySelectorAll('[data-pick]')];
  const feedback = quiz.querySelector('.prep-feedback');
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      choices.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
      const correct = choice.dataset.pick === quiz.dataset.answer;
      feedback.textContent = correct ? '정답입니다.' : '오답입니다. 정답과 이유를 해설에서 확인하세요.';
      feedback.dataset.correct = String(correct);
    });
  }
}

function revealLinkedQuestion() {
  if (!location.hash.startsWith('#question-')) return;
  const card = document.getElementById(location.hash.slice(1));
  if (!card?.matches('[data-question]') || !card.hidden) return;
  controls.reset();
  updateFilters();
  card.scrollIntoView();
}

controls.hidden = false;
controls.addEventListener('change', updateFilters);
controls.addEventListener('submit', event => event.preventDefault());
shortcuts.forEach(link => link.addEventListener('click', () => {
  controls.reset();
  setFilter.value = link.dataset.prepSet;
  updateFilters();
  document.getElementById('practice-heading').focus({ preventScroll: true });
}));
addEventListener('hashchange', revealLinkedQuestion);
document.addEventListener('click', event => {
  if (event.target.closest('a')?.href === location.href) revealLinkedQuestion();
});
updateFilters();
revealLinkedQuestion();
