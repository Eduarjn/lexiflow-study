// MyMemory Translation API: https://mymemory.translated.net/doc/spec.php
// Free and without a key, but it has a daily limit (quotaFinished).

const BASE_URL = 'https://api.mymemory.translated.net/get';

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
    text: data.responseData.translatedText,
    match: data.responseData.match,
  };
}
