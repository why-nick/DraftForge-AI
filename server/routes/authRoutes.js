import express from "express";
// 🚀 FIXED: Added strict .js extension loop to prevent module load crash
import { loginUser, registerUser } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

export default router;
