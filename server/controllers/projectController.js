import Project from '../models/Project.js';
import Document from '../models/Document.js'; 

export const createProject = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "प्रोजेक्ट का नाम जरूरी है!" });

    const newProject = new Project({ 
      name,
      status: 'Draft',
      statusColor: 'slate'
    });
    await newProject.save();
    res.status(201).json(newProject);
  } catch (error) {
    res.status(500).json({ message: "सर्ver में कोई खराबी आई", error: error.message });
  }
};

export const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: "डेटा लाने में कोई खराबी आई", error: error.message });
  }
};

export const getProjectStats = async (req, res) => {
  try {
    const totalBrdsCount = await Document.countDocuments(); 
    const activeProjectsCount = await Project.countDocuments({ status: { $in: ['Draft', 'Action Required'] } });
    
    const allDocuments = await Document.find({}, 'conflicts');
    let totalGapsCount = 0;
    allDocuments.forEach(doc => {
      if (doc.conflicts && Array.isArray(doc.conflicts)) {
        totalGapsCount += doc.conflicts.length;
      }
    });

    res.status(200).json({ 
      totalBrds: totalBrdsCount, 
      activeProjects: activeProjectsCount, 
      gapsDetected: totalGapsCount 
    });

  } catch (error) {
    console.error("Stats aggregation runtime error:", error);
    res.status(500).json({ message: "आंकड़े लाने में खराबी आई", error: error.message });
  }
};
