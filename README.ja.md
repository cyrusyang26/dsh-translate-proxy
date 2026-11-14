<p align="right">
  <a href="./README.md">English</a> · <a href="./README.zh-CN.md">简体中文</a> · <a href="./README.zh-TW.md">繁體中文</a> · <strong>日本語</strong>
</p>

<p align="center">
  <img src="./assets/readme/ja/hero.svg" width="100%" alt="DeepSeek Harness 用 Translate proxy。メッセージはモデルに届く前に翻訳され、回答はブラウザ上で表示用にのみ翻訳されます。推論とツールの動作には一切手を加えません。">
</p>

<p align="center">
  <a href="https://github.com/cyrusyang26/dsh-translate-proxy"><img src="https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f46e5?style=flat-square" alt="DeepSeek Harness プラグイン"></a>
  <a href="./package.json"><img src="https://img.shields.io/github/package-json/v/cyrusyang26/dsh-translate-proxy?style=flat-square&label=version&color=3156d8" alt="バージョン"></a>
  <img src="https://img.shields.io/badge/engines-model%20%C2%B7%20Bing%20%C2%B7%20Google-0f9f78?style=flat-square" alt="翻訳エンジン: モデル、Bing、Google">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" alt="MIT ライセンス"></a>
</p>

<p align="center">
  <a href="#このプラグインを使う理由">使う理由</a> · <a href="#クイックスタート">クイックスタート</a> · <a href="#返信の表示">返信の表示</a> · <a href="#コマンド">コマンド</a> · <a href="#仕組み">仕組み</a> · <a href="#設定">設定</a> · <a href="#開発">開発</a>
</p>

> DeepSeek Harness 用のプラグインです。あなたのメッセージをモデルに届く前に翻訳し、アシスタントの回答を表示用に翻訳します。モデルが書いた元の会話は書き換えません。

## このプラグインを使う理由

言語をまたいで作業しても、会話のコントロールを失う必要はありません。Translate proxy は、モデルに渡る入力、ブラウザに表示される出力、セッションの元データをはっきり分けて扱います。

| 対象 | 扱い |
| --- | --- |
| **あなたのメッセージ** | モデルが受け取る前に翻訳します |
| **アシスタントの回答** | ブラウザ上で、表示用にのみ翻訳します |
| **推論、ツール呼び出し、ツール入力、ツール結果** | 一切変更しません |
| **翻訳の失敗** | 送信を拒否します。原文や翻訳途中のメッセージが送られることはありません |

## クイックスタート

1. DeepSeek Harness のプラグイン導入手順に従って、このパッケージをインストールまたは読み込みます。
2. 会話入力欄のツールバーを開き、翻訳チップを選択します。
3. メッセージの翻訳先の言語を選びます。
4. 返信の言語、翻訳エンジン、比較モード、必要に応じてモデルを選びます。
5. メッセージを送信します。翻訳に失敗した場合、メッセージは原文のまま送られず、送信が拒否されます。

## 返信の表示

<p align="center">
  <img src="./assets/readme/ja/modes.svg" width="100%" alt="同じ回答の 3 つの表示モード：訳文のみ、文ごとの対訳、訳文のあとに原文。">
</p>

| モード | 表示内容 |
| --- | --- |
| **Translation** | 訳文のみ |
| **Bilingual** | 原文と訳文を文ごとに並べて表示 |
| **+ Original** | 訳文のあとに元の回答を表示 |

翻訳された回答にはそれぞれスイッチがあり、いつでもモデルの原文に切り替えられます。プラグインの UI は英語と中国語で表示されるため、モード名は英語表記のまま記載しています。

## 機能

**言語とエンジン**

- 送信と返信で別々の言語を設定できます。
- 翻訳エンジン: DeepSeek Harness のモデル、Bing、Google。Bing と Google は API キー不要です。
- モデルで翻訳する場合は、provider/model を任意で指定できます。
- 指定したソース言語と判定された文だけを翻訳できます。

**読みやすさ**

- 返信の表示モード: 訳文のみ、対訳、訳文 + 原文。
- 回答ごとのスイッチでアシスタントの原文を表示できます。
- 言語判定はローカルで行い、訳文はブラウザにキャッシュします。
- 会話やウィンドウを切り替えると、翻訳済みの行を更新します。

**忠実さ**

- Markdown を考慮して処理し、コードフェンスと構造を保持します。
- 送信メッセージの先頭と末尾の空白を保持します。

## コマンド

| コマンド | 説明 |
| --- | --- |
| `/translate input <language>` | モデルが受け取る言語を設定します。`off` はメッセージをそのまま送信します。 |
| `/translate output <language>` | 返信の表示言語を設定します。`same` は入力言語と同じ、`off` は返信をそのまま表示します。 |
| `/translate only <languages>` | カンマ区切りで指定した言語の文だけを翻訳します。`all` で絞り込みを解除します。 |
| `/translate engine <engine>` | `model`、`bing`、`google`、または特定の `<provider>/<model>`。 |
| `/translate on` · `/translate off` | 翻訳をオンまたはオフにします。 |
| `/translate status` | 現在の設定を表示します。 |

