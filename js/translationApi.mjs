// MyMemory Translation API: https://mymemory.translated.net/doc/spec.php
// Free and without a key, but it has a daily limit (quotaFinished).
// The results are crowdsourced, so the "main" answer is sometimes bad.
// We look at all the matches and pick the one with the best quality.

const BASE_URL = 'https://api.mymemory.translated.net/get';

// Chooses the best translation: same text as the search, highest quality,
// then (for one-word searches) one-word answers, then the most used.
// Example: "goal" returns "da conta", "objetivo" and "meta" with the same
// quality, so we prefer "objetivo" because it is a single word.
// Falls back to the main answer from the API.
export function pickBestTranslation(data, text) {
  const source = text.toLowerCase();
  const sourceIsOneWord = !source.includes(' ');
  const wordCount = (value) => value.trim().split(/\s+/).length;

  const candidates = (data.matches || [])
    .filter((m) => m.translation && String(m.segment).toLowerCase() === source)
    .map((m) => ({
      text: m.translation,
      quality: Number(m.quality) || 0,
      usage: Number(m['usage-count']) || 0,
      oneWord: sourceIsOneWord && wordCount(m.translation) === 1 ? 1 : 0,
    }))
    .sort((a, b) => b.quality - a.quality || b.oneWord - a.oneWord || b.usage - a.usage);

  return candidates.length ? candidates[0].text : data.responseData.translatedText;
}

export async function translate(text, langpair = 'en|pt-BR') {
  const url = `${BASE_URL}?q=${encodeURIComponent(text)}&langpair=${langpair}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Translation service error (${response.status}).`);
  }

  const data = await response.json();

  if (data.quotaFinished) {
    throw new Error('The free translation limit for today is over.');
  }
  if (data.responseStatus !== 200) {
    throw new Error(data.responseDetails || 'Translation not available.');
  }

  return {
    text: pickBestTranslation(data, text),
    match: data.responseData.match,
  };
}
