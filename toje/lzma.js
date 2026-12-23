// Décompression LZMA et LZMA2, sans bibliothèque : les archives .7z, et les .zip
// que 7-Zip compresse en LZMA (méthode 14), comme on en trouve sur les forums.
//
// Écrit d'après la « LZMA specification » d'Igor Pavlov (domaine public). La
// taille décompressée est toujours connue de l'archive : la sortie, allouée d'un
// bloc, sert de dictionnaire.

import { t } from './i18n.js';

const TOP = 2 ** 24;
const PROB_INIT = 1024;            // probabilité 1/2 sur 11 bits
const STATES = 12;
const POS_STATES = 16;
const LENGTH_STATES = 4;
const END_POS_MODEL = 14;
const FULL_DISTANCES = 128;
const ALIGN_BITS = 4;
const MIN_MATCH = 2;
/** Aucun média Thomson n'approche cette taille : au-delà, archive refusée. */
const MAX_OUTPUT = 64 * 1024 * 1024;

const corrupt = () => new Error(t('archive abîmée (données LZMA)'));
const probs = n => new Uint16Array(n).fill(PROB_INIT);

/** Tampon de sortie d'une taille annoncée par l'archive. */
export function outputOf(size) {
  if (size > MAX_OUTPUT) throw new Error(t('archive trop grosse une fois décompressée'));
  return new Uint8Array(size);
}

/** Décodeur arithmétique : lit des bits de probabilité adaptative. */
class RangeDecoder {
  start(input, pos, end) {
    if (pos + 5 > end || input[pos] !== 0) throw corrupt();
    this.input = input;
    this.pos = pos + 5;
    this.end = end;
    this.range = 0xffffffff;
    this.code = ((input[pos + 1] << 24) | (input[pos + 2] << 16) | (input[pos + 3] << 8) | input[pos + 4]) >>> 0;
  }

  normalize() {
    if (this.range >= TOP) return;
    if (this.pos >= this.end) throw corrupt();
    this.range = (this.range << 8) >>> 0;
    this.code = ((this.code << 8) | this.input[this.pos++]) >>> 0;
  }

  bit(table, i) {
    const p = table[i];
    const bound = (this.range >>> 11) * p;
    let b;
    if (this.code < bound) {
      this.range = bound;
      table[i] = p + ((2048 - p) >> 5);
      b = 0;
    } else {
      this.range -= bound;
      this.code -= bound;
      table[i] = p - (p >> 5);
      b = 1;
    }
    this.normalize();
    return b;
  }

  /** `n` bits équiprobables, poids fort d'abord. */
  direct(n) {
    let value = 0;
    for (; n > 0; n--) {
      this.range >>>= 1;
      const b = this.code >= this.range ? 1 : 0;
      if (b) this.code -= this.range;
      this.normalize();
      value = value * 2 + b;
    }
    return value;
  }

  tree(table, bits, base = 0) {
    let m = 1;
    for (let i = 0; i < bits; i++) m = (m << 1) | this.bit(table, base + m);
    return m - (1 << bits);
  }

  reverseTree(table, bits, base = 0) {
    let m = 1;
    let value = 0;
    for (let i = 0; i < bits; i++) {
      const b = this.bit(table, base + m);
      m = (m << 1) | b;
      value |= b << i;
    }
    return value;
  }
}

class LengthDecoder {
  constructor() {
    this.choice = probs(2);
    this.low = probs(POS_STATES << 3);
    this.mid = probs(POS_STATES << 3);
    this.high = probs(256);
  }

  decode(rc, posState) {
    if (!rc.bit(this.choice, 0)) return rc.tree(this.low, 3, posState << 3);
    if (!rc.bit(this.choice, 1)) return 8 + rc.tree(this.mid, 3, posState << 3);
    return 16 + rc.tree(this.high, 8);
  }
}

/** Décodeur LZMA qui remplit `out` ; son état survit d'un bloc LZMA2 à l'autre. */
class LzmaDecoder {
  constructor(out) {
    this.out = out;
    this.pos = 0;
    this.dictStart = 0;
    this.rc = new RangeDecoder();
  }

  setProperties(byte) {
    if (byte >= 9 * 5 * 5) throw corrupt();
    this.lc = byte % 9;
    this.lp = Math.floor(byte / 9) % 5;
    this.pb = Math.floor(byte / 45);
  }

  resetState() {
    this.state = 0;
    this.reps = [0, 0, 0, 0];
    this.literals = probs(0x300 << (this.lc + this.lp));
    this.isMatch = probs(STATES * POS_STATES);
    this.isRep = probs(STATES);
    this.isRepG0 = probs(STATES);
    this.isRepG1 = probs(STATES);
    this.isRepG2 = probs(STATES);
    this.isRep0Long = probs(STATES * POS_STATES);
    this.slots = probs(LENGTH_STATES << 6);
    this.special = probs(FULL_DISTANCES);
    this.align = probs(1 << ALIGN_BITS);
    this.matchLength = new LengthDecoder();
    this.repLength = new LengthDecoder();
  }

