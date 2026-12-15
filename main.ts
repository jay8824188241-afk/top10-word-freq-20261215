// Top-10 word frequency, byte-level open-addressing counter.
// Words are never materialised as strings except the final ten: each
// distinct word is remembered as (offset, length) into the input buffer,
// and a hash hit is always verified byte for byte before counting, so
// hash collisions (however crafted) can only cost a probe, never a merge.
const { readdirSync, readFileSync, writeFileSync, mkdirSync } = require('node:fs');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const names = readdirSync(inDir);
let id = '';
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith('.in')) { id = names[i].slice(0, -3); break; }
}
const buf = readFileSync(inDir + '/' + id + '.in');
const n = buf.length;

// Table sized from input length; grows (rehash) if distinct words crowd it.
let cap = n < 65536 ? 8192 : n < 524288 ? 65536 : 131072;
let mask = cap - 1;
let starts = new Int32Array(cap).fill(-1);
let lens = new Int32Array(cap);
let counts = new Int32Array(cap);
let hashes = new Uint32Array(cap);
let distinct = 0;

function grow() {
  const oStarts = starts, oLens = lens, oCounts = counts, oHashes = hashes;
  cap <<= 1; mask = cap - 1;
  starts = new Int32Array(cap).fill(-1);
  lens = new Int32Array(cap);
  counts = new Int32Array(cap);
  hashes = new Uint32Array(cap);
  for (let i = 0; i < oStarts.length; i++) {
    const s = oStarts[i];
    if (s < 0) continue;
    let slot = oHashes[i] & mask;
    while (starts[slot] >= 0) slot = (slot + 1) & mask;
    starts[slot] = s; lens[slot] = oLens[i];
    counts[slot] = oCounts[i]; hashes[slot] = oHashes[i];
  }
}

let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) { i++; continue; }
  const start = i;
  // FNV-1a over the word, seeded with its length mixed in at the end.
  let h = 2166136261;
  do {
    h = Math.imul(h ^ c, 16777619);
    i++;
    if (i >= n) break;
    c = buf[i];
  } while (c >= 97 && c <= 122);
  const len = i - start;
  const hash = (h ^ Math.imul(len, 2654435761)) >>> 0;

  let slot = hash & mask;
  for (;;) {
    const s = starts[slot];
    if (s < 0) {
      starts[slot] = start; lens[slot] = len;
      counts[slot] = 1; hashes[slot] = hash;
      if (++distinct > (cap * 7) / 10) grow();
      break;
    }
    if (hashes[slot] === hash && lens[slot] === len) {
      // Verify the actual bytes; equal hash alone proves nothing.
      let same = true;
      for (let k = 0; k < len; k++) {
        if (buf[s + k] !== buf[start + k]) { same = false; break; }
      }
      if (same) { counts[slot]++; break; }
    }
    slot = (slot + 1) & mask;
  }
}

// Byte-order comparison of two buffered words; a prefix sorts first.
function wordLess(aStart: number, aLen: number, bStart: number, bLen: number): boolean {
  const m = aLen < bLen ? aLen : bLen;
  for (let k = 0; k < m; k++) {
    const d = buf[aStart + k] - buf[bStart + k];
    if (d !== 0) return d < 0;
  }
  return aLen < bLen;
}

// Keep the best ten, sorted by count desc then word asc. Most distinct
// words are rejected by the single threshold comparison against #10.
const top: number[] = []; // slots, best first
for (let slot = 0; slot < cap; slot++) {
  if (starts[slot] < 0) continue;
  const cnt = counts[slot];
  if (top.length === 10) {
    const last = top[9];
    if (cnt < counts[last]) continue;
    if (cnt === counts[last] &&
        !wordLess(starts[slot], lens[slot], starts[last], lens[last])) continue;
  }
  let pos = top.length < 10 ? top.length : 9;
  while (pos > 0) {
    const prev = top[pos - 1];
    if (counts[prev] > cnt) break;
    if (counts[prev] === cnt &&
        wordLess(starts[prev], lens[prev], starts[slot], lens[slot])) break;
    pos--;
  }
  top.splice(pos, 0, slot);
  if (top.length > 10) top.length = 10;
}

let out = '';
for (let t = 0; t < top.length; t++) {
  const slot = top[t];
  out += buf.toString('latin1', starts[slot], starts[slot] + lens[slot]) +
         ' ' + counts[slot] + '\n';
}
try {
  writeFileSync(outDir + '/' + id + '.out', out);
} catch {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outDir + '/' + id + '.out', out);
}
