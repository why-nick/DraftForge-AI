import express from 'express';
import { generateAndSaveBRD, getBRDByProject } from '../controllers/documentController.js';

const router = express.Router();

router.post('/generate', generateAndSaveBRD);
router.get('/:projectId', getBRDByProject);

export default router;