  /** Décode input[pos, end[ jusqu'à ce que la sortie atteigne `limit`. */
  run(input, pos, end, limit) {
    if (limit > this.out.length) throw corrupt();
    this.rc.start(input, pos, end);
    while (this.pos < limit) {
      const posState = (this.pos - this.dictStart) & ((1 << this.pb) - 1);
      if (!this.rc.bit(this.isMatch, this.state * POS_STATES + posState)) this.literal();
      else this.copy(this.rc.bit(this.isRep, this.state) ? this.repeated(posState) : this.match(posState), limit);
    }
  }

  literal() {
    const { out, rc } = this;
    const at = this.pos - this.dictStart;
    const previous = at > 0 ? out[this.pos - 1] : 0;
    const context = ((at & ((1 << this.lp) - 1)) << this.lc) + (previous >> (8 - this.lc));
    const base = 0x300 * context;
    let symbol = 1;
    if (this.state >= 7) {
      let matched = out[this.pos - this.reps[0] - 1];
      while (symbol < 0x100) {
        const expected = (matched >> 7) & 1;
        matched <<= 1;
        const b = rc.bit(this.literals, base + ((1 + expected) << 8) + symbol);
        symbol = (symbol << 1) | b;
        if (b !== expected) break;
      }
    }
    while (symbol < 0x100) symbol = (symbol << 1) | rc.bit(this.literals, base + symbol);
    out[this.pos++] = symbol;
    this.state = this.state < 4 ? 0 : this.state - (this.state < 10 ? 3 : 6);
  }

  /** Nouvelle distance ; rend la longueur. */
  match(posState) {
    const length = this.matchLength.decode(this.rc, posState);
    this.state = this.state < 7 ? 7 : 10;
    this.reps = [this.distance(length), this.reps[0], this.reps[1], this.reps[2]];
    return length + MIN_MATCH;
  }

  distance(length) {
    const slot = this.rc.tree(this.slots, 6, Math.min(length, LENGTH_STATES - 1) << 6);
    if (slot < 4) return slot;
    const bits = (slot >> 1) - 1;
    const base = (2 | (slot & 1)) * 2 ** bits;
    if (slot < END_POS_MODEL) return base + this.rc.reverseTree(this.special, bits, base - slot);
    return base + this.rc.direct(bits - ALIGN_BITS) * (1 << ALIGN_BITS) + this.rc.reverseTree(this.align, ALIGN_BITS);
  }

  /** Une des quatre dernières distances ; rend la longueur. */
  repeated(posState) {
    const { rc, state } = this;
    if (!rc.bit(this.isRepG0, state)) {
      if (!rc.bit(this.isRep0Long, state * POS_STATES + posState)) {
        this.state = state < 7 ? 9 : 11;
        return 1;
      }
    } else {
      const which = !rc.bit(this.isRepG1, state) ? 1 : 2 + rc.bit(this.isRepG2, state);
      this.reps.unshift(this.reps.splice(which, 1)[0]);
    }
    this.state = state < 7 ? 8 : 11;
    return this.repLength.decode(rc, posState) + MIN_MATCH;
  }

  copy(length, limit) {
    const from = this.pos - this.reps[0] - 1;
    if (from < this.dictStart || this.pos + length > limit) throw corrupt();
    for (let i = 0; i < length; i++) this.out[this.pos + i] = this.out[from + i];
    this.pos += length;
  }
}

/** Flux LZMA brut : `properties` (octet lc/lp/pb puis taille du dictionnaire). */
export function decodeLzma(data, properties, size) {
  const decoder = new LzmaDecoder(outputOf(size));
  decoder.setProperties(properties[0]);
  decoder.resetState();
  decoder.run(data, 0, data.length, size);
  return decoder.out;
}

/**
 * Flux LZMA2 : des blocs, stockés ou LZMA, chacun disant ce qu'il remet à zéro.
 * Octet de contrôle : 0 fin ; 1 et 2 stocké (1 : nouveau dictionnaire) ; bit 7
 * LZMA, bits 6-5 = 0 rien, 1 état, 2 état et propriétés, 3 dictionnaire aussi.
 */
export function decodeLzma2(data, size) {
  const decoder = new LzmaDecoder(outputOf(size));
  let p = 0;
  for (;;) {
    if (p >= data.length) throw corrupt();
    const control = data[p];
    if (control === 0) break;
    if (control < 0x80) {
      if (control > 2) throw corrupt();
      const length = ((data[p + 1] << 8) | data[p + 2]) + 1;
      p += 3;
      if (p + length > data.length || decoder.pos + length > size) throw corrupt();
      if (control === 1) decoder.dictStart = decoder.pos;
      decoder.out.set(data.subarray(p, p + length), decoder.pos);
      decoder.pos += length;
      p += length;
      continue;
    }
    const reset = (control >> 5) & 3;
    const unpacked = (((control & 0x1f) << 16) | (data[p + 1] << 8) | data[p + 2]) + 1;
    const packed = ((data[p + 3] << 8) | data[p + 4]) + 1;
    p += 5;
    if (reset === 3) decoder.dictStart = decoder.pos;
    if (reset >= 2) decoder.setProperties(data[p++]);
    if (reset >= 1) decoder.resetState();
    if (decoder.state === undefined || p + packed > data.length) throw corrupt();
    decoder.run(data, p, p + packed, decoder.pos + unpacked);
    p += packed;
  }
  if (decoder.pos !== size) throw corrupt();
  return decoder.out;
}
