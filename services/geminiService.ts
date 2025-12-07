import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DiseaseAnalysis, LandAnalysisResult, YieldEstimate, GovtScheme } from "../types";

const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Analyzes a crop image for diseases, specialized for Millets with advanced severity and action plans.
 */
export const analyzeCropImage = async (base64Image: string): Promise<DiseaseAnalysis> => {
  const ai = getAiClient();
  
  // Clean base64 string if it contains metadata
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      isPlant: { type: Type.BOOLEAN, description: "True if the image contains a plant or crop." },
      plantName: { type: Type.STRING, description: "The specific millet variety (e.g., Pearl Millet, Sorghum, Finger Millet) or plant name." },
      diagnosis: { type: Type.STRING, description: "Name of the disease (e.g., Blast, Rust, Downy Mildew, Smut), pest, or 'Healthy'." },
      confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 100." },
      description: { type: Type.STRING, description: "Brief explanation of the visual symptoms observed." },
      severity: { type: Type.STRING, enum: ["Low", "Medium", "High"], description: "Severity level of the infection." },
      interventionPlan: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING, description: "e.g., 'Day 1', 'Day 3', 'Day 7'" },
            action: { type: Type.STRING, description: "Specific action to take (e.g., 'Spray Neem Oil', 'Remove infected leaves')." }
          }
        },
        description: "A 1-week action plan to treat the crop."
      },
      treatment: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING },
        description: "List of general recommended treatments (organic and chemical)."
      },
      prevention: {
        type: Type.ARRAY, 
        items: { type: Type.STRING },
        description: "List of prevention methods for future."
      }
    },
    required: ["isPlant", "plantName", "diagnosis", "confidence", "description", "severity", "interventionPlan", "treatment", "prevention"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64
            }
          },
          {
            text: "You are an expert plant pathologist specializing in Indian Millets (Sorghum/Jowar, Pearl Millet/Bajra, Finger Millet/Ragi, etc.). Analyze this image. 1. Identify if it is a millet crop. 2. Detect diseases like Blast, Rust, Downy Mildew, Smut, Ergot, Shoot Fly. 3. Assess severity (Low/Medium/High). 4. Create a specific Day-by-Day intervention plan for the farmer."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.4
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text) as DiseaseAnalysis;
      // Inject ID and timestamp for database
      result.id = Date.now().toString();
      result.timestamp = Date.now();
      return result;
    }
    throw new Error("No response text generated");
  } catch (error) {
    console.error("Analysis failed", error);
    throw error;
  }
};

/**
 * Generates advice for farmers based on text input, specialized for Millets.
 */
export const getFarmingAdvice = async (query: string): Promise<string> => {
  const ai = getAiClient();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        systemInstruction: "You are an expert agricultural consultant specializing in Millet Farming (Shree Anna). Provide concise, practical, and scientific advice to farmers focusing on varieties like Sorghum (Jowar), Pearl Millet (Bajra), Finger Millet (Ragi), etc. Format with Markdown. Use bullet points and bold text for readability.",
      }
    });
    return response.text || "I couldn't generate advice at this moment.";
  } catch (error) {
    console.error("Advice generation failed", error);
    return "Sorry, I encountered an error while processing your request.";
  }
};

/**
 * Analyzes land suitability based on user parameters, focusing on Millets.
 */
export const analyzeLand = async (
  soilType: string, 
  ph: string, 
  location: string, 
  size: string,
  waterSource: string
): Promise<LandAnalysisResult> => {
  const ai = getAiClient();
  
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      suitabilityScore: { type: Type.NUMBER, description: "0-100 score of land potential for millets." },
      suitableCrops: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING }, 
        description: "List of top 5 millet varieties suitable for this condition." 
      },
      soilImprovements: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING }, 
        description: "Steps to improve soil quality." 
      },
      waterAnalysis: { type: Type.STRING, description: "Analysis of water sustainability for millets." },
      rotationRecommendation: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING }, 
        description: "Suggested crop rotation cycle (e.g., 'Millet -> Legume -> Fallow')." 
      },
      summary: { type: Type.STRING, description: "Detailed summary focusing on yield potential and risks." }
    },
    required: ["suitabilityScore", "suitableCrops", "soilImprovements", "waterAnalysis", "rotationRecommendation", "summary"]
  };

  const prompt = `Analyze land for MILLET CULTIVATION. Soil: ${soilType}, pH: ${ph}, Location: ${location}, Size: ${size}, Water Source: ${waterSource}. Suggest varieties (Bajra, Ragi, Jowar) and crop rotation.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    
    if (response.text) {
      const result = JSON.parse(response.text) as LandAnalysisResult;
      result.id = Date.now().toString();
      result.timestamp = Date.now();
      return result;
    }
    throw new Error("No analysis generated");
  } catch (error) {
    console.error("Land analysis failed", error);
    throw error;
  }
};

/**
 * Calculates estimated yield and profit for millet crops.
 */
export const calculateYieldPotential = async (crop: string, area: string): Promise<YieldEstimate> => {
  const ai = getAiClient();
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      crop: { type: Type.STRING },
      estimatedYield: { type: Type.STRING, description: "Expected range in Quintals." },
      estimatedIncome: { type: Type.STRING, description: "Estimated income range in INR based on current MSP/market rates." },
      cultivationCost: { type: Type.STRING, description: "Estimated input cost in INR." },
      profitMargin: { type: Type.STRING, description: "Net profit range." },
      tips: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 tips to maximize this yield." }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Calculate potential yield and profit for growing ${crop} on ${area} acres of land in India using current average market rates and farming costs.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    return JSON.parse(response.text) as YieldEstimate;
  } catch (error) {
    throw error;
  }
};

/**
 * Finds government schemes for farmers.
 */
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
      contents: "List 4 key Government of India schemes related to Millet Farming (Shree Anna) and sustainable agriculture.",
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    return JSON.parse(response.text) as GovtScheme[];
  } catch (error) {
    return [];
  }
};