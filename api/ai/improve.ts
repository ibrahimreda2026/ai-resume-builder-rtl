import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAiClient } from "../../lib/gemini";
import { getImprovePrompt } from "../../lib/prompts";
import { getLocalFallbackImprove } from "../../lib/fallback";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { text, language, role } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text to improve is required" });
  }

  try {
    const ai = getAiClient();
    const prompt = getImprovePrompt(text, role || "Professional", language || "en");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const result = response.text ? response.text.trim() : "";
    return res.status(200).json({ text: result });
  } catch (error: any) {
    console.info("Info: Gemini AI services currently offline or key restricted. Smoothly applying built-in local fallback experience enhancers.");
    const fallbackText = getLocalFallbackImprove(text, role || "Professional", language === "ar" ? "ar" : "en");
    return res.status(200).json({ text: fallbackText, isFallback: true });
  }
}
