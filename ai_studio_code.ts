import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ExtractionFormData, MatrixData } from "../types";

// ... Configuration des modèles (APP_MODELS) ...
export const APP_MODELS = {
  text_standard: 'gemini-3-pro-preview',
  text_fast: 'gemini-2.5-flash',
  // ... autres modèles
};

// ... Helper générique pour JSON ...
async function generateJson<T>(model: string, prompt: string, schema: any, mimeType: string = 'application/json'): Promise<T> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: mimeType,
      responseSchema: schema,
    },
  });
  
  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text) as T;
}

// === FONCTIONS SPÉCIFIQUES GENERATEUR RSA ===

export const extractInfoFromUrl = async (url: string): Promise<ExtractionFormData> => {
  const prompt = `Extract marketing info from this URL: ${url}. Return JSON matching ExtractionFormData interface.`;
  const schema = { type: Type.OBJECT, properties: { adGroup: {type: Type.STRING}, brandName: {type: Type.STRING}, exactKeyword: {type: Type.STRING}, location: {type: Type.STRING}, price: {type: Type.STRING}, engagement: {type: Type.STRING}, service: {type: Type.STRING}, usp: {type: Type.STRING}, authority: {type: Type.STRING}, rating: {type: Type.STRING}, ctaAction: {type: Type.STRING}, ctaTime: {type: Type.STRING} } };
  return generateJson<ExtractionFormData>(APP_MODELS.text_standard, prompt, schema);
};

export const generateAdsMatrix = async (input: string | ExtractionFormData, url: string): Promise<MatrixData> => {
  const inputStr = typeof input === 'string' ? input : JSON.stringify(input);
  const prompt = `Generate a Google Ads RSA matrix based on: ${inputStr} and URL: ${url}. Return JSON for MatrixData.`;
  const schema = { type: Type.OBJECT, properties: { blockA: {type: Type.OBJECT, properties: {kw1: {type: Type.STRING}, kw2: {type: Type.STRING}, kwStandard: {type: Type.STRING}}}, blockB: {type: Type.OBJECT, properties: {sectorA: {type: Type.STRING}, sectorB: {type: Type.STRING}, location: {type: Type.STRING}}}, blockC: {type: Type.OBJECT, properties: {arg1: {type: Type.STRING}, arg2: {type: Type.STRING}, arg3: {type: Type.STRING}}}, blockD: {type: Type.OBJECT, properties: {price: {type: Type.STRING}, ctaHard: {type: Type.STRING}, ctaSoft: {type: Type.STRING}}}, blockE: {type: Type.OBJECT, properties: {proofA: {type: Type.STRING}, proofB: {type: Type.STRING}, brand: {type: Type.STRING}}}, descriptions: {type: Type.ARRAY, items: {type: Type.STRING}}, sitelinks: {type: Type.ARRAY, items: {type: Type.STRING}}, callouts: {type: Type.ARRAY, items: {type: Type.STRING}} } };
  return generateJson<MatrixData>(APP_MODELS.text_standard, prompt, schema);
};