import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

// Initialize Gemini
// NOTE: Process.env.API_KEY is injected by the runtime environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes a new question to provide automatic tags and a brief difficulty assessment.
 */
export const analyzeQuestionContent = async (
  subject: string,
  content: string
): Promise<{ tags: string[]; difficulty: string; summary: string }> => {
  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      You are an expert PCB Design Instructor assistant. 
      Analyze the following student question about Printed Circuit Board design.
      
      Subject: ${subject}
      Content: ${content}

      Tasks:
      1. Generate 2-4 technical tags (e.g., "Signal Integrity", "DDR4", "Altium", "Power Plane").
      2. Assess difficulty (Beginner, Intermediate, Advanced).
      3. Write a very short 1-sentence summary of the core technical issue.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            difficulty: { type: Type.STRING },
            summary: { type: Type.STRING },
          },
        },
      },
    });

    const text = response.text;
    if (!text) return { tags: ["General"], difficulty: "Unknown", summary: "Analysis failed" };
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return {
      tags: ["PCB"],
      difficulty: "Unknown",
      summary: "Could not analyze via AI",
    };
  }
};

/**
 * Generates a draft reply for the instructor to review/edit.
 */
export const generateDraftReply = async (question: Question): Promise<string> => {
  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      As a senior PCB Design Engineer and Instructor, draft a helpful, educational, and encouraging reply to this student's question.
      
      Student Name: ${question.studentName}
      Subject: ${question.subject}
      Question: ${question.content}
      
      Context Tags: ${question.tags.join(", ")}
      
      Keep the answer concise (under 200 words), technical but easy to understand. 
      If code or calculation is needed, provide a brief example.
      Tone: Professional, Mentor-like.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "AI generated no content.";
  } catch (error) {
    console.error("Gemini draft error:", error);
    return "抱歉，AI 暂时无法生成回复草稿，请稍后再试。";
  }
};
