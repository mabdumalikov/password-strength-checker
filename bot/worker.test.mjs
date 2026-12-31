// Run with: node --test bot/worker.test.mjs   (Node 22.13 or newer)
import {test, beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';

const source = readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const {default: worker} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

let calls, menus, db, env, secret;
beforeEach(async () => {
  calls = []; menus = {}; db = new DatabaseSync(':memory:');
  const statement = (sql, args = []) => ({
    bind: (...a) => statement(sql, a), run: async () => ({meta: {changes: db.prepare(sql).run(...args).changes}}), first: async () => db.prepare(sql).get(...args)
  });
  env = {BOT_TOKEN: '1:test', DB: {prepare: sql => statement(sql), batch: async list => { for (const s of list) await s.run(); }}};
  globalThis.fetch = async (url, {body}) => { // stands in for Telegram
    const method = url.split('/').pop(), data = JSON.parse(body);
    calls.push({method, ...data});
    if (method === 'setChatMenuButton') menus[data.chat_id] = data.menu_button;
    return {json: async () => ({ok: true, result: method === 'getMe' ? {username: 'test_bot'} : method === 'getChatMenuButton' ? menus[data.chat_id] || {} : true})};
  };
  await worker.fetch(new Request('https://bot.test/setup'), env, {});
  secret = calls.find(c => c.method === 'setWebhook').secret_token;
});

async function send(update, token = secret) {
  calls = [];
  const jobs = [];
  const r = await worker.fetch(new Request('https://bot.test/webhook', {method: 'POST', headers: {'x-telegram-bot-api-secret-token': token}, body: JSON.stringify(update)}), env, {waitUntil: p => jobs.push(p)});
  await Promise.all(jobs);
  return r;
}
const message = (id, text) => ({message: {message_id: 5, text, chat: {id, type: 'private'}, from: {id, language_code: 'ru', username: 'someone', first_name: 'Name'}}});
const pick = (id, lang) => ({callback_query: {id: 'q', data: `lang:${lang}`, message: {message_id: 6, chat: {id}}}});
const sent = () => calls.find(c => c.method === 'sendMessage');

test('rejects requests that do not come from Telegram', async () => {
  const r = await send(message(1, '/start'), 'wrong');
  assert.equal(r.status, 403);
  assert.equal(calls.length, 0);
});
test('asks for a language first, then remembers it', async () => {
  await send(message(1, '/start'));
  assert.equal(sent().reply_markup.inline_keyboard.length, 3);
  await send(pick(1, 'uz'));
  assert.match(calls.find(c => c.method === 'editMessageText').text, /Parolingiz/);
  await send(message(1, '/start'));
  assert.match(sent().reply_markup.inline_keyboard[0][0].web_app.url, /lang=uz$/);
});
test('deletes text that could be a password', async () => {
  await send(message(1, 'hunter2'));
  assert.ok(calls.some(c => c.method === 'deleteMessage' && c.message_id === 5));
});
test('never stores names, usernames, messages or Telegram IDs', async () => {
  await send(message(987654321, '/start'));
  await send(message(987654321, 'hunter2'));
  const saved = JSON.stringify(db.prepare('SELECT * FROM users').all());
  assert.doesNotMatch(saved, /someone|Name|hunter2|987654321/);
});
test('shows stats only to the owner', async () => {
  await send(message(2, '/stats'));
  assert.doesNotMatch(sent().text, /Total users/);
  await send(message(2, '/start 0123456789abcdef'));
  await send(message(2, '/stats'));
  assert.doesNotMatch(sent().text, /Total users/);
});
test('still replies when the database is down', async () => {
  env.DB = undefined;
  await send(message(1, '/start'));
  assert.ok(sent());
});
test('tells only the owner about each new user, once', async () => {
  const alerts = () => calls.filter(c => /New user/.test(c.text));
  await send(message(1, '/start'));
  assert.equal(alerts().length, 0); // no owner yet
  await send(message(50, '/start'));
  const last = db.prepare('SELECT id FROM users ORDER BY rowid DESC').get().id;
  db.prepare("INSERT INTO settings (k, v) VALUES ('owner', ?)").run(last);
  await send(message(50, '/stats'));
  assert.match(sent().text, /Total users/);
  await send(message(3, '/start'));
  assert.equal(alerts().length, 1);
  const [a] = alerts();
  assert.equal(a.chat_id, '50');
  assert.match(a.text, /Name\n@someone\n👥 Total users: 3/);
  assert.equal(a.text.substr(a.entities[0].offset, a.entities[0].length), 'Name');
  await send(pick(3, 'uz'));
  await send(message(3, '/start'));
  assert.equal(alerts().length, 0);
  assert.doesNotMatch(JSON.stringify(db.prepare('SELECT * FROM users').all()), /someone|Name/);
});
test('sets a different description and profile text in each language', () => {
  for (const language_code of ['', 'uz', 'ru']) {
    const text = method => calls.find(c => c.method === method && c.language_code === language_code);
    const {description} = text('setMyDescription'), {short_description} = text('setMyShortDescription');
    assert.ok(description && short_description && description !== short_description);
    assert.ok(description.length <= 512 && short_description.length <= 120); // Telegram's limits
  }
});
