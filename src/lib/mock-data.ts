// This file contains mock data and functions to simulate API calls and AI responses.
// It's used for frontend development and can be swapped out with real API calls
// by changing the `USE_LIVE_AI` flag in `src/app/actions.ts`.

import type { SearchPayload } from "@/components/supplier-search-form";
import type { Supplier } from "./types";

type ActionResult<T> = { data: T | null; error: string | null };

export type Project = {
  id: string;
  name: string;
  lastActivity: string;
  starColor?: string | null;
};


const mockSuppliers: Supplier[] = [
    {
      company: 'Global Marine Parts',
      contactName: 'Alice Williams',
      email: 'sales@globalmarineparts.com',
      website: 'https://www.global-marine-parts.com',
      linkedin: 'https://www.linkedin.com/company/global-marine-parts',
      phone: '+1-202-555-0176',
      offer: 'OEM and aftermarket Yanmar fuel injectors (4LHA-STP series)',
      price: '$150 - $250 per unit',
      delivery: '3-5 business days (Air Freight)',
      advantage: 'Specializes in Yanmar parts, large inventory.',
    },
    {
      company: 'Euro Diesel Spares',
      contactName: 'Björn Johansson',
      email: 'info@eurodieselspares.eu',
      website: 'https://www.eurodieselspares.eu',
      linkedin: 'https://www.linkedin.com/company/euro-diesel-spares',
      phone: '+46-8-555-0123',
      offer: 'High-quality European standard fuel injectors',
      price: '$280 per unit',
      delivery: '7-10 business days',
      advantage: 'ISO 9001 certified, 2-year warranty on all parts.',
    },
    {
      company: 'Asia Pacific Marine',
      contactName: 'Chen Wei',
      email: 'contact@apac-marine.com.sg',
      website: 'https://www.apac-marine.com.sg',
      linkedin: 'https://www.linkedin.com/company/asia-pacific-marine-sg',
      phone: '+65-6789-1234',
      offer: 'Cost-effective fuel injectors for various engine models',
      price: 'Starting at $120 per unit',
      delivery: '2-4 business days (within Asia), 5-8 days globally',
      advantage: 'Competitive pricing and fast delivery in the APAC region.',
    },
    {
        company: 'Nautical Necessities Inc.',
        contactName: 'David Miller',
        email: 'support@nauticalnecessities.com',
        website: 'https://www.nauticalnecessities.com',
        linkedin: 'https://www.linkedin.com/company/nautical-necessities-inc',
        phone: '+1-305-555-0199',
        offer: 'Wide range of marine engine spares, including injectors',
        price: 'Varies by brand, quote on request',
        delivery: 'Next-day shipping available in North America',
        advantage: 'Extensive supplier network, can source hard-to-find parts.',
    }
];

// Mocks a network delay to simulate real-world latency.
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Mocks the response for searching suppliers.
 */
export async function mockSearchSuppliers(payload: SearchPayload): Promise<ActionResult<Supplier[]>> {
  console.log("Mock Searching with payload:", payload);
  await delay(1500); 
  
  // In a real app, you'd filter based on the inputs.
  // For now, we'll just return the full list if the goal is not empty.
  if (payload.goal.length > 0 && payload.products.length > 0) {
      return { data: mockSuppliers, error: null };
  } else {
      return { data: [], error: null };
  }
}

/**
 * Mocks the response for summarizing a company profile.
 */
export async function mockSummarizeProfile(companyName: string, companyWebsite: string): Promise<ActionResult<{summary: string}>> {
    await delay(1200);
    const summary = `**${companyName}** is a leading supplier in the maritime industry, specializing in high-quality engine components. 

With a strong presence at **${companyWebsite}**, they have operated for over 15 years, building a reputation for reliability and extensive inventory. 

Their key performance indicators show a 98% on-time delivery rate and a customer satisfaction score of 4.8/5. They are ISO 9001 certified, making them a strong candidate for a long-term supply chain partner.`;
    return { data: { summary }, error: null };
}

/**
 * Mocks the response for estimating delivery cost.
 */
export async function mockEstimateCost(productDescription: string, destination: string): Promise<ActionResult<{estimatedCost: string, currency: string}>> {
    await delay(800);
    const cost = (destination.length * 10 + productDescription.length * 0.5).toFixed(2);
    return { data: { estimatedCost: cost, currency: "USD" }, error: null };
}

type DraftEmailInput = {
    productDescription: string;
    desiredAttributes: string;
    supplierName: string;
};

/**
 * Mocks the response for drafting an email.
 */
export async function mockDraftEmail(input: DraftEmailInput): Promise<ActionResult<{emailDraft: string}>> {
    await delay(1000);
    const draft = `Subject: Inquiry regarding product: ${input.productDescription}

Dear ${input.supplierName},

My name is [Your Name] and I am the [Your Title] at [Your Company].

We are interested in sourcing the following product:
**${input.productDescription}**

We are particularly interested in the following attributes:
**${input.desiredAttributes}**

Could you please provide us with a detailed quote for these items? We would also appreciate information on your shipping options to Singapore, including estimated costs and lead times. Furthermore, could you please outline your company's return policy?

Thank you for your time. We look forward to your prompt response.

Best regards,

[Your Name]
[Your Title]
[Your Company]
[Your Contact Information]
`;
    return { data: { emailDraft: draft }, error: null };
}

/**
 * Mock data for the initial projects displayed in the sidebar.
 */
export const mockProjects: Project[] = [
    { id: 'proj-1', name: 'Yanmar Marine Engine Parts', lastActivity: '2d ago', starColor: 'hsl(var(--chart-1))' },
    { id: 'proj-2', name: 'Bulk Order of Standard Fasteners', lastActivity: '5d ago', starColor: null },
    { id: 'proj-3', name: 'Custom Hydraulic Fittings', lastActivity: '1w ago', starColor: null },
];
