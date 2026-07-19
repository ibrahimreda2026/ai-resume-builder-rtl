import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAiClient } from "../../lib/gemini";
import { getSummaryPrompt } from "../../lib/prompts";
import { getLocalFallbackSummary } from "../../lib/fallback";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { jobTitle, skills, language } = req.body;
  if (!jobTitle) {
    return res.status(400).json({ error: "Job title is required" });
  }

  try {
    const ai = getAiClient();
    const prompt = getSummaryPrompt(jobTitle, skills, language);

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const result = response.text ? response.text.trim() : "";
    return res.status(200).json({ text: result });
  } catch (error: any) {
    console.info("Info: Gemini AI services currently offline or key restricted. Smoothly applying built-in local fallback summaries.");
    const fallbackText = getLocalFallbackSummary(jobTitle, skills || [], language === "ar" ? "ar" : "en");
    return res.status(200).json({ text: fallbackText, isFallback: true });
  }
}
