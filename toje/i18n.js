// Langue de la page : français (d'origine) ou anglais.
//
// Choix, dans l'ordre : paramètre d'adresse ?lang=fr|en (retenu ensuite),
// préférence enregistrée (toje.lang, comme les autres préférences), sinon
// langue du navigateur — « fr… » donne le français, toute autre l'anglais.
// Hors navigateur (recettes node --test), toujours le français.
//
// Le texte français est la clé : t('Pause') rend la traduction anglaise quand
// elle existe, le français sinon. Une chaîne absente du dictionnaire reste donc
// lisible, en français, plutôt que de casser la page.
import { EN } from './i18n-en.js';

const KEY = 'toje.lang';
const LANGS = ['fr', 'en'];

function stored() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

function store(value) {
  try { localStorage.setItem(KEY, JSON.stringify(value)); } catch { /* stockage indisponible */ }
}

function resolve() {
  if (typeof document === 'undefined') return 'fr';
  const asked = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(asked)) { store(asked); return asked; }
  const saved = stored();
  if (LANGS.includes(saved)) return saved;
  return String(navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export const lang = resolve();
/** Locale des dates (toLocaleString) : jour/mois/année et 24 h dans les deux langues. */
export const locale = lang === 'en' ? 'en-GB' : 'fr-FR';

const dictionary = lang === 'en' ? EN : {};

/** Le texte dans la langue de la page ; {nom} est remplacé par vars.nom. */
export function t(french, vars) {
  const text = dictionary[french] ?? french;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (all, name) => (name in vars ? String(vars[name]) : all));
}

/** Change de langue : retenue, puis la page est rechargée (sans ?lang=, qui l'emporterait). */
export function setLang(value) {
  if (!LANGS.includes(value) || value === lang) return;
  store(value);
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  location.replace(url.href);
}

const ATTRIBUTES = ['title', 'aria-label', 'placeholder', 'alt'];
// Typographie française : espace avant « ? ! : ; », que l'anglais n'a pas.
const PUNCTUATION = /^[?!:;]$/;
const squeeze = s => s.replace(/\s+/g, ' ').trim();

/**
 * Traduit le balisage statique sous `root` : nœuds de texte (correspondance
 * exacte, espaces autour gardés), attributs title, aria-label, placeholder,
 * alt, et le contenu entier des éléments marqués data-i18n-html (un paragraphe
 * dont le texte est entrecoupé de balises : la clé est son HTML, espaces
 * resserrés). Pose aussi la langue du document.
 */
export function translateDom(root = document.documentElement) {
  document.documentElement.lang = lang;
  if (lang === 'fr') return;
  for (const el of root.querySelectorAll('[data-i18n-html]')) {
    const html = dictionary[squeeze(el.innerHTML)];
    if (html) el.innerHTML = html;
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: node => (node.parentElement && node.parentElement.closest('script, style')
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.nodeValue;
    const key = squeeze(text);
    if (!key) continue;
    if (PUNCTUATION.test(key)) { node.nodeValue = text.trimStart(); continue; }
    const english = dictionary[key];
    if (english === undefined) continue;
    const [, before, after] = /^(\s*)[\s\S]*?(\s*)$/.exec(text);
    node.nodeValue = before + english + after;
  }
  for (const el of [root, ...root.querySelectorAll('*')]) {
    for (const name of ATTRIBUTES) {
      const value = el.getAttribute(name);
      if (value === null) continue;
      const english = dictionary[squeeze(value)];
      if (english !== undefined) el.setAttribute(name, english);
    }
  }
  const description = document.querySelector('meta[name="description"]');
  if (description) {
    const english = dictionary[description.content];
    if (english) description.content = english;
  }
}
