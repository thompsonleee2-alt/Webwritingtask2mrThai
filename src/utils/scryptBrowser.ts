/**
 * Pure TypeScript RFC 7914 scrypt implementation using WebCrypto PBKDF2-HMAC-SHA256
 * so fallback Owner authentication in static preview mode verifies against the
 * server's salted scrypt hash without ever storing plaintext credentials in client code.
 */

function rotl32(v: number, c: number): number {
  return (v << c) | (v >>> (32 - c));
}

function salsa208(b: Uint32Array): void {
  let x0 = b[0], x1 = b[1], x2 = b[2], x3 = b[3];
  let x4 = b[4], x5 = b[5], x6 = b[6], x7 = b[7];
  let x8 = b[8], x9 = b[9], x10 = b[10], x11 = b[11];
  let x12 = b[12], x13 = b[13], x14 = b[14], x15 = b[15];

  for (let i = 0; i < 8; i += 2) {
    x4 ^= rotl32((x0 + x12) | 0, 7);
    x8 ^= rotl32((x4 + x0) | 0, 9);
    x12 ^= rotl32((x8 + x4) | 0, 13);
    x0 ^= rotl32((x12 + x8) | 0, 18);

    x9 ^= rotl32((x5 + x1) | 0, 7);
    x13 ^= rotl32((x9 + x5) | 0, 9);
    x1 ^= rotl32((x13 + x9) | 0, 13);
    x5 ^= rotl32((x1 + x13) | 0, 18);

    x14 ^= rotl32((x10 + x6) | 0, 7);
    x2 ^= rotl32((x14 + x10) | 0, 9);
    x6 ^= rotl32((x2 + x14) | 0, 13);
    x10 ^= rotl32((x6 + x2) | 0, 18);

    x3 ^= rotl32((x15 + x11) | 0, 7);
    x7 ^= rotl32((x3 + x15) | 0, 9);
    x11 ^= rotl32((x7 + x3) | 0, 13);
    x15 ^= rotl32((x11 + x7) | 0, 18);

    x1 ^= rotl32((x0 + x3) | 0, 7);
    x2 ^= rotl32((x1 + x0) | 0, 9);
    x3 ^= rotl32((x2 + x1) | 0, 13);
    x0 ^= rotl32((x3 + x2) | 0, 18);

    x6 ^= rotl32((x5 + x4) | 0, 7);
    x7 ^= rotl32((x6 + x5) | 0, 9);
    x4 ^= rotl32((x7 + x6) | 0, 13);
    x5 ^= rotl32((x4 + x7) | 0, 18);

    x11 ^= rotl32((x10 + x9) | 0, 7);
    x8 ^= rotl32((x11 + x10) | 0, 9);
    x9 ^= rotl32((x8 + x11) | 0, 13);
    x10 ^= rotl32((x9 + x8) | 0, 18);

    x12 ^= rotl32((x15 + x14) | 0, 7);
    x13 ^= rotl32((x12 + x15) | 0, 9);
    x14 ^= rotl32((x13 + x12) | 0, 13);
    x15 ^= rotl32((x14 + x13) | 0, 18);
  }

  b[0] = (b[0] + x0) | 0;
  b[1] = (b[1] + x1) | 0;
  b[2] = (b[2] + x2) | 0;
  b[3] = (b[3] + x3) | 0;
  b[4] = (b[4] + x4) | 0;
  b[5] = (b[5] + x5) | 0;
  b[6] = (b[6] + x6) | 0;
  b[7] = (b[7] + x7) | 0;
  b[8] = (b[8] + x8) | 0;
  b[9] = (b[9] + x9) | 0;
  b[10] = (b[10] + x10) | 0;
  b[11] = (b[11] + x11) | 0;
  b[12] = (b[12] + x12) | 0;
  b[13] = (b[13] + x13) | 0;
  b[14] = (b[14] + x14) | 0;
  b[15] = (b[15] + x15) | 0;
}

function blockMix(b: Uint32Array, r: number, scratch: Uint32Array): void {
  const words = 32 * r;
  const x = new Uint32Array(16);
  x.set(b.subarray(words - 16, words));

  for (let i = 0; i < 2 * r; i++) {
    const offset = i * 16;
    for (let j = 0; j < 16; j++) {
      x[j] ^= b[offset + j];
    }
    salsa208(x);
    const destOffset = (i % 2 === 0 ? i / 2 : r + (i - 1) / 2) * 16;
    scratch.set(x, destOffset);
  }
  b.set(scratch);
}

function roMix(b: Uint32Array, N: number, r: number): void {
  const words = 32 * r;
  const v = new Uint32Array(N * words);
  const x = new Uint32Array(b);
  const scratch = new Uint32Array(words);

  for (let i = 0; i < N; i++) {
    v.set(x, i * words);
    blockMix(x, r, scratch);
  }

  for (let i = 0; i < N; i++) {
    const j = x[words - 16] & (N - 1);
    const vOffset = j * words;
    for (let k = 0; k < words; k++) {
      x[k] ^= v[vOffset + k];
    }
    blockMix(x, r, scratch);
  }

  b.set(x);
}

async function pbkdf2Sha256(
  passwordBytes: Uint8Array,
  saltBytes: Uint8Array,
  dkLen: number
): Promise<Uint8Array> {
  const subtle = globalThis.crypto.subtle;
  const key = await subtle.importKey(
    'raw',
    passwordBytes as unknown as BufferSource,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const bits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as unknown as BufferSource,
      iterations: 1,
      hash: 'SHA-256',
    },
    key,
    dkLen * 8
  );
  return new Uint8Array(bits);
}

export async function deriveScryptHex(
  password: string,
  salt: string,
  N = 16384,
  r = 8,
  p = 1,
  dkLen = 64
): Promise<string> {
  const enc = new TextEncoder();
  const passwordBytes = enc.encode(password);
  const saltBytes = enc.encode(salt);
  const blockLenBytes = 128 * r;

  const bBytes = await pbkdf2Sha256(passwordBytes, saltBytes, p * blockLenBytes);
  const bWords = new Uint32Array(bBytes.buffer, bBytes.byteOffset, bBytes.byteLength / 4);
  const wordsPerBlock = 32 * r;

  for (let i = 0; i < p; i++) {
    const slice = bWords.subarray(i * wordsPerBlock, (i + 1) * wordsPerBlock);
    roMix(slice, N, r);
  }

  const out = await pbkdf2Sha256(passwordBytes, bBytes, dkLen);
  return Array.from(out)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}
