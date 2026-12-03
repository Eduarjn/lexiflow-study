# LexiFlow Study

WDD 330 final project by Eduarjose Nazareth Fajardo. A study workspace to look up English words, read definitions and examples, hear the pronunciation, see the Portuguese translation, save words and practice them with a quiz.

- Live site: https://eduarjn.github.io/lexiflow-study/
- Trello board: https://trello.com/b/7hmP6q7X/lexiflow-study

## Features

- Word search with validation (empty field, invalid characters, word not found)
- Result card: phonetic, audio pronunciation, part of speech, definitions, examples, synonyms and Portuguese translation
- Save words to a personal list (localStorage)
- Saved & review page with part-of-speech and status filters
- Quiz mode: show answer, "I knew it" / "I forgot", status new → learning → known
- Responsive layout (mobile and desktop) and CSS animations, with reduced-motion support
- Open a word directly: `index.html?word=journey`

## APIs

- [Free Dictionary API](https://dictionaryapi.dev/) — definitions, phonetics, audio, examples, synonyms
- [MyMemory Translation API](https://mymemory.translated.net/) — English to Portuguese translation (best match chosen by quality)

## Structure

```
index.html      search page
saved.html      saved words and quiz
css/  base.css, layout.css, components.css
js/   main.mjs, saved.mjs, dictionary-api.mjs, translation-api.mjs,
      ui.mjs, storage.mjs, review.mjs
```

HTML, CSS and vanilla JavaScript (ES modules), no frameworks.

## Quality checks

- ESLint: 0 errors (`npm run lint`)
- W3C HTML validator: 0 messages on both pages; W3C CSS validator: 0 errors
- Lighthouse (live site): Accessibility 100, Best Practices 100, SEO 100, Performance 90+
