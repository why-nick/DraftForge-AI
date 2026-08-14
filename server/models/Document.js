import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  rawText: { type: String, required: true },
  introduction: { type: String },
  userStories: [{
    story: { type: String },
    source: { type: String }
  }],
  conflicts: [{
    title: { type: String },
    description: { type: String }
  }],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Document', DocumentSchema);