言語は名前（`Japanese`、`日本語`）でもコード（`ja`、`de`、`zh-Hans`）でも指定できます。

```text
/translate input Japanese
/translate output same
/translate engine bing
/translate only English,German
```

## 仕組み

### 送信

入力の翻訳はモデルのステップより前に実行されます。コードブロックとテキスト以外のブロックはそのまま保持されます。メッセージがすでに翻訳先の言語だと判定された場合は、余計な翻訳をせずにそのまま通します。

翻訳に失敗すると 1 回再試行し、それでも失敗した場合は代替エンジンを試します（Bing と Google は互いの代替になり、モデルによる翻訳は Bing に切り替わります）。代替エンジンを含むすべての試行が失敗した場合、このステップは拒否され、メッセージはモデルに渡されません。

### 返信

アシスタントの出力はブラウザ上でのみ変換されます。元の回答はセッションとモデルのコンテキストにそのまま残ります。回答はストリーミングの完了後に翻訳され、すばやく再表示できるようローカルにキャッシュされます。

## 設定

既定の設定は [`cordis.patch.yml`](./cordis.patch.yml) にあります。現在のプロファイルが編集に対応している場合、設定カードと `/translate` コマンドが有効な設定を更新します。

```yaml
- insert:
    - id: translate-proxy
      name: '@local/translate-proxy'
      config:
        enabled: true
        targetLanguage: English
        userLanguage: target
        engine: model
```

| オプション | 既定値 | 意味 |
| --- | --- | --- |
| `enabled` | `true` | 翻訳のオン／オフ |
| `targetLanguage` | `English` | モデルが受け取る言語。`off` はメッセージをそのまま送信します |
| `userLanguage` | `target` | 返信の表示言語。`target` は `targetLanguage` と同じ、`off` は返信をそのまま表示します |
| `engine` | `model` | `model`、`bing`、`google` のいずれか |
| `sourceOnly` | 空 | 翻訳対象のソース言語（カンマ区切り）。空の場合はすべて翻訳します |
| `provider` / `model` | 空 | モデルによる翻訳で使う任意のモデル。空の場合はセッションのモデルを使います |

## 開発

リポジトリには、プラグインのソース、クライアントスクリプト、生成済みの Host バンドル、ロケールファイル、パッケージのメタデータが含まれています。

```sh
./build.sh
```

ビルドスクリプトは `lib/` 以下のバージョン付きファイルを再生成し、配布用アーカイブを `../dist/` に出力します。アーカイブは Git の管理対象外です。ソースファイルと生成済みの Host バンドルをコミットしてください。

JavaScript の構文チェック:

```sh
node --check index.js
node --check lib/host-2.9.1.js
node --check client.js
```

### README と翻訳

README は English、简体中文、繁體中文、日本語の 4 言語で用意しています。`README.md` が原本で、各翻訳版はセクション単位でそれに対応しています。画像は 1 つのスクリプトから言語ごとに生成します。

```sh
node assets/readme/build.mjs
```

言語を追加するには、`assets/readme/build.mjs` の `LANGS` にその言語の文言を追加してスクリプトを実行し、`README.md` を `README.<lang>.md` にコピーして翻訳します。最後に、すべての README の先頭にある言語切り替えリンクに新しい言語を追加します。

## プロジェクト構成

| パス | 役割 |
| --- | --- |
| `index.js` | Host 側のプラグインソース |
| `client.js` | ブラウザ UI と表示用の翻訳 |
| `lib/` | 実行時に使われるバージョン付き Host バンドル |
| `cordis.patch.yml` | プラグインの設定パッチ |
| `locale/` | 英語と中国語のロケールファイル |
| `build.sh` | バンドルとパッケージ化のスクリプト |
| `README.*.md` | README の各言語版 |
| `assets/readme/` | README の画像と、その生成スクリプト |

## 安全性とプライバシー

- 翻訳リクエストでは、選択した翻訳エンジンまたはモデルにメッセージ本文が送信されます。選択したエンジンが失敗し続けた場合、送信するメッセージの翻訳は Bing に切り替わります（Bing を選択している場合は Google）。
- 機密性の高い内容を扱う場合は、データの取り扱いが用途に合っていると確認できない限り、リモートのエンジンを有効にしないでください。
- API トークンや非公開の設定をこのリポジトリに含めないでください。
- 表示用に翻訳する際、保存されているモデルの元の回答を書き換えることはありません。

## ライセンス

MIT。詳しくは [LICENSE](./LICENSE) をご覧ください。

<p align="center"><sub>DeepSeek Harness のプラグインエコシステム向けに作られています。</sub></p>
