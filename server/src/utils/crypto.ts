import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const ALGORITHM = 'aes-256-cbc';

const getKeyAndIv = () => {
  // Ensure we have 32 bytes for the key and 16 bytes for the IV
  const keyStr = (process.env.SERVER_SECRET_KEY || 'server-secret-key-32-chars-long!').slice(0, 32).padEnd(32, ' ');
  const ivStr = (process.env.SERVER_IV || 'server-iv-16-chrs').slice(0, 16).padEnd(16, ' ');
  
  return {
    key: Buffer.from(keyStr, 'utf8'),
    iv: Buffer.from(ivStr, 'utf8')
  };
};

/**
 * Level 2 Encryption: Takes Level 1 ciphertext and encrypts it using the Server Key and IV.
 */
export const encryptL2 = (text: string): string => {
  if (!text) return '';
  const { key, iv } = getKeyAndIv();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  return encrypted;
};

/**
 * Level 2 Decryption: Decrypts MongoDB double-encrypted value back to Level 1 ciphertext.
 */
export const decryptL2 = (ciphertext: string): string => {
  if (!ciphertext) return '';
  const { key, iv } = getKeyAndIv();
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  let decrypted = decipher.update(ciphertext, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};
