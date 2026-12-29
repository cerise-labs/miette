// The first thing that runs: picks the language and writes the words, while the 3D is on its way.
import { T, LANGS, ORDER } from './text.js';

const known = (l) => (l && T[l.slice(0, 2)] ? l.slice(0, 2) : null);
let saved; try { saved = localStorage.getItem('lang'); } catch {}
export const first = known(new URLSearchParams(location.search).get('lang')) || known(saved) || (navigator.languages || []).map(known).find(Boolean) || 'en';
const sel = document.getElementById('lang'); for (const [k, v] of Object.entries(LANGS)) sel.add(new Option(v, k));
document.querySelectorAll('[data-fr]').forEach((e) => (e.textContent = ORDER[e.dataset.fr]));

export function write(l, total = 225) {
  document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l; document.title = `Paris Bakery Map · ${T[l].title}`; sel.value = l;
  document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = (T[l][e.dataset.t] ?? T.en[e.dataset.t]).replace('{n}', total)));
  document.getElementById('privacy').href = `https://miette-paris.github.io/privacy.html?lang=${l}`;
}
write(first); document.documentElement.classList.add('hello');
