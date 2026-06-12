import CryptoJS from "crypto-js";

const clientKeyRaw = import.meta.env.VITE_CLIENT_KEY;
const clientIvRaw = import.meta.env.VITE_CLIENT_IV;

if (!clientKeyRaw || !clientIvRaw) {
  throw new Error(
    "Missing VITE_CLIENT_KEY or VITE_CLIENT_IV in environment variables.",
  );
}

const CLIENT_KEY = CryptoJS.enc.Utf8.parse(
  clientKeyRaw.slice(0, 32).padEnd(32, " "),
);
const CLIENT_IV = CryptoJS.enc.Utf8.parse(
  clientIvRaw.slice(0, 16).padEnd(16, " "),
);

/**
 * Level 1 Encryption: Encrypts plain text into base64 ciphertext before sending to the server.
 */
export const encryptL1 = (text: string): string => {
  if (!text) return "";
  const encrypted = CryptoJS.AES.encrypt(text, CLIENT_KEY, {
    iv: CLIENT_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
};

/**
 * Level 1 Decryption: Decrypts Level 1 ciphertext received from the server back to plain text.
 */
export const decryptL1 = (ciphertext: string): string => {
  if (!ciphertext) return "";
  try {
    const decrypted = CryptoJS.AES.decrypt(ciphertext, CLIENT_KEY, {
      iv: CLIENT_IV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error("Decryption failed for ciphertext:", error);
    return "[Decryption Error]";
  }
};
