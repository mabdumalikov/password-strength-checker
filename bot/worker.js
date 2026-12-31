// Telegram bot for the password checker. Runs on Cloudflare Workers (free plan).
// It asks for a language, then sends a button that opens the app in that language.
// Needs one secret: BOT_TOKEN. After deploying, open /setup once to connect the bot.
// Nothing people write is stored or logged. For user counts it keeps a scrambled ID,
// the language, and the first and last day of use: no names, usernames or messages.
// When someone new joins, the owner gets a Telegram message with their name and username.
// Fingerprint of a one-time code. Whoever opens t.me/<bot>?start=<code> first becomes the owner.
const CLAIM = '3563ad5e93569d1f0f252e58b81f94f30872fe9ae1a0dcda2ae490d29a477838';
const APP = 'https://mabdumalikov.github.io/password-strength-checker/';
const CHOOSE = '🌐 Choose your language\nTilni tanlang\nВыберите язык';
const NAMES = {uz: '🇺🇿 O‘zbekcha', ru: '🇷🇺 Русский', en: '🇬🇧 English'};
const T = {
  en: {hello: '🔐 Check how strong your password is.\n\nIt’s private: your password never leaves your phone.', open: 'Check password', change: '🌐 Change language',
    warn: '⚠️ Please don’t send passwords here. I deleted your message. Use the button instead:', about: '🔐 Check how strong your password is. Free and private.', start: 'Open the password checker', lang: 'Change language'},
  uz: {hello: '🔐 Parolingiz qanchalik kuchli ekanini tekshiring.\n\nBu xavfsiz: parolingiz telefoningizdan chiqmaydi.', open: 'Parolni tekshirish', change: '🌐 Tilni o‘zgartirish',
    warn: '⚠️ Parolni bu yerga yozmang. Xabaringizni o‘chirdim. Quyidagi tugmadan foydalaning:', about: '🔐 Parolingiz qanchalik kuchli ekanini tekshiring. Bepul va xavfsiz.', start: 'Parolni tekshirish', lang: 'Tilni o‘zgartirish'},
  ru: {hello: '🔐 Проверьте, насколько надёжен ваш пароль.\n\nЭто безопасно: пароль не покидает ваш телефон.', open: 'Проверить пароль', change: '🌐 Сменить язык',
    warn: '⚠️ Не отправляйте пароли сюда. Я удалил ваше сообщение. Нажмите кнопку ниже:', about: '🔐 Проверьте, насколько надёжен ваш пароль. Бесплатно и безопасно.', start: 'Проверить пароль', lang: 'Сменить язык'}
};
// The "What can this bot do?" box, shown before someone presses Start. The profile page shows T[lang].about.
const INTRO = {
  en: '🔐 Is your password easy to guess? Find out in seconds and get stronger ideas you can remember. Free, in 3 languages.',
  uz: '🔐 Parolingizni topish osonmi? Bir necha soniyada bilib oling va eslab qolish oson, kuchliroq variantlarni oling. Bepul, 3 tilda.',
  ru: '🔐 Легко ли угадать ваш пароль? Узнайте за несколько секунд и получите более надёжные варианты, которые легко запомнить. Бесплатно, на 3 языках.'
};

const link = lang => ({url: `${APP}?lang=${lang}`});
const openKeys = lang => ({inline_keyboard: [[{text: `🔐 ${T[lang].open}`, web_app: link(lang)}], [{text: T[lang].change, callback_data: 'choose'}]]});
const chooseKeys = {inline_keyboard: Object.entries(NAMES).map(([code, text]) => [{text, callback_data: `lang:${code}`}])};

async function api(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)});
  return r.json();
}
async function sha(text) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const secret = env => sha(`webhook:${env.BOT_TOKEN}`); // proves that a request really comes from Telegram
// Can't be turned back into a Telegram account without the bot's token.
const scramble = (env, id) => sha(`user:${env.BOT_TOKEN}:${id}`);

const day = (ago = 0) => new Date(Date.now() + 5 * 36e5 - ago * 864e5).toISOString().slice(0, 10); // Tashkent date
async function count(env, id, lang, from) {
  try {
    const me = await scramble(env, id);
    const added = await env.DB.prepare('INSERT OR IGNORE INTO users (id, lang, first, last) VALUES (?1, ?2, ?3, ?3)').bind(me, lang, day()).run();
    if (added.meta.changes) return await tellOwner(env, from);
    await env.DB.prepare('UPDATE users SET last = ?3, lang = COALESCE(?2, lang) WHERE id = ?1').bind(me, lang, day()).run();
  } catch {} // counting must never stop the bot from replying
}
async function tellOwner(env, from) {
  const owner = await env.DB.prepare("SELECT v FROM settings WHERE k = 'owner_chat'").first();
  if (!owner || !from) return;
  const {total} = await env.DB.prepare('SELECT COUNT(*) total FROM users').first();
  const name = [from.first_name, from.last_name].filter(Boolean).join(' ') || 'No name', start = '🆕 New user: ';
  const text = `${start}${name}\n${from.username ? `@${from.username}` : 'No username'}\n👥 Total users: ${total}`;
  // Makes the name open the person's profile, which helps when they have no username.
  return api(env, 'sendMessage', {chat_id: owner.v, text, entities: [{type: 'text_mention', offset: start.length, length: name.length, user: from}]});
}
async function isOwner(env, id, code) {
  const me = await scramble(env, id);
  if (code && await sha(code) === CLAIM) await env.DB.prepare("INSERT OR IGNORE INTO settings (k, v) VALUES ('owner', ?1)").bind(me).run();
  const yes = (await env.DB.prepare("SELECT v FROM settings WHERE k = 'owner'").first())?.v === me;
  if (yes) await env.DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('owner_chat', ?1)").bind(String(id)).run(); // where new user alerts go
  return yes;
}
async function stats(env) {
  const q = await env.DB.prepare('SELECT COUNT(*) total, SUM(first = ?1) fresh, SUM(first >= ?2) week, SUM(last = ?1) active, SUM(last >= ?2) activeWeek, SUM(lang = \'uz\') uz, SUM(lang = \'ru\') ru, SUM(lang = \'en\') en FROM users')
    .bind(day(), day(6)).first();
  const n = k => q[k] || 0;
  return `📊 Password checker\n\n👥 Total users: ${n('total')}\n🆕 New today: ${n('fresh')} · last 7 days: ${n('week')}\n🔥 Active today: ${n('active')} · last 7 days: ${n('activeWeek')}\n🌐 Uzbek ${n('uz')} · Russian ${n('ru')} · English ${n('en')}`;
}
// The chosen language lives in the person's own menu button, so no database is needed.
async function savedLang(env, chat_id) {
  const r = await api(env, 'getChatMenuButton', {chat_id});
  const code = r.result?.web_app?.url?.match(/[?&]lang=(en|uz|ru)\b/)?.[1];
  return code || null;
}

