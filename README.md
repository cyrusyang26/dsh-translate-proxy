<p align="right">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a> · <a href="./README.zh-TW.md">繁體中文</a> · <a href="./README.ja.md">日本語</a>
</p>

<p align="center">
  <img src="./assets/readme/en/hero.svg" width="100%" alt="Translate proxy for DeepSeek Harness. Your message is translated before the model receives it, the reply is translated in your browser for display only, and reasoning and tool activity are never touched.">
</p>

<p align="center">
  <a href="https://github.com/cyrusyang26/dsh-translate-proxy"><img src="https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f46e5?style=flat-square" alt="DeepSeek Harness plugin"></a>
  <a href="./package.json"><img src="https://img.shields.io/github/package-json/v/cyrusyang26/dsh-translate-proxy?style=flat-square&label=version&color=3156d8" alt="Version"></a>
  <img src="https://img.shields.io/badge/engines-model%20%C2%B7%20Bing%20%C2%B7%20Google-0f9f78?style=flat-square" alt="Engines: model, Bing, Google">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" alt="MIT License"></a>
</p>

<p align="center">
  <a href="#why-this-plugin">Why</a> · <a href="#quick-start">Quick start</a> · <a href="#reading-replies">Reading replies</a> · <a href="#commands">Commands</a> · <a href="#how-it-works">How it works</a> · <a href="#configuration">Configuration</a> · <a href="#development">Development</a>
</p>

> A DeepSeek Harness plugin for translating user messages before they reach the model and translating assistant responses for display — without rewriting the model's original conversation.

## Why this plugin

Working across languages should not mean losing control of the conversation. Translate proxy keeps model-facing input, browser-facing output, and original session data clearly separated:

| What | How it is handled |
| --- | --- |
| **Your messages** | Translated before the model receives them |
| **Assistant text** | Translated in the browser, for display only |
| **Reasoning, tool calls, tool inputs, tool results** | Left untouched |
| **Translation failures** | The message is refused — never sent as the original or half translated |

## Quick start

1. Install or load this package through your DeepSeek Harness plugin workflow.
2. Open the conversation input toolbar and select the translation chip.
3. Choose the language your message should be translated into.
4. Choose the reply language, engine, comparison mode, and optional model.
5. Send a message. If translation fails, the message is refused rather than sent unchanged.

## Reading replies

<p align="center">
  <img src="./assets/readme/en/modes.svg" width="100%" alt="The same reply in three display modes: translation only, bilingual sentence by sentence, and translation followed by the original.">
</p>

| Mode | Display |
| --- | --- |
| **Translation** | Translated answer only |
| **Bilingual** | Original and translated sentences together |
| **+ Original** | Translation followed by the original answer |

Every translated answer also has its own switch for viewing the model's original text.

## Features

**Languages and engines**

- Separate languages for sending and replies.
- Translation engines: DeepSeek Harness model, Bing, or Google. Bing and Google need no API key.
- Optional model/provider selection for model-backed translation.
- Translate only sentences detected in selected source languages.

**Reading**

- Reply display modes: translation only, bilingual, or translation plus original.
- Per-answer switch to view the original assistant text.
- Local language detection and browser-side translation caching.
- Refreshes translated rows when switching conversations or windows.

**Fidelity**

- Markdown-aware handling that preserves code fences and structure.
- Preserves leading and trailing whitespace in outgoing messages.

## Commands

| Command | What it does |
| --- | --- |
| `/translate input <language>` | Sets the language the model receives. `off` sends your message as written. |
| `/translate output <language>` | Sets the language replies are shown in. `same` follows the input language; `off` shows replies as written. |
| `/translate only <languages>` | Translates only sentences in these comma-separated languages. `all` removes the filter. |
| `/translate engine <engine>` | `model`, `bing`, `google`, or a specific `<provider>/<model>` route. |
| `/translate display <mode>` | Sets how translated answers are shown: `translation`, `bilingual`, or `both` (translation + original). |
| `/translate on` · `/translate off` | Turns translation on or off. |
| `/translate status` | Shows the current settings. |

Languages can be given by name (`Japanese`, `日本語`) or by code (`ja`, `de`, `zh-Hans`).

```text
/translate input Japanese
/translate output same
/translate engine bing
/translate only English,German
```

## How it works

### Sending

Input translation runs before the model step. Code blocks and non-text blocks are preserved. When the configured target language is already detected, the text is passed through without unnecessary translation.

A failed attempt is retried once, then a fallback engine is tried (Bing and Google back each other up; model-backed translation falls back to Bing). If all translation attempts fail — including the fallback attempt — the pre-step is rejected and the message is not delivered to the model.

### Replies

Assistant output is transformed only in the browser. The original response remains unchanged in the session and in the model context. Completed answers are translated after streaming finishes, then cached locally for fast redisplay.
With the model engine, the reply route falls back to Bing and then Google when the model misbehaves, so a translated answer still appears.

## Configuration

The default configuration lives in [`cordis.patch.yml`](./cordis.patch.yml). The settings card and the `/translate` command update the active configuration when the current profile supports editing.

```yaml
- insert:
    - id: translate-proxy
      name: 'dsh-translate-proxy'
      config:
        enabled: true
        targetLanguage: English
        userLanguage: target
        engine: model
```

| Option | Default | Meaning |
| --- | --- | --- |
| `enabled` | `true` | Turns translation on or off |
| `targetLanguage` | `English` | Language received by the model; `off` sends messages as written |
| `userLanguage` | `target` | Language used to display replies; `target` follows `targetLanguage`, `off` shows replies as written |
| `engine` | `model` | `model`, `bing`, or `google` |
| `sourceOnly` | empty | Comma-separated source languages to translate; empty translates everything |
| `provider` / `model` | empty | Optional model route for model-backed translation; empty uses the session's own model |

## Development

The repository contains the source plugin, client bundle, generated Host bundle, locales, and package metadata.

```sh
./build.sh
```

The build script regenerates the versioned file under `lib/` and packs a distributable archive into `../dist/`. Package archives are ignored by Git; commit source files and the generated Host bundle.

Validate JavaScript syntax with:

```sh
node --check index.js
node --check lib/host-2.9.1.js
node --check client.js
```

### README and translations

The README is maintained in English, 简体中文, 繁體中文, and 日本語. `README.md` is the source; the translations follow it section by section. The images are generated per language from one script:

```sh
node assets/readme/build.mjs
```

To add a language, add its strings to `LANGS` in `assets/readme/build.mjs`, run the script, copy `README.md` to `README.<lang>.md` and translate it, then add the new link to the language switcher at the top of every README.

## Project layout

| Path | Purpose |
| --- | --- |
| `index.js` | Host-side plugin source |
| `client.js` | Browser UI and display translation |
| `lib/` | Versioned Host bundle used at runtime |
| `cordis.patch.yml` | Plugin configuration patch |
| `locale/` | English and Chinese locale files |
| `build.sh` | Bundle and package script |
| `README.*.md` | Translated READMEs |
| `assets/readme/` | README images and the script that generates them |

## Safety and privacy

- Translation requests send message text to the selected translation engine or model route. If that engine keeps failing, an outgoing message falls back to Bing — or to Google when Bing is the selected engine.
- Do not enable a remote engine for confidential content unless its data handling is acceptable for your use case.
- API tokens and private configuration do not belong in this repository.
- The plugin does not rewrite the model's stored assistant response when translating it for display.

## License

MIT. See [LICENSE](./LICENSE).

<p align="center"><sub>Built for the DeepSeek Harness plugin ecosystem.</sub></p>
