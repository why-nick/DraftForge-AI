import express from "express";
import cors from "cors";
import "dotenv/config";
import multer from "multer";
import connectDB from "./config/db.js";

import projectRoutes from "./routes/projectRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
// 🚀 DIRECT PATH CONFIGURATION: Importing auth handlers directly into core layout
import { loginUser, registerUser } from "./controllers/authController.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });
app.use(upload.any()); 

// Routes Linking
app.use("/api/projects", projectRoutes);
app.use("/api/documents", documentRoutes);

// 🚀 FIXED: Direct core listeners mapped seamlessly to bypass any module/file routing mismatch issues
app.post("/api/auth/register", registerUser);
app.post("/api/auth/login", loginUser);

app.get("/", (req, res) => res.send("server is running"));

await connectDB();

app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
