/* Balaji Properties — site behaviour */
const PHONE = '918105819378';

/* ADD REAL LISTINGS HERE. Leave empty until you have confirmed details.
   { title:'...', type:'Residential Sites', locality:'Gokulam', size:'30×40',
     note:'...', image:'assets/images/listing-1.jpg' }  (note and image are optional) */
const LISTINGS = [];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const waURL = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
document.documentElement.classList.add('js');

/* Header, menu, back to top */
const header = $('#header'), burger = $('#burger'), toTop = $('#top');
const setMenu = open => {
  header.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
};
burger.addEventListener('click', () => setMenu(!header.classList.contains('open')));
$$('#nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
matchMedia('(min-width:1180px)').addEventListener('change', () => setMenu(false));
const onScroll = () => {
  header.classList.toggle('solid', scrollY > 40);
  toTop.classList.toggle('show', scrollY > 700);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => scrollTo({ top: 0 }));

/* Scroll reveal and lazy background images (.jpg overrides the .svg artwork) */
const loadBg = el => el.style.backgroundImage =
  `url("assets/images/${el.dataset.bg}.jpg"), url("assets/images/${el.dataset.bg}.svg")`;
if ('IntersectionObserver' in window) {
  const watch = (items, fn, options) => {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); }
    }), options);
    items.forEach(i => io.observe(i));
  };
  watch($$('.reveal'), el => el.classList.add('in'), { threshold: 0.05 });
  watch($$('[data-bg]'), loadBg, { rootMargin: '400px' });
} else {
  $$('.reveal').forEach(el => el.classList.add('in'));
  $$('[data-bg]').forEach(loadBg);
}

/* Property finder */
const state = { type: '', locality: '', size: '' };
const search = $('#search');
const clean = s => s.toLowerCase().replace(/[×*]/g, 'x').replace(/\s*x\s*/g, 'x').trim();

function render() {
  if (state.type === 'Premium Flats') state.size = '';
  $$('[data-filter]').forEach(group => $$('.chip', group).forEach(c => {
    c.setAttribute('aria-pressed', state[group.dataset.filter] === c.dataset.value);
    if (group.dataset.filter === 'size') c.disabled = state.type === 'Premium Flats';
  }));
  const q = clean(search.value);
  const chosen = Object.values(state).filter(Boolean);
  const matches = LISTINGS.filter(p =>
    Object.keys(state).every(k => !state[k] || p[k] === state[k]) &&
    (!q || clean([p.title, p.type, p.locality, p.size, p.note].join(' ')).includes(q)));

  const list = $('#listings');
  list.replaceChildren(...matches.map(p => {
    const card = document.createElement('article');
    card.className = 'listing';
    if (p.image) {
      const img = Object.assign(document.createElement('img'), { src: p.image, alt: p.title, loading: 'lazy' });
      card.append(img);
    }
    const add = (tag, text) => card.append(Object.assign(document.createElement(tag), { textContent: text }));
    add('h3', p.title);
    add('p', [p.type, p.locality, p.size, p.note].filter(Boolean).join(' · '));
    const a = Object.assign(document.createElement('a'), {
      className: 'link', textContent: 'Enquire →', target: '_blank', rel: 'noopener',
      href: waURL(`Hello Balaji Properties, I am interested in: ${p.title} (${p.locality}).`) });
    card.append(a);
    return card;
  }));

  const wanted = [...chosen, search.value.trim()].filter(Boolean).join(', ');
  $('#status').textContent = matches.length ? `${matches.length} listing(s) shown.`
    : wanted ? `Your selection: ${wanted}` : '';
  $('#enquiry-text').textContent = wanted
    ? 'Send us this requirement and our team will tell you what is currently available.'
    : 'Current availability is shared directly by our team.';
  $('#enquiry-link').href = waURL('Hello Balaji Properties, I am looking for a property in Mysore.' +
    (wanted ? ` My requirement: ${wanted}.` : '') + ' Please share what is currently available.');
}
$$('[data-filter] .chip').forEach(c => c.addEventListener('click', () => {
  const key = c.parentElement.dataset.filter;
  state[key] = state[key] === c.dataset.value ? '' : c.dataset.value;
  render();
}));
$$('.category').forEach(b => b.addEventListener('click', () => {
  state.type = b.dataset.type; render();
  $('.finder').scrollIntoView();
}));
search.addEventListener('input', render);
$('#reset').addEventListener('click', () => {
  state.type = state.locality = state.size = ''; search.value = ''; render();
});
render();

/* Forms */
const today = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
$('#date').min = today();

function problem(el) {
  const v = el.value.trim();
  if (el.required && !v) return 'Please fill in this field.';
  if (el.hasAttribute('data-phone')) {
    const digits = v.replace(/[\s\-()]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, '');
    if (!/^[6-9]\d{9}$/.test(digits)) return 'Enter a valid 10-digit Indian mobile number.';
  }
  if (el.type === 'date' && v < today()) return 'Choose today or a later date.';
  return '';
}
function check(el) {
  const msg = problem(el);
  el.setAttribute('aria-invalid', !!msg);
  el.setAttribute('aria-describedby', el.id + '-err');
  $('#' + el.id + '-err').textContent = msg;
  return !msg;
}
$$('form').forEach(form => {
  const fields = $$('input,select,textarea', form);
  fields.forEach(el => el.addEventListener('input', () => {
    if (el.getAttribute('aria-invalid') === 'true') check(el);
  }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = fields.filter(el => !check(el));
    if (bad.length) return bad[0].focus();
    const lines = fields.filter(el => el.value.trim()).map(el =>
      `${el.labels[0].firstChild.textContent.trim()}: ${el.value.trim()}`);
    const url = waURL(`Hello Balaji Properties.\n*${form.dataset.title}*\n${lines.join('\n')}`);
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    const note = $('.form-note', form);
    note.innerHTML = 'Press send in WhatsApp to complete your enquiry. Did it not open? <a target="_blank" rel="noopener">Open WhatsApp</a>.';
    $('a', note).href = url;
  });
});

/* Gallery and lightbox: add assets/images/deal-1.jpg ... deal-5.jpg */
const shots = $$('.shot'), box = $('#lightbox'), big = $('img', box);
let current = 0;
shots.forEach(shot => {
  const img = $('img', shot);
  img.onload = () => { img.hidden = false; shot.dataset.ready = '1'; };
  img.loading = 'eager';
  img.src = shot.dataset.src;
});
function show(i) {
  current = (i + shots.length) % shots.length;
  const s = shots[current], ready = s.dataset.ready === '1';
  big.hidden = !ready; $('.lb-empty', box).hidden = ready;
  if (ready) { big.src = s.dataset.src; big.alt = s.dataset.caption; }
  $('figcaption', box).textContent = s.dataset.caption;
}
shots.forEach((s, i) => s.addEventListener('click', () => { show(i); box.showModal(); }));
$('.lb-close', box).addEventListener('click', () => box.close());
$('.prev', box).addEventListener('click', () => show(current - 1));
$('.next', box).addEventListener('click', () => show(current + 1));
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});
