// Review / quiz mode: shows one saved word at a time, the user tries to
// remember the meaning, then reveals the answer and marks the result.
import { recordReview } from './storage.mjs';
import { escapeHtml } from './ui.mjs';

export default class ReviewSession {
  constructor(container, onAnswer) {
    this.container = container;
    this.onAnswer = onAnswer;
    this.queue = [];
    this.index = 0;

    this.container.addEventListener('click', (event) => this.handleClick(event));
  }

  // words that are not "known" come first, so the user practices the gaps
  start(words) {
    const order = { new: 0, learning: 1, known: 2 };
    this.queue = [...words].sort((a, b) => order[a.status] - order[b.status]);
    this.index = 0;
    this.render(false);
  }

  get current() {
    return this.queue[this.index];
  }

  render(showAnswer) {
    if (!this.current) {
      this.container.innerHTML = `<p class="status">No words to review with these filters.</p>`;
      return;
    }

    const item = this.current;
    const answer = showAnswer
      ? `<div class="quiz__answer">
          <p><strong>${escapeHtml(item.partOfSpeech)}:</strong> ${escapeHtml(item.definition)}</p>
          ${item.example ? `<p class="example">“${escapeHtml(item.example)}”</p>` : ''}
          <p class="translation">Portuguese: <span>${escapeHtml(item.translation || '—')}</span></p>
        </div>
        <div class="quiz__actions">
          <button type="button" class="btn btn--primary" data-answer="yes">I knew it</button>
          <button type="button" class="btn btn--small" data-answer="no">I forgot</button>
        </div>`
      : `<button type="button" class="btn btn--primary" data-action="show">Show answer</button>`;

    this.container.innerHTML = `<article class="quiz-card ${showAnswer ? 'is-flipped' : ''}">
      <p class="quiz__progress">Card ${this.index + 1} of ${this.queue.length}</p>
      <h3 class="quiz__word">${escapeHtml(item.word)}</h3>
      <p class="word-card__phonetic">${escapeHtml(item.phonetic)}</p>
      ${answer}
    </article>`;
  }

  handleClick(event) {
    const button = event.target.closest('button');
    if (!button || !this.current) {
      return;
    }

    if (button.dataset.action === 'show') {
      this.render(true);
      return;
    }

    if (button.dataset.answer) {
      recordReview(this.current.word, button.dataset.answer === 'yes');
      this.index += 1;
      if (this.index >= this.queue.length) {
        this.container.innerHTML = `<p class="status">Great job! You reviewed ${this.queue.length} word(s).
          <button type="button" class="btn btn--small" data-action="restart">Review again</button></p>`;
      } else {
        this.render(false);
      }
      this.onAnswer();
      return;
    }

    if (button.dataset.action === 'restart') {
      this.onAnswer(true);
    }
  }
}
