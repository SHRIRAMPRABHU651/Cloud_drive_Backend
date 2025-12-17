import crypto from 'crypto';

/**
 * Generate a secure random token for link sharing
 * Uses crypto.randomBytes for cryptographically secure randomness
 * 
 * @returns {string} A 32-byte hex token (64 characters)
 */
export const generateShareToken = () => {
  return crypto.randomBytes(32).toString('hex');
};


