
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const extractResultData = async (base64Pdf: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: "application/pdf",
              data: base64Pdf
            }
          },
          {
            text: "Extract student results from this BTEB PDF. Identify Roll, Registration, Name, Semester, GPA, and individual subject grades. If a grade is 'F', mark it as referred. Return an array of objects."
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            roll: { type: Type.STRING },
            registration: { type: Type.STRING },
            name: { type: Type.STRING },
            semester: { type: Type.STRING },
            gpa: { type: Type.NUMBER },
            department: { type: Type.STRING },
            subjects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  code: { type: Type.STRING },
                  grade: { type: Type.STRING },
                  isReferred: { type: Type.BOOLEAN }
                },
                required: ["code", "grade", "isReferred"]
              }
            }
          },
          required: ["roll", "name", "semester", "gpa", "subjects"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};
