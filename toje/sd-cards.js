// Fabrique de cartes SDDrive : une image .sdi avec le menu SDDrive et les .sd choisis.
//
// Chaque carte (son nom, ses .sd dans l'ordre du menu) est gardée dans IndexedDB
// et enregistrée à chaque changement : c'est elle, la configuration de construction.
// Là où le navigateur le permet (Chrome, Edge), on retient le fichier lui-même, pas
// une copie : « Construire » relit donc sa version du moment. Ailleurs (Firefox,
// Safari) la page garde une copie, et redonner un .sd du même nom la remplace.
//
// L'image est un Blob qui désigne les fichiers sans les lire : le wasm n'en calcule
// que le début (partition, FAT, SDDRIVE.SEL) et la place de chacun (WebSdCard).

import { t, locale } from './i18n.js';

const PREFIX = 'sdcard:';
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const megabytes = bytes => `${(bytes / 1e6).toLocaleString(locale, { maximumFractionDigits: 1 })} ${t('Mo')}`;
const isSd = name => /\.sd$/i.test(name);

/**
 * Ajoute `picked` à la carte : un .sd du même nom prend la place de l'ancien, un
 * nouveau va au bout. Rend la nouvelle liste ; `files` n'est pas modifiée.
 */
export function mergeFiles(files, picked) {
  const merged = [...files];
  for (const file of picked) {
    const at = merged.findIndex(f => f.name.toLowerCase() === file.name.toLowerCase());
    if (at < 0) merged.push(file);
    else merged[at] = file;
  }
  return merged;
}

/** Morceaux de l'image : le début, puis chaque fichier à sa place, zéros entre deux. */
export function imageParts(head, offsets, files) {
  const parts = [head];
  files.forEach((file, i) => {
    parts.push(file);
    const gap = offsets[i + 1] - offsets[i] - file.size;
    if (gap > 0) parts.push(new Uint8Array(gap));
  });
  return parts;
}

/** Le fichier d'une entrée, dans sa version du moment ; une erreur si on ne peut pas le relire. */
async function currentFile(entry) {
  if (!entry.handle) return entry.file;
  try {
    const granted = await entry.handle.queryPermission({ mode: 'read' }) === 'granted'
      || await entry.handle.requestPermission({ mode: 'read' }) === 'granted';
    if (granted) return await entry.handle.getFile();
  } catch (e) { console.warn(entry.name, e); }
  throw new Error(t('{name} : fichier introuvable ou lecture refusée, le redonner', { name: entry.name }));
}

/**
 * toje : exports du wasm ; store : save-store.js ; list, create, input : éléments de
 * la section ; onStatus(texte) ; onFailed(texte).
 */
