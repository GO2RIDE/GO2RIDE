
import { GoogleGenAI } from "@google/genai";

/**
 * Generates a stable, high-end logo for GO2RIDE Morocco.
 * Uses local storage to ensure the logo remains consistent across sessions.
 */
export const generateAppLogo = async () => {
  const CACHE_KEY = 'go2ride_app_logo';
  const cachedLogo = localStorage.getItem(CACHE_KEY);
  if (cachedLogo) return cachedLogo;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: 'A professional, high-end app logo for "GO2RIDE Morocco". The background features a large, elegant, semi-transparent Moroccan flag with its signature red field and green pentagram. Centered in the foreground is a sleek, high-end black luxury car facing directly forward. The car features bright emerald green glowing headlights and a clearly visible front license plate with the text "GO2RIDE" in bold lettering. Minimalist studio lighting, vector-style clean lines, premium look.',
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const logoData = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        localStorage.setItem(CACHE_KEY, logoData);
        return logoData;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating logo:", error);
    return null;
  }
};
