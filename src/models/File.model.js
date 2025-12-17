import mongoose from 'mongoose';

/**
 * File Model
 * Stores file metadata and references to physical storage
 */
const fileSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'File must have an owner'],
      index: true, // Index for faster queries on owner
    },
    filename: {
      type: String,
      required: [true, 'Filename is required'],
      trim: true,
    },
    originalName: {
      type: String,
      required: [true, 'Original filename is required'],
      trim: true,
    },
    mimeType: {
      type: String,
      required: [true, 'MIME type is required'],
    },
    size: {
      type: Number,
      required: [true, 'File size is required'],
      min: [0, 'File size cannot be negative'],
    },
    storagePath: {
      type: String,
      required: [true, 'Storage path is required'],
      unique: true, // Ensure unique storage paths
    },
    uploadDate: {
      type: Date,
      default: Date.now,
      index: true, // Index for sorting by upload date
    },
    isCompressed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries: owner + uploadDate
fileSchema.index({ owner: 1, uploadDate: -1 });

export const File = mongoose.model('File', fileSchema);


