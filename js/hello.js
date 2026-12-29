// The first thing that runs: picks the language and writes the words, while the 3D is on its way.
import { T, LANGS, ORDER } from './text.js';
import { GUIDES } from './guides.js'; // written by scripts/build-site.mjs

const known = (l) => (l && T[l.slice(0, 2)] ? l.slice(0, 2) : null);
let saved; try { saved = localStorage.getItem('lang'); } catch {}
// Every language has its own address (/es/, /fr/…): that one wins. English lives at the root.
const here = location.pathname.match(/^\/([a-z]{2})\//)?.[1];
export const first = known(here) || known(new URLSearchParams(location.search).get('lang')) || known(saved) || (navigator.languages || []).map(known).find(Boolean) || 'en';
const sel = document.getElementById('lang'); for (const [k, v] of Object.entries(LANGS)) sel.add(new Option(v, k));
document.querySelectorAll('[data-fr]').forEach((e) => (e.textContent = ORDER[e.dataset.fr]));

let lang = first, classes = [];
/** The three best croissant classes, those given in the reader's language first, as in the app. */
const GYG = { fr: 'fr-fr/', es: 'es-es/', de: 'de-de/', it: 'it-it/', pt: 'pt-pt/', zh: 'zh-cn/', ja: 'ja-jp/' };
function showClasses() {
  const top = [...classes].sort((a, z) => z.languages.includes(lang) - a.languages.includes(lang) || z.score - a.score).slice(0, 3), num = (n, d = 0) => n.toLocaleString(document.documentElement.lang, { minimumFractionDigits: d });
  document.getElementById('classes').replaceChildren(...top.map((c) => {
    const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), i = document.createElement('i'); a.href = c.provider === 'GetYourGuide' ? c.url.replace('getyourguide.com/', `getyourguide.com/${GYG[lang] ?? ''}`) : c.url; a.target = '_blank'; a.rel = 'sponsored noopener';
    b.textContent = c.titles[lang] ?? c.title; i.textContent = [`★ ${num(c.rating, 1)} (${num(c.reviews)})`, c.hours && T[lang].hrs.replace('{h}', num(c.hours)), c.provider].filter(Boolean).join(' · '); const go = document.createElement('span'); go.textContent = T[lang].book; a.append(b, i, go); li.append(a); return li;
  }));
}

export function write(l, total = 225) {
  document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l; document.title = `${T[l].title} | Paris Bakery Map`; sel.value = l;
  document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = (T[l][e.dataset.t] ?? T.en[e.dataset.t]).replace('{n}', total)));
  document.getElementById('guides').innerHTML = GUIDES[l];
  document.getElementById('privacy').href = `https://miette-paris.github.io/privacy.html?lang=${l}`;
  const q = new URLSearchParams(location.search); q.delete('lang');
  history.replaceState(history.state, '', `${l === 'en' ? '/' : `/${l}/`}${q.size ? `?${q}` : ''}${location.hash}`);
  lang = l; showClasses();
}
fetch('/models/classes.json').then((r) => r.json()).then((c) => { classes = c; showClasses(); }).catch(() => {});
sel.onchange = () => write(sel.value); // main.js takes over once the 3D is there
write(first); document.documentElement.classList.add('hello');
