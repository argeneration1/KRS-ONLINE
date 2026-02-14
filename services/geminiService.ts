import { GoogleGenAI } from "@google/genai";

// Fix: Per coding guidelines, initialize GoogleGenAI with process.env.API_KEY directly.
// The availability of the API key is assumed, so related checks and warnings are removed.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCourseExplanation = async (courseName: string, courseCode: string): Promise<string> => {
  // Fix: API key checks are removed as the key is assumed to be configured externally.
  try {
    const prompt = `Berikan penjelasan singkat dan padat dalam satu paragraf untuk mata kuliah sarjana bernama "${courseName}" dengan kode "${courseCode}". Jelaskan topik utama dan tujuan pembelajaran bagi mahasiswa yang akan mengambil mata kuliah ini di STMIK Kreatindo Manokwari. Gunakan bahasa Indonesia.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    if (response.text) {
      return response.text;
    }
    return "Tidak dapat menghasilkan penjelasan untuk mata kuliah ini.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Terjadi kesalahan saat menghubungi asisten AI.";
  }
};
