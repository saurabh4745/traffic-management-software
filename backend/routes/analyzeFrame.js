// POST /api/reports/analyze-frame
// Receives a captured drone video frame (base64 JPEG) and returns a short traffic
// analysis from Gemini. Keeps the Gemini API key on the server, never in the browser.
const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const router = express.Router();

const PROMPT = `
You are an expert traffic analyst.

Analyze the image and give EXACTLY 5 short answers (one line each).

Format strictly like this:
1. Density: <one word or short phrase>
2. Vehicles: <count + types in one short line>
3. Flow: <one short line>
4. Incidents: <one short line>
5. Recommendation: <one short line>

Rules:
- Each answer MUST be one line only
- Max 10 words per line
- No explanations
- No extra text
`.trim();

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

router.post("/analyze-frame", async (req, res) => {
  const { imageBase64, mimeType = "image/jpeg" } = req.body || {};

  if (typeof imageBase64 !== "string" || imageBase64.length === 0) {
    return res.status(400).json({ error: "imageBase64 is required" });
  }
  if (!ALLOWED_MIME.has(mimeType)) {
    return res.status(400).json({ error: "Unsupported image type" });
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || "gemini-2.5-pro",
    });
    const result = await model.generateContent([
      PROMPT,
      { inlineData: { mimeType, data: imageBase64 } },
    ]);
    return res.json({ text: result.response.text() });
  } catch (err) {
    console.error("Gemini analyze-frame error:", err.message);
    return res.status(502).json({ error: "AI analysis failed. Please try again." });
  }
});

module.exports = router;
