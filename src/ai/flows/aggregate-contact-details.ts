// src/ai/flows/aggregate-contact-details.ts
'use server';

/**
 * @fileOverview Aggregates contact details for potential suppliers from various online sources.
 *
 * - aggregateContactDetails - A function that handles the aggregation of contact details.
 * - AggregateContactDetailsInput - The input type for the aggregateContactDetails function.
 * - AggregateContactDetailsOutput - The return type for the aggregateContactDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AggregateContactDetailsInputSchema = z.object({
  query: z.string().describe('The search query to find potential suppliers.'),
});
export type AggregateContactDetailsInput = z.infer<typeof AggregateContactDetailsInputSchema>;

const AggregateContactDetailsOutputSchema = z.object({
  contacts: z.array(
    z.object({
      name: z.string().describe('The name of the supplier or contact person.'),
      title: z.string().optional().describe('The title of the contact person, if available.'),
      company: z.string().optional().describe('The company the contact person works for, if available.'),
      email: z.string().optional().describe('The email address of the contact person or company.'),
      phone: z.string().optional().describe('The phone number of the contact person or company.'),
      linkedin: z.string().optional().describe('The LinkedIn profile URL of the contact person or company.'),
      website: z.string().optional().describe('The website URL of the company.'),
    })
  ).describe('A list of contact details for potential suppliers.'),
});
export type AggregateContactDetailsOutput = z.infer<typeof AggregateContactDetailsOutputSchema>;

export async function aggregateContactDetails(input: AggregateContactDetailsInput): Promise<AggregateContactDetailsOutput> {
  return aggregateContactDetailsFlow(input);
}

const aggregateContactDetailsPrompt = ai.definePrompt({
  name: 'aggregateContactDetailsPrompt',
  input: {schema: AggregateContactDetailsInputSchema},
  output: {schema: AggregateContactDetailsOutputSchema},
  prompt: `You are an expert in finding contact details for potential suppliers.

Given the following product or company name, find and aggregate contact details from various online sources. Treat the query as a search term for a supplier.

Query: {{{query}}}

Present the contact details in a structured format, including name, title, company, email, phone, LinkedIn profile, and website.
If title or company is not available, it may be left out. Return an array of contacts. Return an empty array if no contacts are found.
`,
});

const aggregateContactDetailsFlow = ai.defineFlow(
  {
    name: 'aggregateContactDetailsFlow',
    inputSchema: AggregateContactDetailsInputSchema,
    outputSchema: AggregateContactDetailsOutputSchema,
  },
  async input => {
    const {output} = await aggregateContactDetailsPrompt(input);
    return output!;
  }
);
