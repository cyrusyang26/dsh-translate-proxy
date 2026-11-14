#!/usr/bin/env node
// Generates the README images for every README language.
//
//   node assets/readme/build.mjs
//
// Output: assets/readme/<lang>/hero.svg and assets/readme/<lang>/modes.svg
//
// To add a language: add an entry to LANGS below, run this script, copy
// README.md to README.<lang>.md, translate it, and add the new link to the
// language switcher at the top of every README.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

// GitHub shows these files through <img>, so only fonts already installed on
// the reader's machine are available. Each stack ends in the right CJK family.
const LATIN = "-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial";
const FONT = {
  sc: LATIN + ",'PingFang SC','Microsoft YaHei','Noto Sans CJK SC','Noto Sans SC',sans-serif",
  tc: LATIN + ",'PingFang TC','Microsoft JhengHei','Noto Sans CJK TC','Noto Sans TC',sans-serif",
  jp: LATIN + ",'Hiragino Sans','Yu Gothic','Meiryo','Noto Sans CJK JP','Noto Sans JP',sans-serif",
};

// Palette taken from icon.svg (blue = what you send, green = what you read).
const C = {
  bg0: '#0A0F1F', bg1: '#111B3A', panel: '#121C3A', line: '#2A3658',
  text: '#F8FAFC', soft: '#CBD5E1', muted: '#94A3B8',
  blue: '#5B8CFF', blue2: '#3156D8', green: '#34D399', green2: '#0F9F78',
  blueSoft: '#9DB9FF', greenSoft: '#6EE7B7', amber: '#FCD34D',
};

