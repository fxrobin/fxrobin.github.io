// Page verrouillée sur un jeu : un site qui présente un jeu le fait lancer par
// une adresse, sans bibliothèque ni fichier à ouvrir.
//
//   /toje/?media=/releases/rick/rick-dangerous.fd&titre=Rick+Dangerous
//
// `media` se répète pour un jeu sur plusieurs disquettes, dans l'ordre : la
// première démarre au lecteur 1, la deuxième attend au lecteur 2 (un jeu qui la
// cherche là la trouve), et chacune reste à portée de main sous « Disquettes du
// jeu » — un jeu qui demande « insérez la disquette 2 » au lecteur 1 l'y reçoit
// sans redémarrer. Une carte SDDrive (.sd) ou une cartouche (.rom) démarre de
// même. L'extension décide, comme pour la bibliothèque.
//
// Un média peut être hébergé ailleurs sur le web, et zippé :
//
//   /toje/?media=https://exemple.org/jeux/mon-jeu.zip
//
// Une pièce jointe de forum (…/download/file.php?id=208) convient aussi : son vrai
// nom, absent de l'adresse, est donné par le relais ; de même une page de partage
// grosfichiers.com. L'archive (.zip, .7z) est
// ouverte dans la page ; ses disquettes, cartes et cartouches
// prennent sa place dans la liste, dans l'ordre naturel de leurs noms (disk1,
// disk2…). Le site qui l'héberge doit autoriser la lecture depuis une autre
// page (en-tête CORS) : GitHub (raw.githubusercontent.com, Pages) le fait.

import { formatOf } from './library.js';
import { titleOf, baseName } from './titles.js';
import { isZip, unzip } from './zip-reader.js';
import { is7z, un7z } from './seven-zip.js';
import { joinVolumes, volumeOf } from './split-archive.js';
import { t } from './i18n.js';

/** Disquette (.fd, .sap), carte (sd), cartouche (rom), archive, ou null. */
function kindOf(name) {
  if (/\.(zip|7z)$/i.test(name) || volumeOf(name)) return 'archive';
  if (/\.sap$/i.test(name)) return 'disk';
  const format = formatOf(name);
  return format === 'fd' ? 'disk' : format;
}
export const isDisk = name => kindOf(name) === 'disk';

/** Nom de fichier d'une adresse de média : son dernier segment, décodé. */
function fileName(url) {
  return decodeURIComponent(new URL(url).pathname.split('/').pop());
}

/**
 * Adresse lisible d'un média : la page GitHub d'un fichier (/blob/, ou son lien
 * /raw/, qui redirige sans CORS) devient l'adresse du fichier lui-même.
 */
