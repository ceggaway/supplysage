"use server";

import { z } from "zod";
import { ai } from "../genkit";

/* ------------------------- SCHEMAS ------------------------- */

export const SummarizeCompanyProfileInputSchema = z.object({
  companyName: z.string().min(1, "Company name is required."),
  companyWebsite: z.string().url().optional(), // optional in case it's not known
  focus: z
    .string()
    .optional(), // e.g., "certifications, MOQ, regions served, logistics strengths"
  tone: z.enum(["professional", "friendly", "concise"]).optional(),
  locale: z.enum(["en", "en-SG"]).optional(),
  wordLimit: z.number().int().positive().max(600).optional(), // cap to keep it tidy
});

export const SummarizeCompanyProfileOutputSchema = z.object({
  summary: z.string().min(1),
  // you can add optional structured fields later without breaking callers:
  // keyPoints: z.array(z.string()).optional(),
  // confidence: z.number().min(0).max(1).optional(),
});

export type SummarizeCompanyProfileInput = z.infer<
  typeof SummarizeCompanyProfileInputSchema
>;
export type SummarizeCompanyProfileOutput = z.infer<
  typeof SummarizeCompanyProfileOutputSchema
>;

/* ------------------------- HELPERS ------------------------- */

function toneHint(tone?: SummarizeCompanyProfileInput["tone"]) {
  switch (tone) {
    case "friendly":
      return "Adopt a friendly, approachable tone while remaining businesslike.";
    case "concise":
      return "Be as concise and to the point as possible.";
    default:
      return "Use a clear, professional business tone.";
  }
}

function localeHint(locale?: SummarizeCompanyProfileInput["locale"]) {
  switch (locale) {
    case "en-SG":
      return "Use Singapore business English conventions where appropriate.";
    default:
      return "Use standard international business English.";
  }
}

function fallbackSummary(i: SummarizeCompanyProfileInput): string {
  const name = i.companyName;
  const site = i.companyWebsite ? ` (website: ${i.companyWebsite})` : "";
  const focus = i.focus
    ? ` Notable areas of interest: ${i.focus}.`
    : "";
  return `${name}${site} is a potential supplier. Based on the provided details, they may offer relevant products or services aligned with the sourcing goal. Please request a formal profile including product lines, certifications (e.g., ISO/CE), regions served, typical lead times/MOQs, pricing tiers, logistics options to Singapore, payment terms, and warranty/return policy.${focus}`;
}

/* ------------------------- PROMPT ------------------------- */

const prompt = ai.definePrompt({
  name: "summarizeCompanyProfilePrompt",
  input: { schema: SummarizeCompanyProfileInputSchema },
  output: { schema: SummarizeCompanyProfileOutputSchema },
  prompt: `You are a supply chain analyst. Produce a short, business-ready supplier profile summary.

Company Name: {{{companyName}}}
{{#if companyWebsite}}Company Website: {{{companyWebsite}}}{{/if}}

Style guidance:
- {{toneHint}}
- {{localeHint}}

Focus areas (if provided): {{{focus}}}
Target length (if provided): {{{wordLimit}}} words

Write a compact paragraph (or two) covering:
- What the company does and key product categories
- Strengths or differentiators relevant to procurement
- Certifications/standards (if applicable)
- Regions served and typical customers/segments (if applicable)
- Practical notes for buyers (e.g., MOQ, indicative lead times, logistics to Singapore)

Constraints:
- If information is not explicitly provided, make reasonable, generic assumptions and clearly phrase them cautiously (e.g., "appears to", "likely", "may").
- Do NOT include URLs other than the company website provided above.
- Do NOT output bullet lists—write a cohesive summary paragraph.
- Keep it within the target length if provided, otherwise keep it under ~180 words.

Return JSON with a single field:
- summary: string`,
  // Optional: config like temperature can go here if your Genkit version supports it.
  // config: { temperature: 0.3 },
});

/* ------------------------- FLOW ------------------------- */

const summarizeCompanyProfileFlow = ai.defineFlow(
  {
    name: "summarizeCompanyProfileFlow",
    inputSchema: SummarizeCompanyProfileInputSchema,
    outputSchema: SummarizeCompanyProfileOutputSchema,
  },
  async (input) => {
    const enriched = {
      ...input,
      toneHint: toneHint(input.tone),
      localeHint: localeHint(input.locale),
    } as SummarizeCompanyProfileInput & { toneHint: string; localeHint: string };

    const res = await prompt(enriched as any);

    // Ensure NON-NULL return to satisfy schema and your TS types
    const summary = res?.output?.summary?.trim();
    if (!summary) {
      return { summary: fallbackSummary(input) };
    }
    return { summary };
  }
);

/* ------------------------- PUBLIC API ------------------------- */

export async function summarizeCompanyProfile(
  input: SummarizeCompanyProfileInput
): Promise<SummarizeCompanyProfileOutput> {
  return await summarizeCompanyProfileFlow(input);
}
