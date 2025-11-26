import { GoogleGenAI } from "@google/genai";
import { ConstructionLog } from "../types";

const apiKey = process.env.API_KEY || ''; // Ensure this environment variable is set in the build environment

export const analyzeConstructionData = async (logs: ConstructionLog[], query: string): Promise<string> => {
  if (!apiKey) {
    return "API Key is missing. Please configure the environment.";
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Summarize context to keep token count efficient
  const contextSummary = logs.map(log => 
    `- ${log.date} [${log.category}]: ${log.description} (Total: ${log.costs.material + log.costs.labor + log.costs.equipment + log.costs.other} KRW)`
  ).join('\n');

  const prompt = `
    You are an expert Construction Manager and Quantity Surveyor assisting a self-builder in Korea.
    
    Here is the current construction log data:
    ${contextSummary}

    User Question: ${query}

    Provide a concise, professional, and helpful answer. If the costs seem unusual or if critical steps (like waterproofing before tiling) are missing based on the logs, kindly point them out. Formatted in Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to analyze data at this time. Please try again later.";
  }
};
