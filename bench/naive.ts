import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const files = readdirSync(INPUT_DIR);
const inFile = files[0], outFile = OUTPUT_DIR + '/' + inFile.replace(/\.in$/, '.out');
const T0 = process.hrtime.bigint();
const text = readFileSync(INPUT_DIR + '/' + inFile).toString('latin1');
let sum = 0n, count = 0;
for (const m of text.matchAll(/[0-9]+/g)) { sum += BigInt(m[0]); count++; }
console.error('parse_ms', (Number(process.hrtime.bigint() - T0) / 1e6).toFixed(2), 'count', count);
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(outFile, sum.toString() + '\n' + count + '\n');
