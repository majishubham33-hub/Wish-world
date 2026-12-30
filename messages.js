'use strict';
const MESSAGES = {
  love: { label: 'LOVE ❤️', text: 'You turn ordinary days into the ones I want to remember. In 2027, I wish for more quiet moments, more shared laughter and your hand in mine through all of it.' },
  bff: { label: 'BEST FRIEND 💛', text: 'You know all my stories, mostly because you caused half of them. May 2027 bring us more bad jokes, brave plans and photos we can never post. I would choose you as my partner in chaos every single time.' },
  friend: { label: 'FRIENDSHIP ✨', text: 'Good friends make a year feel lighter. Thank you for your time, your honesty and your company. May 2027 open kind doors for you and give us many reasons to celebrate.' },
  family: { label: 'FAMILY 🏡', text: 'Wherever life takes us, home is the people we carry with us. May 2027 bring our family good health, peaceful mornings and long meals together.' },
  special: { label: 'SPECIAL PERSON 🌟', text: 'Some people change a year simply by being in it. May 2027 give you back the warmth you so freely give, and remind you how much you matter.' }
};
function cleanName(value) {
  const s = String(value || '').normalize('NFC').replace(/[\u0000-\u001f<>\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim();
  return Array.from(s).slice(0, 30).join('');
}
function readWish(search) {
  const q = new URLSearchParams(search);
  const from = cleanName(q.get('from')), to = cleanName(q.get('to'));
  const type = Object.prototype.hasOwnProperty.call(MESSAGES, q.get('type')) ? q.get('type') : 'special';
  return from && to ? { from, to, type } : null;
}
if (typeof module !== 'undefined') module.exports = { MESSAGES, cleanName, readWish };
