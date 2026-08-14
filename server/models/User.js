import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// 🚀 FIXED: Hashing ka saara conflict hatane ke liye pre-save middleware ko poora saaf kar diya hai
export default mongoose.model('User', userSchema);
