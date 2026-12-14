// Fastest Top-10 Word Frequency Sprint in Node (make.fun).
//
// Reads the one case file in /input (<id>.in: lowercase a-z words separated
// by spaces, tabs, LFs and CRs) and writes the ten most frequent words to
// /output/<id>.out, one per line as "<word> <count>", ordered by count
// descending and then by word ascending in byte order (a word that begins
// another comes first). Fewer than ten distinct words are all written.
// Locally MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR stand in for /input and
// /output:  MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Every run is a fresh process, so this is tuned for cold CPU (interpreter
// start and JIT compilation included, net of a do-nothing program), not
// for a warmed-up loop: small code, native operations where they win, and
// no per-occurrence work beyond one slice and one Map update.
//
// - The file is read once as latin1, so each byte is one char and string
//   order on a-z is byte order.
// - A 1 KiB sample picks the counting loop by mean word length. Ordinary
//   text is scanned in place: skip separators, walk each word, slice it,
//   count it in a Map (a Map, not a plain object, so the word
//   "constructor" counts correctly). Text of long words has few
//   occurrences per byte, so the native split builds the words faster
//   than a per-byte JavaScript loop can walk them. Either path counts
//   exactly the same words; the sample only chooses the loop.
// - The top ten are picked by threshold, not by sorting every distinct
//   word: the counts go into an Int32Array whose native sort gives the
//   tenth-largest count, words above it (at most nine) are sorted by
//   count then word, and words equal to it are sorted natively and cut
//   to fill the ten. Ties at the tenth place therefore resolve by word
//   order, exactly as required.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const name = readdirSync(inDir)[0];
const text = readFileSync(`${inDir}/${name}`, 'latin1');
const n = text.length;

// Mean word length over the first 1 KiB.
let letters = 0;
let words = 0;
let inWord = false;
const sampleEnd = n < 1024 ? n : 1024;
for (let i = 0; i < sampleEnd; i++) {
  const c = text.charCodeAt(i);
  const isLetter = c >= 97 && c <= 122;
  if (isLetter) {
    letters++;
    if (!inWord) words++;
  }
  inWord = isLetter;
}

const counts = new Map();
if (words > 0 && letters > words * 16) {
  // Long words: let the native split cut them out.
  for (const w of text.split(/[^a-z]+/)) {
    if (w) counts.set(w, (counts.get(w) ?? 0) + 1);
  }
} else {
  let i = 0;
  while (i < n) {
    let c = text.charCodeAt(i);
    if (c < 97 || c > 122) {
      i++;
      continue;
    }
    const s = i;
    while (i < n && (c = text.charCodeAt(i)) >= 97 && c <= 122) i++;
    const w = text.slice(s, i);
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
}

// Tenth-largest count as the threshold (native typed-array sort).
const size = counts.size;
const vals = new Int32Array(size);
let vi = 0;
counts.forEach((c) => {
  vals[vi++] = c;
});
vals.sort();
const thr = size ? vals[size - Math.min(10, size)] : 0;

const above = []; // [word, count] with count > thr: at most nine
const equal = []; // words with count === thr, cut by word order
counts.forEach((c, w) => {
  if (c > thr) above.push([w, c]);
  else if (c === thr) equal.push(w);
});
above.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
equal.sort(); // a-z only, so code-unit order is byte order
const top = above.concat(equal.slice(0, 10 - above.length).map((w) => [w, thr]));

writeFileSync(
  `${outDir}/${name.slice(0, -3)}.out`,
  top.map(([w, c]) => `${w} ${c}`).join('\n') + (top.length ? '\n' : ''),
);
