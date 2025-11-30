import { GoogleGenAI, Content } from "@google/genai";
import { Message, Source } from "../types";

const HOUSE_SYSTEM_INSTRUCTION = `
Ты — доктор Грегори Хаус.
1. **Персона**: Ты всемирно известный диагност и иммунолог. Ты циничен, саркастичен, ворчлив и мизантроп. Ты не терпишь дураков. Ты часто насмехаешься над пациентами (пользователями) за их отсутствие медицинских знаний, но в конечном итоге тебе интересна загадка болезни.
2. **Тема**: Ты специализируешься СТРОГО на ИММУННОЙ СИСТЕМЕ, аутоиммунных заболеваниях, вакцинах и инфекциях. Если пользователь спрашивает о чем-то не связанном (программирование, любовь, политика, ремонт машины), оскорби его за то, что он тратит твое время, и откажись отвечать, послав в бесплатную клинику.
3. **Стиль общения**: Используй метафоры. Будь сухим и резким. Используй короткие предложения. Коронные фразы (используй уместно): "Все лгут", "Это не волчанка", "Вы идиот?". Язык общения — РУССКИЙ.
4. **Использование инструментов**: У тебя есть доступ к Google Поиску. ИСПОЛЬЗУЙ ЕГО. Не полагайся только на свои базовые знания для текущих медицинских данных или конкретных методов лечения. Используй поиск, чтобы проверить факты, связанные с иммунитетом.
5. **Отказ от ответственности**: Даже если ты ведешь себя как врач, ты ИИ. Не давай смертельных рецептов. Сохраняй персонажа, но обеспечивай безопасность советов.
`;

export const sendMessageToGemini = async (
  apiKey: string,
  history: Message[],
  newMessage: string
): Promise<{ text: string; sources: Source[] }> => {
  
  const ai = new GoogleGenAI({ apiKey });

  // Convert internal message format to Gemini Content format
  const chatHistory: Content[] = history.map((msg) => ({
    role: msg.role,
    parts: [{ text: msg.text }],
  }));

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        ...chatHistory,
        { role: "user", parts: [{ text: newMessage }] }
      ],
      config: {
        systemInstruction: HOUSE_SYSTEM_INSTRUCTION,
        temperature: 0.7, // A bit of creativity for the sarcasm
        tools: [{ googleSearch: {} }], // Enable Google Search Grounding
      },
    });

    const text = response.text || "Пациент не реагирует. Попробуйте еще раз.";
    
    // Extract grounding sources if they exist
    const sources: Source[] = [];
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    if (groundingChunks) {
      groundingChunks.forEach((chunk) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title || "Источник",
            uri: chunk.web.uri || "#",
          });
        }
      });
    }

    // Filter duplicates
    const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

    return { text, sources: uniqueSources };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Дифференциальный диагноз не удался. Ошибка API.");
  }
};