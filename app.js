(() => {
'use strict';
const WISHES = {
  love: { kicker: 'To the one who has my heart', text: 'Every countdown feels special because I have you. May 2027 bring us more laughter, more little moments and more reasons to hold on to each other. Happy New Year, my love ❤️', colors: ['#ff4d8d','#f9a8d4','#c084fc','#fff'], shape: '♥' },
  bff: { kicker: 'Partner in every kind of chaos', text: 'Another year of inside jokes, random calls and terrible plans that become great memories. 2027 is not ready for us. Happy New Year, bestie! 💖', colors: ['#ff5ca8','#34d399','#facc15','#38bdf8','#fb923c'], shape: '■' },
  friend: { kicker: 'For a friend worth keeping', text: 'Thank you for showing up, listening and making ordinary days better. May 2027 give you calm, courage and good news. Happy New Year! 🫂', colors: ['#60a5fa','#818cf8','#22d3ee','#c4b5fd'], shape: '●' },
  family: { kicker: 'From home, with love', text: 'May our home stay warm, our table stay full and everyone we love stay healthy. Wishing you a peaceful and joyful 2027 🪔', colors: ['#fbbf24','#f59e0b','#fde68a','#fff7ed'], shape: '●' },
  special: { kicker: 'For someone truly special', text: 'Some people make the whole year brighter just by being in it. May 2027 return to you all the light you give. Happy New Year ✨', colors: ['#f5c451','#ffe9a3','#d89b24','#fff'], shape: '✦' }
};
const $ = s => document.querySelector(s);
const clean = v => (v || '').replace(/\s+/g, ' ').trim().slice(0, 24);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wishPage = document.body.dataset.page === 'wish';
const q = new URLSearchParams(location.search);
const from = clean(q.get('from')), to = clean(q.get('to'));
const type = Object.hasOwn(WISHES, q.get('type')) ? q.get('type') : 'love';
let theme = wishPage ? WISHES[type] : { colors: ['#8b5cf6','#22d3ee','#f5c451'], shape: '●' };

/* ---------- Canvas: stars, floaters, fireworks ---------- */
const cv = $('#sky'), c = cv.getContext('2d');
let W, H, stars = [], floaters = [], sparks = [], rockets = [], party = false, last = 0, nextRocket = 0;
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d;
  c.setTransform(d, 0, 0, d, 0, 0);
  stars = Array.from({ length: Math.min(110, W * H / 5000 | 0) }, () => ({ x: rand(0, W), y: rand(0, H), r: rand(.4, 1.5), p: rand(0, 7) }));
}
function floater(anywhere) {
  return { x: rand(0, W), y: anywhere ? rand(0, H) : party && type === 'bff' ? -20 : H + 20, v: rand(.3, 1.1) * (party && type === 'bff' ? -1.6 : 1), s: rand(9, 18), p: rand(0, 7), col: pick(theme.colors), ch: party ? pick([theme.shape, theme.shape, '✦', '★']) : '●' };
}
function fill() {
  floaters = Array.from({ length: calm ? 12 : party ? 48 : 28 }, () => floater(true));
  if (!party) floaters.forEach(f => f.s = rand(3, 7));
}
function burst(x, y) {
  const col = pick(theme.colors), n = calm ? 24 : 70;
  for (let i = 0; i < n && sparks.length < 420; i++) {
    const a = i / n * Math.PI * 2;
    let vx = Math.cos(a), vy = Math.sin(a), s = rand(1.5, 4.5);
    if (type === 'love' && party) { // heart-shaped burst
      vx = Math.sin(a) ** 3;
      vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16;
      s = 3.6;
    }
    sparks.push({ x, y, vx: vx * s, vy: vy * s, life: rand(.7, 1), col: type === 'bff' ? pick(theme.colors) : col });
  }
  boom();
}
function launch(x = rand(W * .15, W * .85)) {
  rockets.push({ x, y: H, ty: rand(H * .12, H * .45), col: pick(theme.colors) });
}
function frame(t) {
  const k = Math.min((t - last) / 16.7, 3); last = t;
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#fff';
  for (const s of stars) { c.globalAlpha = .35 + .35 * Math.sin(t / 600 + s.p); c.fillRect(s.x, s.y, s.r, s.r); }
  c.textAlign = 'center';
  floaters.forEach((f, i) => {
    f.y -= f.v * k; f.x += Math.sin(t / 900 + f.p) * .4 * k;
    if (f.y < -30 || f.y > H + 30) { floaters[i] = f = floater(false); if (!party) f.s = rand(3, 7); }
    c.globalAlpha = .55; c.fillStyle = f.col; c.font = f.s + 'px sans-serif';
    c.fillText(f.ch, f.x, f.y);
  });
  c.globalCompositeOperation = 'lighter';
  if (!calm && t > nextRocket) { launch(); nextRocket = t + (party ? rand(500, 1100) : rand(1600, 2800)); }
  rockets = rockets.filter(r => {
    r.y -= 9 * k;
    c.globalAlpha = 1; c.strokeStyle = r.col; c.lineWidth = 2;
    c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.x, r.y + 22); c.stroke();
    if (r.y > r.ty) return true;
    burst(r.x, r.y); return false;
  });
  sparks = sparks.filter(p => {
    p.x += p.vx * k; p.y += p.vy * k; p.vx *= .97 ** k; p.vy = p.vy * .97 ** k + .035 * k; p.life -= .013 * k;
    if (p.life <= 0) return false;
    c.globalAlpha = p.life; c.strokeStyle = p.col; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); c.stroke();
    return true;
  });
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  requestAnimationFrame(frame);
}

