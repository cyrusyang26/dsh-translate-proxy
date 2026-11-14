# Translate proxy (@local/translate-proxy)

A DeepSeek Harness plugin that translates user messages before they reach the model and translates assistant responses for display, with safe failure handling and window-switch refresh support.

## Use

Click the translation chip on the message box toolbar to configure input and reply languages, translation engine, comparison mode, and model.

Commands: /translate input <language|off>, /translate only <languages|all>, /translate output <language|same|off>, /translate engine model|bing|google|<provider>/<model>.

## Development

Run the build script to regenerate the versioned Host bundle and package archive:

    ./build.sh

Commit the source files and generated files under lib/. Package archives are ignored by Git.

## Safety behavior

- If input translation fails, the original or partially translated message is not sent.
- Switching conversations or windows refreshes translated assistant rows.
- Original message whitespace is preserved during translation.
- Assistant output is translated for display only; the model original response remains unchanged.
