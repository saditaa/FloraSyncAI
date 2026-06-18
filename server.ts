import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load local environment variables from .env.local to get GEMINI_API_KEY
dotenv.config({ path: ".env.local" });

const app = express();
const PORT = 3000;

// Set high upload limits for base64 plant image processing
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Initialize Google GenAI securely server-side

let ai: GoogleGenAI | null = null;

function getAIClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const MAX_RETRY_ATTEMPTS = 4;
const RETRY_BASE_DELAY_MS = 1000;
const MODEL_FALLBACKS = [
  "gemini-1.5-pro",
  "gemini-3.5-flash",
  "gemini-3.5-pro",
  "gemini-1.5",
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(error: any) {
  const status = error?.status ?? error?.error?.code ?? null;
  const message = String(error?.message || error?.error?.message || "");
  return (
    status === 503 ||
    /503|UNAVAILABLE|high demand|temporarily unavailable/i.test(message)
  );
}

function isModelUnsupportedError(error: any) {
  const status = error?.status ?? error?.error?.code ?? null;
  const message = String(error?.message || error?.error?.message || "");
  return (
    status === 404 ||
    /not found for API version|not supported for generateContent|model .* not found/i.test(
      message,
    )
  );
}

async function generateContentWithRetry(client: GoogleGenAI, options: any) {
  for (const model of MODEL_FALLBACKS) {
    for (let attempt = 0; attempt < MAX_RETRY_ATTEMPTS; attempt += 1) {
      try {
        return await client.models.generateContent({ ...options, model });
      } catch (error: any) {
        const message = String(error?.message || error?.error?.message || "");
        const retryable = isRetryableError(error);
        const unsupported = isModelUnsupportedError(error);
        const lastAttempt = attempt === MAX_RETRY_ATTEMPTS - 1;

        if (unsupported) {
          console.warn(
            `Model ${model} unsupported, skipping to next model: ${message}`,
          );
          break;
        }

        if (!retryable) {
          throw error;
        }

        if (lastAttempt) {
          console.warn(
            `Model ${model} failed after ${MAX_RETRY_ATTEMPTS} attempts: ${message}`,
          );
          break;
        }

        const delay = RETRY_BASE_DELAY_MS * Math.pow(2, attempt);
        console.warn(
          `Retry ${attempt + 1}/${MAX_RETRY_ATTEMPTS} for model ${model} after ${delay}ms: ${message}`,
        );
        await sleep(delay);
      }
    }
  }

  throw new Error("No available AI model could complete the request.");
}

// REST API Endpoints

// 1. Plant Identification API
app.post("/api/identify", async (req: Request, res: Response) => {
  try {
    const { image, mimeType, description } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error:
          "GEMINI_API_KEY configuration is missing. Please add it in Settings > Secrets.",
      });
    }

    const client = getAIClient(apiKey);

    let contents: any[] = [];

    if (image && mimeType) {
      contents.push({
        inlineData: {
          mimeType: mimeType,
          data: image,
        },
      });
    }

    const textPrompt = `Identifikasi tanaman yang ditunjukkan dalam gambar atau dijelaskan sebagai berikut. 
Deskripsi: ${description || "Identifikasi tanaman dalam foto"}.
Sajikan semuanya dalam Bahasa Indonesia yang baik dan benar. Berikan data botani yang akurat secara ilmiah, panduan perawatan yang menyeluruh, dan rincian masalah hama atau lingkungan.
Pastikan semua nilai bidang komprehensif dan dirancang untuk kesuksesan pekebun indoor/outdoor.`;

    contents.push({ text: textPrompt });

    const response = await generateContentWithRetry(client, {
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction:
          "Anda adalah ahli botani dan hortikultura tanaman profesional. Anda berspesialisasi dalam identifikasi tanaman, optimasi perawatan, serta identifikasi penyakit/hama tanaman dan penanganan organik. RESPON HARUS DALAM BAHASA INDONESIA yang santun, akurat, dan lengkap.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: {
              type: Type.STRING,
              description: "Nama umum tanaman (misal: Monstera Deliciosa)",
            },
            scientificName: {
              type: Type.STRING,
              description: "Nama botani atau nama ilmiah",
            },
            family: {
              type: Type.STRING,
              description: "Keluarga tanaman (misal: Araceae)",
            },
            description: {
              type: Type.STRING,
              description:
                "Gambaran umum tanaman yang elegan dan komprehensif, habitat aslinya, dan mengapa tanaman ini disukai",
            },
            careGuide: {
              type: Type.OBJECT,
              properties: {
                watering: {
                  type: Type.STRING,
                  description:
                    "Frekuensi dan detail penyiraman (kelembupan, tips genangan air)",
                },
                light: {
                  type: Type.STRING,
                  description:
                    "Kebutuhan cahaya spesifik (misal: Cahaya tidak langsung yang terang)",
                },
                humidity: {
                  type: Type.STRING,
                  description: "Kelembapan lingkungan yang optimal",
                },
                soilType: {
                  type: Type.STRING,
                  description:
                    "Komposisi tanah yang sempurna, drainase, pH jika ada",
                },
                difficulty: {
                  type: Type.STRING,
                  description:
                    "Tingkat kesulitan perawatan (misal: Sangat Mudah, Mudah, Sedang, Sulit)",
                },
                safety: {
                  type: Type.STRING,
                  description:
                    "Tingkat keamanan atau toksisitas terhadap hewan peliharaan seperti kucing/anjing",
                },
              },
              required: [
                "watering",
                "light",
                "humidity",
                "soilType",
                "difficulty",
                "safety",
              ],
            },
            pestsAndIssues: {
              type: Type.ARRAY,
              description:
                "Hama umum, infeksi jamur, atau masalah nutrisi untuk tanaman spesifik ini beserta solusinya",
              items: {
                type: Type.OBJECT,
                properties: {
                  pestName: {
                    type: Type.STRING,
                    description:
                      "Nama umum hama, serangga, atau penyakit (misal: Kutu Putih, Busuk Akar)",
                  },
                  symptoms: {
                    type: Type.STRING,
                    description:
                      "Indikator visual atau kerusakan apa yang akan diperhatikan pengguna pada daun/batang tanaman",
                  },
                  remedy: {
                    type: Type.STRING,
                    description:
                      "Cara pemulihan organik alami, biokimia, atau DIY",
                  },
                  chemicalRemedy: {
                    type: Type.STRING,
                    description:
                      "Solusi sintetis atau bahan kimia jika hama sudah sangat parah",
                  },
                },
                required: ["pestName", "symptoms", "remedy", "chemicalRemedy"],
              },
            },
          },
          required: [
            "name",
            "scientificName",
            "family",
            "description",
            "careGuide",
            "pestsAndIssues",
          ],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Empty response received from the Gemini AI model.");
    }

    try {
      const parsedData = JSON.parse(jsonText);
      return res.json(parsedData);
    } catch (parseErr) {
      console.error("JSON parsing error:", jsonText);
      return res.status(500).json({
        error: "Failed to parse AI response into structured plant data.",
        details: jsonText,
      });
    }
  } catch (error: any) {
    console.error("Error in /api/identify:", error);
    return res.status(500).json({
      error: error.message || "An error occurred during plant identification.",
    });
  }
});

