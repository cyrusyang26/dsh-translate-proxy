<p align="center">
  <strong>Translate proxy for DeepSeek Harness</strong><br>
  Translate what the model receives. Translate what you see. Keep failures safe.
</p>

<p align="center">
  <a href="https://github.com/cyrusyang26/dsh-translate-proxy"><img src="https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f46e5?style=flat-square" alt="DeepSeek Harness plugin"></a>
  <a href="https://github.com/cyrusyang26/dsh-translate-proxy/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" alt="MIT License"></a>
</p>

> A DeepSeek Harness plugin for translating user messages before they reach the model and translating assistant responses for display—without rewriting the model's original conversation.

## Why this plugin

Working across languages should not mean losing control of the conversation. Translate proxy keeps model-facing input, browser-facing output, and original session data clearly separated:

- **Your messages** are translated before the model receives them.
- **Assistant text** is translated in the browser for display only.
- **Reasoning, tool calls, tool inputs, and tool results** remain untouched.
- **Translation failures never send the original or a partially translated message.**

## Features

- Separate languages for sending and replies.
- Translation engines: DeepSeek Harness model, Bing, or Google.
- Optional model/provider selection for model-backed translation.
- Translate only sentences detected in selected source languages.
- Reply display modes: translation only, bilingual, or translation plus original.
- Per-answer switch to view the original assistant text.
- Local language detection and browser-side translation caching.
- Markdown-aware handling that preserves code fences and structure.
- Refreshes translated rows when switching conversations or windows.
- Preserves leading and trailing whitespace in outgoing messages.

## Quick start

1. Install or load this package through your DeepSeek Harness plugin workflow.
2. Open the conversation input toolbar and select the translation chip.
3. Choose the language your message should be translated into.
4. Choose the reply language, engine, comparison mode, and optional model.
5. Send a message. If translation fails, the message is refused rather than sent unchanged.

## Commands

    /translate input <language|off>
    /translate output <language|same|off>
    /translate only <languages|all>
    /translate engine model|bing|google|<provider>/<model>
    /translate on
    /translate off
    /translate status

Examples:

    /translate input Japanese
    /translate output same
    /translate engine bing
    /translate only English,German

## Translation behavior

### Input messages

Input translation runs before the model step. Code blocks and non-text blocks are preserved. When the configured target language is already detected, the text is passed through without unnecessary translation.

If all translation attempts fail—including the fallback attempt—the pre-step is rejected and the message is not delivered to the model.

### Assistant replies

Assistant output is transformed only in the browser. The original response remains unchanged in the session and in the model context. Completed answers are translated after streaming finishes, then cached locally for fast redisplay.

### Comparison modes

| Mode | Display |
| --- | --- |
| Translation | Translated answer only |
| Bilingual | Original and translated sentences together |
| + Original | Translation followed by the original answer |

## Configuration

The default configuration lives in cordis.patch.yml. The settings card and /translate command update the active configuration when the current profile supports editing.

Important options include:

- targetLanguage — language received by the model
- userLanguage — language used to display replies
- engine — model, bing, or google
- sourceOnly — comma-separated source languages to translate
- provider / model — optional model route for model-backed translation

## Development

The repository contains the source plugin, client bundle, generated Host bundle, locales, and package metadata.

    ./build.sh

The build script regenerates the versioned file under lib/ and creates a distributable archive. Package archives under dist/ are ignored by Git; commit source files and the generated Host bundle.

Validate JavaScript syntax with:

    node --check index.js
    node --check lib/host-2.9.1.js
    node --check client.js

## Project layout

| Path | Purpose |
| --- | --- |
| index.js | Host-side plugin source |
| client.js | Browser UI and display translation |
| lib/ | Versioned Host bundle used at runtime |
| cordis.patch.yml | Plugin configuration patch |
| locale/ | English and Chinese locale files |
| build.sh | Bundle and package script |

## Safety and privacy

- Translation requests may send message text to the selected translation engine or model route.
- Do not enable a remote engine for confidential content unless its data handling is acceptable for your use case.
- API tokens and private configuration do not belong in this repository.
- The plugin does not rewrite the model's stored assistant response when translating it for display.

## License

MIT. See LICENSE.

## Acknowledgements

Built for the DeepSeek Harness plugin ecosystem.
