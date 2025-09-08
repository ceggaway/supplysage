// src/ai/genkit.ts
import { genkit } from "genkit";
import { googleAI } from "@genkit-ai/googleai";

/**
 * Genkit configured for Google Gemini (Developer API).
 * - Uses GOOGLE_GENAI_API_KEY from .env.local
 * - Sets a default model (override via GENKIT_MODEL)
 */
export const ai = genkit({
  plugins: [
    googleAI({
      // If you keep GOOGLE_GENAI_API_KEY in .env.local, you don't need to pass it here.
      // You can also do: apiKey: process.env.GOOGLE_GENAI_API_KEY
    }),
  ],
  // Set a default model so your prompts/flows run without specifying model each time.
  // You can override with GENKIT_MODEL in your .env.local.
  model: googleAI.model(process.env.GENKIT_MODEL || "gemini-2.5-flash"),
});
