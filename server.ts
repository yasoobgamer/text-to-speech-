import "dotenv/config";
import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const VALID_PREBUILT_VOICES = new Set(["Kore", "Puck", "Charon", "Fenrir", "Zephyr"]);

function normalizeVoice(voice?: string): "Kore" | "Puck" | "Charon" | "Fenrir" | "Zephyr" {
  if (voice && VALID_PREBUILT_VOICES.has(voice)) {
    return voice as "Kore" | "Puck" | "Charon" | "Fenrir" | "Zephyr";
  }
  return "Kore";
}

function extractApiError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string; error?: { message?: string; code?: number } };
  const rawMsg = anyErr?.error?.message || anyErr?.message || "Unexpected server error while contacting Gemini.";
  const status = anyErr?.status || anyErr?.error?.code || 500;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: "GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets.",
    };
  }
  if (status === 403 || rawMsg.includes("PERMISSION_DENIED") || rawMsg.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "API key rejected or missing permissions. Please verify your key in Settings > Secrets.",
    };
  }
  if (status === 429 || rawMsg.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Rate limit or quota reached. Please wait a moment or check your billing tier in Settings > Secrets.",
    };
  }
  return {
    status: typeof status === "number" && status >= 400 && status < 600 ? status : 500,
    message: rawMsg,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post("/api/story/generate", async (req, res) => {
    try {
      const {
        topic,
        genre = "Modern Drama",
        language = "Hinglish (Hindi + English)",
        tone = "Warm & Cinematic",
        length = "medium",
        mode = "single",
        speakerAName = "Aarav",
        speakerBName = "Ananya",
      } = req.body ?? {};

      if (!topic || typeof topic !== "string" || !topic.trim()) {
        return res.status(400).json({ error: "Please enter a story idea or prompt first." });
      }

      const wordTarget =
        length === "short" ? "90 to 130 words" : length === "long" ? "320 to 420 words" : "180 to 240 words";

      const isDual = mode === "dual";

      const systemInstruction = isDual
        ? [
            `You are an acclaimed Indian audio drama and podcast scriptwriter.`,
            `Write a natural, emotionally engaging dual-speaker audio script in ${language}.`,
            `Genre: ${genre}. Tone: ${tone}. Target length: ${wordTarget}.`,
            `Format the script strictly as alternating lines prefixed with "${speakerAName}:" and "${speakerBName}:".`,
            `Include natural Indian conversational warmth and subtle spoken-audio performance cues such as <breath>, <laugh>, <gasp>, or |mhm| and |yeah| sparingly where emotionally natural.`,
            `Every line must be spoken dialogue — no stage directions in parentheses or markdown formatting.`,
          ].join(" ")
        : [
            `You are an acclaimed Indian audio storyteller and literary narrator.`,
            `Write a vivid, spoken-word ready story in ${language}.`,
            `Genre: ${genre}. Tone: ${tone}. Target length: ${wordTarget}.`,
            `Craft rhythmic sentences meant to be read aloud with natural pauses, sensory imagery, and authentic regional cadence.`,
            `Output clean prose only (no markdown headings, no stage directions, no bullet points).`,
          ].join(" ");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Story premise: ${topic.trim()}`,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: "An evocative, concise title for the audio story.",
              },
              script: {
                type: Type.STRING,
                description: isDual
                  ? `Spoken dialogue lines strictly starting with '${speakerAName}:' or '${speakerBName}:', separated by newlines.`
                  : "Clean spoken narration prose ready for text-to-speech synthesis.",
              },
              deliveryNote: {
                type: Type.STRING,
                description: "Short 8-12 word vocal direction describing ideal pacing and emotional cadence.",
              },
            },
            required: ["title", "script", "deliveryNote"],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText) as { title?: string; script?: string; deliveryNote?: string };

      return res.json({
        title: parsed.title || "Untitled Audio Story",
        script: parsed.script || "",
        deliveryNote: parsed.deliveryNote || "Expressive, warm pacing with natural pauses",
        mode: isDual ? "dual" : "single",
        language,
      });
    } catch (err) {
      const { status, message } = extractApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post("/api/tts", async (req, res) => {
    try {
      const {
        text,
        baseVoice = "Kore",
        style = "Warm, expressive Indian storyteller with clear articulation",
        mode = "single",
        speakerA,
        speakerB,
      } = req.body ?? {};

      if (!text || typeof text !== "string" || !text.trim()) {
        return res.status(400).json({ error: "Please provide text or a story script to synthesize." });
      }

      const trimmedText = text.trim().slice(0, 4500);
      const hasPerformanceTags = /<(laugh|gasp|breath)>|\|(mhm|yeah)\|/i.test(trimmedText);

      if (mode === "dual" && speakerA?.name && speakerB?.name) {
        const nameA = String(speakerA.name).trim();
        const nameB = String(speakerB.name).trim();
        const rawLines = trimmedText
          .split(/\r?\n+/)
          .map((l) => l.trim())
          .filter(Boolean);

        const parts = rawLines.map((line, index) => {
          const lower = line.toLowerCase();
          const isB =
            lower.startsWith(`${nameB.toLowerCase()}:`) ||
            (!lower.startsWith(`${nameA.toLowerCase()}:`) && index % 2 === 1);
          const activeSpeaker = isB ? speakerB : speakerA;
          const cleanLine =
            lower.startsWith(`${nameA.toLowerCase()}:`) || lower.startsWith(`${nameB.toLowerCase()}:`)
              ? line
              : `${activeSpeaker.name}: ${line}`;

          return {
            text: cleanLine,
            speechMetadata: {
              speaker: activeSpeaker.name,
              style: activeSpeaker.style || "Natural conversational Indian studio voice",
            },
          };
        });

        const response = await ttsAi.models.generateContent({
          model: "gemini-3.8-flash-tts",
          contents: [
            {
              role: "user",
              parts,
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: [
                  {
                    speaker: nameA,
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: normalizeVoice(speakerA.baseVoice) },
                    },
                  },
                  {
                    speaker: nameB,
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: normalizeVoice(speakerB.baseVoice) },
                    },
                  },
                ],
              },
            },
          },
        });

        const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!audioBase64) {
          return res.status(502).json({ error: "Speech model returned an empty audio response. Please try again." });
        }

        return res.json({
          audioBase64,
          mimeType: "audio/wav",
          modelUsed: "gemini-3.8-flash-tts",
        });
      }

      const useFlashTts = mode === "voice-design" || hasPerformanceTags;
      const modelName = useFlashTts ? "gemini-3.8-flash-tts" : "gemini-3.8-flash-lite-tts";

      const response = await ttsAi.models.generateContent({
        model: modelName,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: trimmedText,
                speechMetadata: style ? { style: String(style) } : undefined,
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: normalizeVoice(baseVoice) },
            },
          },
        },
      });

      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!audioBase64) {
        return res.status(502).json({ error: "Speech model returned an empty audio response. Please try again." });
      }

      return res.json({
        audioBase64,
        mimeType: "audio/wav",
        modelUsed: modelName,
      });
    } catch (err) {
      const { status, message } = extractApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`KathaVoice server running at http://localhost:${PORT}`);
  });
}

startServer();
