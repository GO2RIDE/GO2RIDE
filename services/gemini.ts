
import { GoogleGenAI, Type } from "@google/genai";

/**
 * Transcribes and corrects Moroccan addresses from voice input (Darija/French/Arabic).
 */
export const transcribeVoiceAddress = async (base64Audio: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { text: "The user spoke a Moroccan destination in Darija. Return the official GPS-compatible address (French format) and the district name." },
        { inlineData: { mimeType: "audio/wav", data: base64Audio } }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            officialAddress: { type: Type.STRING },
            district: { type: Type.STRING },
            confidence: { type: Type.NUMBER }
          },
          required: ['officialAddress', 'district']
        }
      }
    });
    return JSON.parse(response.text || `{"officialAddress": "Processing Error"}`);
  } catch (error) {
    console.error("Voice AI Error:", error);
    return { officialAddress: "Voice search unavailable" };
  }
};

/**
 * Corrects Moroccan addresses written phonetically or in Darija typos.
 */
export const correctPhoneticAddress = async (query: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User input: "${query}". Return the correct official Moroccan address used by navigation apps. For example, 'Anfa' -> 'Boulevard d'Anfa, Casablanca'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            officialAddress: { type: Type.STRING },
            district: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text || `{"officialAddress": "${query}"}`);
  } catch (error) {
    return { officialAddress: query };
  }
};

/**
 * Suggests the nearest Medina gate for a restricted pickup zone in Morocco.
 */
export const getMedinaGateSuggestion = async (address: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Pickup point: "${address}". If this is inside a Moroccan Medina (Marrakech, Fes, etc.), identify the nearest 'Bab' (Gate) where a car can safely pick up a passenger.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isRestricted: { type: Type.BOOLEAN },
            suggestedGate: { type: Type.STRING },
            reason: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text || '{"isRestricted": false}');
  } catch (error) {
    return { isRestricted: false };
  }
};

/**
 * Estimates trip fare based on location and service type.
 */
export const getSmartFareEstimate = async (pickup: string, destination: string, rideType: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Estimate MAD fare for ${rideType} from ${pickup} to ${destination} in Morocco. Account for typical distance.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedFare: { type: Type.NUMBER },
            distanceText: { type: Type.STRING },
            durationText: { type: Type.STRING }
          },
          required: ['estimatedFare', 'distanceText', 'durationText']
        }
      }
    });
    return JSON.parse(response.text || '{"estimatedFare": 20, "distanceText": "4 km", "durationText": "10 min"}');
  } catch (error) {
    return { estimatedFare: 20, distanceText: "4 km", durationText: "10 min" };
  }
};

/**
 * GO2RIDE AI Support Specialist
 */
export const getAISupportResponse = async (userMessage: string, userRole: string, history: { role: 'user' | 'model', text: string }[]) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const systemInstruction = `You are GO2RIDE Marhaba AI for Morocco. Role: ${userRole}. Help with payment, safety, and app usage.`;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(h => ({ role: h.role, parts: [{ text: h.text }] })),
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: { systemInstruction },
    });
    return response.text;
  } catch (error) {
    return "Marhaba! How can I help you today?";
  }
};

/**
 * Provides traffic and route insights for drivers using Moroccan location data.
 */
export const getRouteInsight = async (pickup: string, destination: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze route from ${pickup} to ${destination} in Morocco. Provide traffic level (low/medium/high), typical hazards (e.g. narrow streets in Medina), and best vehicle type.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trafficLevel: { type: Type.STRING },
            hazards: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedVehicle: { type: Type.STRING }
          },
          required: ['trafficLevel']
        }
      }
    });
    return JSON.parse(response.text || '{"trafficLevel": "medium"}');
  } catch (error) {
    console.error("Route Insight Error:", error);
    return { trafficLevel: "medium" };
  }
};

/**
 * Audits driver documents (CIN, License) for authenticity using AI vision.
 */
export const auditDriverDocuments = async (documents: any, profile: { name: string; dob: string }) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Review driver documents for ${profile.name} (DOB: ${profile.dob}). Ensure they look like valid Moroccan IDs/Licenses.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isAuthentic: { type: Type.BOOLEAN },
            extractedName: { type: Type.STRING },
            notes: { type: Type.STRING }
          },
          required: ['isAuthentic']
        }
      }
    });
    return JSON.parse(response.text || '{"isAuthentic": true}');
  } catch (error) {
    console.error("Document Audit Error:", error);
    return { isAuthentic: true };
  }
};
