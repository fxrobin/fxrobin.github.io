// Lecture d'une archive .7z dans le navigateur, sans bibliothèque : le format
// courant des pièces jointes de forum. D'après « 7zFormat.txt » (SDK LZMA,
// domaine public). Méthodes : LZMA2 (défaut de 7-Zip), LZMA et copie ; une
// archive chiffrée, ou compressée autrement, est refusée par son nom.

import { t } from './i18n.js';
import { decodeLzma, decodeLzma2, outputOf } from './lzma.js';
import { pickEntries } from './zip-reader.js';

const SIGNATURE = [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c];
const START = 32;                  // en-tête de signature
const ID = {
  end: 0x00, header: 0x01, archiveProperties: 0x02, additionalStreams: 0x03, mainStreams: 0x04, files: 0x05,
  packInfo: 0x06, unpackInfo: 0x07, subStreams: 0x08, size: 0x09, crc: 0x0a, folder: 0x0b,
  unpackSizes: 0x0c, streamCounts: 0x0d, emptyStream: 0x0e, names: 0x11, encodedHeader: 0x17,
};
const METHODS = { '00': 'copy', '030101': 'lzma', '21': 'lzma2' };
const OTHERS = { '06f10701': 'AES', '030401': 'PPMd', '040108': 'Deflate', '040202': 'BZip2' };

const unreadable = () => new Error(t('archive 7z illisible'));

/** Vrai si les octets commencent par la signature d'un .7z. */
export function is7z(bytes) {
  return bytes.length > START && SIGNATURE.every((b, i) => (bytes[i] & 0xff) === b);
}

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Lecteur séquentiel d'un en-tête 7z. */
class Reader {
  constructor(bytes) {
    this.bytes = bytes;
    this.pos = 0;
  }

  take(n) {
    if (n < 0 || this.pos + n > this.bytes.length) throw unreadable();
    this.pos += n;
    return this.bytes.subarray(this.pos - n, this.pos);
  }

  byte() { return this.take(1)[0]; }
  uint32() { const b = this.take(4); return (b[0] | (b[1] << 8) | (b[2] << 16) | (b[3] << 24)) >>> 0; }

  /** Entier de taille variable : les bits de tête du premier octet comptent les suivants. */
  number() {
    const first = this.byte();
    let value = 0;
    for (let i = 0, mask = 0x80; i < 8; i++, mask >>= 1) {
      if (!(first & mask)) return value + (first & (mask - 1)) * 2 ** (8 * i);
      value += this.byte() * 2 ** (8 * i);
    }
    return value;
  }

  /** Un compte d'éléments : jamais plus que l'en-tête ne peut en décrire. */
  count() {
    const n = this.number();
    if (n > this.bytes.length * 8) throw unreadable();
    return n;
  }

  expect(id) { if (this.number() !== id) throw unreadable(); }

  bits(n) {
    const packed = this.take(Math.ceil(n / 8));
    return Array.from({ length: n }, (_, i) => Boolean(packed[i >> 3] & (0x80 >> (i & 7))));
  }

  /** CRC de `n` flux, null pour un flux sans CRC. */
  digests(n) {
    const defined = this.byte() ? new Array(n).fill(true) : this.bits(n);
    return defined.map(d => (d ? this.uint32() : null));
  }
}

const list = (n, make) => Array.from({ length: n }, make);

function readPackInfo(r) {
  const start = START + r.number();
  const count = r.count();
  let sizes = [];
  for (let id = r.number(); id !== ID.end; id = r.number()) {
    if (id === ID.size) sizes = list(count, () => r.number());
    else if (id === ID.crc) r.digests(count);
    else throw unreadable();
  }
  return { start, sizes };
}

/** Un « dossier » : un bloc compressé, qui peut contenir plusieurs fichiers. */
function readFolder(r) {
  const coders = r.count();
  let folder = null;
  for (let i = 0; i < coders; i++) {
    const flags = r.byte();
    const id = [...r.take(flags & 0x0f)].map(b => b.toString(16).padStart(2, '0')).join('');
    const chained = Boolean(flags & 0x10);
    const properties = flags & 0x20 ? r.take(r.number()) : null;
    const method = METHODS[id];
    if (!method || chained || coders > 1) {
      throw new Error(t('archive 7z : compression {method} non prise en charge', { method: OTHERS[id] || id }));
    }
    folder = { method, properties };
  }
  if (!folder) throw unreadable();
  return folder;
}

function readUnpackInfo(r) {
  r.expect(ID.folder);
  const count = r.count();
  if (r.byte() !== 0) throw unreadable();       // description hors de l'en-tête : jamais produite
  const folders = list(count, () => readFolder(r));
  r.expect(ID.unpackSizes);
  for (const f of folders) f.size = r.number();
  let id = r.number();
  if (id === ID.crc) {
    r.digests(count).forEach((crc, i) => { folders[i].crc = crc; });
    id = r.number();
  }
  if (id !== ID.end) throw unreadable();
  return folders;
}

