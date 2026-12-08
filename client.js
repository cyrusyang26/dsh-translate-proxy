window.__ModuleLoader__.load({
  id: 'dsh-translate-proxy',
  factory(require) {
    const React = require('react');
    let ReactDOM = null;
    try { ReactDOM = require('react-dom'); } catch { ReactDOM = null; }
    const h = React.createElement;

    const NS = 'translateProxy';
    const STORAGE_KEY = 'translate-proxy.choice';
    /** value = what /translate receives; label = native name in the list; short = chip text. */
    const LANGUAGES = [
      { value: 'English', label: 'English', short: 'EN' },
      { value: 'Simplified Chinese', label: '简体中文', short: '中' },
      { value: 'Traditional Chinese', label: '繁體中文', short: '繁' },
      { value: 'Japanese', label: '日本語', short: 'JA' },
      { value: 'Korean', label: '한국어', short: 'KO' },
      { value: 'Spanish', label: 'Español', short: 'ES' },
      { value: 'French', label: 'Français', short: 'FR' },
      { value: 'German', label: 'Deutsch', short: 'DE' },
      { value: 'Russian', label: 'Русский', short: 'RU' },
      { value: 'Portuguese', label: 'Português', short: 'PT' },
    ];
    const ENGINES = ['model', 'bing', 'google'];
    const MESSAGES = {
      zh: {
        title: '翻译代理：分别设置你的消息和最终回答要翻译成的语言。',
        off: '翻译：关', groupIn: '我的消息翻译成（模型收到的语言）', groupOut: '最终回答翻译成', groupEngine: '翻译方式', groupPower: '开关',
        noTranslate: '不翻译', sameAsInput: '与上面相同', groupShow: '对照', showOnly: '只显示译文', showBoth: '译文 + 原文', originalLabel: '原文', actShowOriginal: '显示原文', actShowTranslation: '显示译文', actSwitchOn: '翻译：开（点击查看原文）', actSwitchOff: '翻译：关（点击查看译文）',
        engine_model: '大模型', engine_bing: 'Bing', engine_google: 'Google',
        engineOpt_model: '大模型（质量最好，消耗 token）', groupModel: '翻译用的模型', groupOnly: '只翻译这些语言的句子', anyLanguage: '任何语言（全部翻译）',
        secSend: '发送', secReply: '回复', translateTo: '翻译成', sameAsSend: '与发送相同', allLanguages: '全部', showOnlyShort: '译文', showBothShort: '译文 + 原文', bilingualShort: '逐句对照',
        engineHint_model: '质量最好，按 token 计费', engineHint_bing: '免费，无需密钥', engineHint_google: '免费，无需密钥', defaultModel: '默认模型', loadingModels: '正在读取模型…', engineOpt_bing: 'Bing（免费）', engineOpt_google: 'Google（免费）',
        failed: '切换失败', translating: '翻译中',
        phase_request: '正在把你的消息翻译成 {lang}', phase_reply: '正在把最终回答翻译成 {lang}', via: '{engine} · {s}s',
        done_request: '你的消息已翻译：{from} → {lang}', done_reply: '最终回答已翻译：{from} → {lang}',
        same_request: '你的消息已经是 {lang}，未翻译', same_reply: '最终回答已经是 {lang}，未翻译',
        fail: '翻译失败，已保留原文：{error}', unknownLang: '未知语言',
      },
      en: {
        title: 'Translate proxy: choose separately which language your message and the final answer are translated into.',
        off: 'Translate: off', groupIn: 'Translate my message into (what the model receives)', groupOut: 'Translate the final answer into', groupEngine: 'Method', groupPower: 'Switch',
        noTranslate: "Don't translate", sameAsInput: 'Same as above', groupShow: 'Compare', showOnly: 'Translation only', showBoth: 'Translation + original', originalLabel: 'Original', actShowOriginal: 'Show original', actSwitchOn: 'Translation: on (click for the original)', actSwitchOff: 'Translation: off (click for the translation)', actShowTranslation: 'Show translation',
        engine_model: 'Large model', engine_bing: 'Bing', engine_google: 'Google',
        engineOpt_model: 'Large model (best quality, uses tokens)', groupModel: 'Translation model', groupOnly: 'Only translate sentences in', anyLanguage: 'Any language (translate all)',
        secSend: 'Sending', secReply: 'Replies', translateTo: 'Translate to', sameAsSend: 'Same as sending', allLanguages: 'All', showOnlyShort: 'Translation', showBothShort: '+ Original', bilingualShort: 'Bilingual',
        engineHint_model: 'Best quality, billed per token', engineHint_bing: 'Free, no key needed', engineHint_google: 'Free, no key needed', defaultModel: 'Default model', loadingModels: 'Loading models…', engineOpt_bing: 'Bing (free)', engineOpt_google: 'Google (free)',
        failed: 'Switch failed', translating: 'Translating',
        phase_request: 'Translating your message into {lang}', phase_reply: 'Translating the final answer into {lang}', via: '{engine} · {s}s',
        done_request: 'Your message translated: {from} → {lang}', done_reply: 'Final answer translated: {from} → {lang}',
        same_request: 'Your message is already in {lang}; not translated', same_reply: 'The final answer is already in {lang}; not translated',
        fail: 'Translation failed, original kept: {error}', unknownLang: 'unknown language',
      },
    };
    // ── shared with the Host half: language tags, Bing/Google requests, local language detection ──
    /** Language names (English or native) and tags -> BCP-47 tag for machine translation. */
    const LANGUAGE_TAGS = {
      english: 'en', '英语': 'en', '英文': 'en',
      'simplified chinese': 'zh-Hans', chinese: 'zh-Hans', '中文': 'zh-Hans', '简体中文': 'zh-Hans', '汉语': 'zh-Hans', 'zh': 'zh-Hans', 'zh-cn': 'zh-Hans', 'zh-hans': 'zh-Hans',
      'traditional chinese': 'zh-Hant', '繁體中文': 'zh-Hant', '繁体中文': 'zh-Hant', 'zh-tw': 'zh-Hant', 'zh-hk': 'zh-Hant', 'zh-hant': 'zh-Hant',
      japanese: 'ja', '日本語': 'ja', '日语': 'ja', korean: 'ko', '한국어': 'ko', '韩语': 'ko',
      spanish: 'es', 'español': 'es', french: 'fr', 'français': 'fr', german: 'de', deutsch: 'de',
      russian: 'ru', 'русский': 'ru', portuguese: 'pt', 'português': 'pt', italian: 'it', italiano: 'it',
      arabic: 'ar', 'العربية': 'ar', vietnamese: 'vi', 'tiếng việt': 'vi', thai: 'th', 'ไทย': 'th',
      dutch: 'nl', polish: 'pl', turkish: 'tr', indonesian: 'id', hindi: 'hi', ukrainian: 'uk',
    };
    function languageTag(name, engine) {
      const key = String(name).trim().toLowerCase();
      let tag = LANGUAGE_TAGS[key] ?? (/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(key) ? key : undefined);
      if (tag === undefined) throw new Error(`unknown language "${name}" for ${engine}; use a language code such as de, ja, zh-Hans`);
      if (engine === 'google') tag = tag === 'zh-Hans' ? 'zh-CN' : tag === 'zh-Hant' ? 'zh-TW' : tag;
      return tag;
    }

    /** One anonymous Bing/Google request (same protocol as the Harness's built-in translator). */
    async function machineRequest(engine, text, target, signal) {
      let url, init;
      if (engine === 'google') {
        url = 'https://translate.googleapis.com/translate_a/single';
        init = { method: 'POST', body: new URLSearchParams({ client: 'gtx', sl: 'auto', tl: target, dt: 't', q: text }).toString(), headers: { 'content-type': 'application/x-www-form-urlencoded' } };
      } else {
        url = `https://edge.microsoft.com/translate/translatetext?to=${encodeURIComponent(target)}&isEnterpriseClient=false`;
        init = { method: 'POST', body: JSON.stringify([text]), headers: { 'content-type': 'application/json' } };
      }
      const response = await fetch(url, { ...init, redirect: 'error', credentials: 'omit', signal });
      if (!response.ok) { await response.body?.cancel(); throw new Error(`${engine} translation failed (HTTP ${response.status})`); }
      const payload = await response.json();
      if (engine === 'google') {
        if (!Array.isArray(payload) || !Array.isArray(payload[0])) throw new Error('google returned an invalid response');
        return { text: payload[0].map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : '')).join(''), detected: typeof payload[2] === 'string' ? payload[2] : undefined };
      }
      const first = Array.isArray(payload) ? payload[0] : undefined;
      const out = first?.translations?.[0]?.text;
      if (typeof out !== 'string') throw new Error('bing returned an invalid response');
      return { text: out, detected: first.detectedLanguage?.language };
    }

    /** Translate Markdown with a machine engine: fenced code stays verbatim; prose goes in <=3000-char chunks. */
    async function machineTranslate(engine, text, target, signal) {
      const parts = text.split(/(^```[\s\S]*?^```[ \t]*$)/m);
      const out = [];
      let detected;
      for (const part of parts) {
        if (part.startsWith('```') || part.trim() === '') { out.push(part); continue; }
        const lead = part.match(/^\s*/)[0];
        const trail = part.match(/\s*$/)[0];
        const body = part.slice(lead.length, part.length - trail.length);
        const chunks = [];
        let chunk = '';
        for (const para of body.split(/(\n\s*\n)/)) {
          if (chunk.length + para.length > 3000 && chunk !== '') { chunks.push(chunk); chunk = ''; }
          chunk += para;
        }
        if (chunk !== '') chunks.push(chunk);
        let translated = '';
        for (const c of chunks) {
          const r = await machineRequest(engine, c, target, signal);
          detected ??= r.detected;
          translated += r.text;
        }
        out.push(lead + translated + trail);
      }
      return { text: out.join(''), detected };
    }

    /** Characters that differ between Simplified and Traditional Chinese (common words). */
    const HANS = '们这说时个为来会对进过后发问题实现应该还没关开动种经样点让与从体学国长东车见门书买卖钱电话';
    const HANT = '們這說時個為來會對進過後發問題實現應該還沒關開動種經樣點讓與從體學國長東車見門書買賣錢電話';
    const STOPWORDS = {
      en: ['the', 'and', 'is', 'are', 'to', 'of', 'in', 'that', 'it', 'you', 'for', 'with', 'this', 'not', 'be', 'on', 'have', 'can', 'will', 'your'],
      de: ['der', 'die', 'das', 'und', 'ist', 'nicht', 'ich', 'sie', 'es', 'mit', 'ein', 'eine', 'zu', 'den', 'auf', 'für', 'auch', 'wird', 'sind', 'werden'],
      fr: ['le', 'la', 'les', 'et', 'est', 'des', 'une', 'un', 'pour', 'que', 'pas', 'vous', 'dans', 'qui', 'sur', 'avec', 'ce', 'sont', 'du', 'nous'],
      es: ['el', 'la', 'los', 'las', 'y', 'es', 'que', 'de', 'en', 'un', 'una', 'para', 'con', 'no', 'por', 'se', 'del', 'su', 'está', 'como'],
      pt: ['o', 'a', 'os', 'as', 'e', 'é', 'que', 'de', 'em', 'um', 'uma', 'para', 'com', 'não', 'por', 'se', 'do', 'da', 'você', 'está'],
      it: ['il', 'lo', 'la', 'gli', 'e', 'è', 'che', 'di', 'un', 'una', 'per', 'con', 'non', 'sono', 'del', 'della', 'questo', 'anche', 'come', 'più'],
      nl: ['de', 'het', 'een', 'en', 'is', 'niet', 'van', 'dat', 'die', 'je', 'op', 'te', 'met', 'voor', 'zijn', 'ook', 'maar', 'wat', 'er', 'aan'],
    };
    /**
     * Detect the natural language of a text locally (no network). Code, URLs and paths are ignored.
     * @returns a tag such as en, de, zh-Hans, zh-Hant, ja, ko, ru — or undefined when unsure.
     */
    function detectLanguage(text) {
      const prose = String(text)
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/`[^`]*`/g, ' ')
        .replace(/https?:\/\/\S+/g, ' ')
        .replace(/[\w.-]*[\/\\][\w./\\-]+/g, ' ');
      const count = (re) => (prose.match(re) || []).length;
      const kana = count(/[\u3040-\u30ff]/g);
      const hangul = count(/[\uac00-\ud7af\u1100-\u11ff]/g);
      const han = count(/[\u4e00-\u9fff]/g);
      const cyr = count(/[\u0400-\u04ff]/g);
      const arab = count(/[\u0600-\u06ff]/g);
      const thai = count(/[\u0e00-\u0e7f]/g);
      const greek = count(/[\u0370-\u03ff]/g);
      const hebrew = count(/[\u0590-\u05ff]/g);
      const latin = count(/[A-Za-z\u00c0-\u024f]/g);
      const total = kana + hangul + han + cyr + arab + thai + greek + hebrew + latin;
      if (total < 2) return undefined;
      const cjk = kana + hangul + han;
      // CJK characters carry far more meaning per character than Latin letters.
      if (cjk * 3 >= latin && cjk > 0) {
        if (kana > 0 && kana * 10 >= han) return 'ja';
        if (hangul >= han) return 'ko';
        let hans = 0, hant = 0;
        for (const ch of prose) { if (HANS.includes(ch)) hans += 1; else if (HANT.includes(ch)) hant += 1; }
        return hant > hans ? 'zh-Hant' : 'zh-Hans';
      }
      const scripts = [['ru', cyr], ['ar', arab], ['th', thai], ['el', greek], ['he', hebrew]];
      for (const [tag, n] of scripts) if (n / total > 0.5) return tag;
      if (latin / total < 0.5) return undefined;
      const words = prose.toLowerCase().match(/[a-z\u00c0-\u024f]+/g) || [];
      if (words.length < 3) return undefined;
      let best, bestScore = 0, second = 0;
      for (const [tag, list] of Object.entries(STOPWORDS)) {
        const set = new Set(list);
        const score = words.reduce((n, w) => n + (set.has(w) ? 1 : 0), 0);
        if (score > bestScore) { second = bestScore; bestScore = score; best = tag; } else if (score > second) second = score;
      }
      return (bestScore >= 2 && bestScore >= second * 1.5) || (bestScore >= 1 && second === 0 && words.length <= 12) ? best : undefined;
    }
    /** Tag for a configured language name, or undefined for names we cannot map. */
    function tagOf(name) {
      try { return languageTag(name, 'bing'); } catch { return undefined; }
    }
    /** Whether a detected tag is the same language as a target tag (zh-Hans vs zh-Hant are different). */
    function sameLanguage(detected, target) {
      if (!detected || !target) return false;
      const norm = (t) => String(t).toLowerCase();
      const a = norm(detected), b = norm(target);
      if (a.startsWith('zh') || b.startsWith('zh')) return a === b;
      return a.split('-')[0] === b.split('-')[0];
    }


    const fmt = (text, vars) => String(text).replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] !== undefined ? String(vars[k]) : ''));

    const CSS = `
.tp-wrap{position:relative;display:inline-flex;align-items:center;gap:6px}
.tp-chip{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:4px;height:28px;min-width:34px;padding:0 8px;border-radius:var(--dsw-radius-sm);font-size:13px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-secondary);background:transparent;transition:background-color .2s,color .2s}
.tp-chip.tp-on{color:var(--dsw-alias-state-business-primary);background:var(--dsw-alias-state-business-tertiary)}
.tp-chip:has(select:focus-visible){outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
@media (hover:hover){.tp-chip:hover{background:color-mix(in srgb, var(--dsw-alias-state-business-tertiary), var(--dsw-alias-state-business-primary) 6%)}}
.tp-glyph{flex:none;width:14px;height:14px;display:inline-flex}
.tp-sub{font-weight:400;opacity:.75}
.tp-select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:none;font:inherit}
.tp-select:disabled{cursor:default}
.tp-chip.tp-switching{opacity:.6}
.tp-chip.tp-busy::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 20%,color-mix(in srgb,var(--dsw-alias-state-business-primary) 22%,transparent) 50%,transparent 80%);background-size:200% 100%;animation:tp-shimmer 1.3s linear infinite}
.tp-chip.tp-busy .tp-glyph{animation:tp-pulse 1s ease-in-out infinite}
.tp-error{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}
.tp-banner{position:relative;overflow:hidden;display:flex;align-items:center;gap:8px;margin:0 0 6px;padding:6px 12px;border-radius:var(--dsw-radius-md,8px);font-size:12px;line-height:18px;color:var(--dsw-alias-state-business-primary);background:var(--dsw-alias-state-business-tertiary);animation:tp-in .22s ease-out}
.tp-banner .tp-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tp-banner .tp-meta{flex:none;opacity:.75;font-variant-numeric:tabular-nums}
.tp-bar{position:absolute;left:0;right:0;bottom:0;height:2px;overflow:hidden}
.tp-bar::before{content:"";position:absolute;top:0;bottom:0;width:35%;border-radius:2px;background:var(--dsw-alias-state-business-primary);animation:tp-indeterminate 1.2s ease-in-out infinite}
.tp-banner.tp-done{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-state-business-tertiary))}
.tp-banner.tp-bad{color:var(--dsw-alias-state-error-primary)}
.tp-banner.tp-leaving{animation:tp-out .5s ease-in forwards}
.tp-check{display:inline-flex;font-weight:600;color:var(--dsw-alias-state-success-primary);animation:tp-pop .35s cubic-bezier(.2,1.6,.4,1)}
.tp-banner.tp-bad .tp-check{color:inherit}
@keyframes tp-out{to{opacity:0;transform:translateY(4px)}}
@keyframes tp-pop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}
.tp-action{width:calc(28px + var(--dsh-content-font-delta,0px));height:calc(28px + var(--dsh-content-font-delta,0px));border-radius:var(--dsw-radius-sm);color:var(--dsw-alias-label-tertiary);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;padding:6px;display:inline-flex}
.tp-action svg{width:calc(15px + var(--dsh-content-font-delta,0px));height:calc(15px + var(--dsh-content-font-delta,0px))}
@media (hover:hover){.tp-action:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}}
.tp-action[data-active]{color:var(--dsw-alias-state-business-primary)}
.tp-action:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}
.tp-chip-btn{border:none;cursor:pointer;font:inherit;font-size:13px;font-weight:500}
.tp-chip-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.tp-panel{z-index:1000;width:340px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:10px 12px;display:flex;flex-direction:column;gap:10px;border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l2);box-shadow:0 8px 28px rgba(0,0,0,.16);font-size:13px;line-height:18px;animation:tp-in .16s ease-out}
.tp-sec{display:flex;flex-direction:column;gap:6px}
.tp-sec+.tp-sec{padding-top:10px;border-top:0.5px solid var(--dsw-alias-border-l2)}
.tp-sec-title{font-size:12px;font-weight:600;color:var(--dsw-alias-label-tertiary)}
.tp-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:28px}
.tp-row-top{align-items:flex-start}
.tp-row>span:first-child{flex:none;color:var(--dsw-alias-label-secondary)}
.tp-sel{min-width:0;max-width:190px;height:28px;padding:0 6px;border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px}
.tp-pills{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;max-width:200px}
.tp-pill{min-width:28px;height:24px;padding:0 7px;border-radius:999px;border:0.5px solid var(--dsw-alias-border-l4);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer}
.tp-pill[aria-pressed="true"]{border-color:transparent;background:var(--dsw-alias-state-business-tertiary);color:var(--dsw-alias-state-business-primary);font-weight:600}
.tp-seg{display:flex;padding:2px;gap:2px;border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-2,rgba(0,0,0,.05))}
.tp-seg-btn{flex:1;height:24px;padding:0 8px;border:none;border-radius:calc(var(--dsw-radius-sm,6px) - 2px);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.tp-seg-btn[aria-checked="true"]{background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.tp-pill:disabled,.tp-seg-btn:disabled,.tp-sel:disabled{opacity:.55;cursor:default}
.tp-pill:focus-visible,.tp-seg-btn:focus-visible,.tp-sel:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}
.tp-hint{font-size:12px;color:var(--dsw-alias-label-tertiary)}
a[href^="https://tp.invalid/tr"]{display:inline;font-size:.88em;line-height:1.6;font-weight:400;font-style:normal;color:var(--dsw-alias-state-business-primary,#3b82f6)!important;opacity:.78;text-decoration:none!important;pointer-events:none;cursor:text;background:none!important;border:none!important}
a[href^="https://tp.invalid/tr"]::before{content:"↳ "!important;opacity:.6}
a[href^="https://tp.invalid/tr"]::after{content:none!important}
a[href^="https://tp.invalid/tr"] svg,a[href^="https://tp.invalid/tr"] img{display:none!important}
.tp-switch-action{height:calc(28px + var(--dsh-content-font-delta,0px));display:inline-flex;align-items:center;gap:5px;padding:0 6px;border:none;border-radius:var(--dsw-radius-sm);background:0 0;color:var(--dsw-alias-label-tertiary);cursor:pointer;font:inherit}
.tp-switch-action .tp-switch-icon{width:calc(15px + var(--dsh-content-font-delta,0px));height:calc(15px + var(--dsh-content-font-delta,0px));flex:none}
.tp-switch-action .tp-track{position:relative;width:22px;height:12px;flex:none;border-radius:999px;background:var(--dsw-alias-border-l4,#c9c9c9);transition:background-color .18s}
.tp-switch-action .tp-thumb{position:absolute;top:2px;left:2px;width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 1px 1px rgba(0,0,0,.2);transition:transform .18s cubic-bezier(.3,1.4,.5,1)}
.tp-switch-action.tp-on{color:var(--dsw-alias-state-business-primary)}
.tp-switch-action.tp-on .tp-track{background:var(--dsw-alias-state-business-primary)}
.tp-switch-action.tp-on .tp-thumb{transform:translateX(10px)}
@media (hover:hover){.tp-switch-action:hover{background:var(--dsw-alias-interactive-bg-hover)}}
.tp-switch-action:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}
@media (prefers-reduced-motion:reduce){.tp-switch-action .tp-track,.tp-switch-action .tp-thumb{transition:none}}
.tp-dots::after{content:"";display:inline-block;width:1.2em;text-align:left;animation:tp-dots 1.2s steps(4,end) infinite}
.tp-spinner{flex:none;width:12px;height:12px;border-radius:50%;border:1.5px solid color-mix(in srgb,currentColor 25%,transparent);border-top-color:currentColor;animation:tp-spin .8s linear infinite}
@keyframes tp-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
@keyframes tp-pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.82);opacity:.6}}
@keyframes tp-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes tp-indeterminate{0%{left:-35%}100%{left:100%}}
@keyframes tp-dots{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
@keyframes tp-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.tp-chip.tp-busy::after,.tp-chip.tp-busy .tp-glyph,.tp-bar::before,.tp-dots::after,.tp-spinner,.tp-banner{animation:none}}
`;

    function Glyph() {
      return h('svg', { className: 'tp-glyph', viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M2 3.5h7M5.5 2v1.5M3.5 3.5c.6 2.4 2.3 4.2 4.5 5M7.5 3.5c-.6 2.4-2.3 4.2-4.5 5' }),
        h('path', { d: 'M8.5 14l2.5-6 2.5 6M9.3 12.2h3.4' }));
    }

    // ── choice: { enabled, input: lang|'off', output: lang|'target'|'off', engine }, remembered in the browser ──
    const DEFAULT_CHOICE = { enabled: true, input: 'English', output: 'target', engine: 'model', provider: '', model: '', sourceOnly: [], showOriginal: false, display: 'translation' };
    function readChoice() {
      try {
        const v = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
        if (v && typeof v.input === 'string') return { ...DEFAULT_CHOICE, ...v, engine: ENGINES.includes(v.engine) ? v.engine : 'model' };
      } catch { /* ignore */ }
      return { ...DEFAULT_CHOICE };
    }
    let choice = readChoice();
    const choiceListeners = new Set();
    function setChoice(next) {
      choice = { ...choice, ...next };
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(choice)); } catch { /* private mode */ }
      for (const fn of choiceListeners) fn(choice);
    }
    /** Map a persisted host-config object onto the panel choice and apply it. */
    function applyHostSettings(v) {
      if (!v || typeof v !== 'object') return;
      const next = {};
      if (typeof v.enabled === 'boolean') next.enabled = v.enabled;
      if (typeof v.targetLanguage === 'string') next.input = v.targetLanguage || 'English';
      if (typeof v.userLanguage === 'string') next.output = v.userLanguage === 'auto' ? 'target' : (v.userLanguage || 'target');
      if (ENGINES.includes(v.engine)) next.engine = v.engine;
      if (typeof v.provider === 'string') next.provider = v.provider;
      if (typeof v.model === 'string') next.model = v.model;
      if (Array.isArray(v.sourceOnly)) next.sourceOnly = v.sourceOnly;
      if (typeof v.display === 'string') next.display = v.display;
      setChoice(next);
    }
    function useChoice() {
      const [value, setValue] = React.useState(choice);
      React.useEffect(() => { choiceListeners.add(setValue); return () => { choiceListeners.delete(setValue); }; }, []);
      return value;
    }

    // ── diagnostics: last state written to localStorage (key translate-proxy.diag) ──
    let diag = {};
    function note(patch) {
      diag = { ...diag, ...patch, at: new Date().toISOString() };
      try { window.localStorage.setItem('translate-proxy.diag', JSON.stringify(diag)); } catch { /* ignore */ }
    }

    // ── local activity (display translations run in this page) ──
    let activity = { active: null, last: null };
    const activityListeners = new Set();
    function setActivity(next) { activity = { ...activity, ...next }; for (const fn of activityListeners) fn(activity); }
    function useActivity() {
      const [value, setValue] = React.useState(activity);
      React.useEffect(() => { activityListeners.add(setValue); return () => { activityListeners.delete(setValue); }; }, []);
      return { ...value, offset: 0 };
    }

    // ── display translation of final answers (never written back to the session) ──
    const CACHE_KEY = 'translate-proxy.display-cache.v1';
    const CACHE_MAX = 300;
    // ── commands-channel fallbacks: the page origin may not serve the plugin's HTTP routes ──
    let remoteCommands = null;
    let currentSession = null;
    // ── silent remote namespace when present; commands channel (cached) otherwise ──
    let remoteNs = null;
    const hostCallCache = new Map();
    async function hostCall(method, arg, cacheKey, sessionId) {
      if (remoteNs && typeof remoteNs[method] === 'function') {
        try { return await remoteNs[method](arg ?? {}); } catch { /* fall through to commands */ }
      }
      if (cacheKey && hostCallCache.has(cacheKey)) return hostCallCache.get(cacheKey);
      let text = null;
      try {
        const res = await remoteCommands.execute(sessionId, `/translate ${method}${arg === undefined ? '' : ' ' + JSON.stringify(arg)}`, []);
        const outcome = res && res.ok && res.value && res.value.result;
        if (outcome && outcome.kind === 'success') text = outcome.text;
      } catch { /* null */ }
      let parsed = null;
      if (text !== null) { try { parsed = JSON.parse(text); } catch { parsed = text; } }
      if (cacheKey) hostCallCache.set(cacheKey, parsed);
      return parsed;
    }
    let cache = (() => { try { return JSON.parse(window.localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch { return {}; } })();
    const pending = new Map();
    const cacheListeners = new Set();
    function saveCache() {
      const keys = Object.keys(cache);
      if (keys.length > CACHE_MAX) for (const k of keys.slice(0, keys.length - CACHE_MAX)) delete cache[k];
      try { window.localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch { /* quota */ }
      for (const fn of cacheListeners) fn();
    }
    function hash(text) { let h1 = 5381, h2 = 52711; for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); h1 = (h1 * 33) ^ c; h2 = (h2 * 33) ^ c; } return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36) + text.length.toString(36); }
    // ── sentence-level streaming translation ──
    /** unit cache: `${engine}|${lang}|${sentence}` -> { text, same } (in memory; finished answers are persisted whole). */
    const unitCache = new Map();
    const unitPending = new Set();
    let batch = [];          // [{ id, text, engine, lang }]
    let batchTimer = null;
    let inFlight = 0;
    const UNIT_CACHE_MAX = 4000;
    const unitKey = (engine, lang, text) => `${engine}|${lang}|${text}`;

    async function bingBatch(texts, to, signal) {
      const url = `https://edge.microsoft.com/translate/translatetext?to=${encodeURIComponent(to)}&isEnterpriseClient=false`;
      const response = await fetch(url, { method: 'POST', body: JSON.stringify(texts), headers: { 'content-type': 'application/json' }, credentials: 'omit', redirect: 'error', signal });
      if (!response.ok) throw new Error(`bing translation failed (HTTP ${response.status})`);
      const payload = await response.json();
      if (!Array.isArray(payload) || payload.length !== texts.length) throw new Error('bing returned an invalid response');
      return payload.map((item) => ({ text: item?.translations?.[0]?.text, detected: item?.detectedLanguage?.language }));
    }
    /** "Japanese##A,B" -> { lang: 'Japanese', only: ['A','B'] } */
    const splitSpec = (spec) => { const [lang, only] = String(spec).split('##'); return { lang, only: only ? only.split(',').filter(Boolean) : [] }; };
    async function translateUnits(engine, langSpec, texts) {
      const { lang, only } = splitSpec(langSpec);
      if (engine.startsWith('model:')) {
        const [provider, ...rest] = engine.slice(6).split('/');
        const model = rest.join('/');
        const body = JSON.stringify({ blocks: texts, language: lang, ...(only.length ? { onlyFrom: only } : {}), ...(provider && model ? { provider, model } : {}) });
        let payload = null;
        try {
          const response = await fetch('translate-proxy/translate', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body, signal: AbortSignal.timeout(180000),
          });
          try { payload = await response.json(); } catch { /* not JSON */ }
          if (!response.ok || !payload || !Array.isArray(payload.blocks)) payload = null;
        } catch { payload = null; }
        if (!payload) {
          // The HTTP route is unreachable from this page origin; use the silent remote or the commands channel.
          const v = await hostCall('translate', JSON.parse(body), null, currentSession);
          if (v && Array.isArray(v.blocks)) payload = v;
        }
        if (!payload || !Array.isArray(payload.blocks)) throw new Error('model translation failed on every transport');
        return texts.map((t, i) => ({ text: payload.blocks[i], detected: typeof payload.blocks[i] === 'string' && payload.blocks[i].trim() === t.trim() ? tagOf(lang) : undefined }));
      }
      const to = languageTag(lang, engine);
      const signal = AbortSignal.timeout(20000);
      if (engine === 'bing') return bingBatch(texts, to, signal);
      return Promise.all(texts.map((t) => machineRequest('google', t, to, signal)));
    }
    function scheduleBatch() {
      if (batchTimer !== null) return;
      batchTimer = setTimeout(flushBatch, 250);
    }
    function flushBatch() {
      batchTimer = null;
      if (batch.length === 0) return;
      // group by engine+lang, at most 25 sentences / ~4000 chars per request
      const groups = new Map();
      for (const job of batch) { const g = `${job.engine}|${job.lang}`; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(job); }
      batch = [];
      for (const jobs of groups.values()) {
        for (let i = 0; i < jobs.length;) {
          const chunk = [];
          let chars = 0;
          const isModel = jobs[0].engine.startsWith('model:');
          const maxItems = isModel ? 50 : 25, maxChars = isModel ? 60000 : 4000;
          while (i < jobs.length && chunk.length < maxItems && (chars + jobs[i].text.length <= maxChars || chunk.length === 0)) { chars += jobs[i].text.length; chunk.push(jobs[i]); i += 1; }
          runChunk(chunk);
        }
      }
    }
    async function runChunk(chunk) {
      const { engine, lang } = chunk[0];
      const want = tagOf(splitSpec(lang).lang);
      const since = Date.now();
      inFlight += 1;
      setActivity({ active: { phase: 'reply', since: activity.active?.since ?? since, target: lang, engine } });
      try {
        const results = await translateUnits(engine, lang, chunk.map((j) => j.text));
        chunk.forEach((job, i) => {
          const r = results[i] || {};
          const { only } = splitSpec(lang);
          const outsideFilter = only.length > 0 && !engine.startsWith('model:') && r.detected && !only.some((n) => sameLanguage(r.detected, tagOf(n)));
          const same = sameLanguage(r.detected, want) || typeof r.text !== 'string' || outsideFilter;
          unitCache.set(job.id, same ? { text: job.text, same: true } : { text: r.text.trim(), detected: r.detected });
        });
        setActivity({ last: { phase: 'reply', ok: true, skipped: chunk.every((j) => unitCache.get(j.id)?.same), detected: results[0]?.detected, target: lang, engine, ms: Date.now() - since, at: Date.now() } });
      } catch (error) {
        for (const job of chunk) unitCache.set(job.id, { text: job.text, failed: true });
        note({ translateError: String(error && error.message || error) });
        setActivity({ last: { phase: 'reply', ok: false, error: String(error && error.message || error), target: lang, engine, ms: Date.now() - since, at: Date.now() } });
      } finally {
        for (const job of chunk) unitPending.delete(job.id);
        inFlight -= 1;
        if (inFlight === 0 && batch.length === 0) setActivity({ active: null });
        if (unitCache.size > UNIT_CACHE_MAX) for (const k of [...unitCache.keys()].slice(0, unitCache.size - UNIT_CACHE_MAX)) unitCache.delete(k);
        for (const fn of cacheListeners) fn();
      }
    }
    /** Look up one sentence; queue it when unknown. Returns the translation, or undefined while pending. */
    function unitTranslation(engine, lang, text) {
      const id = unitKey(engine, lang, text);
      const hit = unitCache.get(id);
      if (hit) return hit.text;
      if (!unitPending.has(id)) {
        unitPending.add(id);
        batch.push({ id, text, engine, lang });
        if (!activity.active) setActivity({ active: { phase: 'reply', since: Date.now(), target: lang, engine } });
        scheduleBatch();
      }
      return undefined;
    }

    const CLOSERS = '"\'”’」』)]）】';
    /**
     * Split one prose line into sentences. CJK terminators always end a sentence; . ! ? … only when
     * followed by whitespace (so 0.5, v2.0.0, e.g.file.tgz stay whole). Never splits inside `inline code`.
     * A terminator at the very end of a still-streaming line waits for more text (it may be a decimal point).
     */
    function splitSentences(body, lineDone) {
      const out = [];
      let start = 0, inCode = false;
      for (let i = 0; i < body.length; i++) {
        const ch = body[i];
        if (ch === '`') { inCode = !inCode; continue; }
        if (inCode) continue;
        const cjk = '。！？'.includes(ch);
        const latin = '.!?…'.includes(ch);
        if (!cjk && !latin) continue;
        let j = i + 1;
        while (j < body.length && ('.!?…。！？'.includes(body[j]) || CLOSERS.includes(body[j]))) j += 1;
        if (latin && !cjk) {
          if (j >= body.length) { if (!lineDone) break; }
          else if (!/\s/.test(body[j])) { i = j - 1; continue; }
        }
        let k = j;
        while (k < body.length && /\s/.test(body[k])) k += 1;
        out.push({ piece: body.slice(start, k), complete: true });
        start = k; i = k - 1;
      }
      if (start < body.length) out.push({ piece: body.slice(start), complete: lineDone });
      return out;
    }
    const PREFIX = /^(\s*(?:(?:[-*+]|\d+[.)])\s+|#{1,6}\s+|>\s?)*)/;
    /**
     * Split Markdown into display parts. Code fences, blank lines and table separators stay verbatim;
     * prose lines become sentence units. `complete` marks sentences that will not change any more.
     */
    function segment(text, finished) {
      const parts = [];
      const lines = text.split(/(?<=\n)/);
      let fence = null;
      lines.forEach((line, index) => {
        const isLast = index === lines.length - 1;
        const lineDone = line.endsWith('\n') || finished;
        const bare = line.replace(/\n$/, '');
        const fenceMark = /^\s*(```+|~~~+)/.exec(bare);
        if (fence !== null) { parts.push({ raw: line }); if (fenceMark && fenceMark[1][0] === fence[0] && fenceMark[1].length >= fence.length) fence = null; return; }
        if (fenceMark) { fence = fenceMark[1]; parts.push({ raw: line }); return; }
        if (bare.trim() === '' || /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(bare) || /^\s*([-*_])\s*(\1\s*){2,}$/.test(bare)) { parts.push({ raw: line }); return; }
        const prefix = PREFIX.exec(bare)[1];
        const body = bare.slice(prefix.length);
        const sentences = splitSentences(body, lineDone).map(({ piece, complete }) => ({ text: piece.trim(), trail: /\s$/.test(piece) ? ' ' : '', complete }));
        parts.push({ prefix, sentences, newline: line.endsWith('\n') ? '\n' : '' , isLast });
      });
      return parts;
    }
    const CJK_TARGET = (lang) => { const t = tagOf(lang) || ''; return /^(zh|ja)/i.test(t); };
    /** Build the display text: translated sentences where available, original elsewhere. */
    function assemble(text, finished, engine, langSpec, bilingual = false) {
      const { lang, only } = splitSpec(langSpec);
      const targetTag = tagOf(lang);
      const onlyTags = only.map((n) => tagOf(n)).filter(Boolean);
      if (engine.startsWith('model:') && !bilingual) {
        const tr = unitTranslation(engine, langSpec, text);
        return tr === undefined ? { text, pendingCount: 1, translatedCount: 0 } : { text: tr, pendingCount: 0, translatedCount: 1 };
      }
      const parts = segment(text, finished);
      const cjk = CJK_TARGET(lang);
      let pendingCount = 0, translatedCount = 0;
      const out = parts.map((p) => {
        if (p.raw !== undefined) return p.raw;
        const pieces = p.sentences.map((sen) => {
          if (!sen.text) return '';
          if (!sen.complete || !/[\p{L}]/u.test(sen.text)) return sen.text + sen.trail;
          const d = detectLanguage(sen.text);
          if (onlyTags.length > 0) {
            const latinFilter = onlyTags.some((t) => !/^(zh|ja|ko|ru|ar|th|el|he)/i.test(t));
            const latinText = /[A-Za-z\u00c0-\u024f]/.test(sen.text) && !/[\u3040-\u30ff\uac00-\ud7af\u4e00-\u9fff\u0400-\u04ff]/.test(sen.text);
            const matches = d ? onlyTags.some((t) => sameLanguage(d, t)) : (latinFilter && latinText && !engine.startsWith('model:'));  // unsure: let Bing/Google detect
            if (!matches) return sen.text + sen.trail;   // not a filtered language: keep
          }
          if (d && sameLanguage(d, targetTag)) return sen.text + sen.trail;                                         // already in the target
          const tr = unitTranslation(engine, langSpec, sen.text);
          if (tr === undefined) { pendingCount += 1; return sen.text + sen.trail; }
          translatedCount += 1;
          if (bilingual) return { orig: sen.text, tr: tr.trim() === sen.text.trim() ? null : tr.trim(), trail: sen.trail };
          return tr + (cjk ? '' : sen.trail);
        });
        if (bilingual && pieces.some((x) => typeof x === 'object')) {
          // one sentence per line: original, hard line break, translation (styled as a gray link), hard line break, next original
          const BR = '\\\n';
          const link = (tr) => `[${escLink(tr)}](${TR_URL})`;
          const items = pieces.map((x) => (typeof x === 'object' ? x : { orig: String(x).trim(), tr: null })).filter((x) => x.orig);
          if (/^\s*\|/.test(p.prefix + items[0].orig)) return p.prefix + items.map((x) => (x.tr ? `${x.orig} ${link(x.tr)}` : x.orig)).join(' ') + p.newline;   // table row: stay inline
          if (/^\s*#/.test(p.prefix)) {   // heading: original heading, translations as the following line
            const trs = items.filter((x) => x.tr).map((x) => link(x.tr));
            return p.prefix + items.map((x) => x.orig).join(' ') + '\n' + trs.join(BR) + (p.newline || '\n');
          }
          const lines = [];
          for (const x of items) { lines.push(x.orig); if (x.tr) lines.push(link(x.tr)); }
          return p.prefix + lines.join(BR) + p.newline;
        }
        return p.prefix + pieces.map((x) => (typeof x === 'object' ? x.orig + x.trail : x)).join('') + p.newline;
      }).join('');
      return { text: out, pendingCount, translatedCount };
    }

    /** 'translation' | 'bilingual' | 'both' (older saved choices only had showOriginal). */
    const displayMode = () => (choice.display === 'bilingual' || choice.display === 'both' || choice.display === 'translation' ? choice.display : choice.showOriginal ? 'both' : 'translation');
    /** Reserved, never-resolving address marking translation lines (styled by CSS, not clickable). */
    const TR_URL = 'https://tp.invalid/tr';
    const escLink = (text) => String(text).replace(/\\/g, '\\\\').replace(/\[/g, '\\[').replace(/\]/g, '\\]').replace(/\n+/g, ' ');

    /** Locale-bound label lookup for text placed inside chat rows (set in apply). */
    let label = (key) => (MESSAGES.en[key] || key);

    /** Ask the chat to rebuild its rows (after a translation lands or the choice changes). */
    let rebuildRows = () => {};
    cacheListeners.add(() => rebuildRows());
    choiceListeners.add(() => rebuildRows());

    // ── per-answer toggle: which answers have a translation, and which ones the user flipped to the original ──
    const translatedIds = new Set();
    const originalIds = new Set();
    const toggleListeners = new Set();
    let toggleNotifyQueued = false;
    function notifyToggle() {
      if (toggleNotifyQueued) return;
      toggleNotifyQueued = true;
      queueMicrotask(() => { toggleNotifyQueued = false; for (const fn of toggleListeners) fn(); });
    }
    function useToggleState(messageId) {
      const [, force] = React.useReducer((n) => n + 1, 0);
      React.useEffect(() => { toggleListeners.add(force); return () => { toggleListeners.delete(force); }; }, []);
      return { available: translatedIds.has(messageId), showingOriginal: originalIds.has(messageId) };
    }
    function toggleOriginal(messageId) {
      if (originalIds.has(messageId)) originalIds.delete(messageId); else originalIds.add(messageId);
      notifyToggle();
      rebuildRows();
    }

    let domCheckTimer = null;
    function scheduleDomCheck() {
      if (domCheckTimer !== null || typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
      domCheckTimer = setTimeout(() => {
        domCheckTimer = null;
        try {
          const els = document.querySelectorAll('a[href^="https://tp.invalid/tr"]');
          const first = els[0];
          const cs = first ? getComputedStyle(first) : null;
          note({ bilingualDom: { count: els.length, color: cs ? cs.color : null, fontSize: cs ? cs.fontSize : null, events: cs ? cs.pointerEvents : null, parent: first && first.parentElement ? first.parentElement.tagName : null } });
        } catch (error) { note({ bilingualDom: { error: String(error && error.message || error) } }); }
      }, 1500);
    }

    /** Return the chat row to show: the original, or a copy whose text is translated as soon as that message is complete. */
    function transformAssistantNode(node) {
      try {
        const data = node && node.data;
        const blocks = data && Array.isArray(data.blocks) ? data.blocks : null;
        if (!blocks || data.status !== 'settled') return node;            // each message is translated once it is complete, never while it streams
        // Every visible text block is translated (final answers and the narration between tool calls);
        // reasoning, tool calls and tool results are other block kinds / rows and are never touched.
        const hasTools = blocks.some((b) => b && b.kind === 'tool-call');
        const textBlocks = blocks.filter((b) => b && b.kind === 'text' && typeof b.text === 'string' && b.text.trim() !== '');
        if (textBlocks.length === 0) return node;
        const out = choice.output === 'target' ? choice.input : choice.output;
        if (!out || out.toLowerCase() === 'off' || !tagOf(out)) return node;
        const engine = choice.engine === 'model' ? `model:${choice.provider || ''}/${choice.model || ''}` : choice.engine === 'google' ? 'google' : 'bing';
        const finished = true;
        const text = textBlocks.map((b) => b.text).join('\n\n');
        const only = [];   // the sentence-language filter applies to what you send; replies are translated in full
        const langSpec = out;
        const local = detectLanguage(text);
        if (only.length === 0 && sameLanguage(local, tagOf(out))) return node;
        const messageId = data.finalNode && data.finalNode.messageId;
        if (messageId && originalIds.has(messageId)) return node;
        const mode = displayMode();
        const key = `${hash(text)}:${engine}:${langSpec}${mode === 'bilingual' ? ':bi' : ''}`;
        const saved = finished ? cache[key] : undefined;
        if (saved && saved.same) return node;
        let any = false, allDone = true;
        const lastTextIndex = blocks.reduce((n, b, i) => (b && b.kind === 'text' ? i : n), -1);
        const translatedBlocks = blocks.map((b, i) => {
          if (!b || b.kind !== 'text' || typeof b.text !== 'string' || b.text.trim() === '') return b;
          // earlier text blocks are complete once a later block follows them
          const blockDone = true;
          const built = assemble(b.text, blockDone, engine, langSpec, mode === 'bilingual');
          if (built.pendingCount > 0 || !blockDone) allDone = false;
          if (built.translatedCount === 0) return b;
          any = true;
          return { ...b, text: built.text };
        });
        let nextBlocks;
        if (saved && saved.blocks) nextBlocks = blocks.map((b, i) => (saved.blocks[i] !== undefined && b && b.kind === 'text' ? { ...b, text: saved.blocks[i] } : b));
        else {
          if (!any) return node;
          nextBlocks = translatedBlocks;
          if (finished && allDone) { cache[key] = { blocks: Object.fromEntries(translatedBlocks.map((b, i) => [i, b && b.kind === 'text' ? b.text : undefined]).filter(([, v]) => v !== undefined)) }; queueMicrotask(saveCache); }
        }
        if (finished && messageId && !translatedIds.has(messageId)) { translatedIds.add(messageId); notifyToggle(); }
        if (mode === 'bilingual') scheduleDomCheck();
        if (finished && mode === 'both' && !hasTools) {
          const li = nextBlocks.reduce((n, b, i) => (b && b.kind === 'text' ? i : n), -1);
          if (li >= 0) nextBlocks = nextBlocks.map((b, i) => (i === li ? { ...b, text: `${b.text}\n\n---\n\n**${label('originalLabel')}**\n\n${text}` } : b));
        }
        note({ shown: { key, live: !finished, tools: hasTools } });
        return { ...node, data: { ...data, blocks: nextBlocks } };
      } catch (error) {
        note({ transformError: String(error && error.message || error) });
        return node;
      }
    }

    // ── model catalog for the picker (GET translate-proxy/models) ──
    let modelCatalog = null;
    let modelCatalogPromise = null;
    function loadModels() {
      modelCatalogPromise ??= fetch('translate-proxy/models', { headers: { accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : null)).catch(() => null)
        .then((v) => { modelCatalog = v && Array.isArray(v.groups) ? v : { default: null, groups: [], error: true }; return modelCatalog; });
      return modelCatalogPromise;
    }
    function useModels(enabled, fetchModels) {
      const [value, setValue] = React.useState(modelCatalog);
      React.useEffect(() => {
        if (!enabled) return undefined;
        let alive = true;
        loadModels().then(async (v) => {
          if (!alive) return;
          // The HTTP route is unreachable from some page origins; fall back to the commands channel.
          if ((!v || !Array.isArray(v.groups) || v.groups.length === 0) && typeof fetchModels === 'function') {
            const fallback = await fetchModels();
            if (alive && fallback && Array.isArray(fallback.groups)) { modelCatalog = fallback; setValue(fallback); return; }
          }
          setValue(v);
        });
        return () => { alive = false; };
      }, [enabled]);
      return value;
    }

    const shortOf = (value) => {
      const l = LANGUAGES.find((x) => x.value === value);
      return l ? l.short : String(value).slice(0, 2).toUpperCase();
    };
    const mark = (selected) => (selected ? '✓ ' : '\u2003');

    /** Native names for the short filter pills. */
    const PILL = { English: 'EN', 'Simplified Chinese': '简', 'Traditional Chinese': '繁', Japanese: '日', Korean: '한', Spanish: 'ES', French: 'FR', German: 'DE', Russian: 'RU', Portuguese: 'PT' };

    function TranslateChip({ sessionId, run, fetchHostSettings, fetchModels, t }) {
      const c = useChoice();
      React.useEffect(() => { currentSession = sessionId; }, [sessionId]);
      React.useEffect(() => {
        let alive = true;
        (async () => {
          const v = await fetchHostSettings();
          if (alive) applyHostSettings(v);
        })();
        return () => { alive = false; };
      }, [sessionId]);
      const [open, setOpen] = React.useState(false);
      const catalog = useModels(open && c.engine === 'model', fetchModels);
      const activityState = useActivity();
      const activity = activityState.active;
      // The conversation shell reuses the same slot instance while navigating
      // between windows. Rebuild assistant rows when its session binding changes;
      // otherwise the previous window's rendered nodes can remain visible.
      React.useEffect(() => {
        originalIds.clear();
        translatedIds.clear();
        try { rebuildRows(); } catch (error) { note({ refreshError: String(error && error.message || error) }); }
      }, [sessionId]);
      const [busy, setBusy] = React.useState(false);
      const [error, setError] = React.useState(null);
      const chipRef = React.useRef(null);
      const panelRef = React.useRef(null);
      const outEffective = c.output === 'target' ? c.input : c.output;
      const inOn = c.input.toLowerCase() !== 'off';
      const outOn = outEffective.toLowerCase() !== 'off';
      const on = inOn || outOn;
      const only = Array.isArray(c.sourceOnly) ? c.sourceOnly : [];
      const apply = (line, next) => {
        setBusy(true); setError(null);
        run(line).then((failure) => { setBusy(false); if (failure === null) setChoice(next); else setError(failure); },
          (reason) => { setBusy(false); setError(reason instanceof Error ? reason.message : String(reason)); });
      };
      const actions = {
        input: (v) => apply(`/translate input ${v}`, { enabled: true, input: v }),
        output: (v) => apply(`/translate output ${v === 'target' ? 'same' : v}`, { enabled: true, output: v }),
        only: (v) => { const next = v === '' ? [] : only.includes(v) ? only.filter((x) => x !== v) : [...only, v]; apply(`/translate only ${next.length ? next.join(',') : 'all'}`, { enabled: true, sourceOnly: next }); },
        engine: (v) => { if (v !== c.engine) apply(`/translate engine ${v}`, v === 'model' ? { engine: 'model', provider: '', model: '' } : { engine: v }); },
        model: (v) => { if (v === '') apply('/translate engine model', { engine: 'model', provider: '', model: '' }); else { const i = v.indexOf('/'); apply(`/translate engine ${v}`, { engine: 'model', provider: v.slice(0, i), model: v.slice(i + 1) }); } },
        show: (mode) => apply(`/translate display ${mode}`, { display: mode, showOriginal: mode === 'both' }),
      };
      // close on Escape / outside click
      React.useEffect(() => {
        if (!open) return undefined;
        const onDown = (e) => { if (panelRef.current && panelRef.current.contains(e.target)) return; if (chipRef.current && chipRef.current.contains(e.target)) return; setOpen(false); };
        const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); if (chipRef.current) chipRef.current.focus(); } };
        document.addEventListener('mousedown', onDown, true);
        document.addEventListener('keydown', onKey, true);
        return () => { document.removeEventListener('mousedown', onDown, true); document.removeEventListener('keydown', onKey, true); };
      }, [open]);
      const label = activity ? h('span', { className: 'tp-dots' }, t('translating'))
        : on ? h(React.Fragment, null, inOn ? shortOf(c.input) : '—', ' → ', outOn ? shortOf(outEffective) : '—', h('span', { className: 'tp-sub' }, ' · ' + (c.engine === 'model' && c.model ? c.model : t('engine_' + c.engine))))
        : t('off');
      const langOptions = (extra) => [...extra, ...LANGUAGES.map((l) => h('option', { key: l.value, value: l.value }, l.label))];
      const seg = (items, value, onPick) => h('div', { className: 'tp-seg', role: 'radiogroup' }, items.map(([v, text]) => h('button', {
        key: String(v), type: 'button', role: 'radio', 'aria-checked': value === v, className: 'tp-seg-btn', disabled: busy, onClick: () => onPick(v),
      }, text)));
      let panel = null;
      if (open) {
        const rect = chipRef.current ? chipRef.current.getBoundingClientRect() : null;
        const style = rect ? { position: 'fixed', left: Math.max(8, Math.min(rect.left, window.innerWidth - 348)), bottom: Math.max(8, window.innerHeight - rect.top + 8) } : {};
        panel = h('div', { ref: panelRef, className: 'tp-panel', role: 'dialog', 'aria-label': t('title'), style },
          h('div', { className: 'tp-sec' },
            h('div', { className: 'tp-sec-title' }, t('secSend')),
            h('label', { className: 'tp-row' }, h('span', null, t('translateTo')),
              h('select', { className: 'tp-sel', value: inOn ? c.input : 'off', disabled: busy, onChange: (e) => actions.input(e.target.value) },
                langOptions([h('option', { key: 'off', value: 'off' }, t('noTranslate'))]))),
            inOn ? h('div', { className: 'tp-row tp-row-top' }, h('span', null, t('groupOnly')),
              h('div', { className: 'tp-pills' },
                h('button', { type: 'button', className: 'tp-pill', 'aria-pressed': only.length === 0, disabled: busy, onClick: () => actions.only('') }, t('allLanguages')),
                LANGUAGES.filter((l) => l.value !== c.input).map((l) => h('button', {
                  key: l.value, type: 'button', className: 'tp-pill', title: l.label, 'aria-pressed': only.includes(l.value), disabled: busy, onClick: () => actions.only(l.value),
                }, PILL[l.value] || l.short)))) : null),
          h('div', { className: 'tp-sec' },
            h('div', { className: 'tp-sec-title' }, t('secReply')),
            h('label', { className: 'tp-row' }, h('span', null, t('translateTo')),
              h('select', { className: 'tp-sel', value: c.output, disabled: busy, onChange: (e) => actions.output(e.target.value) },
                langOptions([h('option', { key: 'target', value: 'target' }, t('sameAsSend')), h('option', { key: 'off', value: 'off' }, t('noTranslate'))]))),
            outOn ? h('div', { className: 'tp-row' }, h('span', null, t('groupShow')),
              seg([['translation', t('showOnlyShort')], ['bilingual', t('bilingualShort')], ['both', t('showBothShort')]],
                c.display === 'bilingual' || c.display === 'both' || c.display === 'translation' ? c.display : (c.showOriginal ? 'both' : 'translation'), actions.show)) : null),
          h('div', { className: 'tp-sec' },
            h('div', { className: 'tp-sec-title' }, t('groupEngine')),
            seg([['model', t('engine_model')], ['bing', 'Bing'], ['google', 'Google']], c.engine, actions.engine),
            c.engine === 'model' ? h('label', { className: 'tp-row' }, h('span', null, t('groupModel')),
              h('select', { className: 'tp-sel', value: c.provider && c.model ? `${c.provider}/${c.model}` : '', disabled: busy, onChange: (e) => actions.model(e.target.value) },
                h('option', { value: '' }, t('defaultModel') + (catalog && catalog.default ? ` (${catalog.default.model})` : '')),
                !catalog ? h('option', { disabled: true, value: '__loading' }, t('loadingModels')) : null,
                ...(catalog ? catalog.groups.map((g) => h('optgroup', { key: g.id, label: g.name }, g.models.map((m) => h('option', { key: m.id, value: `${g.id}/${m.id}` }, m.name)))) : []),
                c.provider && c.model && catalog && !catalog.groups.some((g) => g.id === c.provider && g.models.some((m) => m.id === c.model)) ? h('option', { value: `${c.provider}/${c.model}` }, `${c.provider}/${c.model}`) : null)) : null,
            h('div', { className: 'tp-hint' }, t('engineHint_' + c.engine))),
          error !== null ? h('div', { className: 'tp-error', role: 'status' }, t('failed') + ': ' + error) : null);
        if (ReactDOM && typeof ReactDOM.createPortal === 'function') panel = ReactDOM.createPortal(panel, document.body);
      }
      return h('span', { className: 'tp-wrap' },
        h('button', {
          ref: chipRef, type: 'button', className: 'tp-chip tp-chip-btn' + (on ? ' tp-on' : '') + (busy ? ' tp-switching' : '') + (activity ? ' tp-busy' : ''),
          title: t('title'), 'aria-label': t('title'), 'aria-haspopup': 'dialog', 'aria-expanded': open, onClick: () => setOpen((v) => !v),
        }, h(Glyph), h('span', { 'aria-hidden': true }, label)),
        panel,
        error !== null && !open ? h('span', { className: 'tp-error', role: 'status', title: error }, t('failed')) : null);
    }

    /** Action-bar button under a final answer: switch between the translation and the original. */
    function ToggleOriginalAction({ messageId, t }) {
      const { available, showingOriginal } = useToggleState(messageId);
      if (!available) return null;
      const on = !showingOriginal;
      const label = on ? t('actSwitchOn') : t('actSwitchOff');
      return h('button', {
        type: 'button', role: 'switch', 'aria-checked': on, className: 'tp-switch-action' + (on ? ' tp-on' : ''), title: label, 'aria-label': label,
        onClick: () => toggleOriginal(messageId),
      },
        h('svg', { className: 'tp-switch-icon', viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
          h('path', { d: 'M2 3.5h7M5.5 2v1.5M3.5 3.5c.6 2.4 2.3 4.2 4.5 5M7.5 3.5c-.6 2.4-2.3 4.2-4.5 5' }),
          h('path', { d: 'M8.5 14l2.5-6 2.5 6M9.3 12.2h3.4' })),
        h('span', { className: 'tp-track', 'aria-hidden': true }, h('span', { className: 'tp-thumb' })));
    }

    function ActivityBanner({ sessionId, t }) {
      const state = useActivity();
      const active = state.active;
      const now = useNow(!!(state.active || state.last));
      if (active) {
        const elapsed = Math.max(0, now - active.since) / 1000;
        return h('div', { className: 'tp-banner', role: 'status', 'aria-live': 'polite' },
          h('span', { className: 'tp-spinner', 'aria-hidden': true }),
          h('span', { className: 'tp-text tp-dots' }, fmt(t('phase_' + active.phase), { lang: active.target === 'auto' ? '…' : langLabel(active.target) })),
          h('span', { className: 'tp-meta' }, fmt(t('via'), { engine: active.engine === 'model' ? t('engine_model') : active.engine, s: elapsed.toFixed(1) })),
          h('span', { className: 'tp-bar', 'aria-hidden': true }));
      }
      const last = state.last;
      if (!last) return null;
      const age = now - last.at;
      if (age > 4500) return null;
      const lang = last.target === 'auto' ? '…' : langLabel(last.target);
      const text = !last.ok ? fmt(t('fail'), { error: last.error || '' })
        : last.skipped ? fmt(t('same_' + last.phase), { lang: tagLabel(last.detected, t) === t('unknownLang') ? lang : tagLabel(last.detected, t) })
        : fmt(t('done_' + last.phase), { from: tagLabel(last.detected, t), lang });
      return h('div', { className: 'tp-banner tp-done' + (last.ok ? '' : ' tp-bad') + (age > 3800 ? ' tp-leaving' : ''), role: 'status' },
        h('span', { 'aria-hidden': true, className: 'tp-check' }, last.ok ? '✓' : '!'),
        h('span', { className: 'tp-text', title: text }, text),
        last.ok && !last.skipped ? h('span', { className: 'tp-meta' }, fmt(t('via'), { engine: last.engine === 'model' ? t('engine_model') : last.engine, s: (last.ms / 1000).toFixed(1) })) : null);
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.commands', 'uiConversation'],
      apply(ctx) {
        ctx.effect(() => {
          const tag = document.createElement('style');
          tag.dataset.plugin = 'dsh-translate-proxy';
          tag.textContent = CSS;
          document.head.appendChild(tag);
          return () => tag.remove();
        }, 'translate-proxy: styles');
        ctx.effect(() => ctx.locale.register(NS, MESSAGES), 'translate-proxy: dictionaries');
        try { const bound = ctx.locale.bind(NS); if (typeof bound === 'function') label = (key) => { try { return bound(key); } catch { return MESSAGES.en[key] || key; } }; } catch { /* keep English */ }
        remoteCommands = ctx.remote && ctx.remote.commands;
        if (typeof ctx.inject === 'function') ctx.inject(['remote.translateProxy'], (child) => {
          remoteNs = child.remote && child.remote.translateProxy;
        });
        const run = (sessionId) => async (line) => {
          const result = await ctx.remote.commands.execute(sessionId, line, []);
          if (!result.ok) return `${result.error.message} (${result.error.code})`;
          if (result.value === undefined) return '/translate not found';
          const outcome = result.value.result;
          if (outcome && outcome.kind === 'error') return outcome.text;
          return null;
        };
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left', id: 'translate-proxy', order: 50, locale: NS,
          inject: (sessionId) => ({ sessionId, run: run(sessionId),
            fetchModels: () => hostCall('models', undefined, 'models', sessionId),
            fetchHostSettings: () => hostCall('seed', undefined, 'seed', sessionId),
          }),
        }, TranslateChip));
        // Wrap the chat's own assistant row: same props, same child slots; only the final answer's text is swapped.
        // Wrap how the chat builds its assistant rows (display only; the session data is untouched).
        const events = ctx.uiConversation && ctx.uiConversation.events;
        if (!events || typeof events.entries !== 'function') note({ patched: false, reason: 'uiConversation.events unavailable' });
        else {
          let patchedDef = null;
          let original = null;
          let refreshTimer = null;
          rebuildRows = () => {
            if (refreshTimer !== null) return;
            refreshTimer = setTimeout(() => { refreshTimer = null; try { events.refresh(); } catch (error) { note({ refreshError: String(error && error.message || error) }); } }, 30);
          };
          const patch = () => {
            const def = events.entries().find((d) => d && d.kind === 'assistant-step');
            if (!def || def === patchedDef || typeof def.buildViewNode !== 'function') { if (!def) note({ patched: false, reason: 'assistant-step definition not found yet' }); return; }
            unpatch();
            original = def.buildViewNode;
            const wrapped = function (context) { return transformAssistantNode(original.call(this, context)); };
            wrapped.translateProxy = true;
            try { def.buildViewNode = wrapped; } catch (error) { note({ patched: false, reason: String(error && error.message || error) }); return; }
            patchedDef = def;
            note({ patched: true });
            rebuildRows();
          };
          const unpatch = () => {
            if (patchedDef && original && patchedDef.buildViewNode && patchedDef.buildViewNode.translateProxy) patchedDef.buildViewNode = original;
            patchedDef = null; original = null;
          };
          ctx.effect(() => {
            patch();
            const off = events.subscribe(() => {
              // Conversation/window changes reuse the same entry definition. Force a
              // rebuild so the new window's settled assistant rows are transformed,
              // rather than leaving the previous window's rendered text in place.
              if (!patchedDef || !events.entries().includes(patchedDef)) patch();
              else rebuildRows();
            });
            return () => { off(); unpatch(); if (refreshTimer !== null) clearTimeout(refreshTimer); rebuildRows = () => {}; try { events.refresh(); } catch { /* ignore */ } };
          }, 'translate-proxy: assistant display translation');
        }
        ctx.slots.inject('conversation.chat.assistant-actions', () => ctx.slots.register({
          name: 'conversation.chat.assistant-actions', id: 'translate-proxy-toggle', order: 50, locale: NS,
        }, ToggleOriginalAction));
        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock', id: 'translate-proxy-activity', order: 50, locale: NS,
          inject: (sessionId) => ({ sessionId }),
        }, ActivityBanner));
      },
    };
  },
});