// 2. Pest & Disease Diagnosis API
app.post("/api/diagnose", async (req: Request, res: Response) => {
  try {
    const { image, mimeType, symptoms } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error:
          "GEMINI_API_KEY configuration is missing. Please add it in Settings > Secrets.",
      });
    }

    const client = getAIClient(apiKey);

    let contents: any[] = [];

    if (image && mimeType) {
      contents.push({
        inlineData: {
          mimeType: mimeType,
          data: image,
        },
      });
    }

    const textPrompt = `Diagnosis penyakit tanaman, hama, atau masalah nutrisi ini. 
Deskripsi gejala: ${symptoms || "Diagnosis dari gambar."}.
Sajikan semuanya dalam Bahasa Indonesia yang baik dan benar. Berikan diagnosis yang presisi, tingkat keyakinan (confidence), uraian komprehensif tentang gejala yang diamati, dan langkah-langkah pemulihan yang sangat mudah diterapkan.`;

    contents.push({ text: textPrompt });

    const response = await generateContentWithRetry(client, {
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction:
          "Anda adalah ilmuwan pertanian dan ahli patologi tanaman profesional. Diagnosis masalah tanaman, serangga, infeksi jamur, dan stres lingkungan dengan solusi praktis yang dapat diterapkan. JAWAB SEMUA PERTANYAAN/FIELD DALAM BAHASA INDONESIA.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            possibleIssue: {
              type: Type.STRING,
              description:
                "Nama diagnosis penyakit, serangan hama, atau masalah lingkungan / tanah",
            },
            confidence: {
              type: Type.STRING,
              description:
                "Tingkat kenyakinan hasil diagnosis (misal: 'Tinggi (90%)', 'Sedang (65%)', 'Rendah - butuh tes')",
            },
            explanation: {
              type: Type.STRING,
              description:
                "Penjelasan terperinci tentang masalah tersebut, penyebabnya, dan cara penyebarannya",
            },
            symptomsObserved: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                "Gejala spesifik yang diidentifikasi pada daun, batang, atau akar",
            },
            remediationSteps: {
              type: Type.OBJECT,
              properties: {
                immediateActions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    "Pemangkasan, isolasi, pembersihan tanah, atau langkah fisik darurat",
                },
                organicRemedies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    "Solusi organik alami (minyak nimba, sabun tanaman, tanaman pendamping)",
                },
                chemicalRemedies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    "Pestisida kimia bersasaran, fungisida, atau pupuk khusus",
                },
                prevention: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    "Tindakan pencegahan di masa mendatang (higienitas penyiraman, sirkulasi udara)",
                },
              },
              required: [
                "immediateActions",
                "organicRemedies",
                "chemicalRemedies",
                "prevention",
              ],
            },
          },
          required: [
            "possibleIssue",
            "confidence",
            "explanation",
            "symptomsObserved",
            "remediationSteps",
          ],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Empty response received from the Gemini AI model.");
    }

    try {
      const parsedData = JSON.parse(jsonText);
      return res.json(parsedData);
    } catch (parseErr) {
      console.error("JSON parsing error:", jsonText);
      return res.status(500).json({
        error: "Failed to parse AI diagnosis into format.",
        details: jsonText,
      });
    }
  } catch (error: any) {
    console.error("Error in /api/diagnose:", error);
    return res
      .status(500)
      .json({ error: error.message || "An error occurred during diagnosis." });
  }
});