const LANGS = {
  en: {
    lang: 'en', font: FONT.sc,
    eyebrow: 'DEEPSEEK HARNESS PLUGIN', title: 'Translate proxy', subtitle: '',
    tagline: 'Translate what the model receives. Translate what you see. Keep failures safe.',
    enginesLabel: 'ENGINES', engineModel: 'Model',
    sendTag: 'SENDING', sendNote: 'Translated before the model receives it', sendGuard: 'If translation fails, nothing is sent',
    youType: 'You type', modelReceives: 'The model receives',
    untouched: 'Reasoning · tool calls · tool inputs · tool results — never touched',
    replyTag: 'REPLIES', replyNote: 'Translated in your browser, for display only', replyGuard: 'The original stays in the session',
    youSee: 'You see', modelWrote: 'The model wrote',
    userText: '修复登录超时的问题', modelIn: 'Fix the login timeout issue.', modelOut: 'The timeout is fixed.', userSees: '超时问题已修复。',
    heroAlt: 'Translate proxy for DeepSeek Harness. Your message is translated before the model receives it, the reply is translated in your browser for display only, and reasoning and tool activity are never touched.',
    modesCaption: 'One answer, three ways to read it',
    modeNames: ['Translation', 'Bilingual', '+ Original'], originalLabel: 'Original',
    original: ['The timeout is fixed.', 'Sessions renew automatically.'],
    translated: ['超时问题已修复。', '会话会自动续期。'],
    modesAlt: 'The same reply in three display modes: translation only, bilingual sentence by sentence, and translation followed by the original.',
  },
  'zh-CN': {
    lang: 'zh-CN', font: FONT.sc,
    eyebrow: 'DEEPSEEK HARNESS 插件', title: '翻译代理', subtitle: 'Translate proxy',
    tagline: '翻译模型收到的内容，翻译你看到的回答，翻译失败时绝不误发。',
    enginesLabel: '翻译方式', engineModel: '大模型',
    sendTag: '发送', sendNote: '在模型收到之前完成翻译', sendGuard: '翻译失败时，消息不会发出',
    youType: '你输入', modelReceives: '模型收到',
    untouched: '推理 · 工具调用 · 工具输入 · 工具结果 —— 始终保持原样',
    replyTag: '回复', replyNote: '只在浏览器中翻译，仅用于显示', replyGuard: '会话中保留模型的原文',
    youSee: '你看到', modelWrote: '模型写下',
    userText: '修复登录超时的问题', modelIn: 'Fix the login timeout issue.', modelOut: 'The timeout is fixed.', userSees: '超时问题已修复。',
    heroAlt: 'DeepSeek Harness 翻译代理：你的消息在模型收到之前翻译，回答只在浏览器中翻译用于显示，推理与工具活动始终保持原样。',
    modesCaption: '同一条回答，三种阅读方式',
    modeNames: ['译文', '逐句对照', '译文 + 原文'], originalLabel: '原文',
    original: ['The timeout is fixed.', 'Sessions renew automatically.'],
    translated: ['超时问题已修复。', '会话会自动续期。'],
    modesAlt: '同一条回答的三种显示模式：只显示译文、逐句对照、译文后附原文。',
  },
  'zh-TW': {
    lang: 'zh-TW', font: FONT.tc,
    eyebrow: 'DEEPSEEK HARNESS 外掛', title: '翻譯代理', subtitle: 'Translate proxy',
    tagline: '翻譯模型收到的內容，翻譯你看到的回答，翻譯失敗時絕不誤送。',
    enginesLabel: '翻譯方式', engineModel: '模型',
    sendTag: '傳送', sendNote: '在模型收到之前完成翻譯', sendGuard: '翻譯失敗時，訊息不會送出',
    youType: '你輸入', modelReceives: '模型收到',
    untouched: '推理 · 工具呼叫 · 工具輸入 · 工具結果 —— 一律保持原樣',
    replyTag: '回覆', replyNote: '只在瀏覽器中翻譯，僅用於顯示', replyGuard: '工作階段中保留模型的原文',
    youSee: '你看到', modelWrote: '模型寫下',
    userText: '修復登入逾時的問題', modelIn: 'Fix the login timeout issue.', modelOut: 'The timeout is fixed.', userSees: '逾時問題已修復。',
    heroAlt: 'DeepSeek Harness 翻譯代理：你的訊息在模型收到之前翻譯，回答只在瀏覽器中翻譯用於顯示，推理與工具活動一律保持原樣。',
    modesCaption: '同一則回答，三種閱讀方式',
    modeNames: ['譯文', '逐句對照', '譯文 + 原文'], originalLabel: '原文',
    original: ['The timeout is fixed.', 'Sessions renew automatically.'],
    translated: ['逾時問題已修復。', '工作階段會自動續期。'],
    modesAlt: '同一則回答的三種顯示模式：只顯示譯文、逐句對照、譯文後附原文。',
  },
  ja: {
    lang: 'ja', font: FONT.jp,
    eyebrow: 'DEEPSEEK HARNESS プラグイン', title: 'Translate proxy', subtitle: '',
    tagline: 'モデルに届く内容を翻訳。あなたが読む回答も翻訳。失敗しても安全に。',
    enginesLabel: '翻訳エンジン', engineModel: 'モデル',
    sendTag: '送信', sendNote: 'モデルに届く前に翻訳', sendGuard: '翻訳に失敗したら送信しません',
    youType: 'あなたの入力', modelReceives: 'モデルが受け取る内容',
    untouched: '推論 · ツール呼び出し · ツール入力 · ツール結果 — 一切変更しません',
    replyTag: '返信', replyNote: 'ブラウザ上で表示用にのみ翻訳', replyGuard: '原文はセッションにそのまま残ります',
    youSee: 'あなたに表示される内容', modelWrote: 'モデルの出力',
    userText: 'ログインのタイムアウトを直して', modelIn: 'Fix the login timeout issue.', modelOut: 'The timeout is fixed.', userSees: 'タイムアウトを修正しました。',
    heroAlt: 'DeepSeek Harness 用 Translate proxy。メッセージはモデルに届く前に翻訳され、回答はブラウザ上で表示用にのみ翻訳されます。推論とツールの動作には一切手を加えません。',
    modesCaption: '同じ回答を、3 つの表示モードで',
    // The plugin UI has no Japanese dictionary, so these are the English labels it shows.
    modeNames: ['Translation', 'Bilingual', '+ Original'], originalLabel: 'Original',
    original: ['The timeout is fixed.', 'Sessions renew automatically.'],
    translated: ['タイムアウトを修正しました。', 'セッションは自動更新されます。'],
    modesAlt: '同じ回答の 3 つの表示モード：訳文のみ、文ごとの対訳、訳文のあとに原文。',
  },
};