/** Fichiers de chaque dossier : [{ size, crc }]. */
function readSubStreams(r, folders) {
  let id = r.number();
  let counts = folders.map(() => 1);
  if (id === ID.streamCounts) {
    counts = folders.map(() => r.count());
    id = r.number();
  }
  const explicit = id === ID.size;
  folders.forEach((f, i) => {
    let left = f.size;
    f.streams = list(counts[i], (_, k) => {
      const size = k === counts[i] - 1 ? left : explicit ? r.number() : 0;   // la dernière taille se déduit
      left -= size;
      if (left < 0) throw unreadable();
      return { size, crc: null };
    });
  });
  if (explicit) id = r.number();
  const unknown = folders.flatMap(f => {
    if (f.streams.length !== 1 || f.crc == null) return f.streams;
    f.streams[0].crc = f.crc;
    return [];
  });
  for (; id !== ID.end; id = r.number()) {
    if (id !== ID.crc) throw unreadable();
    r.digests(unknown.length).forEach((crc, i) => { unknown[i].crc = crc; });
  }
}

function readStreams(r) {
  let pack = { start: START, sizes: [] };
  let folders = [];
  for (let id = r.number(); id !== ID.end; id = r.number()) {
    if (id === ID.packInfo) pack = readPackInfo(r);
    else if (id === ID.unpackInfo) folders = readUnpackInfo(r);
    else if (id === ID.subStreams) readSubStreams(r, folders);
    else throw unreadable();
  }
  if (folders.length !== pack.sizes.length) throw unreadable();
  let offset = pack.start;
  folders.forEach((f, i) => {
    f.offset = offset;
    f.packed = pack.sizes[i];
    offset += f.packed;
    f.streams ??= [{ size: f.size, crc: f.crc ?? null }];
  });
  return folders;
}

/** Noms des fichiers, dans l'ordre des flux ; `empty` : sans contenu (répertoire). */
function readFiles(r) {
  const count = r.count();
  let names = [];
  let empty = new Array(count).fill(false);
  for (let id = r.number(); id !== ID.end; id = r.number()) {
    const property = new Reader(r.take(r.number()));
    if (id === ID.emptyStream) empty = property.bits(count);
    else if (id === ID.names) {
      if (property.byte() !== 0) throw unreadable();
      names = new TextDecoder('utf-16le').decode(property.bytes.subarray(1)).split('\0');
    }
  }
  return list(count, (_, i) => ({ name: names[i] ?? '', empty: empty[i] }));
}

function unpack(archive, folder) {
  const data = archive.subarray(folder.offset, folder.offset + folder.packed);
  if (data.length !== folder.packed) throw unreadable();
  if (folder.method === 'lzma2') return decodeLzma2(data, folder.size);
  if (folder.method === 'lzma') return decodeLzma(data, folder.properties, folder.size);
  const out = outputOf(folder.size);
  out.set(data);
  return out;
}

/** En-tête de l'archive, décompressé s'il l'est : Reader placé après son identifiant. */
function openHeader(archive) {
  const start = new DataView(archive.buffer, archive.byteOffset, START);
  const offset = START + Number(start.getBigUint64(12, true));
  const size = Number(start.getBigUint64(20, true));
  let header = archive.subarray(offset, offset + size);
  if (size === 0 || header.length !== size || crc32(header) !== start.getUint32(28, true)) throw unreadable();
  for (;;) {
    const r = new Reader(header);
    const id = r.number();
    if (id === ID.header) return r;
    if (id !== ID.encodedHeader) throw unreadable();
    const [folder] = readStreams(r);
    if (!folder) throw unreadable();
    header = unpack(archive, folder);
  }
}

function readEntries(archive) {
  const r = openHeader(archive);
  let folders = [];
  let files = [];
  for (let id = r.number(); id !== ID.end; id = r.number()) {
    if (id === ID.mainStreams) folders = readStreams(r);
    else if (id === ID.files) files = readFiles(r);
    else throw unreadable();
  }
  const streams = folders.flatMap(folder => {
    let at = 0;
    return folder.streams.map(({ size, crc }) => ({ folder, at: (at += size) - size, size, crc }));
  });
  const filled = files.filter(f => !f.empty);
  if (filled.length !== streams.length) throw unreadable();
  return filled.map((f, i) => ({ name: f.name.replaceAll('\\', '/'), ...streams[i] }));
}

/** Fichiers d'une archive .7z retenus par `accept(nom)` ; même contrat que unzip. */
export function un7z(bytes, accept = () => true) {
  const archive = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const unpacked = new Map();      // un dossier porte souvent plusieurs fichiers
  return pickEntries(readEntries(archive), accept).map(({ leaf, entry }) => {
    const { folder, at, size, crc } = entry;
    if (!unpacked.has(folder)) unpacked.set(folder, unpack(archive, folder));
    const data = unpacked.get(folder).slice(at, at + size);
    if (crc !== null && crc32(data) !== crc) throw new Error(t('{name} : fichier abîmé dans l\'archive', { name: leaf }));
    return { name: leaf, bytes: new Int8Array(data.buffer) };
  });
}
