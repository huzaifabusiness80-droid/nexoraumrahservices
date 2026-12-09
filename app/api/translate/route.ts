import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { isValidLocale } from "@/i18n/config";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  ar: "Arabic",
  ur: "Urdu",
  hi: "Hindi",
  id: "Indonesian",
};

const translationCache = new Map<string, string>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const targetLocale = body?.targetLocale;
    const texts: string[] = Array.isArray(body?.texts)
      ? body.texts
          .filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0)
          .slice(0, 30)
      : [];

    if (!isValidLocale(targetLocale) || texts.length === 0) {
      return NextResponse.json({ translations: texts });
    }

    if (targetLocale === "en") {
      return NextResponse.json({ translations: texts });
    }

    const results: string[] = new Array(texts.length);
    const uncachedIndices: number[] = [];
    const uncachedTexts: string[] = [];

    texts.forEach((text, index) => {
      const cacheKey = `${targetLocale}::${text}`;
      const cached = translationCache.get(cacheKey);
      if (cached) {
        results[index] = cached;
      } else {
        uncachedIndices.push(index);
        uncachedTexts.push(text);
      }
    });

    if (uncachedTexts.length === 0) {
      return NextResponse.json({ translations: results });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      uncachedIndices.forEach((idx, i) => {
        results[idx] = uncachedTexts[i];
      });
      return NextResponse.json({ translations: results });
    }

    const ai = new GoogleGenAI({ apiKey });
    const targetLangName = LANGUAGE_NAMES[targetLocale] || "English";

    const prompt = `Translate the following JSON array of travel/Umrah service strings into natural, professional ${targetLangName}. Keep brand names ("Nexora Journeys"), currency codes ("SAR", "AED"), URLs, and numbers unchanged. Return ONLY a valid JSON array of strings of the exact same length.\n\nInput:\n${JSON.stringify(uncachedTexts)}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text || "[]";
    const parsed = JSON.parse(rawText);

    if (Array.isArray(parsed) && parsed.length === uncachedTexts.length) {
      uncachedIndices.forEach((origIdx, i) => {
        const translated = typeof parsed[i] === "string" ? parsed[i] : uncachedTexts[i];
        results[origIdx] = translated;
        translationCache.set(`${targetLocale}::${uncachedTexts[i]}`, translated);
      });
    } else {
      uncachedIndices.forEach((origIdx, i) => {
        results[origIdx] = uncachedTexts[i];
      });
    }

    return NextResponse.json({ translations: results });
  } catch {
    return NextResponse.json({ translations: [] }, { status: 200 });
  }
}
