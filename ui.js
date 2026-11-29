import { icon } from './icons.js?v=2.2.0';
export const $ = selector => document.querySelector(selector);
export function esc(value = '') { return String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }
export function imageUrl(value) { try { const url = new URL(value); return url.protocol === 'https:' ? esc(url.href) : ''; } catch { return ''; } }
export function formatTime(value, full = false) {
  if (!value || Number.isNaN(Date.parse(value))) return '—';
  return new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', ...(full ? { year: 'numeric' } : {}) }).format(new Date(value));
}
export function eventDate(event) { return new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date(event.date + 'T12:00:00+08:00')); }
export function toast(message) { const el = $('#toast'); clearTimeout(toast.timer); el.textContent = message; el.hidden = false; toast.timer = setTimeout(() => { el.hidden = true; }, 6000); }
export function modal(html, wide = false) {
  const el = $('#modal'); el.classList.toggle('modal-poster', wide); $('#modalContent').innerHTML = html;
  if (!el.open) el.showModal();
}
export function closeModal() { $('#modal').close(); }
export function formError(message) { const el = $('#modalContent .form-error'); if ($('#modal')?.open && el) { el.textContent = message; el.focus(); } else toast(message); }
export const formErrorHtml = '<p class="form-error" tabindex="-1" role="alert"></p>';
export function celebrate(title, description = '', emblem = 'spark') {
  const el = $('#celebration'); clearTimeout(celebrate.timer);
  el.innerHTML = `${icon(emblem)}<strong>${esc(title)}</strong><span>${esc(description)}</span>`; el.dataset.kind = emblem; el.hidden = false;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 25; i++) {
      const confetti = document.createElement('i'); confetti.className = 'confetti';
      Object.assign(confetti.style, { left: `${Math.random() * 100}%`, background: ['#d46545','#d9b64c','#799f70','#78aaa6'][i % 4], animationDelay: `${Math.random() * .4}s`, borderRadius: i % 2 ? '4px' : '0' });
      document.body.append(confetti); setTimeout(() => confetti.remove(), 2600);
    }
  }
  celebrate.timer = setTimeout(() => { el.hidden = true; }, 3300);
}
export function eventDetails(event) {
  return `<div class="event-details"><div>${icon('clock')}<div><small>聚會日期</small><p>${esc(eventDate(event))}</p></div></div><div>${icon('meal')}<div><small>一起赴席</small><p>${esc(event.mealTime)} 用餐 · ${esc(event.meetingTime)} 開始聚會</p></div></div><div>${icon('location')}<div><small>聚會地點</small><p>${esc(event.location)}</p></div></div></div>`;
}
