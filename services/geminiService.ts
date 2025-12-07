
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DiseaseAnalysis, LandAnalysisResult, YieldEstimate, GovtScheme, Language } from "../types";

const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Helper to get language name
const getLangName = (l: Language) => {
  switch(l) {
    case 'hi': return 'Hindi';
    case 'kn': return 'Kannada';
    case 'te': return 'Telugu';
    default: return 'English';
  }
};

export const analyzeCropImage = async (base64Image: string, lang: Language = 'en'): Promise<DiseaseAnalysis> => {
  const ai = getAiClient();
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      isPlant: { type: Type.BOOLEAN },
      plantName: { type: Type.STRING },
      diagnosis: { type: Type.STRING },
      confidence: { type: Type.NUMBER },
      description: { type: Type.STRING },
      severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
      interventionPlan: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING },
            action: { type: Type.STRING }
          }
        }
      },
      treatment: { type: Type.ARRAY, items: { type: Type.STRING } },
      prevention: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ["isPlant", "plantName", "diagnosis", "confidence", "description", "severity", "interventionPlan", "treatment", "prevention"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
          { text: `Analyze this millet crop image. Detect disease. Provide response in ${getLangName(lang)} language.` }
        ]
      },
      config: { responseMimeType: "application/json", responseSchema: schema }
    });

    if (response.text) {
      const result = JSON.parse(response.text) as DiseaseAnalysis;
      result.id = Date.now().toString();
      result.timestamp = Date.now();
      return result;
    }
    throw new Error("No response");
  } catch (error) {
    throw error;
  }
};

export const getFarmingAdvice = async (query: string): Promise<string> => {
  const ai = getAiClient();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        systemInstruction: "You are an expert millet farming consultant. Reply in the language of the user's query or default to English.",
      }
    });
    return response.text || "Error";
  } catch (error) {
    return "Error";
  }
};

export const analyzeLand = async (
  soilType: string, 
  ph: string, 
  location: string, 
  size: string,
  waterSource: string,
  lang: Language = 'en'
): Promise<LandAnalysisResult> => {
  const ai = getAiClient();
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      suitabilityScore: { type: Type.NUMBER },
      suitableCrops: { type: Type.ARRAY, items: { type: Type.STRING } },
      soilImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
      waterAnalysis: { type: Type.STRING },
      rotationRecommendation: { type: Type.ARRAY, items: { type: Type.STRING } },
      summary: { type: Type.STRING }
    },
    required: ["suitabilityScore", "suitableCrops", "soilImprovements", "waterAnalysis", "rotationRecommendation", "summary"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze land for Millets. Soil: ${soilType}, pH: ${ph}. Response in ${getLangName(lang)}.`,
      config: { responseMimeType: "application/json", responseSchema: schema }
    });
    
    if (response.text) {
      const result = JSON.parse(response.text) as LandAnalysisResult;
      result.id = Date.now().toString();
      result.timestamp = Date.now();
      return result;
    }
    throw new Error("No analysis");
  } catch (error) {
    throw error;
  }
};

export const calculateYieldPotential = async (crop: string, area: string, lang: Language = 'en'): Promise<YieldEstimate> => {
  const ai = getAiClient();
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      crop: { type: Type.STRING },
      estimatedYield: { type: Type.STRING },
      estimatedIncome: { type: Type.STRING },
      cultivationCost: { type: Type.STRING },
      profitMargin: { type: Type.STRING },
      tips: { type: Type.ARRAY, items: { type: Type.STRING } }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Calculate yield/profit for ${crop} on ${area} acres in India. Response in ${getLangName(lang)}.`,
      config: { responseMimeType: "application/json", responseSchema: schema }
    });
    return JSON.parse(response.text) as YieldEstimate;
  } catch (error) {
    throw error;
  }
};

export const findGovernmentSchemes = async (): Promise<GovtScheme[]> => {
  const ai = getAiClient();
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        benefits: { type: Type.STRING },
        eligibility: { type: Type.STRING }
      }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "List 4 key Indian Govt schemes for Millet Farming.",
      config: { responseMimeType: "application/json", responseSchema: schema }
    });
    return JSON.parse(response.text) as GovtScheme[];
  } catch (error) {
    return [];
  }
};
