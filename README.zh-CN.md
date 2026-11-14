<p align="right">
  <a href="./README.md">English</a> · <strong>简体中文</strong> · <a href="./README.zh-TW.md">繁體中文</a> · <a href="./README.ja.md">日本語</a>
</p>

<p align="center">
  <img src="./assets/readme/zh-CN/hero.svg" width="100%" alt="DeepSeek Harness 翻译代理：你的消息在模型收到之前翻译，回答只在浏览器中翻译用于显示，推理与工具活动始终保持原样。">
</p>

<p align="center">
  <a href="https://github.com/cyrusyang26/dsh-translate-proxy"><img src="https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f46e5?style=flat-square" alt="DeepSeek Harness 插件"></a>
  <a href="./package.json"><img src="https://img.shields.io/github/package-json/v/cyrusyang26/dsh-translate-proxy?style=flat-square&label=version&color=3156d8" alt="版本"></a>
  <img src="https://img.shields.io/badge/engines-model%20%C2%B7%20Bing%20%C2%B7%20Google-0f9f78?style=flat-square" alt="翻译方式：模型、Bing、Google">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" alt="MIT 许可证"></a>
</p>

<p align="center">
  <a href="#为什么需要它">为什么</a> · <a href="#快速开始">快速开始</a> · <a href="#阅读回复">阅读回复</a> · <a href="#命令">命令</a> · <a href="#工作原理">工作原理</a> · <a href="#配置">配置</a> · <a href="#开发">开发</a>
</p>

> 一个 DeepSeek Harness 插件：在你的消息到达模型之前先行翻译，并把助手的回答翻译后显示给你——同时不改写模型的原始对话。

## 为什么需要它

跨语言协作，不该以失去对对话的掌控为代价。翻译代理把“模型收到的输入”“浏览器显示的输出”和“会话的原始数据”清楚地分开：

| 内容 | 处理方式 |
| --- | --- |
| **你的消息** | 在模型收到之前翻译 |
| **助手的回答** | 只在浏览器中翻译，仅用于显示 |
| **推理、工具调用、工具输入、工具结果** | 保持原样，不做任何改动 |
| **翻译失败** | 拒绝发送——绝不发出原文或只翻译了一半的消息 |

## 快速开始

1. 通过 DeepSeek Harness 的插件流程安装或加载本包。
2. 打开对话输入框的工具栏，点击翻译按钮。
3. 选择你的消息要翻译成的语言。
4. 选择回复语言、翻译方式、对照模式，以及可选的翻译模型。
5. 发送消息。如果翻译失败，消息会被拒绝发送，而不是原样发出。

## 阅读回复

<p align="center">
  <img src="./assets/readme/zh-CN/modes.svg" width="100%" alt="同一条回答的三种显示模式：只显示译文、逐句对照、译文后附原文。">
</p>

| 模式 | 显示内容 |
| --- | --- |
| **译文** | 只显示翻译后的回答 |
| **逐句对照** | 原文与译文逐句对照显示 |
| **译文 + 原文** | 先显示译文，后附原始回答 |

每条已翻译的回答还带有独立开关，可随时切换查看模型的原文。

## 功能

**语言与翻译方式**

- 发送和回复可分别设置语言。
- 翻译方式：DeepSeek Harness 模型、Bing 或 Google。Bing 和 Google 无需密钥。
- 使用模型翻译时，可指定 provider/model。
- 可只翻译被识别为指定源语言的句子。

**阅读体验**

- 回复显示模式：只显示译文、逐句对照、译文加原文。
- 每条回答可单独切换查看助手的原文。
- 本地语言检测，译文缓存在浏览器中。
- 切换对话或窗口时刷新已翻译的内容。

**保真**

- 识别 Markdown，保留代码块与文档结构。
- 保留发出消息首尾的空白字符。

## 命令

