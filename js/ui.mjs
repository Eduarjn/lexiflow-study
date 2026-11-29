// UI helpers: build the HTML for the word card and the status messages.

// API text goes into the page, so we escape it before using innerHTML.
export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function meaningTemplate(meaning) {
  const definitions = meaning.definitions
    .map(
      (d) => `<li>${escapeHtml(d.definition)}
        ${d.example ? `<span class="example">“${escapeHtml(d.example)}”</span>` : ''}
      </li>`,
    )
    .join('');

  const synonyms = meaning.synonyms.length
    ? `<p class="synonyms"><strong>Synonyms:</strong> ${meaning.synonyms.map(escapeHtml).join(', ')}</p>`
    : '';

  return `<section class="meaning">
    <h3 class="meaning__pos">${escapeHtml(meaning.partOfSpeech)}</h3>
    <ol>${definitions}</ol>
    ${synonyms}
  </section>`;
}

export function saveButtonTemplate(saved) {
  return saved
    ? `<button type="button" class="btn btn--small btn--saved" data-save aria-pressed="true">✓ Saved</button>`
    : `<button type="button" class="btn btn--small" data-save aria-pressed="false">☆ Save word</button>`;
}

export function wordCardTemplate(entry, translation, saved = false) {
  const translationHtml = translation.text
    ? `<p class="translation">Portuguese: <span>${escapeHtml(translation.text)}</span></p>`
    : `<p class="translation">Portuguese: ${escapeHtml(translation.error)}</p>`;

  const audioButton = entry.audio
    ? `<button type="button" class="btn btn--small" data-audio="${escapeHtml(entry.audio)}">▶ Listen</button>`
    : '';

  const source = entry.sourceUrl
    ? `<p class="word-card__source">Source: <a href="${escapeHtml(entry.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(entry.sourceUrl)}</a></p>`
    : '';

  return `<article class="word-card">
    <div class="word-card__head">
      <h2 class="word-card__word">${escapeHtml(entry.word)}</h2>
      <span class="word-card__phonetic">${escapeHtml(entry.phonetic)}</span>
      ${audioButton}
      <span class="save-slot">${saveButtonTemplate(saved)}</span>
    </div>
    ${translationHtml}
    ${entry.meanings.map(meaningTemplate).join('')}
    ${source}
  </article>`;
}

export function renderStatus(container, message, type = 'info') {
  const loader = type === 'loading' ? '<span class="loader" aria-hidden="true"></span>' : '';
  const role = type === 'error' ? 'role="alert"' : '';
  container.innerHTML = `<p class="status ${type === 'error' ? 'status--error' : ''}" ${role}>${loader}${escapeHtml(message)}</p>`;
}

export function renderWord(container, entry, translation, saved) {
  container.innerHTML = wordCardTemplate(entry, translation, saved);
}

export function setFooterYear() {
  const year = document.querySelector('#year');
  if (year) {
    year.textContent = new Date().getFullYear();
  }
}
