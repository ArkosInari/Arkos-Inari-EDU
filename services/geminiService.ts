import { GoogleGenAI, Type } from "@google/genai";
import { QuestionSpec } from '../types';

const apiKey = process.env.API_KEY || '';

// Safely initialize GenAI only if key exists, otherwise we'll handle errors gracefully
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const generateQuizQuestions = async (topic: string, difficulty: string, count: number): Promise<QuestionSpec[]> => {
  if (!ai) {
    console.warn("Gemini API Key is missing. Returning mock data.");
    return [
        {
            id: 'mock-1',
            text: `(Mock) What is the capital of France? (Topic: ${topic})`,
            type: 'multiple-choice',
            options: ['Paris', 'Berlin', 'London', 'Madrid'],
            correctAnswer: 'Paris'
        }
    ];
  }

  try {
    const prompt = `Create a quiz about "${topic}" with difficulty "${difficulty}".
    Generate ${count} questions. Mix multiple-choice and short-answer types.
    For multiple-choice, provide 4 options.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['multiple-choice', 'short-answer'] },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Only required for multiple-choice"
              },
              correctAnswer: { type: Type.STRING }
            },
            required: ['id', 'text', 'type', 'correctAnswer']
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as QuestionSpec[];

  } catch (error) {
    console.error("Gemini generation failed:", error);
    throw error;
  }
};