export function createSdCards({ toje, store, list, create, input, onStatus, onFailed }) {
  let open = null;          // carte dépliée
  let onPicked = null;      // suite donnée au choix de fichiers par <input>

  const load = id => store.get(PREFIX + id);
  async function save(id, card) {
    await store.put(PREFIX + id, { ...card, updated: Date.now() });
    await render();
  }

  /** Fait choisir des .sd ; rend des entrées { name, size, handle | file }. */
  async function pick() {
    if (window.showOpenFilePicker) {
      let handles;
      try {
        handles = await window.showOpenFilePicker({ multiple: true,
          types: [{ description: t('Fichiers SDDrive'), accept: { 'application/octet-stream': ['.sd'] } }] });
      } catch { return []; }       // choix annulé
      return Promise.all(handles.map(async handle => ({ name: handle.name, size: (await handle.getFile()).size, handle })));
    }
    return new Promise(resolve => { onPicked = resolve; input.click(); });
  }
  input.addEventListener('change', () => {
    const picked = [...input.files].map(file => ({ name: file.name, size: file.size, file }));
    input.value = '';
    if (onPicked) onPicked(picked);
    onPicked = null;
  });

  async function add(id) {
    const picked = await pick();
    const wanted = picked.filter(f => isSd(f.name) && f.size > 0);
    if (wanted.length < picked.length) onFailed(t('seuls des fichiers .sd non vides vont sur la carte'));
    if (wanted.length === 0) return;
    const card = await load(id);
    await save(id, { ...card, files: mergeFiles(card.files, wanted) });
  }

  async function build(id) {
    const card = await load(id);
    if (card.files.length === 0) { onFailed(t('ajouter d’abord des .sd à cette carte')); return; }
    try {
      const files = [];
      for (const entry of card.files) files.push(await currentFile(entry));
      const names = card.files.map(f => f.name).join('\n');
      const sizes = Float64Array.from(files, f => f.size);
      const image = new Blob(imageParts(toje.sdCardHead(names, sizes), toje.sdCardOffsets(names, sizes), files),
        { type: 'application/octet-stream' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(image);
      link.download = `${card.label.replace(/[\\/:*?"<>|]/g, '_')}.sdi`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      onStatus(t('{name} construite : {size}', { name: link.download, size: megabytes(image.size) }));
      // Tailles du moment, pour l'affichage.
      await save(id, { ...card, files: card.files.map((f, i) => ({ ...f, size: files[i].size })) });
    } catch (e) {
      console.error(e);
      onFailed(t('carte non construite : {error}', { error: e.message || e }));
    }
  }

  function button(text, title, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'keycap small';
    b.textContent = text;
    b.title = title;
    b.addEventListener('click', action);
    return b;
  }

  function label(text, detail) {
    const name = document.createElement('span');
    name.className = 'my-disk-name';
    name.textContent = text;
    const small = document.createElement('small');
    small.textContent = detail;
    name.append(small);
    return name;
  }

  function cardRow(id, card) {
    const row = document.createElement('div');
    row.className = 'my-disk sd-card';
    const total = card.files.reduce((sum, f) => sum + f.size, 0);
    row.append(label(card.label, t('{n} fichier(s) .sd · {size}', { n: card.files.length, size: megabytes(total) })),
      button(t('Construire'), t('Relit les .sd et télécharge l’image .sdi'), () => build(id)),
      button(open === id ? t('Replier') : t('Contenu'), t('Ajouter, retirer ou ranger les .sd'), () => {
        open = open === id ? null : id;
        render();
      }),
      button('✎', t('Renommer'), async () => {
        const wanted = prompt(t('Nom de la carte :'), card.label);
        if (wanted && wanted.trim()) await save(id, { ...card, label: wanted.trim() });
      }),
      button('×', t('Supprimer'), async () => {
        if (!confirm(t('Supprimer « {label} » de ce navigateur ?', { label: card.label }))) return;
        await store.remove(PREFIX + id);
        await render();
      }));
    return row;
  }

  function filesOf(id, card) {
    const box = document.createElement('div');
    box.className = 'sd-card-files';
    const put = files => save(id, { ...card, files });
    const swap = (i, j) => {
      const files = [...card.files];
      [files[i], files[j]] = [files[j], files[i]];
      return put(files);
    };
    card.files.forEach((f, i) => {
      const row = document.createElement('div');
      row.className = 'sd-card-file';
      const up = button('↑', t('Avancer dans le menu'), () => swap(i, i - 1));
      const down = button('↓', t('Reculer dans le menu'), () => swap(i, i + 1));
      up.disabled = i === 0;
      down.disabled = i === card.files.length - 1;
      row.append(label(f.name, megabytes(f.size)), up, down,
        button('×', t('Retirer de la carte'), () => put(card.files.filter(other => other !== f))));
      box.append(row);
    });
    box.append(button(t('Ajouter des .sd…'),
      t('Un .sd du même nom remplace celui de la carte'), () => add(id)));
    return box;
  }

  async function render() {
    const cards = [];
    for (const key of await store.keys(PREFIX)) cards.push([key.slice(PREFIX.length), await store.get(key)]);
    cards.sort((a, b) => a[1].created - b[1].created);
    list.replaceChildren(...cards.flatMap(([id, card]) =>
      open === id ? [cardRow(id, card), filesOf(id, card)] : [cardRow(id, card)]));
  }

  create.addEventListener('click', async () => {
    const wanted = prompt(t('Nom de la carte :'), t('Mes jeux'));
    if (!wanted || !wanted.trim()) return;
    open = newId();
    await save(open, { label: wanted.trim(), created: Date.now(), files: [] });
  });
  render();
}
