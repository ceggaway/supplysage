//Estimate delivery cost for a product to a specific location.

'use server';

/**
 * @fileOverview A flow to estimate the delivery cost of a product to a specific location.
 *
 * - estimateDeliveryCost - A function that handles the estimation of delivery costs.
 * - EstimateDeliveryCostInput - The input type for the estimateDeliveryCost function.
 * - EstimateDeliveryCostOutput - The return type for the estimateDeliveryCost function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EstimateDeliveryCostInputSchema = z.object({
  productDescription: z.string().describe('The description of the product.'),
  destination: z.string().describe('The destination for delivery.'),
});
export type EstimateDeliveryCostInput = z.infer<typeof EstimateDeliveryCostInputSchema>;

const EstimateDeliveryCostOutputSchema = z.object({
  estimatedCost: z.string().describe('The estimated delivery cost.'),
  currency: z.string().describe('The currency of the estimated cost.'),
});
export type EstimateDeliveryCostOutput = z.infer<typeof EstimateDeliveryCostOutputSchema>;

export async function estimateDeliveryCost(input: EstimateDeliveryCostInput): Promise<EstimateDeliveryCostOutput> {
  return estimateDeliveryCostFlow(input);
}

const prompt = ai.definePrompt({
  name: 'estimateDeliveryCostPrompt',
  input: {schema: EstimateDeliveryCostInputSchema},
  output: {schema: EstimateDeliveryCostOutputSchema},
  prompt: `You are an expert in estimating delivery costs for products to various locations. Given the product description and destination, provide an estimated delivery cost and the currency.

Product Description: {{{productDescription}}}
Destination: {{{destination}}}

Consider factors like weight, dimensions, and distance when estimating the cost.`, 
});

const estimateDeliveryCostFlow = ai.defineFlow(
  {
    name: 'estimateDeliveryCostFlow',
    inputSchema: EstimateDeliveryCostInputSchema,
    outputSchema: EstimateDeliveryCostOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
