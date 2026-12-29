'use strict';
// Everything runs on this device. The only network request is the optional leak
// check, which sends the first 5 characters of the password's SHA-1 hash.
const T = {
en: {title:'Password strength checker',label:'Type a password to test',show:'Show',hide:'Hide',
 private:'Checked on your phone. Your password is never sent or saved.',
 keyBad:'Easy to guess',keyOk:'Harder to guess',
 empty:'Your result will appear here',levels:['Very weak','Weak','Fair','Medium','Strong'],
 headline:t=>`A fast computer could crack it in: ${t}.`,
 why:'What makes it weak',fix:'How to make it stronger',keep:'Keep it safe',times:'Time to crack it',
 slow:'Guessing on a login page',mid:'Stolen from a site with good protection',fast:'Stolen from a site with weak protection',
 leakTitle:'Has it been leaked?',leakInfo:'Search the Have I Been Pwned database. Only 5 characters of a scrambled code (hash) are sent, never the password.',
 leakBtn:'Check for leaks',checking:'Checking…',leaked:n=>`Found in known leaks ${n} times. Don’t use this password.`,
 clean:'Not found in known leaks. That alone doesn’t make it strong.',leakErr:'Couldn’t check. Look at your connection and try again.',
 genTitle:'Get a strong password',length:'Length:',copy:'Copy',copied:'Copied',copyErr:'Couldn’t copy. Select the text instead.',again:'New one',use:'Test it',
 tipsTitle:'Easy to remember, with your words',tipsFound:w=>`Your words: ${w}`,tipsNote:'Picture the scene and it sticks. The words were picked at random, and that is what makes it strong, so don’t swap in your own. Choose Strong for important accounts.',scene:t=>`Picture it: ${t}`,newTips:'Other ideas',tipTime:t=>`Fast computer: ${t}`,personal:'It contains what looks like a name or word',f_mix:'Keep your own words, but add random ones, like the suggestions below.',
 common:'It contains a very common password',word:'It contains a common word',name:'It contains a name',local:'It contains a well-known local word',
 spatial:'It follows a keyboard pattern, like qwerty',repeat:'It repeats characters or groups',sequence:'It has a simple sequence, like abc or 123',
 date:'It contains a date or year',l33t:'Swaps like @ for a are easy to guess',reversed:'Writing a word backwards barely helps',short:'It is too short',
 f_len:'Use at least 12 characters. Longer is better.',f_words:'Try 4 or more unrelated words together.',f_date:'Leave out birthdays, years and phone numbers.',
 f_pattern:'Avoid keyboard patterns, repeats and sequences.',f_name:'Leave out names, cities and favourite teams.',f_unique:'Use a different password for every account.',f_2fa:'Turn on two-step verification where you can.',
 instant:'less than a second',forever:'centuries',units:{s:['second','seconds'],m:['minute','minutes'],h:['hour','hours'],d:['day','days'],mo:['month','months'],y:['year','years']}},
uz: {title:'Parol mustahkamligini tekshirish',label:'Tekshirish uchun parol yozing',show:'Ko‘rsatish',hide:'Yashirish',
 private:'Telefoningizning o‘zida tekshiriladi. Parolingiz hech qayerga yuborilmaydi va saqlanmaydi.',
 keyBad:'Topish oson',keyOk:'Topish qiyinroq',
 empty:'Natija shu yerda chiqadi',levels:['Juda zaif','Zaif','Qoniqarli','O‘rtacha','Kuchli'],
 headline:t=>`Tezkor kompyuter uni buzishi uchun ketadigan vaqt: ${t}.`,
 why:'Nimasi zaif',fix:'Qanday kuchaytirish mumkin',keep:'Parolni asrang',times:'Buzish uchun ketadigan vaqt',
 slow:'Kirish sahifasida taxmin qilish',mid:'Yaxshi himoyalangan saytdan o‘g‘irlansa',fast:'Yomon himoyalangan saytdan o‘g‘irlansa',
 leakTitle:'Parol sizib chiqqanmi?',leakInfo:'Have I Been Pwned bazasidan qidiriladi. Parolning o‘zi emas, faqat shifrlangan kodining (xesh) 5 ta belgisi yuboriladi.',
 leakBtn:'Bazadan tekshirish',checking:'Tekshirilmoqda…',leaked:n=>`Sizib chiqqan bazalarda ${n} marta topildi. Bu parolni ishlatmang.`,
 clean:'Ma’lum bazalarda topilmadi. Lekin bu parol kuchli degani emas.',leakErr:'Tekshirib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.',
 genTitle:'Kuchli parol olish',length:'Uzunligi:',copy:'Nusxalash',copied:'Nusxalandi',copyErr:'Nusxalab bo‘lmadi. Matnni qo‘lda belgilang.',again:'Yangisi',use:'Tekshirish',
 tipsTitle:'So‘zlaringiz bilan esda qoladigan parollar',tipsFound:w=>`Sizning so‘zlaringiz: ${w}`,tipsNote:'Manzarani ko‘z oldingizga keltiring, shunda parol esda qoladi. So‘zlar tasodifiy tanlangan, parolni aynan shu kuchli qiladi, shuning uchun ularni almashtirmang. Muhim akkauntlar uchun “Kuchli” variantini tanlang.',scene:t=>`Tasavvur qiling: ${t}`,newTips:'Boshqa variantlar',tipTime:t=>`Tezkor kompyuter: ${t}`,personal:'Ism yoki so‘zga o‘xshash qism bor',f_mix:'O‘z so‘zlaringizni qoldiring, lekin quyidagi tavsiyalardagidek tasodifiy so‘zlar qo‘shing.',
 common:'Juda ko‘p ishlatiladigan parol bor',word:'Oddiy so‘z bor',name:'Ism bor',local:'Hammaga tanish mahalliy so‘z bor',
 spatial:'Klaviaturadagi ketma-ketlik bor, masalan qwerty',repeat:'Belgilar yoki guruhlar takrorlangan',sequence:'Oddiy ketma-ketlik bor, masalan abc yoki 123',
 date:'Sana yoki yil bor',l33t:'a o‘rniga @ kabi almashtirishlarni topish oson',reversed:'So‘zni teskari yozish deyarli yordam bermaydi',short:'Juda qisqa',
 f_len:'Kamida 12 ta belgi ishlating. Qancha uzun bo‘lsa, shuncha yaxshi.',f_words:'Bir-biriga bog‘liq bo‘lmagan 4 ta yoki undan ko‘p so‘zni birga yozing.',f_date:'Tug‘ilgan kun, yil va telefon raqamini yozmang.',
 f_pattern:'Klaviatura ketma-ketligi, takror va oddiy qatorlardan qoching.',f_name:'Ism, shahar va sevimli jamoa nomini yozmang.',f_unique:'Har bir akkaunt uchun alohida parol ishlating.',f_2fa:'Imkon bo‘lsa, ikki bosqichli himoyani yoqing.',
 instant:'bir soniyadan kam',forever:'asrlar',units:{s:['soniya'],m:['daqiqa'],h:['soat'],d:['kun'],mo:['oy'],y:['yil']}},
ru: {title:'Проверка надёжности пароля',label:'Введите пароль для проверки',show:'Показать',hide:'Скрыть',
 private:'Проверка идёт на вашем телефоне. Пароль никуда не отправляется и не сохраняется.',
 keyBad:'Легко угадать',keyOk:'Угадать сложнее',
 empty:'Результат появится здесь',levels:['Очень слабый','Слабый','Приемлемый','Средний','Надёжный'],
 headline:t=>`Время взлома на быстром компьютере: ${t}.`,
 why:'Почему он слабый',fix:'Как его усилить',keep:'Как его сберечь',times:'Время взлома',
 slow:'Подбор на странице входа',mid:'Украден с хорошо защищённого сайта',fast:'Украден с плохо защищённого сайта',
 leakTitle:'Был ли он в утечках?',leakInfo:'Поиск по базе Have I Been Pwned. Отправляются только 5 символов зашифрованного кода (хеша), но не сам пароль.',
 leakBtn:'Проверить утечки',checking:'Проверяем…',leaked:n=>`Найден в известных утечках. Количество: ${n}. Не используйте этот пароль.`,
 clean:'В известных утечках не найден. Но это ещё не значит, что он надёжный.',leakErr:'Не удалось проверить. Проверьте интернет и попробуйте снова.',
 genTitle:'Получить надёжный пароль',length:'Длина:',copy:'Копировать',copied:'Скопировано',copyErr:'Не удалось скопировать. Выделите текст вручную.',again:'Новый',use:'Проверить',
 tipsTitle:'Легко запомнить: пароли с вашими словами',tipsFound:w=>`Ваши слова: ${w}`,tipsNote:'Представьте эту картину, и пароль запомнится. Слова выбраны случайно, именно это делает пароль надёжным, поэтому не меняйте их на свои. Для важных аккаунтов выбирайте «Надёжный».',scene:t=>`Представьте: ${t}`,newTips:'Другие варианты',tipTime:t=>`Быстрый компьютер: ${t}`,personal:'Содержит что-то похожее на имя или слово',f_mix:'Оставьте свои слова, но добавьте к ним случайные, как в вариантах ниже.',
 common:'Содержит очень распространённый пароль',word:'Содержит обычное слово',name:'Содержит имя',local:'Содержит известное местное слово',
 spatial:'Содержит ряд клавиш, например qwerty',repeat:'Повторяются символы или группы',sequence:'Содержит простую последовательность, например abc или 123',
 date:'Содержит дату или год',l33t:'Замены вроде @ вместо a легко угадать',reversed:'Слово задом наперёд почти не помогает',short:'Слишком короткий',
 f_len:'Используйте не меньше 12 символов. Чем длиннее, тем лучше.',f_words:'Соедините 4 или больше несвязанных слов.',f_date:'Не используйте дни рождения, годы и номера телефонов.',
 f_pattern:'Избегайте рядов клавиш, повторов и последовательностей.',f_name:'Не используйте имена, города и любимые команды.',f_unique:'Используйте разные пароли для разных аккаунтов.',f_2fa:'Включите двухэтапную проверку, где это возможно.',
 instant:'меньше секунды',forever:'века',units:{s:['секунда','секунды','секунд'],m:['минута','минуты','минут'],h:['час','часа','часов'],d:['день','дня','дней'],mo:['месяц','месяца','месяцев'],y:['год','года','лет']}}
};
const LOCAL = ('toshkent tashkent samarqand samarkand buxoro bukhara andijon andijan namangan fargona fergana xorazm khorezm urganch nukus qarshi termiz jizzax navoiy uzbekistan ozbekiston uzbek ozbek pahtakor paxtakor '+
 'parol salom assalom privet lyubov mahliyo dilnoza nilufar gulnora madina malika sardor jasur aziz bekzod sherzod otabek shaxzod javohir ulugbek rustam timur dilshod islom muhammad abdulloh zarina kamola '+
 'mustafo mustafa abdumalikov abdullayev karimov rahimov raximov yusupov ismoilov aliyev valiyev toshmatov ergashev saidov umarov usmonov xolmatov nazarov mirziyoyev akmal alisher anvar asadbek azizbek behruz botir davron diyor doniyor elyor farhod farrux feruza gulnoza husan hasan ibrohim iroda jahongir javlon kamol komil laziz lola malohat mirzo muhammadali murod nargiza nodira nodir oybek oydin ozoda quvonch ravshan sanjar sevara shahnoza shohruh shoxrux sitora suhrob umida umid xurshid yulduz zilola ziyoda zuhra guliston qoqon kokand margilon chirchiq angren olmaliq shahrisabz xiva khiva registon chilonzor yunusobod sergeli navruz nasaf bunyodkor '+
 'мустафо абдуллаев каримов рахимов юсупов алиев азиз сардор жасур мадина малика нигора дилноза самарканд бухара андижан наманган фергана хива алишер шахзод бекзод '+
 'пароль привет йцукен йцукенгшщзхъ фывапролджэ ячсмитьбю любовь солнышко ташкент узбекистан россия москва наташа марина андрей максим салом').split(' ');

