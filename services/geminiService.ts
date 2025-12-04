import { GoogleGenAI } from "@google/genai";

// Ensure API key is present; in a real app, handle this gracefully in UI
const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const generateImage = async (prompt: string): Promise<string> => {
  try {
    // Using the recommended model for image generation
    const modelId = 'gemini-2.5-flash-image';
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        // Image generation doesn't use responseMimeType or responseSchema usually for the image itself in this SDK flow, 
        // but we expect inlineData in return.
      },
    });

    // Iterate through parts to find the image data
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          const base64Data = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${base64Data}`;
        }
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Gemini Image Generation Error:", error);
    throw error;
  }
};
