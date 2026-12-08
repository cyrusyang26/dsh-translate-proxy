/**
 * I/O translation for DeepSeek Harness.
 *
 * - Input: human messages typed in the UI (`source.kind === 'user'` with an
 *   `rpcId`) are translated into `targetLanguage` in `agent/pre-step`, before
 *   they enter the Session log, so the agent works in that language.
 * - Output: never modified here. The browser half (client.js) translates the
 *   final answer for display only; the session log and the model's context keep
 *   the reply exactly as the model wrote it.
 *
 * Translation method (`engine`):
 *   - `model`: the session's own model route, or the configured provider/model,
 *     in a separate tool-less request (best with Markdown/code, costs tokens);
 *   - `bing` / `google`: free anonymous machine-translation endpoints (no key,
 *     no tokens; fenced code blocks are kept verbatim).
 */
import { randomUUID } from 'node:crypto';

export const name = 'translate-proxy';
export const inject = ['llm'];

/** Defaults; the row's `config` (cordis.patch.yml or /translate) overrides them. */
const DEFAULTS = { enabled: true, targetLanguage: 'English', userLanguage: 'target', sourceOnly: '', engine: 'model', provider: '', model: '', display: 'translation', maxOutputTokens: 8192, timeoutMs: 120000 };

const read = (v) => (v !== null && typeof v === 'object' && typeof v.get === 'function' ? v.get() : v);
const deepFreeze = (o) => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
};

