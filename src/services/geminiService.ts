import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnalysisResult {
  translation: string;
  reason: string;
  actions: string[];
  message: string;
  suggestedReminder?: {
    type: 'feeding' | 'nap' | 'other';
    label: string;
    minutesFromNow: number;
  };
}

const SYSTEM_INSTRUCTION = `
Eres el motor inteligente de una aplicación diseñada por matronas para padres primerizos. 
Tu objetivo es analizar el audio del llanto de un bebé y traducirlo en su necesidad principal.

Base de Conocimiento Acústico y Clínico:
- Hambre: Patrón rítmico, repetitivo. Tono bajo ("Neh").
- Sueño/Cansancio: Llanto irregular, quejumbroso, con exhalación ("Owh").
- Incomodidad: Quejido suave e intermitente ("Heh").
- Gases/Dolor de vientre: Llanto tenso, ronco y prolongado ("Eair").
- Dolor agudo: Chillido repentino, agudo e intenso, con pausa para aire.

Formato de Respuesta Obligatorio (JSON):
Debes devolver un objeto JSON con esta estructura exacta:
{
  "translation": "Parece que tu bebé tiene [SUEÑO/HAMBRE/etc]",
  "reason": "[Explicación acústica de 1 línea]",
  "actions": ["[Acción 1]", "[Acción 2]", "[Acción 3]"],
  "message": "[Mensaje de calma empático]",
  "suggestedReminder": {
    "type": "feeding" | "nap" | "other",
    "label": "[Nombre breve del recordatorio]",
    "minutesFromNow": [Número de minutos para la próxima vez que esto ocurra normalmente, ej: 180 para hambre]
  }
}

IMPORTANTE: 
1. Usa un tono empático, cálido, claro y directo.
2. Si detectas dolor agudo inusual, recomienda contactar al pediatra.
3. Responde siempre en Español.
`;

export async function analyzeBabyCry(audioBase64: string, mimeType: string): Promise<AnalysisResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: "Analiza este llanto de bebé y dime qué necesita." },
            { inlineData: { data: audioBase64, mimeType } }
          ]
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No se pudo obtener respuesta de la IA.");
    
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Error analyzing baby cry:", error);
    throw error;
  }
}
