<p align="right">
  <a href="./README.md">English</a> · <a href="./README.zh-CN.md">简体中文</a> · <strong>繁體中文</strong> · <a href="./README.ja.md">日本語</a>
</p>

<p align="center">
  <img src="./assets/readme/zh-TW/hero.svg" width="100%" alt="DeepSeek Harness 翻譯代理：你的訊息在模型收到之前翻譯，回答只在瀏覽器中翻譯用於顯示，推理與工具活動一律保持原樣。">
</p>

<p align="center">
  <a href="https://github.com/cyrusyang26/dsh-translate-proxy"><img src="https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f46e5?style=flat-square" alt="DeepSeek Harness 外掛"></a>
  <a href="./package.json"><img src="https://img.shields.io/github/package-json/v/cyrusyang26/dsh-translate-proxy?style=flat-square&label=version&color=3156d8" alt="版本"></a>
  <img src="https://img.shields.io/badge/engines-model%20%C2%B7%20Bing%20%C2%B7%20Google-0f9f78?style=flat-square" alt="翻譯方式：模型、Bing、Google">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" alt="MIT 授權"></a>
</p>

<p align="center">
  <a href="#為什麼需要它">為什麼</a> · <a href="#快速開始">快速開始</a> · <a href="#閱讀回覆">閱讀回覆</a> · <a href="#指令">指令</a> · <a href="#運作方式">運作方式</a> · <a href="#設定">設定</a> · <a href="#開發">開發</a>
</p>

> 一個 DeepSeek Harness 外掛：在你的訊息送達模型之前先行翻譯，並把助理的回答翻譯後顯示給你——同時不改寫模型的原始對話。

## 為什麼需要它

跨語言協作，不該以失去對對話的掌控為代價。翻譯代理把「模型收到的輸入」、「瀏覽器顯示的輸出」和「工作階段的原始資料」清楚地分開：

| 內容 | 處理方式 |
| --- | --- |
| **你的訊息** | 在模型收到之前翻譯 |
| **助理的回答** | 只在瀏覽器中翻譯，僅用於顯示 |
| **推理、工具呼叫、工具輸入、工具結果** | 保持原樣，不做任何更動 |
| **翻譯失敗** | 拒絕傳送——絕不送出原文或只翻了一半的訊息 |

## 快速開始

1. 透過 DeepSeek Harness 的外掛流程安裝或載入本套件。
2. 開啟對話輸入框的工具列，點選翻譯按鈕。
3. 選擇你的訊息要翻譯成的語言。
4. 選擇回覆語言、翻譯方式、對照模式，以及選用的翻譯模型。
5. 傳送訊息。如果翻譯失敗，訊息會被拒絕傳送，而不是原樣送出。

## 閱讀回覆

<p align="center">
  <img src="./assets/readme/zh-TW/modes.svg" width="100%" alt="同一則回答的三種顯示模式：只顯示譯文、逐句對照、譯文後附原文。">
</p>

| 模式 | 顯示內容 |
| --- | --- |
| **譯文** | 只顯示翻譯後的回答 |
| **逐句對照** | 原文與譯文逐句對照顯示 |
| **譯文 + 原文** | 先顯示譯文，後附原始回答 |

每則已翻譯的回答還有獨立開關，可隨時切換查看模型的原文。

## 功能

**語言與翻譯方式**

- 傳送和回覆可分別設定語言。
- 翻譯方式：DeepSeek Harness 模型、Bing 或 Google。Bing 和 Google 不需要金鑰。
- 使用模型翻譯時，可指定 provider/model。
- 可只翻譯被辨識為指定來源語言的句子。

**閱讀體驗**

- 回覆顯示模式：只顯示譯文、逐句對照、譯文加原文。
- 每則回答可單獨切換查看助理的原文。
- 本機語言偵測，譯文快取在瀏覽器中。
- 切換對話或視窗時重新整理已翻譯的內容。

**保真**

- 辨識 Markdown，保留程式碼區塊與文件結構。
- 保留送出訊息首尾的空白字元。

## 指令

