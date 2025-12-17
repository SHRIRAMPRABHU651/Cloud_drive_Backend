import dotenv from 'dotenv';

dotenv.config();

/**
 * Environment configuration
 * Validates and exports all required environment variables
 */
export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // MongoDB
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/file-sharing',
  
  // JWT
  jwtSecret: process.env.JWT_SECRET || 'default-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  // File Upload
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760, // 10MB default
  allowedMimeTypes: process.env.ALLOWED_MIME_TYPES?.split(',') || [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'text/csv',
    'text/plain'
  ],
  
  // CORS
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  // Support multiple origins (comma-separated)
  allowedOrigins: process.env.FRONTEND_URL 
    ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
    : ['http://localhost:5173', 'http://localhost:3000'],
};

// Validate critical environment variables
if (!config.jwtSecret || config.jwtSecret === 'default-secret-change-in-production') {
  console.warn('⚠️  WARNING: Using default JWT secret. Change JWT_SECRET in production!');
}


