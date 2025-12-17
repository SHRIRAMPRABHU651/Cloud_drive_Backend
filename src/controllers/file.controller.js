import fs from 'fs/promises';
import path from 'path';
import { File } from '../models/File.model.js';
import { Share } from '../models/Share.model.js';
import {
  ensureDirectoryExists,
  generateStoragePath,
} from '../utils/fileValidation.js';
import mongoose from 'mongoose';

/**
 * Upload file(s)
 * POST /api/files/upload
 * Supports single and bulk uploads
 */
export const uploadFile = async (req, res) => {
  try {
    const userId = req.user._id;
    const files = Array.isArray(req.files) ? req.files : [req.files];

    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded.',
      });
    }

    const uploadedFiles = [];

    for (const file of files) {
      // Generate unique file ID
      const fileId = new mongoose.Types.ObjectId();

      // Generate storage path
      const storagePath = generateStoragePath(userId, fileId, file.originalname);
      const fullPath = path.resolve(storagePath);

      // Ensure directory exists
      await ensureDirectoryExists(path.dirname(fullPath));

      // Save file to disk
      await fs.writeFile(fullPath, file.buffer);

      // Save file metadata to database
      const fileDoc = await File.create({
        _id: fileId,
        owner: userId,
        filename: file.originalname,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        storagePath,
        uploadDate: new Date(),
        isCompressed: false,
      });

      uploadedFiles.push({
        id: fileDoc._id,
        filename: fileDoc.originalName,
        size: fileDoc.size,
        mimeType: fileDoc.mimeType,
        uploadDate: fileDoc.uploadDate,
      });
    }

    res.status(201).json({
      success: true,
      message: `${uploadedFiles.length} file(s) uploaded successfully`,
      data: {
        files: uploadedFiles,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'File upload failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get user's own files
 * GET /api/files/my
 */
export const getMyFiles = async (req, res) => {
  try {
    const userId = req.user._id;

    const files = await File.find({ owner: userId })
      .sort({ uploadDate: -1 })
      .select('-storagePath'); // Don't expose storage path

    res.json({
      success: true,
      data: {
        files,
        count: files.length,
      },
    });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch files.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get file by ID (with access control)
 * GET /api/files/:id
 */
export const getFileById = async (req, res) => {
  try {
    const fileId = req.params.id;
    const userId = req.user._id;

    // Find file
    const file = await File.findById(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found.',
      });
    }

    // Check access: owner or shared with user
    const isOwner = file.owner.toString() === userId.toString();
    const share = await Share.findOne({
      file: fileId,
      sharedWith: userId,
    });

    if (!isOwner && !share) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this file.',
      });
    }

    res.json({
      success: true,
      data: {
        file: {
          id: file._id,
          filename: file.originalName,
          size: file.size,
          mimeType: file.mimeType,
          uploadDate: file.uploadDate,
          isOwner,
        },
      },
    });
  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch file.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Download file (with access control)
 * GET /api/files/download/:id?token=optional_share_token
 * Supports both authenticated users and public token access
 */
export const downloadFile = async (req, res) => {
  try {
    const fileId = req.params.id;
    const shareToken = req.query.token; // Optional share token for public link access
    const userId = req.user?._id; // Optional - may not exist for public token access

    // Find file
    const file = await File.findById(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found.',
      });
    }

    // Check share token access first (for public link sharing - no auth required)
    let tokenShare = null;
    if (shareToken) {
      tokenShare = await Share.findOne({
        file: fileId,
        shareToken: shareToken,
        sharedWith: null, // Link shares have null sharedWith
      });

      // Verify token is not expired
      if (tokenShare && tokenShare.expiresAt && new Date(tokenShare.expiresAt) < new Date()) {
        tokenShare = null;
      }

      // If valid token, allow access without authentication
      if (tokenShare) {
        // Token is valid, proceed with download
      } else {
        return res.status(403).json({
          success: false,
          message: 'Invalid or expired share token.',
        });
      }
    }

    // If no token, check authenticated user access
    if (!tokenShare && userId) {
      const isOwner = file.owner.toString() === userId.toString();
      const directShare = await Share.findOne({
        file: fileId,
        sharedWith: userId,
      });

      if (!isOwner && !directShare) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this file.',
        });
      }
    }

    // If no token and no user, deny access
    if (!tokenShare && !userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required or valid share token.',
      });
    }

    // Check if file exists on disk
    const fullPath = path.resolve(file.storagePath);
    try {
      await fs.access(fullPath);
    } catch {
      return res.status(404).json({
        success: false,
        message: 'File not found on server.',
      });
    }

    // Set headers for file download
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${file.originalName}"`
    );
    res.setHeader('Content-Length', file.size);

    // Stream file to response
    const fileBuffer = await fs.readFile(fullPath);
    res.send(fileBuffer);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'File download failed.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

