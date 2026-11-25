import '@testing-library/jest-dom';

// Ensure crypto and TextEncoder/TextDecoder exist in jsdom environment
if (typeof globalThis.TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('util');
  globalThis.TextEncoder = TextEncoder;
  globalThis.TextDecoder = TextDecoder;
}

if (!globalThis.crypto?.subtle) {
  const { webcrypto } = require('crypto');
  globalThis.crypto = webcrypto as unknown as Crypto;
}
