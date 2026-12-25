import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    area: { type: String, required: true },
    label: { type: String, required: true },
    points: { type: Number, required: true, min: 0 },
    fix: { type: String, required: true },
    passed: { type: Boolean, required: true },
  },
  { _id: false, id: false },
);

const scanSchema = new mongoose.Schema(
  {
    repoFullName: { type: String, required: true, index: true },
    repoUrl: { type: String, required: true },
    description: { type: String, default: '' },
    score: { type: Number, required: true, min: 0, max: 100 },
    fileListIncomplete: { type: Boolean, default: false },
    results: { type: [resultSchema], required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

scanSchema.index({ createdAt: -1 });

export const Scan = mongoose.model('Scan', scanSchema);
