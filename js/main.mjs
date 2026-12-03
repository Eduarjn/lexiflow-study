// Entry point for index.html: connects the search form with the two APIs,
// the UI and the saved list in localStorage.
import { getWord, WordNotFoundError } from './dictionary-api.mjs';
import { translate } from './translation-api.mjs';
import { renderStatus, renderWord, saveButtonTemplate, setFooterYear } from './ui.mjs';
import { isSaved, saveWord, removeWord, toSavedItem } from './storage.mjs';

const form = document.querySelector('#search-form');
const input = document.querySelector('#search-input');
const results = document.querySelector('#results');

// the word that is on the screen now, used by the Save button
let current = null;

async function searchWord(word) {
  renderStatus(results, `Looking up "${word}"…`, 'loading');
  current = null;

  try {
    // run both requests at the same time; a translation error should not
    // hide the definitions, so we catch it separately
    const [entry, translation] = await Promise.all([
      getWord(word),
      translate(word).catch((err) => ({ text: '', error: err.message })),
    ]);
    current = { entry, translation };
    renderWord(results, entry, translation, isSaved(entry.word));
  } catch (err) {
    if (err instanceof WordNotFoundError) {
      renderStatus(results, `${err.message} Check the spelling and try again.`, 'error');
    } else {
      renderStatus(results, 'Something went wrong. Please check your connection and try again.', 'error');
    }
  }
}

function toggleSave(slot) {
  if (!current) {
    return;
  }
  const { entry, translation } = current;
  const saved = isSaved(entry.word);

  if (saved) {
    removeWord(entry.word);
  } else {
    saveWord(toSavedItem(entry, translation.text));
  }
  slot.innerHTML = saveButtonTemplate(!saved);
  slot.querySelector('button').classList.add('pop');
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

results.addEventListener('click', (event) => {
  // play the pronunciation
  const audioButton = event.target.closest('[data-audio]');
  if (audioButton) {
    new Audio(audioButton.dataset.audio).play();
    return;
  }

  // save or remove the word
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) {
    toggleSave(saveButton.parentElement);
  }
});

// focus and blur events: highlight the search field while the user types
input.addEventListener('focus', () => input.classList.add('is-focused'));
input.addEventListener('blur', () => input.classList.remove('is-focused'));

// open a word directly with index.html?word=journey
const startWord = new URLSearchParams(window.location.search).get('word');
if (startWord) {
  input.value = startWord;
  searchWord(startWord.trim().toLowerCase());
} else {
  renderStatus(results, 'Your results will appear here. Try a word like "journey".');
}

setFooterYear();
