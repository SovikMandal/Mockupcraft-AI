import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Configure body-parser to handle large base64 image transmissions safely (up to 50MB)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize the GoogleGenAI client lazily or safely
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set. Please add it in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", time: new Date().toISOString() });
});

// Endpoint to generate a logo using Gemini Image Models
app.post("/api/gemini/generate-logo", async (req, res): Promise<any> => {
  try {
    const { prompt, model = "gemini-2.5-flash-image", aspectRatio = "1:1" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required to generate a logo." });
    }

    const ai = getGeminiClient();

    // Enhancing prompt for logo optimization
    const enhancedPrompt = `${prompt}. Minimalist, vector-style logo design, clean outline, on a solid high-contrast flat white color background, sharp details, graphic emblem, centered, professional branding asset.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            text: enhancedPrompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
          imageSize: "1K",
        },
      },
    });

    let base64Image = "";
    
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!base64Image) {
      return res.status(500).json({ error: "Failed to extract generated image bytes from Gemini response." });
    }

    res.json({ success: true, imageUrl: base64Image });
  } catch (error: any) {
    console.error("Error generating logo:", error);
    res.status(500).json({ error: error.message || "An error occurred during logo generation." });
  }
});

// Endpoint to generate a customized mockup shot/backdrop contextually
app.post("/api/gemini/generate-backdrop", async (req, res): Promise<any> => {
  try {
    const { prompt, model = "gemini-2.5-flash-image", aspectRatio = "4:3" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Backdrop prompt is required." });
    }

    const ai = getGeminiClient();

    // Enhance prompt to produce high-end blank canvas mockups
    const enhancedPrompt = `Professional product mockup scene. ${prompt}. High-end commercial product shot, clean focus, natural studio lighting, elegant shadows, negative space for logo branding placement, hyper-detailed, photorealistic.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            text: enhancedPrompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
          imageSize: "1K",
        },
      },
    });

    let base64Image = "";

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!base64Image) {
      return res.status(500).json({ error: "Failed to generate backdrop. Try revising your prompt." });
    }

    res.json({ success: true, imageUrl: base64Image });
  } catch (error: any) {
    console.error("Error generating backdrop mockup:", error);
    res.status(500).json({ error: error.message || "An error occurred during backdrop generation." });
  }
});

// Endpoint to edit an image (Image-to-Image / editing / prompt blending)
app.post("/api/gemini/edit-image", async (req, res): Promise<any> => {
  try {
    const { imageBase64, instruction, model = "gemini-2.5-flash-image" } = req.body;

    if (!imageBase64 || !instruction) {
      return res.status(400).json({ error: "Missing required imageBase64 or instruction parameter." });
    }

    // Clean up base64 prefix if present
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: "image/png",
            },
          },
          {
            text: instruction,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K"
        }
      }
    });

    let base64Image = "";

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!base64Image) {
      return res.status(500).json({ error: "Failed to edit image. The model did not return any modified image bytes." });
    }

    res.json({ success: true, imageUrl: base64Image });
  } catch (error: any) {
    console.error("Error editing image via Gemini:", error);
    res.status(500).json({ error: error.message || "An error occurred during image editing." });
  }
});

// Bootstrap the server
async function startServer() {
  // Vite middleware setup if we are in development mode
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite App in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    // Pass Vite middleware directly
    app.use(vite.middlewares);
  } else {
    // Serving production bundles
    console.log("Setting up Vite App in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MockupCraft AI Backend Server] running on http://localhost:${PORT}`);
  });
}

startServer();