// ── small SVG helpers ──
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attrs = (o) => Object.entries(o).map(([k, v]) => ' ' + k + '="' + esc(v) + '"').join('');
const tag = (name, o, body) => '<' + name + attrs(o) + (body === undefined ? '/>' : '>' + body + '</' + name + '>');
const text = (x, y, s, o) => tag('text', { x, y, ...o }, esc(s));

/** Rough text width; only used to size chips around their labels. */
function textWidth(s, size) {
  let em = 0;
  for (const ch of String(s)) {
    if (ch.codePointAt(0) >= 0x2e80 || ch === '—') em += 1;
    else if (ch === ' ') em += 0.3;
    else if (/[ilj.,·:;|!']/.test(ch)) em += 0.3;
    else if (/[A-Z+]/.test(ch)) em += 0.68;
    else em += 0.56;
  }
  return em * size;
}

function chip(x, y, label, o) {
  const size = o.size ?? 15, h = o.h ?? 30, pad = o.pad ?? 14, spacing = o.spacing ?? 0;
  const w = Math.round(textWidth(label, size) + spacing * [...label].length + pad * 2);
  const svg = tag('rect', { x, y, width: w, height: h, rx: h / 2, fill: o.fill ?? 'none', 'fill-opacity': o.fillOpacity ?? 1, stroke: o.stroke ?? 'none', 'stroke-opacity': o.strokeOpacity ?? 1 })
    + text(x + w / 2, y + h / 2 + size * 0.36, label, { 'font-size': size, 'font-weight': o.weight ?? 700, fill: o.color, 'text-anchor': 'middle', ...(spacing ? { 'letter-spacing': spacing } : {}) });
  return { svg, w };
}

const DEFS = [
  '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + C.bg0 + '"/><stop offset="1" stop-color="' + C.bg1 + '"/></linearGradient>',
  '<linearGradient id="blue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + C.blue + '"/><stop offset="1" stop-color="' + C.blue2 + '"/></linearGradient>',
  '<linearGradient id="green" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#22B685"/><stop offset="1" stop-color="' + C.green2 + '"/></linearGradient>',
  '<radialGradient id="glowBlue" cx="0.9" cy="0" r="0.7"><stop stop-color="' + C.blue + '" stop-opacity="0.26"/><stop offset="1" stop-color="' + C.blue + '" stop-opacity="0"/></radialGradient>',
  '<radialGradient id="glowGreen" cx="0.05" cy="1" r="0.6"><stop stop-color="' + C.green + '" stop-opacity="0.16"/><stop offset="1" stop-color="' + C.green + '" stop-opacity="0"/></radialGradient>',
  '<linearGradient id="iconBlue" x1="14" y1="12" x2="86" y2="92" gradientUnits="userSpaceOnUse"><stop stop-color="#5B8CFF"/><stop offset="1" stop-color="#3156D8"/></linearGradient>',
  '<linearGradient id="iconGreen" x1="52" y1="48" x2="116" y2="116" gradientUnits="userSpaceOnUse"><stop stop-color="#34D399"/><stop offset="1" stop-color="#0F9F78"/></linearGradient>',
].join('');

// Same artwork as icon.svg, without the drop shadows.
const ICON = [
  '<rect width="128" height="128" rx="28" fill="#F7F9FF"/>',
  '<path d="M18 20c0-8.8 7.2-16 16-16h39c8.8 0 16 7.2 16 16v25c0 8.8-7.2 16-16 16H52L35 75V61h-1c-8.8 0-16-7.2-16-16V20Z" fill="url(#iconBlue)"/>',
  '<path d="M48 67h34c8.8 0 16 7.2 16 16v8h1c8.8 0 16 7.2 16 16v1c0 8.8-7.2 16-16 16H60c-8.8 0-16-7.2-16-16V83c0-8.8 7.2-16 16-16h-12Z" fill="url(#iconGreen)"/>',
  '<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M42 48 51 25l9 23M45 42h12M48 35h6" stroke-width="4"/><path d="M67 84h27M80.5 79v5M72 84c2 9 8 16 17 20M88 84c-2 9-8 16-17 20" stroke-width="3.4"/></g>',
  '<path d="m61 61 7 7-7 7" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>',
].join('');

function open(W, H, t, title, desc) {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-labelledby="title desc" lang="' + t.lang + '" font-family="' + t.font + '">',
    tag('title', { id: 'title' }, esc(title)),
    tag('desc', { id: 'desc' }, esc(desc)),
    '<defs>' + DEFS + '</defs>',
    tag('rect', { width: W, height: H, rx: 28, fill: 'url(#bg)' }),
    tag('rect', { width: W, height: H, rx: 28, fill: 'url(#glowBlue)' }),
    tag('rect', { width: W, height: H, rx: 28, fill: 'url(#glowGreen)' }),
    tag('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 27.5, fill: 'none', stroke: C.line }),
  ];
}

// ── hero: title, tagline, and the two translation lanes ──
function hero(t) {
  const W = 1280, H = 624, L = 64, R = W - 64;
  const o = open(W, H, t, t.title, t.heroAlt);

  o.push('<g transform="translate(' + L + ' 44) scale(0.625)">' + ICON + '</g>');
  o.push(text(164, 66, t.eyebrow, { 'font-size': 15, 'font-weight': 700, fill: C.blueSoft, 'letter-spacing': 2.2 }));
  o.push(tag('text', { x: 164, y: 118, 'font-size': 46, 'font-weight': 800, fill: C.text },
    esc(t.title) + (t.subtitle ? tag('tspan', { dx: 18, 'font-size': 24, 'font-weight': 500, fill: C.muted }, esc(t.subtitle)) : '')));
  o.push(text(L, 176, t.tagline, { 'font-size': 24, fill: C.soft }));

  // engines, laid out from the right edge
  let x = R;
  for (const name of [t.engineModel, 'Bing', 'Google'].reverse()) {
    const w = Math.round(textWidth(name, 16) + 32);
    x -= w;
    o.push(chip(x, 52, name, { size: 16, h: 36, pad: 16, weight: 600, color: C.soft, fill: '#FFFFFF', fillOpacity: 0.06, stroke: '#FFFFFF', strokeOpacity: 0.16 }).svg);
    x -= 10;
  }
  o.push(text(x - 6, 76, t.enginesLabel, { 'font-size': 14, 'font-weight': 700, fill: C.muted, 'text-anchor': 'end', 'letter-spacing': 1.5 }));

  const lane = (y, send) => {
    const color = send ? C.blue : C.green, soft = send ? C.blueSoft : C.greenSoft;
    const head = chip(L, y, send ? t.sendTag : t.replyTag, { size: 14, h: 30, pad: 14, spacing: 1.2, color: soft, fill: color, fillOpacity: 0.16 });
    o.push(head.svg);
    o.push(text(L + head.w + 14, y + 21, send ? t.sendNote : t.replyNote, { 'font-size': 18, fill: C.soft }));
    o.push(text(R, y + 21, send ? t.sendGuard : t.replyGuard, { 'font-size': 17, 'font-weight': 600, fill: send ? C.amber : C.greenSoft, 'text-anchor': 'end' }));

    const by = y + 46, bh = 96, bw = 496, rx = R - bw, mid = by + bh / 2;
    // your side: a filled chat bubble
    o.push(tag('rect', { x: L, y: by, width: bw, height: bh, rx: 20, fill: send ? 'url(#blue)' : 'url(#green)' }));
    o.push(text(L + 24, by + 35, send ? t.youType : t.youSee, { 'font-size': 15, 'font-weight': 600, fill: '#FFFFFF', 'fill-opacity': 0.8 }));
    o.push(text(L + 24, by + 73, send ? t.userText : t.userSees, { 'font-size': 26, 'font-weight': 700, fill: '#FFFFFF' }));
    // the model's side: an outlined panel
    o.push(tag('rect', { x: rx, y: by, width: bw, height: bh, rx: 20, fill: C.panel, stroke: color, 'stroke-opacity': 0.5, 'stroke-width': 1.5 }));
    o.push(text(rx + 24, by + 35, send ? t.modelReceives : t.modelWrote, { 'font-size': 15, 'font-weight': 600, fill: C.muted }));
    o.push(text(rx + 24, by + 73, send ? t.modelIn : t.modelOut, { 'font-size': 26, 'font-weight': 600, fill: C.text }));
    // connector between the two, pointing the way the text travels
    const x0 = L + bw + 12, x1 = rx - 12, cw = 88, cx = (x0 + x1) / 2;
    const stroke = { fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    o.push(tag('path', { d: 'M' + x0 + ' ' + mid + 'H' + (cx - cw / 2) + 'M' + (cx + cw / 2) + ' ' + mid + 'H' + x1, ...stroke }));
    o.push(tag('path', { d: send ? 'M' + (x1 - 8) + ' ' + (mid - 7) + 'L' + x1 + ' ' + mid + 'L' + (x1 - 8) + ' ' + (mid + 7) : 'M' + (x0 + 8) + ' ' + (mid - 7) + 'L' + x0 + ' ' + mid + 'L' + (x0 + 8) + ' ' + (mid + 7), ...stroke }));
    o.push(tag('rect', { x: cx - cw / 2, y: mid - 18, width: cw, height: 36, rx: 18, fill: C.bg0, stroke: color, 'stroke-opacity': 0.6, 'stroke-width': 1.5 }));
    o.push(text(cx, mid + 6, send ? '文 → A' : '文 ← A', { 'font-size': 17, 'font-weight': 700, fill: soft, 'text-anchor': 'middle' }));
  };

  lane(216, true);
  const pw = Math.round(textWidth(t.untouched, 17) + 64);
  o.push(tag('rect', { x: (W - pw) / 2, y: 380, width: pw, height: 40, rx: 20, fill: C.bg0, 'fill-opacity': 0.5, stroke: '#44527A', 'stroke-dasharray': '5 5' }));
  o.push(text(W / 2, 406, t.untouched, { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' }));
  lane(442, false);

  o.push('</svg>');
  return o.join('\n') + '\n';
}

// ── modes: one reply shown in the three display modes ──
function modes(t) {
  const W = 1280, H = 392, L = 64, gap = 24, cw = (W - L * 2 - gap * 2) / 3, cy = 80, ch = 264;
  const o = open(W, H, t, t.modesCaption, t.modesAlt);
  o.push(text(L, 54, t.modesCaption, { 'font-size': 20, 'font-weight': 600, fill: C.soft }));

  const line = (x, y, s, dim) => text(x, y, s, { 'font-size': 20, fill: dim ? C.muted : C.text });
  const [o1, o2] = t.original, [t1, t2] = t.translated;
  const bodies = [
    // translation only
    (x, y) => line(x, y + 96, t1) + line(x, y + 128, t2),
    // bilingual: each original sentence, then its translation in gray
    (x, y) => line(x, y + 96, o1) + line(x, y + 126, t1, true) + line(x, y + 172, o2) + line(x, y + 202, t2, true),
    // translation, a rule, then the original under its label
    (x, y) => line(x, y + 96, t1) + line(x, y + 126, t2)
      + tag('path', { d: 'M' + x + ' ' + (y + 148) + 'h' + (cw - 48), stroke: C.line, 'stroke-width': 1.5 })
      + text(x, y + 180, t.originalLabel, { 'font-size': 17, 'font-weight': 700, fill: C.text })
      + line(x, y + 210, o1) + line(x, y + 240, o2),
  ];
  const tint = [C.green, C.blue, C.blue], soft = [C.greenSoft, C.blueSoft, C.blueSoft];
  bodies.forEach((body, i) => {
    const x = L + i * (cw + gap);
    o.push(tag('rect', { x, y: cy, width: cw, height: ch, rx: 20, fill: C.panel, stroke: C.line }));
    o.push(chip(x + 24, cy + 22, t.modeNames[i], { size: 15, h: 32, pad: 14, color: soft[i], fill: tint[i], fillOpacity: 0.16 }).svg);
    o.push(body(x + 24, cy));
  });

  o.push('</svg>');
  return o.join('\n') + '\n';
}

for (const [code, t] of Object.entries(LANGS)) {
  const dir = join(HERE, code);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'hero.svg'), hero(t));
  writeFileSync(join(dir, 'modes.svg'), modes(t));
  console.log('wrote ' + join('assets/readme', code, '{hero,modes}.svg'));
}
