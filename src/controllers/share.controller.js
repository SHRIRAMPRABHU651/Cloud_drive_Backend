import { File } from '../models/File.model.js';
import { Share } from '../models/Share.model.js';
import { User } from '../models/User.model.js';
import { generateShareToken } from '../utils/generateShareToken.js';
import { sendShareNotification } from '../utils/emailService.js';
import { config } from '../config/env.js';

/**
 * Share file with specific user
 * POST /api/share/user
 * Body: { fileId, sharedWithUserId (or sharedWithEmail), role }
 */
export const shareWithUser = async (req, res) => {
  try {
    const { fileId, sharedWithUserId, sharedWithEmail, role = 'viewer' } = req.body;
    const ownerId = req.user._id;

    // Validate file exists and user is owner
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found.',
      });
    }

    // Authorization: Only owner can share
    if (file.owner.toString() !== ownerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the file owner can share files.',
      });
    }

    // Find user by ID or email
    let sharedUser;
    if (sharedWithUserId) {
      sharedUser = await User.findById(sharedWithUserId);
    } else if (sharedWithEmail) {
      sharedUser = await User.findOne({ email: sharedWithEmail.toLowerCase() });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Either sharedWithUserId or sharedWithEmail is required.',
      });
    }

    if (!sharedUser) {
      return res.status(404).json({
        success: false,
        message: 'User to share with not found.',
      });
    }

    // Prevent sharing with self
    if (sharedUser._id.toString() === ownerId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot share file with yourself.',
      });
    }

    // Check if share already exists
    const existingShare = await Share.findOne({
      file: fileId,
      sharedWith: sharedUser._id,
    });

    if (existingShare) {
      return res.status(400).json({
        success: false,
        message: 'File is already shared with this user.',
      });
    }

    // Create share record
    const share = await Share.create({
      file: fileId,
      sharedWith: sharedUser._id,
      role: role === 'owner' ? 'owner' : 'viewer',
    });

    // Get owner info for email
    const owner = await User.findById(ownerId);

    // Send email notification to recipient
    await sendShareNotification(
      sharedUser.email,
      owner.name,
      file.originalName,
      null,
      false
    );

    res.status(201).json({
      success: true,
      message: 'File shared successfully. Email notification sent.',
      data: {
        share: {
          id: share._id,
          fileId: share.file,
          sharedWith: share.sharedWith,
          role: share.role,
        },
      },
    });
  } catch (error) {
    console.error('Share with user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to share file.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Generate shareable link
 * POST /api/share/link
 * Body: { fileId, expiresAt (optional) }
 */
export const generateShareLink = async (req, res) => {
  try {
    const { fileId, expiresAt } = req.body;
    const ownerId = req.user._id;

    // Validate file exists and user is owner
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found.',
      });
    }

    // Authorization: Only owner can generate links
    if (file.owner.toString() !== ownerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the file owner can generate share links.',
      });
    }

    // Check if link share already exists
    let share = await Share.findOne({
      file: fileId,
      sharedWith: null, // Link shares have null sharedWith
    });

    if (share) {
      // Update expiration if provided
      if (expiresAt) {
        share.expiresAt = new Date(expiresAt);
        await share.save();
      }

      // Get owner info
      const owner = await User.findById(ownerId);
      
      // Generate full share link
      const shareLink = `${config.frontendUrl}/share/${share.shareToken}`;

      return res.json({
        success: true,
        message: 'Share link retrieved',
        data: {
          shareToken: share.shareToken,
          expiresAt: share.expiresAt,
          url: `/api/share/access/${share.shareToken}`,
          shareLink: shareLink, // Full frontend URL
        },
      });
    }

    // Generate new token
    const shareToken = generateShareToken();

    // Create share record
    share = await Share.create({
      file: fileId,
      sharedWith: null, // null = link sharing
      role: 'viewer',
      shareToken,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });

    // Get owner info
    const owner = await User.findById(ownerId);
    
    // Generate full share link
    const shareLink = `${config.frontendUrl}/share/${share.shareToken}`;

    res.status(201).json({
      success: true,
      message: 'Share link generated successfully',
      data: {
        shareToken: share.shareToken,
        expiresAt: share.expiresAt,
        url: `/api/share/access/${share.shareToken}`,
        shareLink: shareLink, // Full frontend URL
      },
    });
  } catch (error) {
    console.error('Generate link error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate share link.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Access file via share token
 * GET /api/share/access/:token
 * Public route - no authentication required (token is the authentication)
 */
export const accessViaToken = async (req, res) => {
  try {
    const { token } = req.params;

    // Find share by token
    const share = await Share.findOne({ shareToken: token }).populate('file');

    if (!share) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or expired share link.',
      });
    }

    // Check expiration
    if (share.expiresAt && new Date(share.expiresAt) < new Date()) {
      return res.status(410).json({
        success: false,
        message: 'This share link has expired.',
      });
    }

    // Verify file still exists
    if (!share.file) {
      return res.status(404).json({
        success: false,
        message: 'File no longer exists.',
      });
    }

    // Return file information
    // Token grants access - no user authentication needed
    res.json({
      success: true,
      message: 'Access granted',
      data: {
        file: {
          id: share.file._id,
          filename: share.file.originalName,
          size: share.file.size,
          mimeType: share.file.mimeType,
          uploadDate: share.file.uploadDate,
        },
        shareToken: token,
        downloadUrl: `/api/files/download/${share.file._id}?token=${token}`,
      },
    });
  } catch (error) {
    console.error('Access via token error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to access file.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get files shared with current user
 * GET /api/share/shared-with-me
 */
export const getSharedWithMe = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all shares where user is the recipient
    const shares = await Share.find({ sharedWith: userId })
      .populate('file', 'originalName size mimeType uploadDate')
      .populate('sharedWith', 'name email')
      .sort({ createdAt: -1 });

    const sharedFiles = shares.map((share) => ({
      id: share.file._id,
      filename: share.file.originalName,
      size: share.file.size,
      mimeType: share.file.mimeType,
      uploadDate: share.file.uploadDate,
      sharedBy: share.sharedWith,
      role: share.role,
      sharedAt: share.createdAt,
    }));

    res.json({
      success: true,
      data: {
        files: sharedFiles,
        count: sharedFiles.length,
      },
    });
  } catch (error) {
    console.error('Get shared files error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shared files.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