/* ---------- Web Audio: original melody + booms ---------- */
let ac, master, musicOn = false, timer;
function tone(f, at, len, vol = .12, wave = 'triangle') {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = wave; o.frequency.value = f;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + .02);
  g.gain.exponentialRampToValueAtTime(.001, at + len);
  o.connect(g).connect(master); o.start(at); o.stop(at + len);
}
function melody() {
  const t = ac.currentTime + .05;
  [523,659,784,988,880,784,659,784, 587,740,880,1047,988,880,784,1047].forEach((f, i) => tone(f, t + i * .28, .55));
  [131,196,147,196].forEach((f, i) => tone(f, t + i * 1.12, 1.1, .1, 'sine'));
}
function boom() {
  if (musicOn) tone(rand(70, 120), ac.currentTime, .5, .2, 'sine');
}
async function setMusic(on) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!ac) { ac = new Ctx(); master = ac.createGain(); master.connect(ac.destination); }
  clearInterval(timer);
  musicOn = on;
  if (on) { await ac.resume(); melody(); timer = setInterval(melody, 4480); }
  else await ac.suspend();
  const b = $('#sound');
  b.textContent = on ? '🔊 Music on' : '🔇 Music off';
  b.setAttribute('aria-pressed', on);
}

/* ---------- Pages ---------- */
function home() {
  $('#maker').addEventListener('submit', e => {
    e.preventDefault();
    const f = $('#from'), t = $('#to');
    for (const el of [f, t]) {
      el.setCustomValidity(clean(el.value) ? '' : 'Please enter a name');
      if (!el.reportValidity()) return;
    }
    const p = new URLSearchParams({ from: clean(f.value), to: clean(t.value), type: new FormData(e.target).get('type') });
    location.href = 'wish.html?' + p;
  });
  document.querySelectorAll('#from,#to').forEach(el => el.addEventListener('input', () => el.setCustomValidity('')));
}
function wish() {
  if (!from || !to) { location.replace('index.html'); return; }
  document.body.dataset.type = type;
  document.querySelectorAll('[data-to]').forEach(e => e.textContent = to);
  $('[data-from]').textContent = from;
  $('#kicker').textContent = theme.kicker;
  $('#message').textContent = theme.text;
  const celebrate = () => [.2, .5, .8, .35, .65].forEach((x, i) => setTimeout(() => launch(W * x), i * 220));
  $('#open').addEventListener('click', e => {
    e.currentTarget.disabled = true;
    $('#gate').classList.add('opened');
    setMusic(true).catch(() => {});
    setTimeout(() => {
      $('#gate').hidden = true; $('#reveal').hidden = false; $('#sound').hidden = !(window.AudioContext || window.webkitAudioContext);
      party = true; fill(); celebrate(); scrollTo(0, 0);
    }, 850);
  });
  $('#sound').addEventListener('click', () => setMusic(!musicOn));
  $('#again').addEventListener('click', () => { celebrate(); scrollTo({ top: 0, behavior: 'smooth' }); });
  document.querySelectorAll('[data-share]').forEach(b => b.addEventListener('click', () => share(b.dataset.share)));
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const a = document.createElement('textarea');
    a.value = text; document.body.append(a); a.select();
    const ok = document.execCommand('copy'); a.remove(); return ok;
  }
}
async function share(kind) {
  const url = location.href, text = `🎆 ${to}, ${from} made a New Year 2027 surprise for you!`;
  const say = m => $('#status').textContent = m;
  const open = u => window.open(u, '_blank', 'noopener');
  if (kind === 'whatsapp') return open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url));
  if (kind === 'facebook') return open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url));
  if ((kind === 'native' || kind === 'instagram') && navigator.share) {
    try { await navigator.share({ title: 'New Year 2027 wish', text, url }); }
    catch (e) { if (e.name !== 'AbortError') say('Sharing failed. Use Copy Link instead.'); }
    return;
  }
  const ok = await copy(url);
  say(!ok ? 'Copy this link: ' + url : kind === 'instagram' ? 'Link copied. Paste it in an Instagram message.' : 'Link copied.');
  if (ok && kind === 'instagram') open('https://www.instagram.com/direct/inbox/');
}

resize(); addEventListener('resize', resize);
wishPage ? wish() : home();
fill();
requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
document.addEventListener('visibilitychange', () => {
  if (!ac || !musicOn) return;
  if (document.hidden) { clearInterval(timer); ac.suspend(); } else setMusic(true);
});
})();
