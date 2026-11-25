// Free Dictionary API: https://dictionaryapi.dev/
// Returns definitions, phonetics, audio, examples and synonyms for an English word.

const BASE_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

export class WordNotFoundError extends Error {
  constructor(word) {
    super(`No definitions found for "${word}".`);
    this.name = 'WordNotFoundError';
  }
}

// Turns the raw API array into one simple object that the UI can use.
// The API can return several entries for the same word, so we join them.
export function normalizeEntries(entries) {
  const first = entries[0];
  const phonetics = entries.flatMap((entry) => entry.phonetics || []);
  const withAudio = phonetics.find((p) => p.audio);
  const withText = phonetics.find((p) => p.text);

  return {
    word: first.word,
    phonetic: first.phonetic || withText?.text || '',
    audio: withAudio ? withAudio.audio : '',
    meanings: entries.flatMap((entry) =>
      entry.meanings.map((meaning) => ({
        partOfSpeech: meaning.partOfSpeech,
        definitions: meaning.definitions.slice(0, 3).map((d) => ({
          definition: d.definition,
          example: d.example || '',
        })),
        synonyms: meaning.synonyms.slice(0, 5),
        antonyms: meaning.antonyms.slice(0, 5),
      })),
    ),
    sourceUrl: first.sourceUrls ? first.sourceUrls[0] : '',
  };
}

export async function getWord(word) {
  const response = await fetch(BASE_URL + encodeURIComponent(word));

  if (response.status === 404) {
    throw new WordNotFoundError(word);
  }
  if (!response.ok) {
    throw new Error(`Dictionary service error (${response.status}).`);
  }

  const data = await response.json();
  return normalizeEntries(data);
}
