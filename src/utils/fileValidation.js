import { config } from '../config/env.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * Validate file type against allowed MIME types
 * 
 * @param {string} mimeType - The MIME type to validate
 * @returns {boolean} True if allowed, false otherwise
 */
export const isValidFileType = (mimeType) => {
  return config.allowedMimeTypes.includes(mimeType);
};

/**
 * Validate file size against maximum allowed size
 * 
 * @param {number} size - File size in bytes
 * @returns {boolean} True if within limit, false otherwise
 */
export const isValidFileSize = (size) => {
  return size > 0 && size <= config.maxFileSize;
};

/**
 * Check if file is an executable (security check)
 * Blocks dangerous file types
 * 
 * @param {string} mimeType - The MIME type to check
 * @param {string} filename - The filename to check
 * @returns {boolean} True if executable/dangerous, false otherwise
 */
export const isExecutable = (mimeType, filename) => {
  const dangerousMimeTypes = [
    'application/x-msdownload', // .exe
    'application/x-executable',
    'application/x-sharedlib',
    'application/x-msdos-program',
  ];

  const dangerousExtensions = [
    '.exe', '.bat', '.cmd', '.com', '.scr', '.vbs', '.js', '.jar',
    '.app', '.deb', '.rpm', '.dmg', '.pkg', '.sh', '.bin',
  ];

  const lowerFilename = filename.toLowerCase();
  const hasDangerousExtension = dangerousExtensions.some(ext => 
    lowerFilename.endsWith(ext)
  );

  return dangerousMimeTypes.includes(mimeType) || hasDangerousExtension;
};

/**
 * Ensure directory exists, create if it doesn't
 * 
 * @param {string} dirPath - Directory path to ensure
 */
export const ensureDirectoryExists = async (dirPath) => {
  try {
    await fs.access(dirPath);
  } catch {
    await fs.mkdir(dirPath, { recursive: true });
  }
};

/**
 * Generate storage path for uploaded file
 * Structure: uploads/{userId}/{fileId}/{filename}
 * 
 * @param {string} userId - User ID
 * @param {string} fileId - File ID
 * @param {string} filename - Original filename
 * @returns {string} Full storage path
 */
export const generateStoragePath = (userId, fileId, filename) => {
  return path.join('uploads', userId.toString(), fileId.toString(), filename);
};