| 命令 | 作用 |
| --- | --- |
| `/translate input <language>` | 设置模型收到的语言。`off` 表示按原样发送。 |
| `/translate output <language>` | 设置回复的显示语言。`same` 与输入语言相同；`off` 表示按原样显示。 |
| `/translate only <languages>` | 只翻译这些语言的句子（用逗号分隔）。`all` 取消筛选。 |
| `/translate engine <engine>` | `model`、`bing`、`google`，或指定的 `<provider>/<model>`。 |
| `/translate on` · `/translate off` | 开启或关闭翻译。 |
| `/translate status` | 查看当前设置。 |

语言可以写名称（`Japanese`、`日本語`），也可以写代码（`ja`、`de`、`zh-Hans`）。

```text
/translate input Japanese
/translate output same
/translate engine bing
/translate only English,German
```

## 工作原理

### 发送

输入翻译在模型步骤之前执行。代码块和非文本内容会原样保留。如果检测到消息已经是目标语言，则直接放行，不做多余的翻译。

翻译失败时会先重试一次，然后改用备用翻译方式（Bing 与 Google 互为备用；模型翻译失败时改用 Bing）。如果所有尝试（包括备用方式）都失败，该步骤会被拒绝，消息不会交给模型。

### 回复

助手的输出只在浏览器中转换。原始回答在会话和模型上下文中保持不变。回答在流式输出结束后翻译，并缓存在本地，便于快速重新显示。

## 配置

默认配置位于 [`cordis.patch.yml`](./cordis.patch.yml)。当前配置档支持编辑时，设置卡片和 `/translate` 命令会更新正在生效的配置。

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

| 选项 | 默认值 | 含义 |
| --- | --- | --- |
| `enabled` | `true` | 开启或关闭翻译 |
| `targetLanguage` | `English` | 模型收到的语言；`off` 表示按原样发送 |
| `userLanguage` | `target` | 回复的显示语言；`target` 与 `targetLanguage` 相同，`off` 表示按原样显示 |
| `engine` | `model` | `model`、`bing` 或 `google` |
| `sourceOnly` | 空 | 需要翻译的源语言，用逗号分隔；留空表示全部翻译 |
| `provider` / `model` | 空 | 模型翻译使用的可选模型；留空则使用会话自身的模型 |

## 开发

仓库包含插件源码、客户端脚本、生成的 Host 包、语言文件和包元数据。

```sh
./build.sh
```

构建脚本会重新生成 `lib/` 下带版本号的文件，并把可分发的压缩包输出到 `../dist/`。压缩包已被 Git 忽略；请提交源码和生成的 Host 包。

检查 JavaScript 语法：

```sh
node --check index.js
node --check lib/host-2.9.1.js
node --check client.js
```

### README 与翻译

README 提供 English、简体中文、繁體中文和日本語四个版本。`README.md` 是源文档，其余版本逐节与之对应。图片由同一个脚本按语言生成：

```sh
node assets/readme/build.mjs
```

新增语言的步骤：在 `assets/readme/build.mjs` 的 `LANGS` 中加入该语言的文案，运行脚本，把 `README.md` 复制为 `README.<lang>.md` 并翻译，最后在每个 README 顶部的语言切换栏中加上新链接。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| `index.js` | Host 端插件源码 |
| `client.js` | 浏览器界面与显示翻译 |
| `lib/` | 运行时使用的带版本号 Host 包 |
| `cordis.patch.yml` | 插件配置补丁 |
| `locale/` | 英文和中文语言文件 |
| `build.sh` | 构建与打包脚本 |
| `README.*.md` | README 的各语言版本 |
| `assets/readme/` | README 图片及其生成脚本 |

## 安全与隐私

- 翻译请求会把消息文本发送给所选的翻译方式或模型。如果所选方式持续失败，待发送的消息会改用 Bing 翻译；所选方式为 Bing 时则改用 Google。
- 除非远程翻译服务的数据处理方式符合你的要求，否则不要用它处理机密内容。
- API 令牌和私有配置不应放进本仓库。
- 插件为显示而翻译回答时，不会改写已保存的模型原始回答。

## 许可证

MIT，详见 [LICENSE](./LICENSE)。

<p align="center"><sub>为 DeepSeek Harness 插件生态而构建。</sub></p>
