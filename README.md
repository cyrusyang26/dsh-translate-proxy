# Translate proxy (`@local/translate-proxy`)

- **Your message** is translated **before the model receives it** (the model only sees the translation).
- **The agent's visible text** (the final answer and the narration it writes between tool calls) is translated **for display only**, in the browser. The model's original reply is never changed: it stays in the session and in the model's context exactly as written.
- Reasoning, tool calls, tool inputs and tool results are never translated.

## Use

Click the chip on the left of the message box toolbar (e.g. `EN → 中 · Bing`). A small settings card opens:

- **Sending** — *Translate to*: the language the model receives (or *Don't translate*). *Only translate sentences in*: tap language pills to translate only sentences written in those languages; everything else in your message is sent as written. *All* = translate every sentence.
- **Replies** — *Translate to*: *Same as sending*, *Don't translate*, or a language. *Compare*: *Translation* (translation only), *Bilingual* (one sentence per line: the original, then its translation below it in a smaller, differently coloured line), or *+ Original* (the original answer after the translation).
- **Method** — *Large model* (best quality, billed per token; pick the model below it), *Bing* or *Google* (free, no key).

Esc or a click outside closes the card. Settings save immediately.

Commands: `/translate input <language|off>`, `/translate only <languages|all>`, `/translate output <language|same|off>`, `/translate engine model|bing|google|<provider>/<model>`.

## Per-answer switch

Every translated answer has a small translation switch in its action bar (next to copy / like / share). On (blue) shows the translation in the current compare mode; off (gray) shows that answer's original text.

## Questions from the agent

When the agent asks you a question (option card), the question, options and descriptions are shown in your reply language. The option you pick is passed back to the model with its original label, and any text you type as an answer is translated into the language the model works in — whether you answer right away or later.

## Language detection

The final answer's language is detected first (locally; Bing/Google also report it). If it is already in the chosen language, it is shown as written. Translations are cached in the browser, so reopening a chat doesn't translate again.

## Notes

- Your chat bubble shows the translated message, because that is what the model received.
- Each agent message is translated **as soon as that message is complete** — while the agent keeps working on its next step. Nothing is sent while a message is still streaming; each finished message costs one request (Bing/Google batch its sentences; a large model gets the whole message). Code blocks and Markdown structure are kept.
- If a translation fails, the original is shown.

## Development

This repository contains the source and generated Host bundle for the DeepSeek Harness plugin.

### Build

Run the build script to regenerate the versioned Host bundle and package archive:

    ./build.sh

Commit the source files and the generated files under lib/. Package archives are ignored by Git.

### Safety behavior

- If input translation fails, the original message is not sent.
- Switching conversations or windows refreshes translated assistant rows.
- Original message whitespace is preserved during translation.
