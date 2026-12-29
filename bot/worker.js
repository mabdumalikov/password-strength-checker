// Telegram bot for the password checker. Runs on Cloudflare Workers (free plan).
// It asks for a language, then sends a button that opens the app in that language.
// Needs one secret: BOT_TOKEN. After deploying, open /setup once to connect the bot.
// Nothing people write is stored or logged.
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

const link = lang => ({url: `${APP}?lang=${lang}`});
const openKeys = lang => ({inline_keyboard: [[{text: `🔐 ${T[lang].open}`, web_app: link(lang)}], [{text: T[lang].change, callback_data: 'choose'}]]});
const chooseKeys = {inline_keyboard: Object.entries(NAMES).map(([code, text]) => [{text, callback_data: `lang:${code}`}])};

async function api(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)});
  return r.json();
}
async function secret(env) { // proves that a request really comes from Telegram
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`webhook:${env.BOT_TOKEN}`));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// The chosen language lives in the person's own menu button, so no database is needed.
async function savedLang(env, chat_id) {
  const r = await api(env, 'getChatMenuButton', {chat_id});
  const code = r.result?.web_app?.url?.match(/[?&]lang=(en|uz|ru)\b/)?.[1];
  return code || null;
}

async function onMessage(env, m) {
  if (m.chat.type !== 'private') return;
  const chat_id = m.chat.id, command = (m.text || '').match(/^\/(start|language)\b/)?.[1];
  const lang = command === 'language' ? null : await savedLang(env, chat_id);
  if (command) {
    return api(env, 'sendMessage', lang ? {chat_id, text: T[lang].hello, reply_markup: openKeys(lang)} : {chat_id, text: CHOOSE, reply_markup: chooseKeys});
  }
  if (!m.text) return;
  const code = lang || (T[m.from?.language_code] ? m.from.language_code : 'en');
  await api(env, 'deleteMessage', {chat_id, message_id: m.message_id});
  return api(env, 'sendMessage', {chat_id, text: T[code].warn, reply_markup: openKeys(code)});
}

async function onButton(env, q) {
  const chat_id = q.message?.chat.id, message_id = q.message?.message_id, code = q.data?.match(/^lang:(en|uz|ru)$/)?.[1];
  const jobs = [api(env, 'answerCallbackQuery', {callback_query_id: q.id})];
  if (chat_id && code) {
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
  const done = [await api(env, 'setWebhook', {url: `${origin}/webhook`, secret_token: await secret(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: true})];
  // Each person sees the description in their own Telegram language; English is the default.
  for (const [code, t] of Object.entries(T)) {
    const language_code = code === 'en' ? '' : code;
    done.push(await api(env, 'setMyDescription', {description: t.about, language_code}));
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
