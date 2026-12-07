const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema(
  {
    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({ ops: [] }),
    },
    savedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    minimize: false,
  }
);

versionSchema.index({ document: 1, createdAt: -1 });

module.exports = mongoose.model('Version', versionSchema);
