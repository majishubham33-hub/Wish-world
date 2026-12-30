'use strict';
(() => {
const $ = s => document.querySelector(s);
const stage = createStage($('#stage'));
let wish = readWish(location.search), link = '';

/* ---------- Sound: synthesized with Web Audio, off by default ---------- */
let ac, out, on = false;
function note(freq, delay, len, vol, type = 'sine') {
  if (!on) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.3, len / 4));
  g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
function boom() {
  if (!on) return;
  const n = ac.sampleRate * .9 | 0, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const src = ac.createBufferSource(), f = ac.createBiquadFilter();
  src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 500 + Math.random() * 900;
  src.connect(f).connect(out); src.start();
}
let pad;
const ambient = () => [110, 164.8, 220, 277.2].forEach(f => note(f, 0, 8, .04));
const celebrate = () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, .5 + i * .18, 1.8, .1, 'triangle'));
stage.fx.onBoom = boom;
$('#sound').addEventListener('click', async e => {
  const Ctx = window.AudioContext || window.webkitAudioContext, b = e.currentTarget;
  if (!Ctx) { b.textContent = 'NO SOUND SUPPORT'; return; }
  if (!ac) { ac = new Ctx(); out = ac.createGain(); out.connect(ac.destination); }
  on = !on; clearInterval(pad);
  if (on) { await ac.resume(); ambient(); pad = setInterval(ambient, 7000); } else await ac.suspend();
  b.textContent = on ? 'SOUND ON' : 'SOUND OFF';
  b.setAttribute('aria-pressed', on);
});
document.addEventListener('visibilitychange', () => {
  if (!ac || !on) return;
  clearInterval(pad);
  if (document.hidden) ac.suspend(); else { ac.resume(); pad = setInterval(ambient, 7000); }
});

/* ---------- Screens ---------- */
function show(id) {
  document.querySelectorAll('section').forEach(s => s.hidden = s.id !== id);
  stage.show(id); $('main').scrollTop = 0;
}
for (const [key, m] of Object.entries(MESSAGES)) {
  $('#types').insertAdjacentHTML('beforeend', `<label><input type="radio" name="type" value="${key}"${key === 'love' ? ' checked' : ''}><span>${m.label}</span></label>`);
}
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
  history.replaceState(null, '', location.pathname);
  delete document.body.dataset.type; stage.fx.type = 'special';
  $('#form').reset(); show(b.dataset.go);
}));
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.target);
  const from = cleanName(data.get('from')), to = cleanName(data.get('to'));
  $('#error').textContent = from && to ? '' : 'Please enter both names.';
  if (!from || !to) return;
  wish = { from, to, type: data.get('type') };
  link = location.origin + location.pathname + '?' + new URLSearchParams(wish);
  $('#link').value = link; $('#status').textContent = '';
  show('ready'); stage.fx.volley();
});

/* ---------- Sharing ---------- */
async function copy() {
  try { await navigator.clipboard.writeText(link); return true; }
  catch { $('#link').select(); return document.execCommand('copy'); }
}
document.querySelectorAll('[data-share]').forEach(b => b.addEventListener('click', async () => {
  const kind = b.dataset.share, say = m => $('#status').textContent = m;
  const text = `${wish.to}, ${wish.from} made a New Year 2027 surprise for you ✨`;
  if (kind === 'whatsapp') return window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + link), '_blank', 'noopener');
  if (kind === 'native' && navigator.share) {
    try { await navigator.share({ title: 'NEW YEAR 2027', text, url: link }); }
    catch (err) { if (err.name !== 'AbortError') say('Sharing failed. Use COPY LINK.'); }
    return;
  }
  say(await copy() ? 'Link copied.' : 'Press and hold the link above to copy it.');
}));

/* ---------- Recipient ---------- */
$('#unlock').addEventListener('click', e => {
  e.currentTarget.disabled = true;
  stage.open(); note(220, 0, 1.5, .2, 'triangle'); note(880, .3, 2, .12);
  setTimeout(() => { show('reveal'); stage.fx.volley(); celebrate(); }, 1700);
});
$('#replay').addEventListener('click', () => { stage.fx.volley(); celebrate(); });
if (wish) {
  document.body.dataset.type = stage.fx.type = wish.type;
  $('#rto').textContent = wish.to; $('#rfrom').textContent = wish.from;
  $('#msg').textContent = MESSAGES[wish.type].text;
  show('gift');
}
})();
