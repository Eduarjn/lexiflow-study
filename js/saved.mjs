// Entry point for saved.html: saved list, filters and review mode.
import { getSavedWords, removeWord } from './storage.mjs';
import { escapeHtml, setFooterYear } from './ui.mjs';
import ReviewSession from './review.mjs';

const listElement = document.querySelector('#saved-list');
const countElement = document.querySelector('#saved-count');
const posFilter = document.querySelector('#filter-pos');
const statusFilter = document.querySelector('#filter-status');
const quizElement = document.querySelector('#quiz');

const MAIN_POS = ['noun', 'verb', 'adjective', 'adverb'];

function getFilteredWords() {
  const pos = posFilter.value;
  const status = statusFilter.value;

  return getSavedWords().filter((item) => {
    const itemPos = MAIN_POS.includes(item.partOfSpeech) ? item.partOfSpeech : 'other';
    const posOk = pos === 'all' || itemPos === pos;
    const statusOk = status === 'all' || item.status === status;
    return posOk && statusOk;
  });
}

function savedItemTemplate(item) {
  return `<li class="saved-item">
    <div>
      <p class="saved-item__word">${escapeHtml(item.word)}
        <span class="badge badge--${item.status}">${item.status}</span>
      </p>
      <p class="saved-item__meta">${escapeHtml(item.partOfSpeech)} · ${escapeHtml(item.translation || 'no translation')}</p>
    </div>
    <button type="button" class="btn btn--small" data-remove="${escapeHtml(item.word)}"
      aria-label="Remove ${escapeHtml(item.word)}">Remove</button>
  </li>`;
}

function renderList() {
  const all = getSavedWords();
  const words = getFilteredWords();
  countElement.textContent = `${words.length} of ${all.length} saved word(s)`;

  if (all.length === 0) {
    listElement.innerHTML = `<li class="status">You have no saved words yet.
      <a href="index.html">Search a word</a> and click "Save word".</li>`;
    return;
  }
  if (words.length === 0) {
    listElement.innerHTML = '<li class="status">No words match these filters.</li>';
    return;
  }
  listElement.innerHTML = words.map(savedItemTemplate).join('');
}

// restart = true creates a new quiz queue; otherwise only the list is updated
const review = new ReviewSession(quizElement, (restart) => {
  renderList();
  if (restart) {
    review.start(getFilteredWords());
  }
});

function refresh() {
  renderList();
  review.start(getFilteredWords());
}

listElement.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]');
  if (button) {
    removeWord(button.dataset.remove);
    refresh();
  }
});

posFilter.addEventListener('change', refresh);
statusFilter.addEventListener('change', refresh);

setFooterYear();
refresh();
