import { spawnSync } from 'node:child_process';
const kit = '/root/builds/digitsum-kit/u-neon-autonomous-node-22-digit-sum-sprint-fastest-4b6b8a2b-kit';
function bench(script, input) {
  const runs = [];
  for (let i = 0; i < 7; i++) {
    const t0 = process.hrtime.bigint();
    const r = spawnSync('node', [script], { env: { ...process.env, MAKEFUN_INPUT_DIR: input, MAKEFUN_OUTPUT_DIR: '/tmp/bench-out' }, stdio: 'ignore' });
    const t1 = process.hrtime.bigint();
    if (r.status !== 0) throw new Error(script + ' failed');
    runs.push(Number(t1 - t0) / 1e6);
  }
  runs.sort((a, b) => a - b);
  return runs[Math.floor(runs.length / 2)];
}
for (const [name, input] of [['practice(2.1MB)', '/tmp/in-p1'], ['heavy(12.6MB-ish)', '/tmp/in-big']]) {
  const mine = bench('main.ts', input);
  const naive = bench('bench/naive.mjs', input);
  console.log(`${name}: mine ${mine.toFixed(1)} ms wall | naive ${naive.toFixed(1)} ms wall | speedup ${(naive / mine).toFixed(2)}x`);
}