export function directUrl(url) {
  const m = /^https?:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\/([^?#]+)/.exec(url);
  return m ? `https://raw.githubusercontent.com/${m[1]}/${m[2]}` : url;
}

/** Page de partage GrosFichiers : le relais en suit le lien de téléchargement. */
const SHARE_PAGE = /^https?:\/\/(www\.)?grosfichiers\.com\/([a-z]{2}\/)?[A-Za-z0-9]+_[A-Za-z0-9]+\/?$/;

/**
 * Le média d'une adresse, { url, name }, ou null si elle n'en désigne pas un.
 * `unnamed` : un téléchargement (file.php?id=208) dont l'adresse ne dit pas le
 * nom ; on ne saura qu'à la réponse si c'est un média.
 */
export function mediaAt(value, base = undefined) {
  let url;
  try { url = new URL(value, base); } catch { return null; }
  if (!/^https?:$/.test(url.protocol)) return null;
  const name = fileName(url.href);
  if (kindOf(name)) return { url: directUrl(url.href), name };
  const unnamed = /\.php$/i.test(url.pathname) || url.search || SHARE_PAGE.test(url.href);
  return unnamed ? { url: url.href, name: name || url.host, unnamed: true } : null;
}

/**
 * Le jeu imposé par l'adresse de la page, ou null : { title, key, media }, où
 * media = [{ url, name }]. `untitled` : son titre viendra du fichier téléchargé. Seuls les médias http(s) d'extension connue comptent
 * (un chemin relatif se résout contre la page).
 */
export function lockedGame(search, base) {
  const params = new URLSearchParams(search);
  const media = params.getAll('media').map(value => mediaAt(value, base)).filter(Boolean);
  if (media.length === 0) return null;
  const [first] = media;
  const given = (params.get('titre') || '').trim();
  if (!first.unnamed) return { title: given || titleOf(first.name), key: baseName(first.name), media };
  // Tous les fichiers d'un forum se nomment file.php : la clé des parties est l'adresse.
  const { host, pathname, search: query } = new URL(first.url);
  return { title: given || host, key: host + pathname + query, media, untitled: !given };
}

/** Les parties d'un jeu verrouillé restent les siennes : préfixe dans le magasin. */
export function scopedStore(store, prefix) {
  return {
    get: key => store.get(prefix + key),
    put: (key, value) => store.put(prefix + key, value),
    remove: key => store.remove(prefix + key),
    keys: async p => (await store.keys(prefix + p)).map(k => String(k).slice(prefix.length)),
  };
}

/** Média lançable (pas une archive) : ce qu'on retient dans un zip. */
const playable = name => { const k = kindOf(name); return k !== null && k !== 'archive'; };

/** Le site du média refuse la lecture depuis la page (ou est injoignable). */
export class BlockedMedia extends Error {
  constructor(media, message) {
    super(message);
    this.media = media;
  }
}

/**
 * Relais CORS publics, essayés dans l'ordre quand le site du média refuse la
 * lecture depuis la page (release GitHub, site perso). Chacun rend l'adresse
 * relayée. Ce sont des services tiers : ils voient l'adresse du média, leurs
 * conditions et leur disponibilité peuvent changer — d'où plusieurs, et le
 * recours « télécharger puis ouvrir » quand aucun ne répond.
 */
// corsproxy.io n'y est plus : sans compte et domaine déclaré, il est réservé au
// développement (403 depuis un site en production, d'après sa documentation).
export const PUBLIC_RELAYS = [
  url => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
  url => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
];

/**
 * Relais donnés par l'adresse de la page (`&relais=https://mon-relais/?url=`,
 * répétable) : l'adresse du média, encodée, est ajoutée au bout. Ils passent
 * avant les relais publics — un site qui a son propre relais s'en sert.
 */
export function relaysOf(search) {
  return prefixRelays(new URLSearchParams(search).getAll('relais'));
}

/** Préfixes de relais → fonctions (l'adresse du média, encodée, va au bout). */
const prefixRelays = prefixes => prefixes
  .filter(r => /^https?:\/\//.test(r))
  .map(prefix => url => prefix + encodeURIComponent(url));

/**
 * Relais du site : `relais.txt` posé à côté de la page, un préfixe par ligne
 * (`#` commente). Le moyen de brancher une fois pour toutes un relais à soi
 * (toje-web/relay/cloudflare-worker.js) sans le répéter dans chaque adresse.
 * Absent : aucun.
 */
export async function siteRelays(base) {
  try {
    const response = await fetch(new URL('relais.txt', base), { cache: 'no-cache' });
    if (!response.ok) return [];
    return prefixRelays((await response.text()).split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')));
  } catch {
    return [];
  }
}

const isArchive = bytes => isZip(bytes) || is7z(bytes);

/**
 * Un relais rend parfois une page d'erreur HTML avec un statut 200 : on ne
 * garde que des octets qui ressemblent au média attendu.
 */
function plausible(name, bytes) {
  if (bytes.length === 0) return false;
  if (kindOf(name) === 'archive' && !volumeOf(name)) return isArchive(bytes);   // un volume n'a pas de signature
  const head = new TextDecoder().decode(new Uint8Array(bytes.buffer, bytes.byteOffset, Math.min(64, bytes.length)));
  return !/^\s*(<!doctype|<html|<\?xml|\{)/i.test(head);
}

/** Corps d'une réponse ; `onProgress(octets reçus)` au fil de l'arrivée. */
async function bodyOf(response, onProgress) {
  if (!onProgress || !response.body) return new Int8Array(await response.arrayBuffer());
  const chunks = [];
  let received = 0;
  const reader = response.body.getReader();
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    chunks.push(part.value);
    received += part.value.length;
    onProgress(received);
  }
  const bytes = new Int8Array(received);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.length;
  }
  return bytes;
}

async function fetchBytes(url, onProgress) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const name = response.headers.get('X-Media-Name');   // notre relais (cloudflare-worker.js)
  return { bytes: await bodyOf(response, onProgress), name: name && decodeURIComponent(name) };
}

/**
 * Octets d'un média : en direct, sinon par un relais si son site refuse la
 * page (rend aussi `via`, l'hôte du relais), sinon BlockedMedia. `name` est le
 * nom du fichier s'il a été donné par la réponse, sinon celui de l'adresse.
 */
async function download(m, relays, onProgress) {
  const other = typeof location !== 'undefined' && new URL(m.url).origin !== location.origin;
  // Une pièce jointe de forum va droit au relais : lui seul en dit le nom, et un
  // essai direct, toujours refusé, compterait dans la limite de requêtes du forum.
  if (!(other && m.unnamed)) {
    try {
      return { name: m.name, bytes: (await fetchBytes(m.url, onProgress)).bytes, via: null };
    } catch (e) {
      // fetch ne distingue pas réseau coupé et refus CORS : le navigateur cache
      // la cause. Un statut HTTP, lui, est une vraie réponse du site.
      if (!other || !(e instanceof TypeError)) throw new Error(`${m.name} : ${e.message}`);
    }
  }
  for (const relay of relays) {
    const url = relay(m.url);
    const host = new URL(url).host;
    try {
      const { bytes, name } = await fetchBytes(url, onProgress);
      if (plausible(m.name, bytes)) return { name: (m.unnamed && name) || m.name, bytes, via: host };
      const head = new TextDecoder().decode(new Uint8Array(bytes.buffer, bytes.byteOffset, Math.min(120, bytes.length)));
      console.warn(`relais ${host} : réponse qui n'est pas ${m.name} (${bytes.length} octets) : ${head}`);
    } catch (e) {
      // Un statut HTTP du relais (403 : domaine non déclaré, 429 : quota) dit
      // pourquoi ; un TypeError, que le relais lui-même n'envoie pas de CORS.
      console.warn(`relais ${host} : ${e.message}`);
    }
  }
  throw new BlockedMedia(m,
    t('{name} : {host} refuse la lecture depuis cette page (pas d\'en-tête CORS), ou est injoignable', { name: m.name, host: new URL(m.url).host }));
}

/**
 * Un média téléchargé, ou les médias d'une archive : [{ name, bytes }]. Une
 * archive se reconnaît à son nom ou à sa signature (un lien de téléchargement
 * n'a pas toujours la bonne extension).
 */
export async function expand(name, bytes) {
  if (kindOf(name) !== 'archive' && !isArchive(bytes)) {
    if (!playable(name)) throw new Error(t('{name} : ni disquette, ni carte, ni cartouche', { name }));
    return [{ name, bytes }];
  }
  const inside = oneFormatPerGame(withoutLoneFaces(is7z(bytes) ? un7z(bytes, playable) : await unzip(bytes, playable)));
  if (inside.length === 0) throw new Error(t('{name} : aucune disquette, carte ou cartouche dans l\'archive', { name }));
  return inside;
}

/** Ordre de préférence quand un jeu est livré en plusieurs formats. */
const PREFERRED = ['fd', 'sap', 'sd', 'rom'];
const extOf = name => name.toLowerCase().split('.').pop();
const stemOf = name => name.replace(/\.[^.]+$/, '').toLowerCase();

const TWO_FACES = 2 * 80 * 16 * 256;

/**
 * Un .sap ne porte qu'une face : jeu.fd (deux faces) est souvent livré avec
 * jeu_0.sap et jeu_1.sap, la même disquette. Ces faces ne sont pas des disquettes
 * de plus, et le jeu ne démarre pas sur l'une d'elles seule.
 */
function withoutLoneFaces(files) {
  const whole = new Set(files.filter(f => extOf(f.name) === 'fd' && f.bytes.length === TWO_FACES).map(f => stemOf(f.name)));
  return files.filter(f => {
    const face = /^(.+)_[01]\.sap$/.exec(f.name.toLowerCase());
    return !(face && whole.has(face[1]));
  });
}

/**
 * Une archive livre souvent le même jeu en plusieurs formats (NyanCatTO8.fd,
 * .sd, .hfe) : on n'en garde qu'un par nom, la disquette d'abord. Monter aussi
 * la carte SD changerait le démarrage (la carte prend la main au menu).
 */
function oneFormatPerGame(files) {
  const best = new Map();
  for (const f of files) {
    const key = stemOf(f.name);
    const kept = best.get(key);
    if (!kept || PREFERRED.indexOf(extOf(f.name)) < PREFERRED.indexOf(extOf(kept.name))) best.set(key, f);
  }
  return files.filter(f => best.get(stemOf(f.name)) === f);
}

/**
 * Télécharge les médias du jeu ; rend [{ name, bytes, label }] dans l'ordre. Un
 * jeu `untitled` prend pour titre le nom du premier fichier reçu. Les volumes
 * d'une archive découpée comptent pour un seul fichier.
 * `askUser(media)`, s'il est donné, est appelé pour un média que son site
 * refuse de servir à la page (lien de release GitHub, site perso sans CORS) :
 * il rend { name, bytes } du fichier que le visiteur a téléchargé lui-même.
 * Avant cela, `relays` (relais CORS, cf. PUBLIC_RELAYS) sont essayés ;
 * `onRelay(media, hôte)` dit lequel a servi ;
 * `onProgress(octets)` suit le fichier en cours de téléchargement.
 */
export async function fetchMedia(game, askUser = null, relays = PUBLIC_RELAYS, onRelay = null, onProgress = null) {
  const one = async m => {
    try {
      const file = await download(m, relays, onProgress);
      if (file.via && onRelay) onRelay(m, file.via);
      return file;
    } catch (e) {
      if (!(e instanceof BlockedMedia) || !askUser) throw e;
      return askUser(m);
    }
  };
  const received = [];
  // Un à la fois : deux demandes « télécharge-le » à l'écran en même temps
  // seraient illisibles.
  for (const m of game.media) received.push(await one(m));
  const files = joinVolumes(received);
  if (game.untitled) {
    game.title = titleOf(files[0].name);
    game.untitled = false;
  }
  return labelled(await expandAll(files), game.title);
}

/** Médias de plusieurs fichiers, archives ouvertes. */
async function expandAll(files) {
  return (await Promise.all(files.map(f => expand(f.name, f.bytes)))).flat();
}

/** Médias de fichiers du visiteur [{ name, bytes }], nommés d'après le premier. */
export async function openFiles(files) {
  const joined = joinVolumes(files);
  return labelled(await expandAll(joined), titleOf(joined[0].name));
}

/** Nomme les médias d'un jeu : « titre », ou « titre — disquette n » s'il en a plusieurs. */
export function labelled(files, gameTitle) {
  const disks = files.filter(f => isDisk(f.name));
  return files.map(f => {
    const rank = disks.indexOf(f);
    const label = disks.length > 1 && rank >= 0 ? t('{title} — disquette {n}', { title: gameTitle, n: rank + 1 }) : gameTitle;
    return { ...f, label };
  });
}

/**
 * Rangée « Disquettes du jeu » : chaque disquette, avec de quoi la glisser au
 * lecteur 1 ou 2. `insert(entry, drive)` fait l'insertion. Masquée pour un jeu
 * d'une seule disquette.
 */
export function renderGameDisks(container, entries, insert) {
  const disks = entries.filter(e => isDisk(e.name));
  container.hidden = disks.length < 2;
  container.replaceChildren();
  if (container.hidden) return;
  const title = document.createElement('p');
  title.className = 'menu-note';
  title.textContent = t('Disquettes du jeu : la glisser au lecteur demandé, sans redémarrer');
  container.append(title);
  disks.forEach((entry, i) => {
    const row = document.createElement('div');
    row.className = 'opt-row';
    const text = document.createElement('span');
    text.className = 'opt-text';
    text.textContent = t('Disquette {n}', { n: i + 1 });
    const seg = document.createElement('span');
    seg.className = 'segmented';
    for (const drive of [0, 1]) {
      const b = document.createElement('button');
      b.className = 'seg-item';
      b.textContent = t('Lecteur {n}', { n: drive + 1 });
      b.title = t('Glisse la disquette {i} dans le lecteur {drive}', { i: i + 1, drive: drive + 1 });
      b.addEventListener('click', () => insert(entry, drive));
      seg.append(b);
    }
    row.append(text, seg);
    container.append(row);
  });
}
