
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
            text: `Extract ALL student results from this BTEB tabulation sheet. 
            Format the output as a JSON array of student objects.
            For each student, identify: 
            - Roll Number (usually 6 digits)
            - Registration Number (usually 9-10 digits)
            - Student Name
            - GPA (found at the end of the row)
            - Subjects: An array of {code: string, grade: string, isReferred: boolean}.
            Note: If a grade is 'F' or the GPA is 0.00, set isReferred to true.
            Include the Department name if found in the header.`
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
          required: ["roll", "name", "gpa", "subjects"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse AI response:", e);
    return [];
  }
};
