import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto'; 

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "Email already registered!" });

    // 🚀 FIXED: Password ka hash database me save karne se theek pehle controller me hi generate kar rahe hain
    const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');

    const user = new User({ 
      name, 
      email, 
      password: hashedPassword // Secure single-hashed password saved
    });
    
    await user.save();
    res.status(201).json({ message: "User registered successfully!" });
  } catch (err) {
    console.error("Backend Register Crash:", err.message);
    res.status(500).json({ message: "Server error during registration", error: err.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password!" });

    // Input password ka match hash check
    const inputHash = crypto.createHash('sha256').update(password).digest('hex');
    const isMatch = (inputHash === user.password);

    if (!isMatch) return res.status(400).json({ message: "Invalid email or password!" });

    const token = jwt.sign({ id: user._id }, 'DRAFTFORGE_SECRET_KEY_2026', { expiresIn: '1d' });
    res.status(200).json({ token, name: user.name, message: "Login successful!" });
  } catch (err) {
    console.error("Backend Login Crash:", err.message);
    res.status(500).json({ message: "Server error during login", error: err.message });
  }
};
