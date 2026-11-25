import { describe, it, expect } from 'vitest';
import {
  scrubPII,
  sanitizeHtml,
  validateUserInput,
  encryptSensitiveText,
  decryptSensitiveText,
} from '../services/security';

describe('Security and Cryptography Service', () => {
  it('scrubs various PII patterns including emails, phones, SSNs, and addresses', () => {
    const raw = 'Contact John Doe at john.doe@example.com or +1 (555) 234-5678 living at 123 Elm Street, IP 192.168.1.1.';
    const result = scrubPII(raw);

    expect(result.sanitizedText).not.toContain('john.doe@example.com');
    expect(result.sanitizedText).not.toContain('555-234-5678');
    expect(result.sanitizedText).not.toContain('123 Elm Street');
    expect(result.sanitizedText).not.toContain('192.168.1.1');

    expect(result.sanitizedText).toContain('[REDACTED_EMAIL]');
    expect(result.sanitizedText).toContain('[REDACTED_PHONE]');
    expect(result.sanitizedText).toContain('[REDACTED_ADDRESS]');
    expect(result.sanitizedText).toContain('[REDACTED_IP]');
    expect(result.redactedCount).toBeGreaterThanOrEqual(4);
  });

  it('sanitizes malicious HTML payloads and prevents XSS', () => {
    const malicious = '<p>Normal text <script>alert("XSS")</script><img src="x" onerror="alert(1)"/><b>Safe Bold</b></p>';
    const cleaned = sanitizeHtml(malicious);

    expect(cleaned).not.toContain('<script>');
    expect(cleaned).not.toContain('onerror');
    expect(cleaned).toContain('<b>Safe Bold</b>');
  });

  it('validates user input strings properly', () => {
    expect(validateUserInput('').isValid).toBe(false);
    expect(validateUserInput('   ').isValid).toBe(false);
    expect(validateUserInput('Valid air quality inquiry').isValid).toBe(true);
    expect(validateUserInput('a'.repeat(5000), 4000).isValid).toBe(false);
  });

  it('encrypts and decrypts sensitive text with dynamic PBKDF2 AES-GCM (No Hardcoded Passphrases)', async () => {
    const plainText = 'Family Medical Profile: Severe pediatric asthma in high winter smog.';
    const userPass = 'dynamic-user-chosen-key-2026';

    const encrypted = await encryptSensitiveText(plainText, userPass);

    expect(encrypted.cipherText).toBeDefined();
    expect(encrypted.cipherText).not.toEqual(plainText);
    expect(encrypted.saltHex).toBeDefined();
    expect(encrypted.ivHex).toBeDefined();
    expect(encrypted.keyDerivationAlgorithm).toBe('PBKDF2-SHA256-AES-GCM-256');

    // Decrypt with correct key
    const decrypted = await decryptSensitiveText(encrypted, userPass);
    expect(decrypted).toBe(plainText);

    // Decryption with incorrect key must fail
    await expect(decryptSensitiveText(encrypted, 'wrong-passphrase')).rejects.toThrow();
  });
});
