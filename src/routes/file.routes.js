import express from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { optionalAuthenticate } from '../middlewares/optionalAuth.middleware.js';
import {
  uploadMiddleware,
  validateUploadedFiles,
} from '../middlewares/upload.middleware.js';
import {
  uploadFile,
  getMyFiles,
  getFileById,
  downloadFile,
} from '../controllers/file.controller.js';

const router = express.Router();

/**
 * File Routes
 * Most routes require authentication, but download with token is public
 */
router.post(
  '/upload',
  authenticate, // Require auth for upload
  uploadMiddleware.array('files', 10), // Support up to 10 files
  validateUploadedFiles,
  uploadFile
);

router.get('/my', authenticate, getMyFiles);
router.get('/:id', authenticate, getFileById);
router.get('/download/:id', optionalAuthenticate, downloadFile); // Public if token provided, otherwise requires auth

export default router;