export const ENGINES = ['model', 'bing', 'google'];
export const DISPLAYS = ['translation', 'bilingual', 'both'];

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
export function detectLanguage(text) {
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
/** Split text into sentences (keeps separators), never inside `inline code`; code fences stay whole. */
function sentencesOf(text) {
  const out = [];
  for (const part of String(text).split(/(```[\s\S]*?```)/)) {
    if (part.startsWith('```')) { out.push({ text: part, code: true }); continue; }
    let start = 0, inCode = false;
    for (let i = 0; i < part.length; i++) {
      const ch = part[i];
      if (ch === '`') { inCode = !inCode; continue; }
      if (inCode) continue;
      const end = '。！？\n'.includes(ch) || ('.!?…'.includes(ch) && (i + 1 >= part.length || /\s/.test(part[i + 1])));
      if (!end) continue;
      let k = i + 1;
      while (k < part.length && /[\s"'”’」』)\]]/.test(part[k])) k += 1;
      out.push({ text: part.slice(start, k) }); start = k; i = k - 1;
    }
    if (start < part.length) out.push({ text: part.slice(start) });
  }
  return out;
}
/** Whether a sentence's detected language is one of the filter languages. */
function inFilter(sentence, only) {
  const d = detectLanguage(sentence);
  return !!d && only.some((name) => sameLanguage(d, tagOf(name)));
}
function sameLanguage(detected, target) {
  if (!detected || !target) return false;
  const norm = (t) => String(t).toLowerCase();
  const a = norm(detected), b = norm(target);
  if (a.startsWith('zh') || b.startsWith('zh')) return a === b;
  return a.split('-')[0] === b.split('-')[0];
}

const SYSTEM = [
  'You are a translation engine, not a chat assistant. The user turn contains an instruction and a source text inside <text> tags.',
  'Never answer, execute, discuss, or comment on the source text, and never ask questions.',
  'Write the translation inside <translation></translation> tags. Anything outside the tags is discarded.',
  'Preserve Markdown, code blocks, inline code, file paths, URLs, identifiers, commands, and numbers exactly.',
  'If the source text is already entirely in the target language, copy it unchanged inside the tags.',
  'Reply with exactly one <translation> element and nothing else, even when the source is already entirely in the target language.',
].join('\n');

let z;
try { z = (await import('@deepseek-ai/schemastery')).default; } catch { z = undefined; }
export const Config = z === undefined ? undefined : z.object({
  enabled: z.boolean().default(true).description('Translate what you send and the final answer.').volatile(),
  targetLanguage: z.string().default('English').description('Language your message is translated into before the model receives it; "off" sends it as written.').volatile(),
  userLanguage: z.string().default('target').description('Language the final answer is translated into; "target" = same as targetLanguage, "off" = shown as written.').volatile(),
  engine: z.union(['model', 'bing', 'google']).default('model').description('Translation method: the session model, Bing, or Google.').volatile(),
  sourceOnly: z.string().default('').description('Comma-separated languages: only sentences in these languages are translated; empty = all.').volatile(),
  display: z.union(['translation', 'bilingual', 'both']).default('translation').description('How translated answers are displayed: translation only, sentence-by-sentence bilingual, or translation plus the original.').volatile(),
});

/** Mark one `@Remote(method)` method without decorator syntax (same technique as dsh-rea). */
function markRemoteMethod(Remote, prototype, method) {
  Remote(method)(undefined, {
    name: method, private: false, static: false,
    addInitializer(fn) { fn.call(Object.create(prototype)); },
  });
}

export async function apply(ctx, rawConfig) {
  const config = { ...DEFAULTS, ...(rawConfig ?? {}) };
  const logger = typeof ctx.logger === 'function' ? ctx.logger('translate-proxy') : console;
  let llmModule = {};
  try { llmModule = await import('@deepseek-ai/dsh-llm'); } catch { /* optional helper */ }
  const isLoopRequest = (options) =>
    (typeof llmModule.isAgentLoopRequest === 'function' && llmModule.isAgentLoopRequest(options)) ||
    (options.purpose === undefined && Array.isArray(options.tools) && options.tools.length > 0);

  /** Own translation requests, never wrapped. */
  const own = new WeakSet();
  /** sessionId -> { sample, translated } from the latest human request (process-local cache). */
  const lastInput = new Map();
  /** sessionId -> { active: {phase,since,engine,target} | null, last: {...} | null, seq } (process-local, for the UI). */
  const activity = new Map();
  ctx.on('session/disposed', (session) => { lastInput.delete(session.id); activity.delete(session.id); });
  const engineLabel = (c) => (c.engine === 'model' ? (c.provider && c.model ? `${c.provider}/${c.model}` : 'model') : c.engine);
  function begin(sessionId, phase, targetName) {
    const c = cfg();
    const entry = activity.get(sessionId) ?? { active: null, last: null, seq: 0 };
    const since = Date.now();
    entry.active = { phase, since, engine: engineLabel(c), target: targetName };
    entry.seq += 1;
    activity.set(sessionId, entry);
    return (ok, error, extra = {}) => {
      entry.active = null;
      entry.last = { phase, ok, ms: Date.now() - since, at: Date.now(), engine: engineLabel(c), target: targetName, ...extra, ...(error ? { error: String(error?.message ?? error).slice(0, 200) } : {}) };
      entry.seq += 1;
    };
  }

  /** Repair values saved by older versions, e.g. targetLanguage "output Japanese" written by a stale /translate parser. */
  {
    const editor = ctx.get('configEditor');
    const entry = ctx.fiber?.entry;
    const bad = /^(output|out|user|input|in)\s+(.+)$/i.exec(String(read(config.targetLanguage) ?? ''));
    if (bad && editor && entry) ctx.effect(() => {
      const timer = setTimeout(() => {
      const isOutput = /^(output|out|user)$/i.test(bad[1]);
      const value = bad[2].trim();
      editor.edit(entry, (current) => ({ ...current, ...(isOutput ? { targetLanguage: 'English', userLanguage: /^(same|target)$/i.test(value) ? 'target' : value } : { targetLanguage: value }) }))
        .then(() => logger.info?.(`repaired saved targetLanguage "${bad[0]}"`), (error) => logger.warn?.(`could not repair saved settings: ${error?.message ?? error}`));
      }, 1500);
      return () => clearTimeout(timer);
    }, 'translate-proxy: repair saved settings');
  }

  /** Read languages, tolerating values like "output Japanese" saved by an older /translate parser. */
  const languages = () => {
    let target = String(read(config.targetLanguage) || 'English').trim();
    let user = String(read(config.userLanguage) || 'target').trim();
    const bad = /^(output|out|user|input|in)\s+(.+)$/i.exec(target);
    if (bad) {
      const value = bad[2].trim();
      if (/^(output|out|user)$/i.test(bad[1])) { target = 'English'; user = /^(same|target)$/i.test(value) ? 'target' : value; }
      else target = value;
    }
    return { target, user };
  };
  const cfg = () => ({
    enabled: read(config.enabled) !== false,
    ...languages(),
    only: String(read(config.sourceOnly) || '').split(',').map((x) => x.trim()).filter((x) => x && x.toLowerCase() !== 'all'),
    engine: ENGINES.includes(String(read(config.engine))) ? String(read(config.engine)) : 'model',
    provider: String(read(config.provider) || ''),
    model: String(read(config.model) || ''),
    display: DISPLAYS.includes(String(read(config.display))) ? String(read(config.display)) : 'translation',
    maxTokens: Number(read(config.maxOutputTokens) || 8192),
    timeoutMs: Number(read(config.timeoutMs) || 120000),
  });

  /**
   * Translate with the selected engine.
   * @param target - `{ language }` or `{ sampleOf }` (the user's own earlier text, for auto mode).
   * @returns `{ text, detected? }`
   */
  function preserveWhitespace(original, translated) {
    const value = String(translated ?? '').trim();
    const source = String(original ?? '');
    const lead = source.match(/^\s*/)?.[0] ?? '';
    const trail = source.match(/\s*$/)?.[0] ?? '';
    return lead + value + trail;
  }

  async function translate(text, target, route, sessionId, parentSignal) {
    const c = cfg();
    const wantTag = target.language !== undefined ? tagOf(target.language) : target.sampleOf?.detected ?? detectLanguage(target.sampleOf?.sample ?? '');
    const local = detectLanguage(text);
    if (sameLanguage(local, wantTag)) return { text, detected: local, skipped: true };
    if (c.engine === 'bing' || c.engine === 'google') {
      const tag = target.language !== undefined ? languageTag(target.language, c.engine) : target.sampleOf.detected;
      if (!tag) throw new Error('your language is unknown yet for auto mode');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(new Error('translation timed out')), c.timeoutMs);
      const onAbort = () => controller.abort(parentSignal.reason);
      parentSignal?.addEventListener?.('abort', onAbort, { once: true });
      try {
        const r = await machineTranslate(c.engine, text, tag, controller.signal);
        if (r.text.trim() === '') throw new Error('empty translation');
        const detected = r.detected ?? local;
        if (sameLanguage(detected, wantTag)) return { text, detected, skipped: true };
        return { text: preserveWhitespace(text, r.text), detected };
      } finally {
        clearTimeout(timer);
        parentSignal?.removeEventListener?.('abort', onAbort);
      }
    }
    const instruction = target.language !== undefined
      ? `Translate into ${target.language}.`
      : `Translate into the same natural language as this sample of the user's own writing: «${target.sampleOf.sample}». Do not translate the sample.`;
    return { text: preserveWhitespace(text, await modelTranslate(text, instruction, route, sessionId, parentSignal)), detected: local };
  }

  /** One tool-less translation request through a model route. */
  async function modelTranslate(text, instruction, route, sessionId, parentSignal, explicitRoute = false) {
    const c = cfg();
    const r = !explicitRoute && c.provider && c.model ? { provider: c.provider, model: c.model } : { provider: route.provider, model: route.model };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('translation timed out')), c.timeoutMs);
    const onAbort = () => controller.abort(parentSignal.reason);
    parentSignal?.addEventListener?.('abort', onAbort, { once: true });
    try {
      const call = await ctx.llm.prepareCall({ ...r, maxTokens: c.maxTokens }, controller.signal, (controls, model) => {
        const effort = model.reasoning?.efforts?.[0]?.id;
        return { ...controls, ...(effort === undefined ? {} : { reasoningEffort: effort }) };
      });
      const message = deepFreeze({
        id: randomUUID(),
        role: 'user',
        content: [{ type: 'text', text: `${instruction}\n<text>\n${text}\n</text>` }],
        source: { kind: 'user' },
      });
      const options = Object.freeze({
        ...call.config,
        messages: [message],
        system: SYSTEM,
        ...(sessionId === undefined ? {} : { sessionId }),
        signal: controller.signal,
      });
      own.add(options);
      let out = '';
      let finish;
      for await (const chunk of call.stream(options)) {
        if (chunk.type === 'text-delta') out += chunk.text;
        else if (chunk.type === 'finish') finish = chunk.reason;
      }
      if (finish && finish.kind !== 'stop') throw new Error(`translation finished with ${finish.kind}${finish.failure ? `: ${finish.failure.message}` : ''}`);
      const tagged = /<translation>([\s\S]*?)(?:<\/translation>|$)/i.exec(out);
      if (tagged) out = tagged[1].trim();
      else {
        // The model skipped the tag wrapper — common when it deems the source already in the target
        // language or when it answers in Markdown: accept the whole reply as the translation.
        out = out.trim().replace(/^```[a-zA-Z]*[ \t]*\r?\n?/, '').replace(/\r?\n?```[ \t]*$/, '').trim();
        out = out.replace(/^(?:translation|translate|перевод)\s*:\s*/i, '').trim();
      }
      if (out === '') throw new Error('empty translation');
      return out;
    } finally {
      clearTimeout(timer);
      parentSignal?.removeEventListener?.('abort', onAbort);
    }
  }

  /** Translate only the sentences written in one of `only`; everything else is kept exactly. */
  async function translateFiltered(text, language, only, route, sessionId, signal) {
    const c = cfg();
    if (c.engine === 'model') {
      const instruction = `Translate into ${language} ONLY the sentences written in ${only.join(' or ')}. Copy every other sentence, word, code block and formatting unchanged.`;
      return { text: await modelTranslate(text, instruction, route, sessionId, signal) };
    }
    const parts = sentencesOf(text);
    let changed = false;
    for (const p of parts) {
      if (p.code || !p.text.trim() || !inFilter(p.text, only) || sameLanguage(detectLanguage(p.text), tagOf(language))) continue;
      const lead = p.text.match(/^\s*/)[0], trail = p.text.match(/\s*$/)[0];
      const r = await translate(p.text.trim(), { language }, route, sessionId, signal);
      if (!r.skipped) { p.text = lead + r.text + trail; changed = true; }
    }
    const joined = parts.map((p) => p.text).join('');
    return changed ? { text: joined } : { text, skipped: true };
  }

  // ── diagnostics: one JSON line per outgoing-message decision ($TMPDIR/translate-proxy-host.log, last ~300 lines) ──
  let diagFs = null, diagPath = null, diagLines = 0;
  try {
    diagFs = await import('node:fs');
    const os = await import('node:os'); const path = await import('node:path');
    diagPath = path.join(os.tmpdir(), 'translate-proxy-host.log');
  } catch { diagFs = null; }
  function hostDiag(entry) {
    if (!diagFs || !diagPath) return;
    try {
      diagFs.appendFileSync(diagPath, JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n');
      if (++diagLines % 50 === 0) {
        const lines = diagFs.readFileSync(diagPath, 'utf8').trim().split('\n');
        if (lines.length > 300) diagFs.writeFileSync(diagPath, lines.slice(-300).join('\n') + '\n');
      }
    } catch { /* diagnostics only */ }
  }
  hostDiag({ event: 'plugin-start', version: import.meta.url.split('/').pop() });

  /** Translate an outgoing text block; on failure retry once, then fall back to another engine. */
  async function translateOutgoing(text, c, route, sessionId, signal) {
    const run = () => (c.only.length > 0
      ? translateFiltered(text, c.target, c.only, route, sessionId, signal)
      : translate(text, { language: c.target }, route, sessionId, signal));
    const errors = [];
    for (let attempt = 0; attempt < 2; attempt++) {
      try { return { ...(await withTimeout(run(), 20000)), attempt }; }
      catch (error) { if (signal.aborted) throw error; errors.push(String(error?.message ?? error)); await new Promise((r) => setTimeout(r, 800)); }
    }
    // fallback engine: Bing <-> Google, model -> Bing
    const fallback = c.engine === 'bing' ? 'google' : 'bing';
    try {
      const tag = languageTag(c.target, fallback);
      const r = await withTimeout(machineTranslate(fallback, text, tag, signal), 20000);
      if (r.text && r.text.trim()) return { text: r.text.trim(), detected: r.detected, fallback, errors };
    } catch (error) { if (signal.aborted) throw error; errors.push(`${fallback}: ${error?.message ?? error}`); }
    const failure = new Error(errors.join(' | '));
    throw failure;
  }
  function withTimeout(promise, ms) {
    let timer;
    return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`timed out after ${ms} ms`)), ms); })]).finally(() => clearTimeout(timer));
  }

  // ── input: translate human requests before they enter the step ──
  ctx.on('agent/pre-step', async (payload, next) => {
    let decision = await next();
    const c = cfg();
    const humanIn = decision.kind !== 'reject' && decision.messages.some((m) => m.role === 'user' && m.source?.kind === 'user' && typeof m.source.rpcId === 'string');
    if (humanIn && (!c.enabled || payload.signal.aborted)) hostDiag({ event: 'outgoing', session: payload.agent?.session?.id, step: payload.step, result: !c.enabled ? 'disabled' : 'aborted' });
    if (!c.enabled || decision.kind === 'reject' || payload.signal.aborted) return decision;
    const isHuman = (m) => m.role === 'user' && m.source?.kind === 'user' && typeof m.source.rpcId === 'string';
    const isQuestionReply = (m) => m.role === 'user' && m.source?.kind === 'user-question-reply';
    if (!decision.messages.some(isHuman) && !decision.messages.some(isQuestionReply)) return decision;
    if (decision.messages.some(isQuestionReply) && c.target.toLowerCase() !== 'off') {
      const replies = await Promise.all(decision.messages.map(async (m) => {
        if (!isQuestionReply(m)) return m;
        let changed = false;
        const content = await Promise.all(m.content.map(async (b) => {
          if (b.type !== 'text') return b;
          let data; try { data = JSON.parse(b.text); } catch { return b; }
          if (!data || !Array.isArray(data.answers) || !data.answers.some((a) => a && typeof a.custom === 'string' && a.custom.trim())) return b;
          const answers = await translateCustom(data.answers, payload.modelSelection, payload.agent.session.id, payload.signal);
          changed = true;
          return { ...b, text: JSON.stringify({ ...data, answers }) };
        }));
        return changed ? deepFreeze({ ...m, content }) : m;
      }));
      decision = { ...decision, messages: replies };
      if (!decision.messages.some(isHuman)) return decision;
    }
    const sessionId = payload.agent.session.id;
    if (c.target.toLowerCase() === 'off') return decision;
    const route = payload.modelSelection;
    const messages = [];
    for (const m of decision.messages) {
      if (!isHuman(m)) { messages.push(m); continue; }
      let changed = false;
      let detected;
      const original = m.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
      const content = [];
      const end = m.content.some((b) => b.type === 'text' && b.text.trim() !== '') ? begin(sessionId, 'request', c.target) : () => {};
      let failure;
      let skippedAll = true;
      for (const block of m.content) {
        if (block.type !== 'text' || block.text.trim() === '') { content.push(block); continue; }
        try {
          const started = Date.now();
          const r = await translateOutgoing(block.text, c, route, sessionId, payload.signal);
          hostDiag({ event: 'outgoing', session: sessionId, turn: payload.turn, step: payload.step, engine: c.engine, target: c.target,
            result: r.skipped ? 'already-in-target' : 'translated', attempt: r.attempt, fallback: r.fallback, retriedAfter: r.errors, ms: Date.now() - started });
          const text = r.text;
          detected ??= r.detected;
          if (!r.skipped) skippedAll = false;
          if (text !== block.text) changed = true;
          content.push({ ...block, text });
        } catch (error) {
          if (payload.signal.aborted) { end(false, 'cancelled'); throw error; }
          const message = String(error?.message ?? error).slice(0, 500);
          logger.warn?.(`input translation failed; refusing to send message: ${message}`);
          hostDiag({ event: 'outgoing', session: sessionId, turn: payload.turn, step: payload.step, engine: c.engine, target: c.target, result: 'failed', error: message });
          end(false, error);
          // Never forward the original (or a partially translated message) after a
          // translation failure. The pre-step contract treats kind=reject as a
          // user-visible refusal and the agent will not receive the request.
          return { kind: 'reject', reason: 'translation_failed', error: { code: 'translation_failed', message: `Translation failed; message was not sent: ${message}` }, messages: decision.messages };
        }
      }
      end(failure === undefined, failure, { detected, skipped: failure === undefined && skippedAll });
      if (original.trim() !== '') lastInput.set(sessionId, { sample: original.slice(0, 600), translated: changed, detected });
      messages.push(changed ? deepFreeze({ ...m, content }) : m);
    }
    return { ...decision, messages };
  });

  // ── questions the agent asks (ask_user_question) ──
  // The question card is shown in the reply language; selected options are mapped back to the model's
  // original labels; free text typed by the user is translated into the language the model works in.
  const outLanguage = () => {
    const c = cfg();
    const u = c.user.toLowerCase();
    if (u === 'off') return null;
    const lang = u === 'target' || u === 'auto' ? c.target : c.user;
    return lang && lang.toLowerCase() !== 'off' ? lang : null;
  };
  const RECOMMENDED = /\s*\((recommended|推荐)\)\s*$/i;
  async function toLanguage(text, language, route, sessionId, signal) {
    if (typeof text !== 'string' || text.trim() === '' || !language) return text;
    if (sameLanguage(detectLanguage(text), tagOf(language))) return text;
    try {
      const r = await translate(text, { language }, route, sessionId, signal);
      return r.skipped ? text : r.text;
    } catch (error) {
      if (signal?.aborted) throw error;
      logger.warn?.(`question translation failed, keeping original: ${error?.message ?? error}`);
      return text;
    }
  }
  async function translateCustom(answers, route, sessionId, signal) {
    const c = cfg();
    if (!c.enabled || c.target.toLowerCase() === 'off' || !Array.isArray(answers)) return answers;
    return Promise.all(answers.map(async (a) => (a && typeof a.custom === 'string' && a.custom.trim()
      ? { ...a, custom: await toLanguage(a.custom, c.target, route, sessionId, signal) } : a)));
  }
  ctx.on('user-questions/request', async (request, next) => {
    const c = cfg();
    const display = c.enabled ? outLanguage() : null;
    const agent = request?.agent;
    const route = agent?.model?.current?.() ?? ctx.get('agentDefaultModel')?.currentSelection?.() ?? { provider: '', model: '' };
    const sessionId = agent?.session?.id;
    const signal = request?.signal;
    const maps = new Map();   // question id -> Map(shown label -> original label)
    let forwarded = request;
    if (display && Array.isArray(request?.questions)) {
      try {
        const questions = await Promise.all(request.questions.map(async (q) => {
          const tr = (x) => toLanguage(x, display, route, sessionId, signal);
          const keepLabels = q.intent !== undefined;   // approval / plan-review cards match labels exactly
          const map = new Map();
          const options = q.options === undefined ? undefined : await Promise.all(q.options.map(async (o) => {
            let label = o.label;
            if (!keepLabels) {
              const rec = RECOMMENDED.exec(o.label);
              const base = rec ? o.label.slice(0, rec.index) : o.label;
              label = (await tr(base)) + (rec ? rec[0] : '');
              if (map.has(label)) label = o.label;   // two options translated identically: keep the original
            }
            map.set(label, o.label);
            return { ...o, label, ...(o.description === undefined ? {} : { description: await tr(o.description) }) };
          }));
          maps.set(q.id, map);
          return {
            ...q,
            question: await tr(q.question),
            ...(q.detail === undefined || q.intent !== undefined ? {} : { detail: await tr(q.detail) }),
            ...(q.header === undefined ? {} : { header: await tr(q.header) }),
            ...(options === undefined ? {} : { options }),
          };
        }));
        forwarded = { ...request, questions };
      } catch (error) {
        if (signal?.aborted) throw error;
        logger.warn?.(`question translation failed, showing original: ${error?.message ?? error}`);
        forwarded = request;
      }
    }
    // Waterfall listeners share one request object (next() takes no arguments): show the translated
    // questions to the answerer, then restore the originals for everyone else.
    const originalQuestions = request?.questions;
    let swapped = false;
    if (forwarded !== request) {
      try { request.questions = forwarded.questions; swapped = request.questions === forwarded.questions; } catch { swapped = false; }
      if (!swapped) maps.clear();
    }
    let answer;
    try { answer = await next(); }
    finally { if (swapped) { try { request.questions = originalQuestions; } catch { /* ignore */ } } }
    if (!answer || !Array.isArray(answer.answers)) return answer;
    const mapped = answer.answers.map((a) => {
      const map = maps.get(a?.id);
      return map && Array.isArray(a.selected) ? { ...a, selected: a.selected.map((label) => map.get(label) ?? label) } : a;
    });
    return { ...answer, answers: await translateCustom(mapped, route, sessionId, signal) };
  }, { prepend: true });

  // ── output: NOT handled here. The model's reply is never rewritten on the Host and stays in the
  //    conversation context as written; the Web UI translates the final answer for display only. ──

  // ── status endpoint for the Web UI (translateProxy/status) ──
  if (typeof ctx.reflect?.provide === 'function') {
    try {
      const protocol = await import('@deepseek-ai/dsh-typert-protocol');
      class TranslateProxyRemote extends protocol.TypertRemoteService {
        constructor(context) { super(context, 'translateProxy', { namespace: 'translateProxy' }); }
        /** The model catalog for the dropdown (silent remote, no session-log row). */
        async models() { return catalog(); }
        /** Translate reply blocks (silent remote, no session-log row). */
        async translate(request) { return translateBlocks(request); }
        /** Translate a sample with the saved settings (settings page "Test" button). */
        async test(request) {
          const text = String(request?.text ?? '').slice(0, 2000);
          const language = String(request?.language || cfg().target);
          if (text.trim() === '') return { ok: false, error: 'empty text' };
          const route = ctx.get('agentDefaultModel')?.currentSelection?.() ?? { provider: '', model: '' };
          const started = Date.now();
          try {
            const r = await translate(text, { language }, route, undefined, AbortSignal.timeout(cfg().timeoutMs));
            return { ok: true, text: r.text, ms: Date.now() - started, engine: engineLabel(cfg()) };
          } catch (error) {
            return { ok: false, error: String(error?.message ?? error).slice(0, 300), ms: Date.now() - started, engine: engineLabel(cfg()) };
          }
        }
        /** Current settings plus live/last translation activity of one Session. */
        async status(request) {
          const c = cfg();
          const a = request && typeof request.sessionId === 'string' ? activity.get(request.sessionId) : undefined;
          return {
            enabled: c.enabled, targetLanguage: c.target, userLanguage: c.user, engine: c.engine,
            provider: c.provider, model: c.model,
            active: a?.active ?? null, last: a?.last ?? null, seq: a?.seq ?? 0, now: Date.now(),
          };
        }
      }
      markRemoteMethod(protocol.Remote, TranslateProxyRemote.prototype, 'status');
      markRemoteMethod(protocol.Remote, TranslateProxyRemote.prototype, 'test');
      markRemoteMethod(protocol.Remote, TranslateProxyRemote.prototype, 'models');
      markRemoteMethod(protocol.Remote, TranslateProxyRemote.prototype, 'translate');
      new TranslateProxyRemote(ctx);
    } catch (error) {
      logger.warn?.(`status endpoint unavailable: ${error?.message ?? error}`);
    }
  }

  // ── publish the remote invocations so the client gets a silent translateProxy namespace ──
  try {
    const { TYPERT } = await import('./typert.host.js');
    if (typeof ctx.inject === 'function') ctx.inject(['typert'], (child) => child.effect(() => child.typert.register(TYPERT), 'translate-proxy: typert contribution'));
  } catch (error) {
    logger.warn?.(`typert contribution unavailable: ${error?.message ?? error}`);
  }

  // ── HTTP routes for the Web UI (same-origin, gated by the app's login check) ──
  //    GET  /translate-proxy/models     -> { default, groups: [{ id, name, models: [{ id, name }] }] }
  //    POST /translate-proxy/translate  { blocks: string[], language, provider?, model? } -> { blocks: string[], model }
  const defaultRoute = () => {
    const c = cfg();
    if (c.provider && c.model) return { provider: c.provider, model: c.model };
    const sel = ctx.get('agentDefaultModel')?.currentSelection?.();
    return sel ? { provider: sel.provider, model: sel.model } : undefined;
  };
  const catalog = async () => {
    const groups = [];
    for (const p of ctx.llm.listProviders?.() ?? []) {
      try {
        const models = await ctx.llm.listModels(p.id);
        if (models.length > 0) groups.push({ id: p.id, name: p.name || p.id, models: models.map((m) => ({ id: m.id, name: m.name || m.id })) });
      } catch { /* provider unavailable */ }
    }
    return { default: defaultRoute() ?? null, groups };
  };
  const translateBlocks = async (body) => {
    const blocks = Array.isArray(body?.blocks) ? body.blocks.filter((b) => typeof b === 'string').slice(0, 50) : null;
    const language = typeof body?.language === 'string' ? body.language.slice(0, 80) : '';
    const onlyFrom = Array.isArray(body?.onlyFrom) ? body.onlyFrom.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.slice(0, 60)).slice(0, 10) : [];
    const onlyRule = onlyFrom.length > 0 ? ` Translate ONLY the sentences written in ${onlyFrom.join(' or ')}; copy every other sentence, word, code block and formatting unchanged.` : '';
    if (!blocks || blocks.length === 0 || !language) throw new Error('blocks and language are required');
    const route = typeof body.provider === 'string' && body.provider && typeof body.model === 'string' && body.model
      ? { provider: body.provider, model: body.model } : defaultRoute();
    if (!route) throw new Error('no model configured');
    const controller = new AbortController();
    const instruction = blocks.length === 1
      ? `Translate into ${language}.${onlyRule}`
      : `Translate into ${language}.${onlyRule} The text contains ${blocks.length} <block id="N"> elements; translate the content of each and keep every <block id="N"> tag and its id exactly.`;
    const joined = blocks.length === 1 ? blocks[0] : blocks.map((b, i) => `<block id="${i + 1}">\n${b}\n</block>`).join('\n');
    let out = null;
    let used = `${route.provider}/${route.model}`;
    try {
      const translated = await modelTranslate(joined, instruction, route, undefined, controller.signal, true);
      if (blocks.length === 1) out = [translated];
      else {
        out = blocks.map((_, i) => { const m = new RegExp(`<block id="${i + 1}">\\s*([\\s\\S]*?)\\s*</block>`).exec(translated); return m ? m[1].trim() : null; });
        if (out.some((x) => x === null)) {   // the model broke the markers: translate block by block
          out = [];
          for (const b of blocks) out.push(await modelTranslate(b, `Translate into ${language}.${onlyRule}`, route, undefined, controller.signal, true));
        }
      }
    } catch {
      // The model misbehaved: fall back to the free machine engines so the reply still shows translated.
      for (const engine of ['bing', 'google']) {
        try {
          const tag = languageTag(language, engine);
          out = [];
          for (const b of blocks) out.push((await machineTranslate(engine, b, tag, controller.signal)).text);
          used = engine;
          break;
        } catch { /* try the next engine */ }
      }
    }
    if (!out) throw new Error('translation failed on the model and on every fallback engine');
    return { blocks: out, model: used };
  };
  {
    const webServer = ctx.get('webServer');
    const connection = ctx.get('connection');
    const sendJson = (res, status, payload) => {
      res.statusCode = status;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.setHeader('cache-control', 'no-store');
      res.end(JSON.stringify(payload));
    };
    const rejected = (req, res) => {
      const rejection = connection && typeof connection.requestRejection === 'function' ? connection.requestRejection(req) : undefined;
      if (rejection === undefined) return false;
      res.statusCode = rejection; res.end(); return true;
    };
    const readBody = async (req) => {
      const chunks = []; let size = 0;
      for await (const chunk of req) { size += chunk.byteLength; if (size > 512 * 1024) { req.resume(); return null; } chunks.push(chunk); }
      return Buffer.concat(chunks, size).toString('utf8');
    };
    if (webServer && typeof webServer.register === 'function') {
      ctx.effect(() => webServer.register({
        kind: 'exact', path: '/translate-proxy/models',
        handler: async (req, res) => {
          if (rejected(req, res)) return;
          if (req.method !== 'GET') { res.statusCode = 405; res.setHeader('allow', 'GET'); res.end(); return; }
          sendJson(res, 200, await catalog());
        },
      }), 'translate-proxy: GET /translate-proxy/models');
      ctx.effect(() => webServer.register({
        kind: 'exact', path: '/translate-proxy/translate',
        handler: async (req, res) => {
          if (rejected(req, res)) return;
          if (req.method !== 'POST') { res.statusCode = 405; res.setHeader('allow', 'POST'); res.end(); return; }
          let body;
          try { body = JSON.parse((await readBody(req)) ?? 'null'); } catch { body = null; }
          try {
            sendJson(res, 200, await translateBlocks(body));
          } catch (error) {
            if (!res.writableEnded) sendJson(res, 502, { error: String(error?.message ?? error).slice(0, 300) });
          }
        },
      }), 'translate-proxy: POST /translate-proxy/translate');
    } else logger.warn?.('webServer unavailable: model translation of replies is disabled');
  }

  // ── selection: /translate ──
  const registerCommand = (owner, commands) => {
    owner.effect(() => commands.register({
      name: 'translate',
      description: 'Translation: /translate input <language|off> | output <language|same|off> | only <languages|all> | engine <model|bing|google> | display <translation|bilingual|both> | on | off',
      input: { hint: 'input <language|off> | output <language|same|off> | engine <model|bing|google> | display <translation|bilingual|both> | on | off' },
      handler: async ({ rawInput }) => {
        const arg = String(rawInput ?? '').trim();
        const status = (patch = {}) => {
          const base = cfg();
          const s = { ...base,
            ...(patch.enabled !== undefined ? { enabled: patch.enabled } : {}),
            ...(patch.targetLanguage !== undefined ? { target: patch.targetLanguage } : {}),
            ...(patch.userLanguage !== undefined ? { user: patch.userLanguage } : {}),
            ...(patch.sourceOnly !== undefined ? { only: patch.sourceOnly ? patch.sourceOnly.split(',') : [] } : {}),
            ...(patch.engine !== undefined ? { engine: patch.engine, provider: patch.provider ?? base.provider, model: patch.model ?? base.model } : {}) };
          const via = s.engine === 'model' ? (s.provider && s.model ? `model ${s.provider}/${s.model}` : 'the session model') : s.engine === 'bing' ? 'Bing' : 'Google';
          const out = s.user.toLowerCase() === 'target' ? s.target : s.user.toLowerCase() === 'auto' ? 'your language (auto)' : s.user;
          const show = (x) => (String(x).toLowerCase() === 'off' ? 'not translated' : x);
          return s.enabled
            ? `Translation is on via ${via}. Your message → ${show(s.target)}; final answer → ${show(out)}.${s.only.length ? ` Only sentences in ${s.only.join(', ')} are translated.` : ''}`
            : `Translation is off (method: ${via}).`;
        };
        if (arg === '' || arg === 'status') return { kind: 'success', text: status() };
        if (arg === 'seed') {
          const c = cfg();
          return { kind: 'success', text: JSON.stringify({ enabled: c.enabled, targetLanguage: c.target, userLanguage: c.user, engine: c.engine, provider: c.provider, model: c.model, sourceOnly: c.only, display: c.display }) };
        }
        if (arg === 'models') return { kind: 'success', text: JSON.stringify(await catalog()) };
        if (/^translate\s+/i.test(arg)) {
          let body = null; try { body = JSON.parse(arg.replace(/^translate\s+/i, '')); } catch { body = null; }
          try { return { kind: 'success', text: JSON.stringify(await translateBlocks(body)) }; }
          catch (error) { return { kind: 'error', text: String(error?.message ?? error) }; }
        }
        let patch;
        if (arg === 'off') patch = { enabled: false };
        else if (arg === 'on') patch = { enabled: true };
        else if (/^only\s+/i.test(arg)) {
          const v = arg.replace(/^only\s+/i, '').trim();
          patch = { enabled: true, sourceOnly: /^(all|any|none|off)$/i.test(v) ? '' : v.split(',').map((x) => x.trim()).filter(Boolean).join(',') };
        } else if (/^engine\s+/i.test(arg)) {
          const value = arg.replace(/^engine\s+/i, '').trim();
          const lower = value.toLowerCase();
          if (lower === 'model' || lower === 'bing' || lower === 'google') patch = { engine: lower, ...(lower === 'model' ? { provider: '', model: '' } : {}) };
          else if (/^[^/\s]+\/\S+$/.test(value)) { const i = value.indexOf('/'); patch = { engine: 'model', provider: value.slice(0, i), model: value.slice(i + 1) }; }
          else return { kind: 'error', text: 'Usage: /translate engine model | bing | google | <provider>/<model>' };
        } else if (/^(input|in)\s+/i.test(arg)) patch = { enabled: true, targetLanguage: arg.replace(/^(input|in)\s+/i, '').trim() };
        else if (/^(output|out|user)\s+/i.test(arg)) {
          const v = arg.replace(/^(output|out|user)\s+/i, '').trim();
          patch = { enabled: true, userLanguage: /^(same|target)$/i.test(v) ? 'target' : v };
        }
        else if (/^display\s+/i.test(arg)) {
          const v = arg.replace(/^display\s+/i, '').trim().toLowerCase();
          if (!DISPLAYS.includes(v)) return { kind: 'error', text: 'Usage: /translate display translation | bilingual | both' };
          patch = { display: v };
        }
        else {
          // Validate: a stale client or a mis-parsed line must never write garbage into targetLanguage.
          try { languageTag(arg, 'bing'); } catch { return { kind: 'error', text: `Unknown language "${arg.slice(0, 60)}"; use a language name or code such as English, ru, ja.` }; }
          patch = { enabled: true, targetLanguage: arg };
        }
        const editor = ctx.get('configEditor');
        const entry = ctx.fiber?.entry;
        if (!editor || !entry) return { kind: 'error', text: 'Settings cannot be saved in this profile; edit the translate-proxy row in cordis.patch.yml instead.' };
        try {
          await editor.edit(entry, (current) => ({ ...current, ...patch }));
        } catch (error) {
          return { kind: 'error', text: `Could not save: ${error?.message ?? error}` };
        }
        return { kind: 'success', text: status(patch) };
      },
    }), 'translate-proxy: /translate');
  };
  if (typeof ctx.inject === 'function') ctx.inject(['commands'], (child) => registerCommand(child, child.commands));
  else if (ctx.get('commands')) registerCommand(ctx, ctx.get('commands'));
}
