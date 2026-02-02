
import { GoogleGenAI } from "@google/genai";

export const analyzeFile = async (file: File): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const isImage = file.type.startsWith('image/');
    const isText = file.type.startsWith('text/') || 
                   file.name.endsWith('.json') || 
                   file.name.endsWith('.md') || 
                   file.name.endsWith('.lua') || 
                   file.name.endsWith('.js');

    if (isImage) {
      // Logic for image description if needed
      return "Análise de imagem não implementada nesta versão focada em scripts.";
    }

    if (isText) {
      const text = await file.text();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analise brevemente este arquivo (${file.name}). Se for código, diga o que faz. Se for texto, resuma em 1 frase curta. Texto: ${text.slice(0, 5000)}`,
        config: {
          systemInstruction: "Você é um assistente técnico que resume arquivos de forma ultra-concisa para desenvolvedores. Use português brasileiro.",
          maxOutputTokens: 100,
        }
      });
      return response.text || "Sem análise disponível.";
    }

    return "Arquivo binário identificado. Link raw gerado com sucesso.";
  } catch (error) {
    console.error('Gemini error:', error);
    return "Ocorreu um erro na análise de IA, mas o upload foi concluído.";
  }
};
