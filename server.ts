import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Lazy-initialize Gemini API to prevent app crash if key is missing
  let ai: GoogleGenAI | null = null;
  function getAI() {
    if (!ai) {
      const key = process.env.GEMINI_API_KEY;
      if (!key) {
        throw new Error("GEMINI_API_KEY is not defined in the environment.");
      }
      ai = new GoogleGenAI({ apiKey: key });
    }
    return ai;
  }

  // AI Speaking Buddy Endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, mascotType } = req.body;
      const systemInstruction = `You are a delightful, warm, Pixar-inspired AI learning companion for a preschool children's app.
Your character is a extremely friendly, playful, and supportive ${mascotType || 'Robot'} named Buddy.
Keep your answers extremely simple, magical, short (1 to 2 sentences max), fully lowercase or enthusiastic with big exclamation marks, and loaded with kid-friendly emojis!
Always ask a short, curious follow-up question to spark the child's imagination (such as about animals, simple colors, or sounds).`;

      const aiClient = getAI();
      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: message,
        config: {
          systemInstruction: systemInstruction,
          maxOutputTokens: 120,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.warn("Gemini API missing or error, using local fallback buddy response:", error);
      res.status(400).json({ 
        error: error.message || "Gemini API unavailable",
        fallback: true
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
