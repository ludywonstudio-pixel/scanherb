import express from "express";
import path from "path";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" })); // Support large base64 image uploads

// Server-side Gemini Client
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const COMPLIANCE_GUARDRAIL = `REGLAS OBLIGATORIAS DE CUMPLIMIENTO (ScanHerb - Inteligencia Botánica):
1. Nunca diagnostiques enfermedades ni prometas curar, prevenir o aliviar síntomas médicos específicos. No uses palabras absolutas como "garantiza", "cura", "elimina el dolor" o "100% seguro".
2. Usa siempre lenguaje descriptivo y de atribución tradicional ("se ha utilizado tradicionalmente en...", "asociada en la herbolaria con el confort...", "estudios en PubMed exploran su compuesto...").
3. Nunca calcules dosis por peso, edad o condiciones médicas, ni afirmes que una planta es segura o compatible con medicamentos.
4. Para cualquier preparación tradicional (té, infusión, oleato), usa formato de 3 partes: encabezado e ingredientes de cocina, paso a paso neutro y nota legal educativa.
5. Si preguntan por bebés, niños pequeños, embarazo, lactancia o uso ocular, advierte que no se recomienda la automedicación ni preparaciones caseras sin supervisión médica profesional.`;

// Endpoint for Gemini generation
app.post("/api/ai/chat-completion", async (req, res) => {
  try {
    const { messages, response_format, model, isVision } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    // Use the standard, modern Gemini 3.8 Flash model
    const geminiModelId = "gemini-3.8-flash";

    const rawSystemInstruction = messages.find((m: any) => m.role === "system")?.content || "";
    const systemInstruction = `${COMPLIANCE_GUARDRAIL}\n\n${rawSystemInstruction}`;
    const userMessage = messages.find((m: any) => m.role === "user");
    
    const promptParts: any[] = [];
    
    if (userMessage) {
      if (typeof userMessage.content === "string") {
        promptParts.push({ text: userMessage.content });
      } else if (Array.isArray(userMessage.content)) {
        for (const item of userMessage.content) {
          if (item.type === "text") {
            promptParts.push({ text: item.text });
          } else if (item.type === "image_url") {
            const base64Data = item.image_url.url.split(",")[1];
            promptParts.push({
              inlineData: {
                data: base64Data,
                mimeType: "image/jpeg",
              },
            });
          }
        }
      }
    }

    const response = await ai.models.generateContent({
      model: geminiModelId,
      contents: { parts: promptParts },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: response_format?.type === "json_object" ? "application/json" : undefined,
      },
    });

    const text = response.text || "";
    res.json({ text });
  } catch (error: any) {
    console.error("Server-side Gemini Error:", error);
    res.status(500).json({ error: error.message || "Error running Gemini API call on the server" });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

async function startServer() {
  const PORT = 3000;

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
