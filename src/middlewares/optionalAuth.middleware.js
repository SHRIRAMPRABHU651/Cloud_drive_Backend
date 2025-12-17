import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { User } from '../models/User.model.js';

/**
 * Optional Authentication Middleware
 * Attaches user to request if token is present, but doesn't require it
 * Used for routes that support both authenticated and public access
 */
export const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // If no auth header, continue without user (for public token access)
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }

    const token = authHeader.substring(7);

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (error) {
      // Invalid token, continue without user
      req.user = null;
      return next();
    }

    // Fetch user from database
    const user = await User.findById(decoded.userId).select('-password');

    if (user) {
      req.user = user;
    } else {
      req.user = null;
    }

    next();
  } catch (error) {
    // On error, continue without user
    req.user = null;
    next();
  }
};


