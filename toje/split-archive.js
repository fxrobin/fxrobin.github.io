// Archive découpée en volumes par 7-Zip (« jeu.zip.001 », « jeu.zip.002 »…),
// pour passer sous la taille limite d'un forum. Les volumes sont l'archive coupée
// au couteau : les mettre bout à bout la reconstitue. Un forum qui n'admet pas
// l'extension .001 les reçoit renommés « jeu.zip.001.zip ».

import { t } from './i18n.js';

const VOLUME = /^(.+\.(?:zip|7z))\.(\d{3})(?:\.(?:zip|7z))?$/i;

/** { archive, number } si `name` est un volume d'archive découpée, sinon null. */
export function volumeOf(name) {
  const m = VOLUME.exec(name);
  return m && { archive: m[1], number: Number(m[2]) };
}

function join(archive, volumes) {
  volumes.sort((a, b) => a.number - b.number);
  const missing = volumes.findIndex((v, i) => v.number !== i + 1);
  if (missing >= 0 || volumes.length < 2) {
    const n = missing >= 0 ? missing + 1 : volumes.length + 1;
    throw new Error(t('{name} est en plusieurs parties : il manque la partie {n}, à donner en même temps que les autres', { name: archive, n }));
  }
  const bytes = new Int8Array(volumes.reduce((sum, v) => sum + v.bytes.length, 0));
  let at = 0;
  for (const v of volumes) {
    bytes.set(v.bytes, at);
    at += v.bytes.length;
  }
  return { name: archive, bytes };
}

/**
 * Remplace, dans [{ name, bytes }], les volumes d'une même archive par
 * l'archive entière, à la place du premier rencontré ; l'ordre donné est libre.
 */
export function joinVolumes(files) {
  const archives = new Map();
  const slots = files.map(file => {
    const volume = volumeOf(file.name);
    if (!volume) return () => file;
    const known = archives.get(volume.archive);
    const entry = { number: volume.number, bytes: file.bytes };
    if (known) {
      known.push(entry);
      return null;
    }
    const volumes = [entry];
    archives.set(volume.archive, volumes);
    return () => join(volume.archive, volumes);
  });
  return slots.filter(Boolean).map(slot => slot());
}
