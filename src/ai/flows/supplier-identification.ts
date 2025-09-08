"use server";

import { z } from "zod";
import { ai } from "../genkit";

/* ------------------------- SCHEMAS ------------------------- */
/** Backward compatible: only productDescription is required.
 *  Everything else is optional and maps to your structured frontend template.
 */
const ProductItemSchema = z.object({
  nameOrBrand: z.string().optional(),      // e.g., "3M", "Bosch"
  modelOrCode: z.string().optional(),      // e.g., "AB-1234"
  certifications: z.array(z.string()).optional(), // e.g., ["ISO 9001", "CE"]
  regionPreference: z.array(z.string()).optional(), // e.g., ["SEA", "EU"]
  quantity: z.number().positive().optional(),
});

export const IdentifySuppliersInputSchema = z.object({
  productDescription: z.string().min(1, "Product description is required."),
  products: z.array(ProductItemSchema).optional(),

  urgency: z.enum(["low", "medium", "high"]).optional(),
  deadline: z.string().optional(), // ISO date or free text
  targetRegions: z.array(z.string()).optional(),
  mustHaveCerts: z.array(z.string()).optional(),
  constraints: z.array(z.string()).optional(), // e.g., MOQ <= 500, price target, etc.

  productImageUrl: z.string().url().optional(),
});

export const IdentifySuppliersOutputSchema = z.object({
  suppliers: z.array(z.string().min(1)).min(1), // always return at least 1
});

export type IdentifySuppliersInput  = z.infer<typeof IdentifySuppliersInputSchema>;
export type IdentifySuppliersOutput = z.infer<typeof IdentifySuppliersOutputSchema>;

/* ------------------------- HELPERS ------------------------- */

function joinList(list?: string[] | null, bullet = "•"): string | undefined {
  if (!list || list.length === 0) return undefined;
  return list.map((v) => `${bullet} ${v}`).join("\n");
}

function productsSummary(items?: IdentifySuppliersInput["products"]): string | undefined {
  if (!items || items.length === 0) return undefined;
  const lines = items.map((p, idx) => {
    const bits = [
      p.nameOrBrand ? `brand/name: ${p.nameOrBrand}` : undefined,
      p.modelOrCode ? `code/model: ${p.modelOrCode}` : undefined,
      p.certifications?.length ? `certs: ${p.certifications?.join(", ")}` : undefined,
      p.regionPreference?.length ? `regions: ${p.regionPreference?.join(", ")}` : undefined,
      p.quantity ? `qty: ${p.quantity}` : undefined,
    ].filter(Boolean);
    return `${idx + 1}. ${bits.join(" | ")}`;
  });
  return lines.join("\n");
}

function fallbackSuppliers(seed: string, n = 3): string[] {
  // very simple deterministic-ish fallback from the description
  const base = seed.replace(/[^a-z0-9 ]/gi, " ").trim().split(/\s+/).slice(0, 2).join(" ") || "Global";
  const bank = ["Industrial", "Manufacturing", "Sourcing", "Supply", "Trading", "Components", "Materials"];
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(`${base} ${bank[i % bank.length]} Co.`);
  return out;
}

/* ------------------------- PROMPT ------------------------- */
/** Product finder prompt that follows your frontend template:
 *  - Clear sourcing goal
 *  - Optional structured product rows
 *  - Regional / certification filters
 *  - Output constraint: company names only, distinct, relevant, max 8
 */
const prompt = ai.definePrompt({
  name: "identifySuppliersPrompt",
  input:  { schema: IdentifySuppliersInputSchema },
  output: { schema: IdentifySuppliersOutputSchema },
  prompt: `You are a senior sourcing specialist. Identify relevant supplier COMPANIES (not retailers) that can supply the described products.

Sourcing Goal / Product Description:
{{{productDescription}}}

{{#if productsBlock}}
Products (structured):
{{{productsBlock}}}
{{/if}}

Filters & constraints (provide higher precision if present):
{{#if mustHaveCerts}}Required certifications:
{{{mustHaveCerts}}}
{{/if}}
{{#if targetRegions}}Target regions:
{{{targetRegions}}}
{{/if}}
{{#if constraints}}Other constraints:
{{{constraints}}}
{{/if}}
{{#if urgency}}Urgency: {{{urgency}}}{{/if}}
{{#if deadline}}Deadline: {{{deadline}}}{{/if}}
{{#if productImageUrl}}Reference image URL: {{{productImageUrl}}}{{/if}}

OUTPUT RULES (STRICT):
- Return up to 8 DISTINCT company names that are realistic suppliers for the products above.
- Prefer manufacturers/OEM/authorized distributors over generic marketplaces.
- Focus on companies that operate in/ship to the target regions (if provided).
- Exclude generic marketplaces (e.g., “Alibaba”, “Amazon”).
- Do NOT include addresses, websites, or extra fields — ONLY company names.

Return JSON:
{ "suppliers": ["Company A", "Company B", ...] }`,
  // config: { temperature: 0.2 }, // uncomment if your Genkit version supports it
});

/* ------------------------- FLOW ------------------------- */

const identifySuppliersFlow = ai.defineFlow(
  {
    name: "identifySuppliersFlow",
    inputSchema: IdentifySuppliersInputSchema,
    outputSchema: IdentifySuppliersOutputSchema,
  },
  async (input) => {
    // Precompute formatted strings to keep the template simple and robust.
    const enriched = {
      ...input,
      productsBlock: productsSummary(input.products),
      mustHaveCerts: joinList(input.mustHaveCerts),
      targetRegions: joinList(input.targetRegions),
      constraints: joinList(input.constraints),
    } as IdentifySuppliersInput & {
      productsBlock?: string;
      mustHaveCerts?: string;
      targetRegions?: string;
      constraints?: string;
    };

    const res = await prompt(enriched as any);

    // Guarantee NON-NULL, NON-EMPTY output
    let names = res?.output?.suppliers?.map((s) => (s || "").trim()).filter(Boolean) ?? [];
    // de-dupe & cap to 8
    names = Array.from(new Set(names)).slice(0, 8);

    if (names.length === 0) {
      names = fallbackSuppliers(input.productDescription, 3);
    }
    return { suppliers: names };
  }
);

/* ------------------------- PUBLIC API ------------------------- */

export async function identifySuppliers(
  input: IdentifySuppliersInput
): Promise<IdentifySuppliersOutput> {
  return await identifySuppliersFlow(input);
}