const $ = id => document.getElementById(id), tg = window.Telegram?.WebApp;
let lang, shown = false, tips = null, tipTimer, leakState = null, run = 0;

const L = () => T[lang];
const plural = (n, f) => lang === 'uz' ? f[0] : lang === 'en' ? f[n === 1 ? 0 : 1] :
  f[n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 1 : 2];
function time(s) {
  if (s < 1) return L().instant;
  if (s >= 100 * 31557600) return L().forever;
  const step = [['y',31557600],['mo',2629800],['d',86400],['h',3600],['m',60],['s',1]].find(x => s >= x[1]);
  const n = Math.floor(s / step[1]);
  return n + ' ' + plural(n, L().units[step[0]]);
}
function weakness(m) {
  const r = [];
  if (m.pattern === 'dictionary') {
    r.push({passwords:'common',user_inputs:'local',male_names:'name',female_names:'name',surnames:'name'}[m.dictionary_name] || 'word');
    if (m.l33t) r.push('l33t');
    if (m.reversed) r.push('reversed');
  } else if (m.pattern === 'regex' || m.pattern === 'date') r.push('date');
  else if (m.pattern === 'personal') r.push('personal');
  else if (['spatial', 'repeat', 'sequence'].includes(m.pattern)) r.push(m.pattern);
  return r;
}
// zxcvbn counts 10 guesses per unrecognised character, which underrates truly
// random strings. Give credit where the character type changes, but stay
// cautious with plain runs of letters, which may be words it doesn't know.
const kind = c => /\p{Ll}/u.test(c) ? 0 : /\p{Lu}/u.test(c) ? 1 : /\d/.test(c) ? 2 : 3;
// Letters that read like a word or name, even if no list knows it.
function wordlike(t) {
  if (!/^(\p{Lu}?[\p{Ll}'‘’`]+|\p{Lu}+)$/u.test(t)) return false;
  const w = t.toLowerCase().replace(/['‘’`]/g, '').replace(/sh|ch|zh|kh|ng/g, 'n');
  const v = (w.match(/[aeiouyаеёиоуыэюяў]/g) || []).length / w.length;
  return v >= .25 && v <= .7 && !/[^aeiouyаеёиоуыэюяўьъ]{4}/.test(w);
}
const YEAR = /^(19|20)\d\d$/;
// Break an unrecognised part into words, years and the truly random rest.
const split = t => t.split(/((?:19|20)\d\d|\p{Lu}?[\p{Ll}'‘’`]{3,}|\p{Lu}{4,})/u).filter(Boolean).map(token => ({token,
  pattern: YEAR.test(token) ? 'date' : token.length > 3 && wordlike(token) ? 'personal' : 'bruteforce'}));
function guesses(r) {
  let g = r.guesses;
  for (const m of r.sequence) if (m.pattern === 'bruteforce') for (const p of split(m.token)) {
    const n = p.token.length;
    if (p.pattern === 'date') g /= 100;
    else if (p.pattern === 'personal') g /= 10 ** Math.max(0, n - 6 * Math.ceil(n / 10));
    else for (let i = 1; i < n; i++) if (kind(p.token[i]) !== kind(p.token[i - 1])) g *= 7;
  }
  return Math.max(g, 1);
}

// --- Memorable passwords: a random scene around the person's own words ---
const LATIN = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h'};
const latin = t => [...t].map(c => { const x = LATIN[c.toLowerCase()]; return x === undefined ? c : c === c.toLowerCase() ? x : x.charAt(0).toUpperCase() + x.slice(1); }).join('').replace(/['‘’`]/g, '');
const SIZE = {adj: 128, who: 128, verb: 64, what: 128}, NUMBERS = 58; // smallest list sizes, so never an overestimate
const KNOWN = new Map();
for (const l in WORDS) for (const k in WORDS[l]) for (const w of WORDS[l][k]) {
  const key = latin(w) + (l === 'uz' && k === 'what' ? 'ni' : '');
  KNOWN.set(key, Math.min(SIZE[k], KNOWN.get(key) || 1e9));
}
// Recognises our own pattern and rates it as if the attacker has these exact word lists.
// The person's own words count for very little: 300 to 3,000 guesses in total.
function scene(pw) {
  const parts = pw.split('-'), own = [];
  let hits = 0, g = 1;
  const marks = parts.map(token => {
    const size = KNOWN.get(token.toLowerCase());
    if (size) { hits++; g *= size; return {token, own: false}; }
    if (/^\d\d$/.test(token)) { g *= NUMBERS; return {token, own: false}; }
    own.push(token); return {token, own: true};
  });
  if (hits < 3 || own.length > 3) return null;
  if (own.length) g *= Math.min(3000, Math.max(300, own.reduce((x, t) => x * Math.max(1, zxcvbn(t, LOCAL).guesses), 1)));
  return {g, marks};
}
const rate = pw => scene(pw)?.g ?? guesses(zxcvbn(pw, LOCAL));

const level = g => [1e6, 1e10, 1e14, 1e18].filter(x => g >= x).length;
const list = (el, keys) => el.replaceChildren(...keys.map(k => Object.assign(document.createElement('li'), {textContent: L()[k]})));

function render() {
  const pw = $('pw').value, has = pw.length > 0, res = $('result'), blocks = $('blocks');
  $('details').hidden = $('key').hidden = !has;
  $('eye').textContent = shown ? L().hide : L().show;
  $('eye').setAttribute('aria-pressed', shown);
  $('pw').type = shown ? 'text' : 'password';
  const block = (ch, c) => { const i = document.createElement('i'); i.textContent = ch; i.className = c; return i; };
  if (!has) {
    res.dataset.score = 'none';
    blocks.replaceChildren(...Array.from({length: 8}, () => block('', 'empty')));
    $('verdict').textContent = L().empty; $('headline').textContent = '';
    return;
  }
  const plan = scene(pw), r = zxcvbn(pw, LOCAL), g = plan ? plan.g : guesses(r), score = level(g), why = new Set();
  const parts = r.sequence.flatMap(m => m.pattern === 'bruteforce' ? split(m.token) : [m]);
  blocks.className = pw.length > 20 ? 'small' : '';
  if (plan) blocks.replaceChildren(...plan.marks.flatMap((m, i) => [...(i ? '-' : '') + m.token].map(ch => block(shown ? ch : '•', m.own ? 'bad' : ''))));
  else blocks.replaceChildren(...parts.flatMap(m => {
    const w = weakness(m); w.forEach(x => why.add(x));
    return m.token.split('').map(ch => block(shown ? ch : '•', w.length ? 'bad' : ''));
  }));
  if (pw.length < 10) why.add('short');
  const strong = score === 4;
  res.dataset.score = score;
  $('verdict').textContent = L().levels[score];
  $('headline').textContent = L().headline(time(g / 1e10));
  $('whyBox').hidden = strong || !why.size;
  list($('why'), [...why]);
  const fix = [];
  if (!strong) {
    if (pw.length < 12) fix.push('f_len');
    if (tips) fix.push('f_mix'); else fix.push('f_words');
    if (!tips && why.has('date')) fix.push('f_date');
    if (['spatial','repeat','sequence'].some(x => why.has(x))) fix.push('f_pattern');
    if (!tips && ['name', 'local', 'personal'].some(x => why.has(x))) fix.push('f_name');
  } else fix.push('f_unique', 'f_2fa');
  $('fixTitle').textContent = strong ? L().keep : L().fix;
  list($('fix'), fix);
  $('times').replaceChildren(...[['slow',10],['mid',1e4],['fast',1e10]].flatMap(([k, rate]) => [
    Object.assign(document.createElement('dt'), {textContent: L()[k]}),
    Object.assign(document.createElement('dd'), {textContent: time(g / rate)})]));
  renderTips();
  const o = $('leakOut');
  o.className = leakState?.n ? 'bad' : '';
  o.textContent = !leakState ? '' : leakState.n === undefined ? L()[leakState.k] : leakState.n ? L().leaked(leakState.n.toLocaleString(lang === 'en' ? 'en' : 'ru')) : L().clean;
  $('leak').disabled = leakState?.k === 'checking';
}

// Words the person clearly wants to keep: names, places, other words, years, dates.
function keywords(pw) {
  const seq = zxcvbn(pw, LOCAL).sequence, out = [];
  const skip = /^(qwert\w*|asdf\w*|zxcv\w*|pass|password|parol\w*|admin|login|user|abc\w*|йцукен\w*|фыва\w*|пароль)$/i;
  const re = /\d{1,2}[.\/-]\d{1,2}[.\/-](?:\d{4}|\d{2})(?!\d)|(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])(?:19|20)\d\d|(?:19|20)\d\d|\p{Lu}?[\p{Ll}'‘’`]{2,}|\p{Lu}{3,}/gu;
  for (const {0: t, index: at} of pw.matchAll(re)) {
    if (/\d/.test(t)) { out.push(t); continue; }
    const end = at + t.length, inside = seq.filter(m => m.i >= at && m.j < end);
    const known = inside.filter(m => m.pattern === 'dictionary');
    if (t.length < 3 || skip.test(t) || inside.some(m => ['spatial', 'repeat', 'sequence'].includes(m.pattern))) continue;
    // "mustafotoshkent" becomes two words when both halves are known.
    if (known.length > 1 && known.length === inside.length && known.every(m => m.token.length > 3)) out.push(...known.map(m => m.token));
    else if (wordlike(t) || known.some(m => m.token.length === t.length)) out.push(t);
  }
  // Words written with swaps, like T0shkent, are kept the way they were typed.
  for (const m of seq) if (m.l33t && m.token.length > 3 && m.dictionary_name !== 'passwords') {
    for (let i = out.length; i--;) if (m.token.includes(out[i])) out.splice(i, 1);
    out.unshift(m.token);
  }
  return [...new Set(out)].filter(t => t.length <= 20).slice(0, 3);
}
const SETS = ['abcdefghjkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!@#$%&*-_=+?'];
function pickFrom(list) { // unbiased random choice from a long list
  const max = 65536 - 65536 % list.length, b = new Uint16Array(1);
  do crypto.getRandomValues(b); while (b[0] >= max);
  return list[b[0] % list.length];
}
// Two-digit numbers. Russian skips endings 1-4, which would change the grammar.
const NUMS = Array.from({length: 90}, (_, i) => String(i + 10));
const NUMS_RU = NUMS.filter(n => n < 20 || n % 10 === 0 || n % 10 > 4);
// Fair: 47 purple tigers wash. Medium adds 35 bridges. Strong adds two more details.
function imagine(want) {
  const W = WORDS[lang], num = () => pickFrom(lang === 'ru' ? NUMS_RU : NUMS), used = new Set();
  const word = k => { let w; do w = pickFrom(W[k]); while (used.has(w)); used.add(w); return w; };
  const who = [num(), ...(want === 4 ? [word('adj')] : []), word('adj'), word('who')], verb = [word('verb')];
  const what = want === 2 ? [] : [num(), ...(want === 4 ? [word('adj')] : []), word('what')];
  if (lang === 'uz' && what.length) what[what.length - 1] += 'ni';
  return lang === 'uz' ? [...who, ...what, ...verb] : [...who, ...verb, ...what];
}
function suggest(words) {
  // Words go first and dates last, in Latin letters so every site accepts them.
  const own = words.map(w => latin(w).replace(/[-\/]/g, '.')), dates = own.filter(w => /^\d/.test(w)), names = own.filter(w => !/^\d/.test(w));
  return {words, list: [2, 3, 4].map(want => {
    const parts = imagine(want), all = [...names, ...parts.map(latin), ...dates];
    if (!/\p{Lu}/u.test(all.join(''))) { // many sites ask for a capital letter
      const i = all.findIndex(w => /^\p{L}/u.test(w)); all[i] = all[i].charAt(0).toUpperCase() + all[i].slice(1);
    }
    const pw = all.join('-');
    return {pw, want, g: rate(pw), scene: parts.join(' ')};
  })};
}
function renderTips() {
  $('tipsBox').hidden = !tips;
  if (!tips) return;
  $('tipsFound').textContent = L().tipsFound(tips.words.join(', '));
  $('tips').replaceChildren(...tips.list.map(({pw, want, g, scene}) => {
    const li = document.createElement('li'), el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; li.append(e); return e; };
    li.dataset.level = want;
    el('b', L().levels[want]);
    el('small', L().tipTime(time(g / 1e10)));
    el('code', '').append(...pw.split(/(?<=-)/).flatMap(x => [x, document.createElement('wbr')])); // may wrap after a hyphen
    el('p', L().scene(scene));
    const copy = el('button', L().copy, 'main'); copy.addEventListener('click', () => copyText(copy, pw));
    el('button', L().use).addEventListener('click', () => test(pw));
    return li;
  }));
}
// Wait until typing pauses, then build suggestions for passwords that need them.
function planTips() {
  clearTimeout(tipTimer); tips = null;
  const pw = $('pw').value;
  if (pw) tipTimer = setTimeout(() => {
    if (level(rate(pw)) === 4) return;
    const words = keywords(pw);
    if (words.length) { tips = suggest(words); render(); }
  }, 450);
}

async function leak() {
  const id = ++run, pw = $('pw').value;
  leakState = {k: 'checking'}; render();
  let next;
  try {
    const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(pw));
    const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    const res = await fetch('https://api.pwnedpasswords.com/range/' + hex.slice(0, 5));
    if (!res.ok) throw 0;
    const hit = (await res.text()).split('\n').map(x => x.trim().split(':')).find(x => x[0] === hex.slice(5));
    next = {n: hit ? +hit[1] : 0};
  } catch { next = {k: 'leakErr'}; }
  if (id === run) { leakState = next; render(); }
}

function pick(set) { // unbiased random choice
  const max = 256 - 256 % set.length, b = new Uint8Array(1);
  do crypto.getRandomValues(b); while (b[0] >= max);
  return set[b[0] % set.length];
}
function generate() {
  const sets = SETS, n = +$('len').value;
  let p;
  do p = Array.from({length: n}, () => pick(sets.join(''))).join('');
  while (!sets.every(s => [...p].some(c => s.includes(c))));
  $('gen').textContent = p; $('lenN').textContent = n;
}

function setLang(l) {
  const changed = lang && lang !== l;
  lang = l; if (changed && tips) tips = suggest(tips.words);
  document.documentElement.lang = l; document.title = L().title;
  try { localStorage.setItem('lang', l); } catch {}
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = L()[e.dataset.t]; });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  render();
}
function theme() {
  const dark = tg?.initData ? tg.colorScheme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  try { tg?.setHeaderColor?.(dark ? '#06222e' : '#dff1f7'); tg?.setBackgroundColor?.(dark ? '#06222e' : '#dff1f7'); } catch {}
}
const changed = () => { run++; leakState = null; render(); };
// Testing a suggestion keeps the list on screen, so all three can be compared.
function test(pw) { clearTimeout(tipTimer); $('pw').value = pw; shown = true; changed(); scrollTo(0, 0); }
async function copyText(button, text) {
  let k = 'copied';
  try { await navigator.clipboard.writeText(text); } catch { k = 'copyErr'; }
  button.textContent = L()[k]; setTimeout(() => { button.textContent = L().copy; }, 1800);
}

$('pw').addEventListener('input', () => { planTips(); changed(); });
$('eye').addEventListener('click', () => { shown = !shown; render(); });
$('leak').addEventListener('click', leak);
$('len').addEventListener('input', generate);
$('moreTips').addEventListener('click', () => { tips = suggest(tips.words); render(); });
$('again').addEventListener('click', generate);
$('use').addEventListener('click', () => { tips = null; test($('gen').textContent); });
$('copy').addEventListener('click', () => copyText($('copy'), $('gen').textContent));
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

theme(); tg?.onEvent?.('themeChanged', theme);
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
let saved; try { saved = localStorage.getItem('lang'); } catch {}
const guess = (tg?.initDataUnsafe?.user?.language_code || navigator.language || 'en').slice(0, 2);
generate();
setLang(T[saved] ? saved : T[guess] ? guess : 'en');
tg?.ready?.(); tg?.expand?.();

// Telegram keeps old copies of pages. If a newer version is out, load it once.
// To release an update, raise VERSION here, in version.txt and in index.html.
const VERSION = '5';
fetch('version.txt', {cache: 'no-store'}).then(r => r.ok ? r.text() : VERSION).then(t => {
  const v = t.trim(), url = new URL(location.href);
  if (!/^\d+$/.test(v) || +v <= +VERSION || url.searchParams.get('v') === v || $('pw').value) return;
  url.searchParams.set('v', v);
  location.replace(url);
}).catch(() => {});
