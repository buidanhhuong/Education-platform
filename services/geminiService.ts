import { GoogleGenAI, Type, Schema } from "@google/genai";

// Schema definition for the course structure
const quizSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    question: { type: Type.STRING },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    correctAnswer: { type: Type.INTEGER, description: "Index of the correct answer (0-3)" },
  },
  required: ["question", "options", "correctAnswer"],
};

const lessonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    content: { type: Type.STRING, description: "Detailed educational content in Markdown format, at least 300 words." },
    quiz: {
      type: Type.ARRAY,
      items: quizSchema,
      description: "A short quiz with 2-3 questions to test understanding.",
    },
  },
  required: ["title", "content"],
};

const moduleSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    lessons: {
      type: Type.ARRAY,
      items: lessonSchema,
    },
  },
  required: ["title", "description", "lessons"],
};

const courseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    estimated_duration: { type: Type.STRING },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    modules: {
      type: Type.ARRAY,
      items: moduleSchema,
    },
  },
  required: ["title", "description", "estimated_duration", "modules", "tags"],
};

export const generateCourse = async (
  topic: string,
  audience: string,
  difficulty: string,
  apiKey: string
) => {
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `Create a comprehensive educational course about "${topic}" designed for ${audience} at a ${difficulty} level.
  Structure the course with logical modules and detailed lessons.
  Each lesson MUST include substantial educational content (Markdown formatted) and a short quiz.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert curriculum designer and teacher. You create engaging, structured, and accurate educational content.",
        responseMimeType: "application/json",
        responseSchema: courseSchema,
        temperature: 0.4, 
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No content generated");
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};
