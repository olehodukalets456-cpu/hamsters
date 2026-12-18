/* Усе, що змінюється без верстальника, лежить тут. */
const CONFIG = {
  managerTelegram: 'Hamsters_aff',       // кнопки «Написати менеджеру» (Максим, @Hamsters_aff)
  signupUrl: 'https://hamsters.run/',    // реєстрація; UTM-мітки зі сторінки додаються самі
  webhook: '',                           // куди падають заявки: адреса Google Apps Script (…/exec) або вебхук Make. Порожньо = тестовий режим, заявка нікуди не йде
  pixelId: '',                           // Meta Pixel ID: PageView, Contact, Lead, SignUpClick
  sources: ['Facebook', 'Google', 'TikTok', 'Native', 'Push', 'Telegram', 'SEO', 'Інше'],
  quickGeo: ['Україна', 'Румунія', 'Європа', 'Азія', 'Африка', 'LATAM', 'Ще не вирішив'],
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const params = new URLSearchParams(location.search);
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];

/* ---------- піксель ---------- */
if (CONFIG.pixelId) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', CONFIG.pixelId);
  fbq('track', 'PageView');
}
const track = (name, data, opt) => window.fbq && fbq('track', name, data, opt);
const trackCustom = (name, data) => window.fbq && fbq('trackCustom', name, data);

/* ---------- посилання: Telegram і реєстрація з UTM ---------- */
$$('[data-tg]').forEach(a => {
  a.href = `https://t.me/${CONFIG.managerTelegram}`;
  a.addEventListener('click', () => track('Contact', { content_name: a.dataset.tg }));
});
const signup = new URL(CONFIG.signupUrl);
UTM.forEach(k => params.get(k) && signup.searchParams.set(k, params.get(k)));
if (!signup.searchParams.get('utm_source')) signup.searchParams.set('utm_source', 'landing');
$$('[data-signup]').forEach(a => {
  a.href = signup.toString();
  a.addEventListener('click', () => trackCustom('SignUpClick'));
});

/* ---------- соло / команда ---------- */
const tabs = $$('.who__tabs [role=tab]');
function setWho(who, focus) {
  tabs.forEach(t => {
    const on = t.dataset.who === who;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).hidden = !on;
    if (on && focus) t.focus();
  });
}
tabs.forEach(t => {
  t.addEventListener('click', () => setWho(t.dataset.who));
  t.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    setWho(t.dataset.who === 'solo' ? 'team' : 'solo', true);
  });
});
// кнопка «для соло / для команди» одразу перемикає форму
$$('[data-pick]').forEach(a => a.addEventListener('click', () => {
  const r = $(`[name=who][value=${a.dataset.pick}]`); if (r) r.checked = true;
}));

/* ---------- форма ---------- */
const picked = new Set();
const srcBox = $('#src');
CONFIG.sources.forEach(name => {
  const b = el('button', { type: 'button', className: 'chip', textContent: name });
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    picked.has(name) ? picked.delete(name) : picked.add(name);
    b.setAttribute('aria-pressed', picked.has(name));
    recheck('src');
  });
  srcBox.append(b);
});

const geoIn = $('#f-geo'), tgIn = $('#f-tg');
const geoList = () => geoIn.value.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
const quick = $('#geo-quick');
CONFIG.quickGeo.forEach(name => {
  const b = el('button', { type: 'button', className: 'chip', textContent: name });
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    let l = geoList();
    const has = l.some(x => x.toLowerCase() === name.toLowerCase());
    l = has ? l.filter(x => x.toLowerCase() !== name.toLowerCase()) : [...l, name];
    geoIn.value = l.join(', ');
    syncQuick(); recheck('geo');
  });
  quick.append(b);
});
function syncQuick() {
  const l = geoList().map(x => x.toLowerCase());
  $$('.chip', quick).forEach(b => b.setAttribute('aria-pressed', l.includes(b.textContent.toLowerCase())));
}
geoIn.addEventListener('input', () => { syncQuick(); recheck('geo'); });

const isPhone = v => /^[+\d][\d\s()-]{6,}$/.test(v.trim());
const phone = v => '+' + v.replace(/\D/g, '');
const cleanNick = v => v.trim().replace(/^(https?:\/\/)?(t\.me\/|telegram\.me\/)/i, '').replace(/^@+/, '').replace(/\/.*$/, '');

