// localStorage helpers for the saved word list.
// Each saved item: { word, phonetic, partOfSpeech, definition, example,
// translation, status, reviewedCount, knownCount, savedAt }

const KEY = 'lexiflow_saved_words_v1';

export function getSavedWords() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    // corrupted or blocked storage: start with an empty list
    return [];
  }
}

function setSavedWords(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function isSaved(word) {
  return getSavedWords().some((item) => item.word === word);
}

// Builds a small saved item from the full dictionary entry.
// We keep the meaning with the most definitions, because it is usually the
// most common use of the word (for "happy" it is the adjective, not the noun).
export function toSavedItem(entry, translationText) {
  const meaning = entry.meanings.reduce(
    (best, m) => (m.definitions.length > best.definitions.length ? m : best),
    entry.meanings[0] || { partOfSpeech: 'other', definitions: [] },
  );
  const firstDef = meaning.definitions[0] || { definition: '', example: '' };
  return {
    word: entry.word,
    phonetic: entry.phonetic,
    partOfSpeech: meaning.partOfSpeech,
    definition: firstDef.definition,
    example: firstDef.example,
    translation: translationText || '',
    status: 'new',
    reviewedCount: 0,
    knownCount: 0,
    savedAt: new Date().toISOString(),
  };
}

export function saveWord(item) {
  const list = getSavedWords().filter((saved) => saved.word !== item.word);
  list.unshift(item);
  setSavedWords(list);
}

export function removeWord(word) {
  setSavedWords(getSavedWords().filter((item) => item.word !== word));
}

// Updates the review progress after a quiz answer.
// Two correct answers in a row make the word "known".
export function recordReview(word, remembered) {
  const list = getSavedWords().map((item) => {
    if (item.word !== word) {
      return item;
    }
    const knownCount = remembered ? item.knownCount + 1 : 0;
    let status = 'learning';
    if (knownCount >= 2) {
      status = 'known';
    }
    return {
      ...item,
      reviewedCount: item.reviewedCount + 1,
      knownCount,
      status,
    };
  });
  setSavedWords(list);
}