| 指令 | 作用 |
| --- | --- |
| `/translate input <language>` | 設定模型收到的語言。`off` 表示照原樣傳送。 |
| `/translate output <language>` | 設定回覆的顯示語言。`same` 與輸入語言相同；`off` 表示照原樣顯示。 |
| `/translate only <languages>` | 只翻譯這些語言的句子（以逗號分隔）。`all` 取消篩選。 |
| `/translate engine <engine>` | `model`、`bing`、`google`，或指定的 `<provider>/<model>`。 |
| `/translate on` · `/translate off` | 開啟或關閉翻譯。 |
| `/translate status` | 查看目前的設定。 |

語言可以寫名稱（`Japanese`、`日本語`），也可以寫代碼（`ja`、`de`、`zh-Hant`）。

```text
/translate input Japanese
/translate output same
/translate engine bing
/translate only English,German
```

## 運作方式

### 傳送

輸入翻譯在模型步驟之前執行。程式碼區塊和非文字內容會原樣保留。如果偵測到訊息已經是目標語言，則直接放行，不做多餘的翻譯。

翻譯失敗時會先重試一次，接著改用備援翻譯方式（Bing 與 Google 互為備援；模型翻譯失敗時改用 Bing）。如果所有嘗試（包括備援方式）都失敗，該步驟會被拒絕，訊息不會交給模型。

### 回覆

助理的輸出只在瀏覽器中轉換。原始回答在工作階段和模型上下文中保持不變。回答在串流輸出結束後翻譯，並快取在本機，方便快速重新顯示。

## 設定

預設設定位於 [`cordis.patch.yml`](./cordis.patch.yml)。目前的設定檔支援編輯時，設定卡片和 `/translate` 指令會更新正在生效的設定。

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

| 選項 | 預設值 | 意義 |
| --- | --- | --- |
| `enabled` | `true` | 開啟或關閉翻譯 |
| `targetLanguage` | `English` | 模型收到的語言；`off` 表示照原樣傳送 |
| `userLanguage` | `target` | 回覆的顯示語言；`target` 與 `targetLanguage` 相同，`off` 表示照原樣顯示 |
| `engine` | `model` | `model`、`bing` 或 `google` |
| `sourceOnly` | 空 | 需要翻譯的來源語言，以逗號分隔；留空表示全部翻譯 |
| `provider` / `model` | 空 | 模型翻譯使用的選用模型；留空則使用工作階段本身的模型 |

## 開發

儲存庫包含外掛原始碼、用戶端腳本、產生的 Host 套件、語系檔和套件中繼資料。

```sh
./build.sh
```

建置腳本會重新產生 `lib/` 下帶版本號的檔案，並把可發佈的壓縮檔輸出到 `../dist/`。壓縮檔已被 Git 忽略；請提交原始碼和產生的 Host 套件。

檢查 JavaScript 語法：

```sh
node --check index.js
node --check lib/host-2.9.1.js
node --check client.js
```

### README 與翻譯

README 提供 English、简体中文、繁體中文和日本語四個版本。`README.md` 是來源文件，其餘版本逐節與之對應。圖片由同一支腳本依語言產生：

```sh
node assets/readme/build.mjs
```

新增語言的步驟：在 `assets/readme/build.mjs` 的 `LANGS` 中加入該語言的文案，執行腳本，把 `README.md` 複製為 `README.<lang>.md` 並翻譯，最後在每份 README 頂端的語言切換列加上新連結。

## 專案結構

| 路徑 | 用途 |
| --- | --- |
| `index.js` | Host 端外掛原始碼 |
| `client.js` | 瀏覽器介面與顯示翻譯 |
| `lib/` | 執行時使用的帶版本號 Host 套件 |
| `cordis.patch.yml` | 外掛設定修補檔 |
| `locale/` | 英文和中文語系檔 |
| `build.sh` | 建置與打包腳本 |
| `README.*.md` | README 的各語言版本 |
| `assets/readme/` | README 圖片及其產生腳本 |

## 安全與隱私

- 翻譯請求會把訊息文字傳送給所選的翻譯方式或模型。如果所選方式持續失敗，待傳送的訊息會改用 Bing 翻譯；所選方式為 Bing 時則改用 Google。
- 除非遠端翻譯服務的資料處理方式符合你的需求，否則不要用它處理機密內容。
- API 權杖和私人設定不應放進本儲存庫。
- 外掛為顯示而翻譯回答時，不會改寫已儲存的模型原始回答。

## 授權條款

MIT，詳見 [LICENSE](./LICENSE)。

<p align="center"><sub>為 DeepSeek Harness 外掛生態系而打造。</sub></p>
