// Entry point: connects the search form with the two APIs and the UI.
import { getWord, WordNotFoundError } from './dictionaryApi.mjs';
import { translate } from './translationApi.mjs';
import { renderStatus, renderWord } from './ui.mjs';

const form = document.querySelector('#search-form');
const input = document.querySelector('#search-input');
const results = document.querySelector('#results');

async function searchWord(word) {
  renderStatus(results, `Looking up "${word}"…`, 'loading');

  try {
    // run both requests at the same time; a translation error should not
    // hide the definitions, so we catch it separately
    const [entry, translation] = await Promise.all([
      getWord(word),
      translate(word).catch((err) => ({ text: '', error: err.message })),
    ]);
    renderWord(results, entry, translation);
  } catch (err) {
    if (err instanceof WordNotFoundError) {
      renderStatus(results, `${err.message} Check the spelling and try again.`, 'error');
    } else {
      renderStatus(results, 'Something went wrong. Please check your connection and try again.', 'error');
    }
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const word = input.value.trim().toLowerCase();

  if (!word) {
    renderStatus(results, 'Please type a word first.', 'error');
    input.focus();
    return;
  }
  // the dictionary only accepts single words or short expressions
  if (!/^[a-z' -]+$/.test(word)) {
    renderStatus(results, 'Use only English letters (a–z).', 'error');
    return;
  }

  searchWord(word);
});

// play the pronunciation when the Listen button is clicked
results.addEventListener('click', (event) => {
  const button = event.target.closest('[data-audio]');
  if (button) {
    new Audio(button.dataset.audio).play();
  }
});

document.querySelector('#year').textContent = new Date().getFullYear();

renderStatus(results, 'Your results will appear here. Try a word like "journey".');
