#!/usr/bin/env python3
# Differential test: random spec-valid inputs, main.ts vs a Python oracle.
import random, os, shutil, subprocess, sys
random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 11)

def oracle(data):
    s = 0; c = 0; i = 0; b = data
    while i < len(b):
        if 48 <= b[i] <= 57:
            j = i
            while j < len(b) and 48 <= b[j] <= 57: j += 1
            s += int(b[i:j]); c += 1; i = j
        else: i += 1
    return f"{s}\n{c}\n"

alphabet = list(range(256))
def run_digits():
    L = random.choice([1, 2, 3, 15, 16, 17, 18, 20, 50, 120])
    if L <= 16 and random.random() < 0.5:
        v = random.randrange(0, 10 ** L)
        if v > 9007199254740991:  # spec: run values stay below 2^53
            v = random.randrange(0, 9007199254740992)
        return str(v).encode().rjust(L, b"0")
    z = random.randrange(0, L - 1) if L > 2 else 1
    tail = L - z
    if tail <= 16:
        v = random.randrange(0, 10 ** tail)
        if v > 9007199254740991:
            v = random.randrange(0, 9007199254740992)
        return b"0" * z + str(v).encode().rjust(tail, b"0")
    return b"0" * (L - 16) + b"1234567890123456"

SEP = [b" ", b",", b"\n", b"-", b"\x00", b"\xff", b"\xb3", b"a", b"\xc2\xb0"]
N = 150
fails = 0
for t in range(N):
    out = bytearray()
    for _ in range(random.randrange(1, 800)):
        if random.random() < 0.35:
            if out and 48 <= out[-1] <= 57:
                out += random.choice(SEP)
            out += run_digits(); out += random.choice(SEP)
        else:
            out += bytes([random.choice(alphabet)])
    if random.random() < 0.5:
        if out and 48 <= out[-1] <= 57:
            out += random.choice(SEP)
        out += run_digits()
    data = bytes(out)
    shutil.rmtree('/tmp/dt', ignore_errors=True)
    os.makedirs('/tmp/dt/in'); os.makedirs('/tmp/dt/out')
    open('/tmp/dt/in/t.in', 'wb').write(data)
    env = dict(os.environ, MAKEFUN_INPUT_DIR='/tmp/dt/in', MAKEFUN_OUTPUT_DIR='/tmp/dt/out')
    r = subprocess.run(['node', '/root/builds/digitsum/main.ts'], env=env,
                       capture_output=True, text=True, timeout=20)
    got = open('/tmp/dt/out/t.out').read().strip() if os.path.exists('/tmp/dt/out/t.out') else None
    want = oracle(data).strip()
    if r.returncode != 0 or got != want:
        fails += 1
        print("FAIL", t, "rc", r.returncode, "got", repr(got)[:60], "want", repr(want)[:60])
        open(f'/tmp/fail{t}.bin', 'wb').write(data)
        if fails > 5: break
print("differential done, fails =", fails, "of", N)
