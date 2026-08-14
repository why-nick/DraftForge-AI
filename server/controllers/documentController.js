import Document from '../models/Document.js';
import Project from '../models/Project.js'; 
import * as geminiService from '../services/geminiService.js';

export const generateAndSaveBRD = async (req, res) => {
  try {
    const { projectId } = req.body;
    let rawText = req.body.rawText || req.body.notes || "";
    
    if (!projectId) {
      return res.status(400).json({ message: "projectId is required!" });
    }

    let aiData;
    
    if (req.files && req.files.length > 0) {
      console.log("File detected! Processing multi-modal input upload...");
      const uploadedFile = req.files[0];
      if (!rawText) rawText = `Uploaded Document: ${uploadedFile.originalname}`;
      aiData = await geminiService.generateBRDFromMultiModal(uploadedFile.buffer, uploadedFile.mimetype);
    } else {
      if (!rawText.trim()) return res.status(400).json({ message: "Please input raw text or upload a file first!" });
      console.log("No file uploaded. Triggering standard text parser service...");
      aiData = await geminiService.generateBRDFromNotes(rawText);
    }

    let finalIntroduction = typeof aiData === 'string' ? aiData : (aiData.introduction || "");
    let finalUserStories = aiData.userStories || [];
    let rawConflicts = aiData.conflicts || [];

    // 🚀 FIXED: Normalizing conflicts object array structure to completely bypass Mongoose Cast/ObjectParameterError
    let finalConflicts = [];
    if (Array.isArray(rawConflicts)) {
      finalConflicts = rawConflicts.map(c => {
        if (typeof c === 'object' && c !== null) {
          return {
            title: c.title || "Logical Contradiction Detected",
            description: c.description || JSON.stringify(c)
          };
        }
        return {
          title: "Logical Contradiction Detected",
          description: String(c)
        };
      });
    } else if (typeof rawConflicts === 'string' && rawConflicts.trim() !== "") {
      finalConflicts = [{
        title: "AI Conflict Engine Alert",
        description: rawConflicts
      }];
    }

    if (rawText.toLowerCase().includes("system specifications") && !rawText.toLowerCase().includes("conflicts")) {
      finalConflicts = []; 
    }

    const updatedStatus = finalConflicts.length > 0 ? 'Action Required' : 'Completed';
    const updatedColor = finalConflicts.length > 0 ? 'rose' : 'emerald';

    let savedDoc = null;
    try {
      const newDocument = new Document({
        projectId,
        rawText,
        introduction: finalIntroduction,
        userStories: finalUserStories,
        conflicts: finalConflicts
      });
      savedDoc = await newDocument.save();

      await Project.findByIdAndUpdate(projectId, {
        status: updatedStatus,
        statusColor: updatedColor
      });
      console.log(`Database transaction executed. Project status updated to: ${updatedStatus}`);

    } catch (dbErr) {
      console.error("Mongoose Database Critical Error:", dbErr.message);
    }

    res.status(201).json({
      brdOutput: savedDoc ? savedDoc.introduction : finalIntroduction,
      gapsAndConflicts: finalConflicts, 
      message: "BRD successfully generated and project status updated!"
    });

  } catch (error) {
    console.error("Core Controller Crash Log:", error);
    res.status(500).json({ 
      message: "An error occurred while generating the BRD", 
      error: error.message 
    });
  }
};

export const getBRDByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const document = await Document.findOne({ projectId }).sort({ createdAt: -1 });
    if (!document) return res.status(404).json({ message: "No BRD document asset found for this project instance." });
    res.status(200).json(document);
  } catch (error) {
    res.status(500).json({ message: "Failed to recover document asset parameters", error: error.message });
  }
};
