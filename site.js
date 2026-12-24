const all = (q) => [...document.querySelectorAll(q)];
const fill = (q, text) => all(q).forEach((el) => { el.textContent = text; });
fill('[data-company]', DETAILS.company);
fill('[data-phone]', DETAILS.phone);
fill('[data-email]', DETAILS.email);
fill('[data-address]', DETAILS.address);
fill('[data-areas]', DETAILS.areas);
if (DETAILS.detailsAreReal) {
  document.getElementById('sample-note').remove();
  const digits = DETAILS.phone.replace(/\D/g, '');
  all('[data-phone]').forEach((el) => { el.href = 'tel:+' + (digits.length === 10 ? '91' + digits : digits); });
  all('[data-email]').forEach((el) => { el.href = 'mailto:' + DETAILS.email; });
}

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

// Both forms open WhatsApp with the message already typed
const val = (id) => document.getElementById(id).value.trim();
function send(form, lines) {
  const status = form.querySelector('.status');
  const to = DETAILS.whatsapp.replace(/\D/g, '');
  if (!to) { status.textContent = 'This is a sample site, so requests are not sent yet.'; return; }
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
