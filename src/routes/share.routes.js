import express from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import {
  validateShare,
  validateLinkShare,
} from '../middlewares/validate.middleware.js';
import {
  shareWithUser,
  generateShareLink,
  accessViaToken,
  getSharedWithMe,
} from '../controllers/share.controller.js';

const router = express.Router();

/**
 * Share Routes
 * Most routes require authentication, but /access/:token is public
 */
router.post('/user', authenticate, validateShare, shareWithUser);
router.post('/link', authenticate, validateLinkShare, generateShareLink);
router.get('/access/:token', accessViaToken); // Public route - no auth required
router.get('/shared-with-me', authenticate, getSharedWithMe);

export default router;

