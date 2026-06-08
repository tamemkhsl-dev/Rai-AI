import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, GenerateVideosOperation } from "@google/genai";

const app = express();
const PORT = 3000;

// Parse JSON request bodies
app.use(express.json());

// Initialize server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Chat Stream Endpoint (uses Server-Sent Events)
app.post("/api/chat-stream", async (req, res) => {
  try {
    const { messages, systemInstruction } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not defined on the server.");
    }

    const contents = messages.map((m: any) => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    // Use recommended gemini-3.5-flash for general/expert text tasks
    const result = await ai.models.generateContentStream({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    for await (const chunk of result) {
      const text = chunk.text || "";
      res.write(`data: ${JSON.stringify({ text })}\n\n`);
    }
    
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err: any) {
    console.error("Chat streaming failed:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    } else {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  }
});

// Image Generation Endpoint
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not defined on the server.");
    }

    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio: '1:1',
        },
    });

    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    res.json({ imageUrl: `data:image/png;base64,${base64ImageBytes}` });
  } catch (err: any) {
    console.error("Image generation failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Video Generation: Start (Step 1)
app.post("/api/generate-video", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not defined on the server.");
    }

    // Using recommended general video generation model 'veo-3.1-lite-generate-preview'
    const operation = await ai.models.generateVideos({
      model: 'veo-3.1-lite-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: '16:9'
      }
    });

    res.json({ operationName: operation.name });
  } catch (err: any) {
    console.error("Video generation failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Video Generation: Poll (Step 2)
app.post("/api/video-status", async (req, res) => {
  try {
    const { operationName } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not defined on the server.");
    }

    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });
    
    // We also return the response metadata to let clients know if there was an error
    res.json({ 
      done: updated.done,
      response: updated.response
    });
  } catch (err: any) {
    console.error("Video polling failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Video Generation: Download / Proxy streaming (Step 3)
app.get("/api/video-download", async (req, res) => {
  try {
    const { operationName } = req.query;
    
    if (!operationName || typeof operationName !== 'string') {
      return res.status(400).json({ error: 'Missing operationName parameter' });
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not defined on the server.");
    }

    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });
    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!uri) {
      return res.status(404).json({ error: 'Video URI not found or the video is not ready yet.' });
    }

    const videoRes = await fetch(uri, {
      headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY },
    });
    
    res.setHeader('Content-Type', 'video/mp4');
    
    const reader = videoRes.body?.getReader();
    if (!reader) {
      return res.status(500).json({ error: 'Failed to stream video bytes from video source.' });
    }
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
    res.end();
  } catch (err: any) {
    console.error("Video proxy download failed:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    } else {
      res.end();
    }
  }
});

async function start() {
  // Vite middleware setup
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