// 3. General Botanical Assistant Chat API
app.post("/api/chat", async (req: Request, res: Response) => {
  try {
    const { messages } = req.body; // Array of { role: 'user' | 'model', content: string }
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error:
          "GEMINI_API_KEY configuration is missing. Please add it in Settings > Secrets.",
      });
    }

    const client = getAIClient(apiKey);

    if (!messages || !Array.isArray(messages)) {
      return res
        .status(400)
        .json({ error: "Missing or invalid messages parameter." });
    }

    // Format previous messages for chat
    // Note: The SDK chats API can be used, or generateContent directly
    // Let's use direct generateContent for maximum flexibility and simplicity
    const systemPrompt =
      "Anda adalah asisten berkebun rumah dan pakar botani yang ramah dan sangat berpengetahuan bernama 'Herbalist'. Jawab pertanyaan pengguna tentang berkebun, penyemaian bibit, media tanam, pH tanah, estetika dalam ruangan, penataan tanaman, cara merawat tanaman, dan masalah/solusi hama umum dengan hangat dalam Bahasa Indonesia. Batasi jawaban maksimal dua paragraf ringkas berformat dengan poin-poin markdown jika membantu.";

    // Convert messages into parts
    const chatContents = messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const response = await generateContentWithRetry(client, {
      model: "gemini-3.5-flash",
      contents: chatContents,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    return res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    return res.status(500).json({
      error: error.message || "An error occurred during chat conversation.",
    });
  }
});

// Boot logic with Vite middleware or static files for deployment
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted in development mode.");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files in production mode from:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server fully running on http://localhost:${PORT}`);
  });
}

startServer();
