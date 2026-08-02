
import { GoogleGenAI, Type } from "@google/genai";
import { Interpretation, CommunicationInsight, Message } from "../types";

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const interpretAudio = async (audioBlob: Blob): Promise<Interpretation> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const base64Audio = await blobToBase64(audioBlob);
  const model = "gemini-3-flash-preview";

  const prompt = `
  You are 1Com, an advanced interpretation engine. Your mission is to transform voice notes into a rich, structured format.
  
  Analyze the provided audio and return a JSON response with these fields:
  1. summary: A bold, concise headline.
  2. intent: Primary intent (Feedback, Request, Update, Decision).
  3. tone: Emotional tone.
  4. intonation: Vocal cadence description.
  5. sarcasmDetected: Boolean.
  6. annotatedContent: A high-fidelity Markdown rewrite. 
     RULES FOR ANNOTATED CONTENT:
     - Group information into logical "points" or paragraphs.
     - Provide exactly ONE timestamp [m:ss] at the very beginning of each logical point.
     - DO NOT use multiple timestamps within a single point or sentence.
     - Ensure the rewrite captures subtext, tone shifts, and non-verbal cues.
  7. actionItems: Array of specific tasks. 
     CRITICAL: For each action item, include a 'timestamp' [m:ss] where the speaker mentioned it.
  8. verbatimTranscript: Raw word-for-word transcription.
  9. tips: 2-3 improvement suggestions.
  10. communicationInsights: Detailed coaching analytics.
  `;

  const schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING },
      intent: { type: Type.STRING },
      tone: { type: Type.STRING },
      intonation: { type: Type.STRING },
      sarcasmDetected: { type: Type.BOOLEAN },
      annotatedContent: { type: Type.STRING },
      verbatimTranscript: { type: Type.STRING },
      tips: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      actionItems: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            description: { type: Type.STRING },
            priority: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
            status: { type: Type.STRING, enum: ['open', 'completed'] },
            timestamp: { type: Type.STRING, description: "[m:ss] format" }
          }
        }
      },
      communicationInsights: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, enum: ["CLARITY", "CONCISENESS", "CONFIDENCE", "TONE"] },
            title: { type: Type.STRING },
            confidence: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            description: { type: Type.STRING },
            suggestion: { type: Type.STRING },
            evidence: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  timestamp: { type: Type.STRING },
                  quote: { type: Type.STRING }
                },
                required: ["quote", "timestamp"]
              }
            }
          },
          required: ["category", "title", "confidence", "description", "evidence", "suggestion"]
        }
      }
    },
    required: ["summary", "intent", "tone", "intonation", "sarcasmDetected", "annotatedContent", "actionItems", "verbatimTranscript", "tips", "communicationInsights"]
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: audioBlob.type || "audio/webm",
              data: base64Audio
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("No response from Gemini");
    }

    const data = JSON.parse(textResponse) as Interpretation;
    data.actionItems = data.actionItems.map((item, idx) => ({
      ...item,
      id: item.id || `action-${Date.now()}-${idx}`,
      status: 'open'
    }));

    return data;
  } catch (error) {
    console.error("Error interpreting audio:", error);
    throw error;
  }
};

export const generateCommunicationInsights = async (sentMessages: Message[]): Promise<CommunicationInsight[]> => {
  return [];
};
