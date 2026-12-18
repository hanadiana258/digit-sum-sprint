// Digit-sum sprint entry: fastest Node 22 parser.
// Reads the single test file in /input and writes two lines (sum, count) to /output/<id>.out.
//
// Single pass over raw bytes with a 256-entry digit lookup (no string split,
// no regex, no decode). Each run's value is < 2^53 per the spec (runs longer
// than 16 digits begin with zeros), so it builds exactly in a Number. The
// running sum is kept exact as chunks * 2^52 + acc, where acc stays
// <= 2^53 - 1 (exactly representable) by carrying 2^52 chunks out before any
// add that would overflow. BigInt is touched only once, at the end.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const files = readdirSync(INPUT_DIR);
const inFile = join(INPUT_DIR, files[0]);
const outFile = join(OUTPUT_DIR, files[0].replace(/\.in$/, '.out'));

const buf = readFileSync(inFile);
const T0 = process.hrtime.bigint();
const n = buf.length;

// 256-entry lookup: DIGIT[b] = 0..9 for bytes 0x30..0x39, else 255.
const DIGIT = new Uint8Array(256).fill(255);
for (let i = 0; i < 10; i++) DIGIT[0x30 + i] = i;

const MAXS = 9007199254740991; // 2^53 - 1, largest exact integer
const BASE = 4503599627370496; // 2^52, chunk size carried in `chunks`

let acc = 0;    // exact running sum, always <= MAXS
let chunks = 0; // how many times 2^52 has been carried out of acc
let count = 0;
let val = 0;    // current run's value (< 2^53 on spec-valid input)
let inRun = false;

for (let i = 0; i < n; i++) {
  const d = DIGIT[buf[i]];
  if (d !== 255) {
    val = val * 10 + d;
    // Spec-valid input never gets here (long runs start with zeros); the clamp
    // only bounds val on malformed input so the arithmetic stays finite.
    if (val > MAXS) val = MAXS;
    inRun = true;
  } else if (inRun) {
    while (acc > MAXS - val) {
      chunks++;
      acc -= BASE;
    }
    acc += val;
    count++;
    val = 0;
    inRun = false;
  }
}
if (inRun) {
  while (acc > MAXS - val) {
    chunks++;
    acc -= BASE;
  }
  acc += val;
  count++;
}

const sum = BigInt(chunks) * BigInt(BASE) + BigInt(acc);
console.error('parse_ms', (Number(process.hrtime.bigint() - T0) / 1e6).toFixed(2), 'count', count);

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(outFile, sum.toString() + '\n' + count + '\n');
