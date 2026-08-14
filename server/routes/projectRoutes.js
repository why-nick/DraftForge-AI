import express from 'express';
import { createProject, getAllProjects, getProjectStats } from '../controllers/projectController.js';

const router = express.Router();

router.get('/stats', getProjectStats);
router.post('/', createProject);
router.get('/', getAllProjects);

export default router;