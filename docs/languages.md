# Languages

Daymark is only in English for now, but its text is kept ready for translation.

## Where the text is

| What                                                     | Where                           |
| -------------------------------------------------------- | ------------------------------- |
| The site                                                 | `apps/web/src/content/en`       |
| The wallpaper and errors in links                        | `packages/core/src/words/en.ts` |
| The setup films: titles and voice                        | `apps/web/film`, one file each  |
| Page title and description, for search and link previews | `apps/web/index.html`           |

Months, weekdays, times and the order of a date come from the visitor's browser, so they need no translation.

## Writing text

- Write whole sentences. Don't join pieces in a component, because word order differs between languages.
- Use a function for text with a number or a name in it, and let the function choose the plural.
- Don't change the case of a label in code. German nouns keep their capitals.
- Don't fix the width of anything that holds text. German often needs a third more room. Wallpaper text shrinks to fit by itself.
- The daily quotes are in English, because their source is. Another language needs its own source.
- Use `inline-start` and `inline-end` in CSS instead of `left` and `right` around text.

## Adding a language

1. Add its code to `LANGUAGES` in `packages/core/src/words/words.ts`, and its words next to `en.ts`.
2. Copy `apps/web/src/content/en` and translate it. Add it to `TEXT` in `apps/web/src/content/index.ts`.
3. The type check lists anything that is missing. The tests check that the wallpaper font can draw every letter.
4. Translate `text` and `say` in the setup films, choose a voice for the language in `apps/web/scripts/film/voice.py`, and run `bun run --cwd apps/web film`. The phone in them speaks English until someone records it again in that language.
5. Choose the language in `LANGUAGE` in the same file, and set `lang` in `apps/web/index.html` to match. With more than one language, load only the chosen one there.

The wallpaper font covers languages written in Latin letters. Others need a font added in `packages/core/scripts/text/build.ts`, which `bun run --cwd packages/core text` runs. Languages such as Hindi and Arabic also need their letters shaped, which the drawing code doesn't do yet.
