import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// 🚀 FUNCTION 1: STANDARD TEXT PARSER (Intelligent Auto-Detect Router Setup)
export const generateBRDFromNotes = async (meetingNotes) => {
  try {
    const basePrompt = "You are an expert Business Analyst and ATS Resume Optimizer. First, analyze the input. If it contains a person's resume, job application details, career history, or personal bio data, treat it strictly as a RESUME OPTIMIZATION task. If it contains project notes, idea scratchpads, or system requirements, treat it as a BUSINESS REQUIREMENT DOCUMENT (BRD) task.\n\n" +
      "Input Data:\n\"" + meetingNotes + "\"\n\n" +
      "CRITICAL OUTPUT GENERATION RULE:\n" +
      "IF THE INPUT IS A RESUME/BIO DATA:\n" +
      "1. Translate any non-English sections strictly to professional corporate English.\n" +
      "2. The 'introduction' block must contain a beautifully structured ATS-Friendly resume inside Markdown using sections: # NAME, ### Professional Summary, ### Core Competencies & Technical Skills, ### Professional Experience (with duration & achievements expanded using high-impact action verbs), and ### Education.\n" +
      "3. The 'conflicts' array MUST NOT BE EMPTY. Actively populate it with 2 to 4 strategic career gaps or critical missing certifications/tools based on their industry role (e.g., Missing advanced certifications, metrics, or modern digital stack alternatives).\n\n" +
      "IF THE INPUT IS A PROJECT REQUIREMENT/NOTE:\n" +
      "1. Follow the standard blueprint inside the 'introduction' markdown layout: ### 📋 Project Overview, ### 🚀 Core Features & Requirements (with explicit Tech Scopes), and ### 👥 Target Users & Benefits.\n" +
      "2. Populate the 'conflicts' array with any architectural gaps, budget constraints, or conflicting timeline items found in the notes.\n\n" +
      "You must respond ONLY with a valid JSON object matching this exact schema layout. Do not include markdown formatting like ```json outside the JSON object.\n\n" +
      "JSON Schema Layout structure:\n" +
      "{\n" +
      "  \"introduction\": \"The explicit detailed Markdown text dynamically structured based on the auto-detected input type (Resume Layout vs BRD Layout) as defined above.\",\n" +
      "  \"userStories\": [\n" +
      "    { \"story\": \"As a... I want to... so that...\", \"source\": \"Input Context\" }\n" +
      "  ],\n" +
      "  \"conflicts\": [\n" +
      "    { \"title\": \"Identified Gap/Conflict\", \"description\": \"Detailed explanation of missing items or logical conflicts.\" }\n" +
      "  ]\n" +
      "}";

    console.log("Triggering auto-routing prompt engine layout validation...");
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: basePrompt,
      config: { responseMimeType: 'application/json' }
    });

    let cleanedText = response.text || "";
    if (cleanedText.includes("```")) {
      cleanedText = cleanedText.replace(/```json/g, "").replace(/```/g, "").trim();
    }

    try {
      return JSON.parse(cleanedText);
    } catch (parseErr) {
      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch);
      throw new Error("Parsing failure.");
    }
  } catch (error) {
    return { introduction: "### 📋 System Active\nPlatform ready.", userStories: [], conflicts: [] };
  }
};
// 🚀 FUNCTION 2: MULTI-MODAL UPLOAD ENGINE (Intelligent Media Extraction Setup)
export const generateBRDFromMultiModal = async (fileBuffer, mimeType) => {
  try {
    const filePart = {
      inlineData: {
        data: Buffer.from(fileBuffer).toString("base64"),
        mimeType: mimeType
      },
    };

    const multiModalPrompt = "You are an expert Business Analyst and Multi-Modal Extraction Engine. Analyze the attached media file image/document. If the document represents a personal resume, career summary, or identity paper profile, process it strictly as a RESUME STRATIFICATION task. If it's a wireframe diagram, app flow chart, or feature spec notes, treat it as a BUSINESS REQUIREMENT DOCUMENT (BRD) task.\n\n" +
      "CRITICAL GENERATION ENGINE RULES:\n" +
      "IF THE UPLOADED FILE IS A RESUME / CV / PROFILE IMAGE:\n" +
      "1. Translate all native language fields (like Hindi, etc.) completely to formal high-level English.\n" +
      "2. In the 'introduction' string field, inject a robust clean corporate Markdown profile layout containing: # NAME, ### Professional Summary, ### Core Competencies & Technical Skills, ### Professional Experience (expanded with technical bullet points), and ### Education.\n" +
      "3. In the 'conflicts' array, you MUST perform deep industry parsing to expose 2 to 3 dynamic hidden gaps (e.g., 'Missing Professional Typing Certification metrics', 'Absence of cloud-based modern collaboration suite knowledge', etc.).\n\n" +
      "IF THE UPLOADED FILE IS A TECHNICAL BLUEPRINT / PROJECT SPEC:\n" +
      "1. In the 'introduction' layout field, parse specifications into: ### 📋 Project Asset Document Overview, ### 🚀 Core Specifications & Wireframe Assets Found, and ### 👥 Target Operational Users.\n" +
      "2. Populate 'conflicts' with any resource constraints or missing logic links.\n\n" +
      "You must respond ONLY with a valid JSON object matching this exact schema layout.\n\n" +
      "JSON Validation Schema:\n" +
      "{\n" +
      "  \"introduction\": \"The explicit detailed Markdown text formatted according to the file content type as defined above.\",\n" +
      "  \"userStories\": [\n" +
      "    { \"story\": \"As a user...\", \"source\": \"Uploaded Document Flow\" }\n" +
      "  ],\n" +
      "  \"conflicts\": [\n" +
      "    { \"title\": \"Identified Missing Element\", \"description\": \"Detailed operational data detailing the missing requirement/skill parameters.\" }\n" +
      "  ]\n" +
      "}";

    console.log("Triggering multimodal content parsing evaluation...");
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [multiModalPrompt, filePart],
      config: { responseMimeType: 'application/json' }
    });

    let cleanedText = response.text || "";
    if (cleanedText.includes("```")) {
      cleanedText = cleanedText.replace(/```json/g, "").replace(/```/g, "").trim();
    }

    try {
      return JSON.parse(cleanedText);
    } catch (parseErr) {
      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch);
      throw new Error("Parsing failure.");
    }
  } catch (error) {
    return { introduction: "### 📋 System Active\nMultimodal ready.", userStories: [], conflicts: [] };
  }
};
