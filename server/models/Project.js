import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  status: { type: String, enum: ['Draft', 'Completed', 'Action Required'], default: 'Draft' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Project', ProjectSchema);