const all = (q) => [...document.querySelectorAll(q)];
const fill = (q, text) => all(q).forEach((el) => { el.textContent = text; });
fill('[data-phone]', DETAILS.phone);
fill('[data-email]', DETAILS.email);
all('[data-address]').forEach((el) => { el.replaceChildren(...DETAILS.address.flatMap((line, i) => i ? [document.createElement('br'), line] : [line])); });
all('[data-phone]').forEach((el) => { el.href = 'tel:' + DETAILS.phone.replace(/[^+\d]/g, ''); });
all('[data-email]').forEach((el) => { el.href = 'mailto:' + DETAILS.email; });
if (DETAILS.clientsAreReal) document.getElementById('sample-note').remove();

// Choosing services: the service cards and the quote buttons stay in step
const picked = new Set();
const nameOf = (id) => document.querySelector('#quote .pick[data-service="' + id + '"]').textContent;
all('.pick').forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.service;
  picked.has(id) ? picked.delete(id) : picked.add(id);
  all('.pick[data-service="' + id + '"]').forEach((x) => {
    x.setAttribute('aria-pressed', picked.has(id));
    if (x.classList.contains('add')) x.textContent = picked.has(id) ? 'Added to quote' : 'Add to quote';
  });
  const n = picked.size;
  document.getElementById('quote-button').textContent = n ? 'Get a quote for ' + n + (n === 1 ? ' service' : ' services') : 'Get a quote';
}));

// On phones the services are a swipe row: arrows and counter
const row = document.getElementById('service-row');
const cards = [...row.children];
const prev = document.getElementById('service-prev');
const next = document.getElementById('service-next');
const atEnd = () => row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
function current() {
  if (row.scrollLeft > 4 && atEnd()) return cards.length - 1;
  const x = cards.map((c) => Math.abs(c.offsetLeft - cards[0].offsetLeft - row.scrollLeft));
  return x.indexOf(Math.min(...x));
}
function showCount() {
  const i = current();
  document.getElementById('service-count').textContent = (i + 1) + ' of ' + cards.length;
  prev.disabled = i === 0;
  next.disabled = i === cards.length - 1;
}
function go(step) {
  const c = cards[Math.max(0, Math.min(cards.length - 1, current() + step))];
  row.scrollTo({ left: c.offsetLeft - cards[0].offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
prev.addEventListener('click', () => go(-1));
next.addEventListener('click', () => go(1));
row.addEventListener('scroll', showCount, { passive: true });
addEventListener('resize', showCount);
showCount();

// Both forms open WhatsApp with the message already typed
const val = (id) => document.getElementById(id).value.trim();
function send(form, lines) {
  const status = form.querySelector('.status');
  const to = DETAILS.whatsapp.replace(/\D/g, '');
  if (!to) { status.textContent = 'This is a preview, so requests are not sent yet.'; return; }
  const url = 'https://wa.me/' + to + '?text=' + encodeURIComponent(lines.join('\n'));
  if (!window.open(url, '_blank')) location.href = url;
  status.textContent = 'WhatsApp is opening. Press send there to finish.';
}
document.getElementById('call-form').addEventListener('submit', (e) => {
  e.preventDefault();
  send(e.target, ['Please call me about facility management.', 'Name: ' + val('h1n'), 'Phone: ' + val('h1p'), 'Community: ' + val('h1c')]);
});
document.getElementById('quote-form').addEventListener('submit', (e) => {
  e.preventDefault();
  send(e.target, ['I would like a quote for our community.', 'Community: ' + val('q1'), 'Number of flats: ' + val('q2'), 'Services: ' + ([...picked].map(nameOf).join(', ') || 'Not chosen yet'), 'Name: ' + val('q3'), 'Phone: ' + val('q4')]);
});
