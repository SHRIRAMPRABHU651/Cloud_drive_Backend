import mongoose from 'mongoose';

/**
 * Share Model
 * Manages file sharing relationships and access control
 * 
 * Design decisions:
 * - sharedWith: null means link sharing (public token)
 * - sharedWith: User ID means direct user sharing
 * - role: 'viewer' (can view/download), 'owner' (full control)
 * - shareToken: unique token for link-based sharing
 * - expiresAt: optional expiration for link shares
 */
const shareSchema = new mongoose.Schema(
  {
    file: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'File',
      required: [true, 'Share must reference a file'],
      index: true,
    },
    sharedWith: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // null = link sharing, User ID = direct user share
      index: true,
    },
    role: {
      type: String,
      enum: ['owner', 'viewer'],
      default: 'viewer',
      required: true,
    },
    shareToken: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple nulls, but unique non-null values
      index: true,
    },
    expiresAt: {
      type: Date,
      default: null, // null = no expiration
      index: { expireAfterSeconds: 0 }, // MongoDB TTL index for auto-deletion
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries: file + sharedWith
shareSchema.index({ file: 1, sharedWith: 1 });

// Compound index for token lookups
shareSchema.index({ shareToken: 1, expiresAt: 1 });

export const Share = mongoose.model('Share', shareSchema);


