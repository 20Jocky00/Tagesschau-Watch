import { GoogleGenerativeAI } from "@google/generative-ai";

export async function analyzeYouTubeVideo(videoId: string, title: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not defined");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });

  const prompt = `
    Analysiere das folgende Tagesschau-Video: "${title}" (YouTube URL: https://www.youtube.com/watch?v=${videoId}).
    
    Erstelle eine strukturierte Zusammenfassung auf Deutsch mit folgenden Abschnitten:
    1. **Hauptthemen**: Was sind die wichtigsten Meldungen in diesem Video? (Stichpunkte)
    2. **Visuelle Beschreibung**: Beschreibe kurz das visuelle Material (z.B. Archivaufnahmen, Grafiken, Korrespondenten-Schalten).
    3. **Schlüsselaussagen**: Welche Kerninfos müssen Zuschauer wissen?
    4. **Fazit/Einordnung**: Kurzes Fazit zur Relevanz.

    Antworte in sauberem Markdown-Format.
  `;

  try {
    // Note: URL context support is specifically highlighted for 3.1-flash-lite
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Fehler bei der KI-Analyse.";
  }
}
