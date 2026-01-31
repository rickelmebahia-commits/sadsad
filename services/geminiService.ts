
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Vehicle } from "../types";

// Helper to get a new instance of GoogleGenAI using the environment API key
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// Starts a chat session with context about the fleet for the assistant
export const startFleetChat = (vehicles: Vehicle[], language: string = 'pt-br') => {
  const ai = getAI();
  const fleetData = JSON.stringify(vehicles.map(v => ({
    plate: v.plate,
    model: `${v.brand} ${v.model}`,
    tech: { cobli: v.hasCobliCamera, tracker: v.hasTracker, spareKey: v.hasSpareKey },
    fuel: v.fuelType,
    docs: v.documents.map(d => ({ type: d.type, expiry: d.expiryDate, status: d.status }))
  })));

  const langMap: Record<string, string> = {
    'pt-br': 'Português',
    'en': 'English',
    'es': 'Spanish'
  };

  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `Você é o Assistente Inteligente da FROTA CONTREL. 
      Sua função é ajudar o gestor a entender o status da frota. 
      Dados atuais da frota: ${fleetData}. 
      Responda sobre vencimentos, composição de combustível, e itens de segurança (Câmeras Cobli, Rastreadores).
      Seja conciso, profissional e use emojis.
      IMPORTANT: You MUST respond in ${langMap[language] || 'Português'}.`,
    },
  });
};

/**
 * Fix: Added exported analyzeDocument member.
 * Analyzes a vehicle document image (Data URL) to extract plate and expiry date.
 */
export const analyzeDocument = async (base64DataUrl: string) => {
  const ai = getAI();
  
  // Extract base64 and mime type from data URL
  const matches = base64DataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!matches) return null;
  
  const mimeType = matches[1];
  const base64Data = matches[2];

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
          {
            text: "Extract the vehicle plate (placa) and expiry date (vencimento) from this document (CRLV or Insurance). If it's CRLV, identify the 'exercício'. Return only a JSON object with 'plate' and 'expiryDate' in YYYY-MM-DD format.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plate: {
              type: Type.STRING,
              description: 'The extracted vehicle plate number (e.g., ABC1D23)',
            },
            expiryDate: {
              type: Type.STRING,
              description: 'The expiry date in ISO 8601 format (YYYY-MM-DD)',
            },
            docType: {
              type: Type.STRING,
              description: 'Detected document type (CRLV, Seguro, etc.)',
            }
          },
          required: ["plate", "expiryDate"]
        }
      },
    });

    const text = response.text;
    if (text) {
      try {
        return JSON.parse(text);
      } catch (parseError) {
        console.error("Failed to parse Gemini JSON response", text);
      }
    }
  } catch (error) {
    console.error("Error during document analysis with Gemini:", error);
  }
  return null;
};
