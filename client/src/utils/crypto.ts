import CryptoJS from 'crypto-js';

// Standard 32-character key and 16-character IV for AES-256-CBC
const CLIENT_KEY = CryptoJS.enc.Utf8.parse('client-secret-key-32-chars-long!'.slice(0, 32));
const CLIENT_IV = CryptoJS.enc.Utf8.parse('client-iv-16-chrs'.slice(0, 16));

/**
 * Level 1 Encryption: Encrypts plain text into base64 ciphertext before sending to the server.
 */
export const encryptL1 = (text: string): string => {
  if (!text) return '';
  const encrypted = CryptoJS.AES.encrypt(text, CLIENT_KEY, {
    iv: CLIENT_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });
  return encrypted.toString();
};

/**
 * Level 1 Decryption: Decrypts Level 1 ciphertext received from the server back to plain text.
 */
export const decryptL1 = (ciphertext: string): string => {
  if (!ciphertext) return '';
  try {
    const decrypted = CryptoJS.AES.decrypt(ciphertext, CLIENT_KEY, {
      iv: CLIENT_IV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('Decryption failed for ciphertext:', error);
    return '[Decryption Error]';
  }
};
