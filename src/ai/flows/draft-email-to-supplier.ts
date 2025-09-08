"use server";
import { z } from "zod";
import { ai } from "../genkit";


/**
 * @fileOverview Drafts an email to a supplier based on a product description and desired attributes.
 *
 * - draftEmailToSupplier - A function that generates an email to a supplier.
 * - DraftEmailToSupplierInput - The input type for the draftEmailToSupplier function

/* ------------------------- SCHEMAS ------------------------- */

export const DraftEmailToSupplierInputSchema = z.object({
  productDescription: z.string().min(1, "Product description is required."),
  desiredAttributes: z.string().min(1, "Desired attributes are required."),
  supplierName: z.string().min(1, "Supplier name is required."),
  buyerCompany: z.string().optional(),
  buyerName: z.string().optional(),
  tone: z.enum(["professional", "friendly", "concise"]).optional(),
  locale: z.enum(["en", "en-SG"]).optional(),
});

export const DraftEmailToSupplierOutputSchema = z.object({
  emailDraft: z.string().min(1),
});

export type DraftEmailToSupplierInput = z.infer<typeof DraftEmailToSupplierInputSchema>;
export type DraftEmailToSupplierOutput = z.infer<typeof DraftEmailToSupplierOutputSchema>;

/* ------------------------- HELPERS ------------------------- */

function toneHint(tone?: DraftEmailToSupplierInput["tone"]) {
  switch (tone) {
    case "friendly":
      return "Adopt a warm, approachable tone while staying professional.";
    case "concise":
      return "Keep the message as brief and to the point as possible.";
    default:
      return "Use a clear, professional business tone.";
  }
}

function localeHint(locale?: DraftEmailToSupplierInput["locale"]) {
  switch (locale) {
    case "en-SG":
      return "Use Singapore business English conventions where appropriate.";
    default:
      return "Use standard international business English.";
  }
}

function fallbackEmail(input: DraftEmailToSupplierInput): string {
  const {
    supplierName,
    productDescription,
    desiredAttributes,
    buyerCompany,
    buyerName,
  } = input;

  const subject = `Inquiry: ${productDescription}`;
  const specs = desiredAttributes
    .split(/\n|,|;/)
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => `• ${s}`)
    .join("\n");

  const signoffName = buyerName || "Your Name";
  const signoffCompany = buyerCompany || "Your Company";

  return [
    `Subject: ${subject}`,
    "",
    "Body:",
    `Dear ${supplierName},`,
    "",
    `I’m reaching out to inquire about ${productDescription}. We’re evaluating potential suppliers and would appreciate details regarding availability and commercial terms.`,
    "",
    "Could you please share a quotation including:",
    "- pricing (any tiers/MOQ), lead time, shipping terms to Singapore (Incoterms),",
    "- payment terms, sample availability, certifications, and warranty/return policy?",
    "",
    "Key requirements/specifications:",
    specs || "• (specs provided on request)",
    "",
    "Thank you and I look forward to your response.",
    "",
    `${signoffName}`,
    `${signoffCompany}`,
    "your.email@example.com",
    "+65 XXXX XXXX",
  ].join("\n");
}

/* ------------------------- PROMPT ------------------------- */

const prompt = ai.definePrompt({
  name: "draftEmailToSupplierPrompt",
  input: { schema: DraftEmailToSupplierInputSchema },
  output: { schema: DraftEmailToSupplierOutputSchema },
  prompt: `You are a professional sourcing assistant.
Draft a first-contact inquiry email to a supplier. Be concise, polite, and businesslike.

Context:
- Supplier Name: {{{supplierName}}}
- Product Description: {{{productDescription}}}
- Desired Attributes: {{{desiredAttributes}}}
- Buyer Company (if provided): {{{buyerCompany}}}
- Buyer Name (if provided): {{{buyerName}}}

Style guidance:
- {{toneHint}}
- {{localeHint}}

MUST FOLLOW THIS OUTPUT FORMAT EXACTLY:
Subject: <one concise subject line>

Body:
<greeting using supplierName>
<2 short paragraphs that: (1) state the inquiry and summarize the product & attributes; (2) ask for a quote and key commercial terms>
<bullet list of the key specs from "Desired Attributes", rewritten cleanly>
<closing with a professional sign-off and sender placeholders (name, company, email, phone)>

When asking for a quote, include these details in a single sentence:
- pricing (any tiers/MOQ), lead time, shipping terms to Singapore (Incoterms), payment terms, sample availability, certifications, warranty/return policy.`,
  // You can pass view params (like temperature) if your Genkit version supports it:
  // config: { temperature: 0.3 },
});

/* ------------------------- FLOW ------------------------- */

const draftEmailToSupplierFlow = ai.defineFlow(
  {
    name: "draftEmailToSupplierFlow",
    inputSchema: DraftEmailToSupplierInputSchema,
    outputSchema: DraftEmailToSupplierOutputSchema,
  },
  async (input) => {
    // enrich prompt with dynamic hints (no schema impact)
    const enriched = {
      ...input,
      // inject plain strings used in the template above
      toneHint: toneHint(input.tone),
      localeHint: localeHint(input.locale),
    } as DraftEmailToSupplierInput & { toneHint: string; localeHint: string };

    const res = await prompt(enriched as any);

    // Make the return NON-NULL to satisfy the flow’s output schema
    const draft = res?.output?.emailDraft?.trim();
    if (!draft) {
      return { emailDraft: fallbackEmail(input) };
    }
    return { emailDraft: draft };
  }
);

/* ------------------------- PUBLIC API ------------------------- */

export async function draftEmailToSupplier(
  input: DraftEmailToSupplierInput
): Promise<DraftEmailToSupplierOutput> {
  return await draftEmailToSupplierFlow(input);
}
