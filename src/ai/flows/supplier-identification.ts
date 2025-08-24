// Implemented supplier identification flow with image and text input.

'use server';
/**
 * @fileOverview A supplier identification AI agent.
 *
 * - identifySuppliers - A function that handles the supplier identification process.
 * - IdentifySuppliersInput - The input type for the identifySuppliers function.
 * - IdentifySuppliersOutput - The return type for the identifySuppliers function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifySuppliersInputSchema = z.object({
  productDescription: z.string().optional().describe('The description of the product.'),
  productImage: z.string().optional().describe(
    'A photo of the product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected description
  ),
});
export type IdentifySuppliersInput = z.infer<typeof IdentifySuppliersInputSchema>;

const IdentifySuppliersOutputSchema = z.object({
  suppliers: z.array(z.string()).describe('A list of potential suppliers.'),
});
export type IdentifySuppliersOutput = z.infer<typeof IdentifySuppliersOutputSchema>;

export async function identifySuppliers(input: IdentifySuppliersInput): Promise<IdentifySuppliersOutput> {
  return identifySuppliersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifySuppliersPrompt',
  input: {schema: IdentifySuppliersInputSchema},
  output: {schema: IdentifySuppliersOutputSchema},
  prompt: `You are an expert in supply chain management.

  Based on the provided product description and/or image, identify potential suppliers.

  Product Description: {{{productDescription}}}
  Product Image: {{#if productImage}}{{media url=productImage}}{{/if}}

  Provide a list of potential suppliers that can supply the product.`, // Added Handlebars conditional for productImage
});

const identifySuppliersFlow = ai.defineFlow(
  {
    name: 'identifySuppliersFlow',
    inputSchema: IdentifySuppliersInputSchema,
    outputSchema: IdentifySuppliersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