async function onMessage(env, m) {
  if (m.chat.type !== 'private') return;
  const chat_id = m.chat.id, [, command, claim] = (m.text || '').match(/^\/(start|language|stats)\b ?(\w*)/) || [];
  if ((command === 'stats' || claim) && await isOwner(env, chat_id, claim).catch(() => false)) return api(env, 'sendMessage', {chat_id, text: await stats(env)});
  const lang = command === 'language' ? null : await savedLang(env, chat_id);
  const counted = count(env, chat_id, lang, m.from);
  if (command === 'start' || command === 'language') {
    return Promise.all([counted, api(env, 'sendMessage', lang ? {chat_id, text: T[lang].hello, reply_markup: openKeys(lang)} : {chat_id, text: CHOOSE, reply_markup: chooseKeys})]);
  }
  if (!m.text) return counted;
  const code = lang || (T[m.from?.language_code] ? m.from.language_code : 'en');
  await api(env, 'deleteMessage', {chat_id, message_id: m.message_id});
  return Promise.all([counted, api(env, 'sendMessage', {chat_id, text: T[code].warn, reply_markup: openKeys(code)})]);
}

async function onButton(env, q) {
  const chat_id = q.message?.chat.id, message_id = q.message?.message_id, code = q.data?.match(/^lang:(en|uz|ru)$/)?.[1];
  const jobs = [api(env, 'answerCallbackQuery', {callback_query_id: q.id})];
  if (chat_id && code) {
    jobs.push(count(env, chat_id, code, q.from));
    jobs.push(api(env, 'editMessageText', {chat_id, message_id, text: T[code].hello, reply_markup: openKeys(code)}));
    jobs.push(api(env, 'setChatMenuButton', {chat_id, menu_button: {type: 'web_app', text: T[code].open, web_app: link(code)}}));
  } else if (chat_id && q.data === 'choose') {
    jobs.push(api(env, 'editMessageText', {chat_id, message_id, text: CHOOSE, reply_markup: chooseKeys}));
  }
  return Promise.all(jobs);
}

async function setup(env, origin) {
  if (!env.BOT_TOKEN) return 'BOT_TOKEN is missing. Add it as a secret in Cloudflare first.';
  const me = await api(env, 'getMe', {});
  if (!me.ok) return 'Telegram did not accept BOT_TOKEN. Check that it was pasted in full.';
  await env.DB.batch(['CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, lang TEXT, first TEXT, last TEXT)', 'CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT)'].map(x => env.DB.prepare(x)));
  const done = [await api(env, 'setWebhook', {url: `${origin}/webhook`, secret_token: await secret(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: false})];
  // Each person sees the description in their own Telegram language; English is the default.
  for (const [code, t] of Object.entries(T)) {
    const language_code = code === 'en' ? '' : code;
    done.push(await api(env, 'setMyDescription', {description: INTRO[code], language_code}));
    done.push(await api(env, 'setMyShortDescription', {short_description: t.about, language_code}));
    done.push(await api(env, 'setMyCommands', {commands: [{command: 'start', description: t.start}, {command: 'language', description: t.lang}], language_code}));
  }
  const failed = done.filter(r => !r.ok).map(r => r.description);
  return failed.length ? `Connected to @${me.result.username}, but some steps failed: ${failed.join('; ')}` : `All set. @${me.result.username} is connected.`;
}

export default {
  async fetch(request, env, ctx) {
    const {pathname, origin} = new URL(request.url);
    if (request.method === 'GET' && pathname === '/setup') return new Response(await setup(env, origin));
    if (request.method === 'POST' && pathname === '/webhook') {
      if (!env.BOT_TOKEN || request.headers.get('x-telegram-bot-api-secret-token') !== await secret(env)) return new Response('Forbidden', {status: 403});
      const u = await request.json();
      const work = u.message ? onMessage(env, u.message) : u.callback_query ? onButton(env, u.callback_query) : null;
      if (work) ctx.waitUntil(Promise.resolve(work).catch(() => {}));
      return new Response('ok');
    }
    return new Response('Password checker bot');
  }
};
