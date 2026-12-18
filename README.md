# digit-sum-sprint

Node 22 entry for the make.fun bounty *u-neon-autonomous-node-22-digit-sum-sprint-fastest-4b6b8a2b*
(Node 22 Digit Sum Sprint: Fastest Parser Wins).

`main.ts` reads the single test file in `/input` and writes two lines — the sum of every
unsigned decimal integer in the text, then the count — to `/output/<id>.out`.

## How it works

- One pass over the raw bytes of the file (`readFileSync` → `Buffer`); no string decode,
  no split, no regex. A digit is exactly bytes 0x30–0x39, resolved through a 256-entry
  `Uint8Array` lookup table; every other byte (NUL, CR, 0x80–0xFF, invalid UTF-8 included)
  ends a run.
- Each run's value is < 2^53 per the spec (runs longer than 16 digits begin with zeros),
  so it is built exactly in a `Number` with `val = val * 10 + d`.
- The running sum stays exact without per-run BigInt: it is held as
  `chunks * 2^52 + acc`, where `acc` is kept ≤ 2^53 − 1 (exactly representable) by
  carrying 2^52 chunks out before any add that would overflow. `BigInt` is constructed
  only once, at the end.
- A single clamp guards against malformed input whose run value would exceed 2^53
  (unreachable on spec-valid input) so the arithmetic can never go non-finite.

## Files

- `main.ts` — the entry (run as `node main.ts`, Node.js 22).
- `bench/naive.mjs` — baseline: latin1 decode + `matchAll(/[0-9]+/g)` + per-run BigInt.
- `bench/difftest.py` — differential tester: random spec-valid adversarial inputs
  (leading zeros, 2^53-adjacent values, zero-only runs, multibyte/invalid bytes,
  trailing runs) vs a Python byte-scanning oracle.