const RULES = {
  src: () => picked.size ? '' : 'Обери хоча б одне джерело.',
  geo: () => geoList().length ? '' : 'Вкажи GEO або натисни «Ще не вирішив».',
  tg: () => {
    const raw = tgIn.value.trim();
    if (!raw) return 'Вкажи нік у Telegram, щоб менеджер міг написати.';
    if (isPhone(raw)) { const n = phone(raw).length - 1; return n >= 10 && n <= 15 ? '' : 'Номер має бути з кодом країни, наприклад +380…'; }
    const n = cleanNick(raw);
    if (/[а-яёіїєґ]/i.test(n)) return 'Нік у Telegram пишеться латиницею.';
    if (/[^a-z0-9_]/i.test(n)) return 'У ніку можуть бути лише латинські літери, цифри та «_».';
    if (!/^[a-z]/i.test(n)) return 'Нік має починатися з літери.';
    if (n.length < 5) return 'Нік у Telegram має щонайменше 5 символів.';
    if (n.length > 32) return 'Нік у Telegram не довший за 32 символи.';
    if (n.toLowerCase() === CONFIG.managerTelegram.toLowerCase()) return 'Це нік менеджера. Вкажи свій.';
    return '';
  },
};
const FIELD = { src: $('#fs-src'), geo: geoIn, tg: tgIn };
const shown = new Set();
function check(k) {
  const msg = RULES[k]();
  shown.add(k);
  $('#err-' + k).textContent = msg;
  msg ? FIELD[k].setAttribute('aria-invalid', 'true') : FIELD[k].removeAttribute('aria-invalid');
  return !msg;
}
const recheck = k => shown.has(k) && check(k);
tgIn.addEventListener('input', () => recheck('tg'));
tgIn.addEventListener('blur', () => {
  if (tgIn.value.trim() && check('tg')) tgIn.value = isPhone(tgIn.value) ? phone(tgIn.value) : '@' + cleanNick(tgIn.value);
});

const contact = () => { const v = tgIn.value.trim(); return isPhone(v) ? phone(v) : '@' + cleanNick(v); };
const who = () => $('[name=who]:checked').value;
const vol = () => ($('[name=vol]:checked') || {}).value || '';

// пише заявку у вебхук; при збої пробує ще двічі, дублі відсікає event_id на боці скрипта
async function save(body) {
  for (const wait of [0, 1500, 4000]) {
    if (wait) await new Promise(r => setTimeout(r, wait));
    try {
      const res = await fetch(CONFIG.webhook, { method: 'POST', body, keepalive: true });
      if (!res.ok) continue;
      const txt = await res.text();
      try { const j = JSON.parse(txt); if (j.ok) return true; if (j.error === 'bad_request') return false; }
      catch { return true; }               // Make та інші вебхуки відповідають текстом, а не JSON
    } catch {}
  }
  return false;
}

const form = $('#lead'), sendBtn = $('[type=submit]', form), done = $('#done'), fail = $('#fail');
let busy = false;
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (busy) return;
  const bad = Object.keys(RULES).filter(k => !check(k));
  if (bad.length) { (bad[0] === 'src' ? $('.chip', srcBox) : FIELD[bad[0]]).focus(); return; }
  if (form.website.value) return;   // пастка для ботів

  const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  const body = new URLSearchParams({ who: who(), sources: [...picked].join(', '), geo: geoList().join(', '), volume: vol(), telegram: contact(), event_id: id, page: location.href.split(/[?#]/)[0] });
  UTM.forEach(k => params.get(k) && body.set(k, params.get(k)));

  busy = true; fail.hidden = true;
  sendBtn.disabled = true; sendBtn.textContent = 'Надсилаємо…';
  const ok = CONFIG.webhook ? await save(body) : true;
  busy = false; sendBtn.disabled = false; sendBtn.textContent = 'Надіслати заявку';

  if (!ok) { fail.hidden = false; fail.focus(); return; }
  if (CONFIG.webhook) track('Lead', { content_name: who() }, { eventID: id });   // Lead тільки після того, як заявка збереглась
  $('#done-c').textContent = contact();
  $('#done-test').hidden = !!CONFIG.webhook;
  form.hidden = true; done.hidden = false; done.focus();
});
$('#again').addEventListener('click', () => {
  form.reset(); picked.clear();
  $$('.chip', form).forEach(c => c.setAttribute('aria-pressed', 'false'));
  shown.clear(); $$('.err', form).forEach(x => { x.textContent = ''; });
  done.hidden = true; form.hidden = false; $('.chip', srcBox).focus();
});

/* ---------- нижня кнопка на мобільному ---------- */
const dock = $('#dock');
const seen = new Map();
const io = new IntersectionObserver(es => {
  es.forEach(e => seen.set(e.target, e.isIntersecting));
  const heroOn = seen.get($('#hero')), briefOn = seen.get($('#brief'));
  dock.classList.toggle('is-on', !heroOn && !briefOn);
}, { threshold: 0 });
io.observe($('#hero')); io.observe($('#brief'));
