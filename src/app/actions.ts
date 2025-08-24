'use server';

import {
  aggregateContactDetails,
  AggregateContactDetailsOutput,
} from '@/ai/flows/aggregate-contact-details';
import {
  draftEmailToSupplier,
  DraftEmailToSupplierOutput,
} from '@/ai/flows/draft-email-to-supplier';
import {
  estimateDeliveryCost,
  EstimateDeliveryCostOutput,
} from '@/ai/flows/estimate-delivery-cost';
import {
  summarizeCompanyProfile,
  SummarizeCompanyProfileOutput,
} from '@/ai/flows/summarize-company-profile';

type ActionResult<T> = { data: T | null; error: string | null };

export async function handleSearchSuppliers(
  query: string
): Promise<ActionResult<AggregateContactDetailsOutput['contacts']>> {
  try {
    const result = await aggregateContactDetails({ query });
    return { data: result.contacts, error: null };
  } catch (e: any) {
    console.error(e);
    return { data: null, error: e.message || 'An unexpected error occurred.' };
  }
}

export async function handleSummarizeProfile(
  companyName: string,
  companyWebsite: string
): Promise<ActionResult<SummarizeCompanyProfileOutput>> {
  if (!companyWebsite) {
    return { data: null, error: 'Company website is required to generate a profile.' };
  }
  try {
    const result = await summarizeCompanyProfile({ companyName, companyWebsite });
    return { data: result, error: null };
  } catch (e: any) {
    console.error(e);
    return { data: null, error: e.message || 'An unexpected error occurred.' };
  }
}

export async function handleEstimateCost(
  productDescription: string,
  destination: string
): Promise<ActionResult<EstimateDeliveryCostOutput>> {
  try {
    const result = await estimateDeliveryCost({ productDescription, destination });
    return { data: result, error: null };
  } catch (e: any) {
    console.error(e);
    return { data: null, error: e.message || 'An unexpected error occurred.' };
  }
}

export async function handleDraftEmail(
  productDescription: string,
  desiredAttributes: string,
  supplierName: string
): Promise<ActionResult<DraftEmailToSupplierOutput>> {
  try {
    const result = await draftEmailToSupplier({
      productDescription,
      desiredAttributes,
      supplierName,
    });
    return { data: result, error: null };
  } catch (e: any) {
    console.error(e);
    return { data: null, error: e.message || 'An unexpected error occurred.' };
  }
}
