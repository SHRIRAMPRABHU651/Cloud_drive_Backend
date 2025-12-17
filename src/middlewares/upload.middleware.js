import multer from 'multer';
import path from 'path';
import { config } from '../config/env.js';
import { isValidFileType, isValidFileSize, isExecutable } from '../utils/fileValidation.js';

/**
 * Multer storage configuration
 * Stores files in memory temporarily for validation before saving
 */
const storage = multer.memoryStorage();

/**
 * File filter for Multer
 * Validates file type and blocks executables
 */
const fileFilter = (req, file, cb) => {
  // Check if file type is allowed
  if (!isValidFileType(file.mimetype)) {
    return cb(
      new Error(
        `File type not allowed. Allowed types: ${config.allowedMimeTypes.join(', ')}`
      ),
      false
    );
  }

  // Security check: Block executables
  if (isExecutable(file.mimetype, file.originalname)) {
    return cb(
      new Error('Executable files are not allowed for security reasons.'),
      false
    );
  }

  cb(null, true);
};

/**
 * Multer upload middleware
 * Handles single and multiple file uploads
 * Validates file size, type, and security
 */
export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.maxFileSize,
    files: 10, // Maximum 10 files per request
  },
});

/**
 * Validation middleware for uploaded files
 * Runs after Multer processes files
 * Additional validation beyond Multer's basic checks
 */
export const validateUploadedFiles = (req, res, next) => {
  if (!req.files || (Array.isArray(req.files) && req.files.length === 0)) {
    return res.status(400).json({
      success: false,
      message: 'No files uploaded.',
    });
  }

  const files = Array.isArray(req.files) ? req.files : [req.files];

  // Validate each file
  for (const file of files) {
    // Size validation
    if (!isValidFileSize(file.size)) {
      return res.status(400).json({
        success: false,
        message: `File "${file.originalname}" exceeds maximum size of ${config.maxFileSize / 1024 / 1024}MB.`,
      });
    }

    // Type validation (double-check)
    if (!isValidFileType(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: `File type "${file.mimetype}" is not allowed.`,
      });
    }

    // Security check
    if (isExecutable(file.mimetype, file.originalname)) {
      return res.status(400).json({
        success: false,
        message: `File "${file.originalname}" is blocked for security reasons.`,
      });
    }
  }

  next();
};


