'use server';

import type { SearchPayload } from "@/components/supplier-search-form";
import type { Supplier } from "@/lib/types";
import { searchAndCompileSuppliers } from "@/lib/web-scraping-service";
import { mockSearchSuppliers, mockSummarizeProfile, mockEstimateCost, mockDraftEmail } from "@/lib/mock-data";

// Check if Google API keys are configured
const hasGoogleAPI = !!(process.env.GOOGLE_SEARCH_API_KEY && process.env.GOOGLE_SEARCH_ENGINE_ID);

// Automatically use live search if API keys are configured
const USE_LIVE_SEARCH = hasGoogleAPI;

if (USE_LIVE_SEARCH) {
  console.log('✅ Google Search API configured - Using live web scraping');
} else {
  console.log('⚠️ Google Search API not configured - Using mock data');
  console.log('Add GOOGLE_SEARCH_API_KEY and GOOGLE_SEARCH_ENGINE_ID to .env to enable live search');
}

// Define placeholder types for AI outputs
type SummarizeCompanyProfileOutput = { summary: string };
type EstimateDeliveryCostOutput = { estimatedCost: string; currency: string };
type DraftEmailToSupplierOutput = { emailDraft: string };

type ActionResult<T> = { data: T | null; error: string | null };

/**
 * Handles the supplier search.
 * Dispatches to either the live web scraping or the mock data function based on the USE_LIVE_SEARCH flag.
 */
export async function handleSearchSuppliers(
  payload: SearchPayload
): Promise<ActionResult<Supplier[]>> {
  if (USE_LIVE_SEARCH) {
    try {
      console.log('Starting live supplier search...');
      
      // Validate that we have at least one product with a name
      const hasValidProduct = payload.products.some(p => p.name && p.name.trim().length > 0);
      if (!hasValidProduct) {
        return {
          data: [],
          error: 'Please provide at least one product name to search for suppliers.'
        };
      }
      
      // Log what we're searching for
      const productNames = payload.products
        .map(p => p.name)
        .filter(Boolean)
        .join(', ');
      console.log(`Searching for suppliers of: ${productNames}`);
      
      // Use the web scraping service to find real suppliers
      const suppliers = await searchAndCompileSuppliers(payload);
      
      if (suppliers.length === 0) {
        // Provide helpful feedback based on what was searched
        const searchTerms = payload.products
          .map(p => {
            const parts = [p.name];
            if (p.brand) parts.push(`(${p.brand})`);
            return parts.join(' ');
          })
          .filter(Boolean)
          .join(', ');
        
        return { 
          data: [], 
          error: `No suppliers found for "${searchTerms}". Try:\n• Using more general product terms\n• Removing brand restrictions\n• Expanding location preferences\n• Checking product spelling` 
        };
      }
      
      console.log(`Successfully found ${suppliers.length} supplier(s)`);
      return { data: suppliers, error: null };
      
    } catch (error: any) {
      console.error('Error in supplier search:', error);
      
      // Provide user-friendly error message
      if (error.message.includes('fetch')) {
        return {
          data: [],
          error: 'Network error: Unable to search for suppliers. Please check your internet connection and try again.'
        };
      }
      
      // Fallback to mock data if scraping fails
      console.log('Using fallback data due to search error');
      const mockResult = await mockSearchSuppliers(payload);
      
      // Add a note that these are sample results
      if (mockResult.data && mockResult.data.length > 0) {
        return {
          data: mockResult.data,
          error: 'Note: Showing sample suppliers due to search limitations. For best results, try searching for common industrial products.'
        };
      }
      
      return mockResult;
    }
  } else {
    // Use mock data for development
    return mockSearchSuppliers(payload);
  }
}

/**
 * Handles summarizing a supplier's profile.
 * Enhanced to use real website data when available.
 */
export async function handleSummarizeProfile(
  companyName: string,
  companyWebsite: string
): Promise<ActionResult<SummarizeCompanyProfileOutput>> {
  if (USE_LIVE_SEARCH && companyWebsite && companyWebsite !== '') {
    try {
      // Fetch and analyze the company website
      const response = await fetch(companyWebsite, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      
      if (response.ok) {
        const html = await response.text();
        
        // Extract key information from the website
        const summary = generateCompanySummary(companyName, companyWebsite, html);
        return { data: { summary }, error: null };
      }
    } catch (error) {
      console.error('Error fetching company profile:', error);
    }
  }
  
  // Fallback to mock data
  return mockSummarizeProfile(companyName, companyWebsite);
}

/**
 * Generate a company summary from website HTML
 */
function generateCompanySummary(companyName: string, website: string, html: string): string {
  const summaryParts: string[] = [];
  
  summaryParts.push(`**${companyName}**`);
  
  // Extract meta description
  const metaDescMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  if (metaDescMatch) {
    summaryParts.push(metaDescMatch[1]);
  }
  
  // Look for certifications
  const certifications: string[] = [];
  const isoMatch = html.match(/ISO[\s\-]?\d{4,5}/gi);
  if (isoMatch) {
    certifications.push(...isoMatch);
  }
  const ceMatch = html.match(/CE\s?Mark/gi);
  if (ceMatch) {
    certifications.push('CE Mark');
  }
  
  if (certifications.length > 0) {
    summaryParts.push(`\n\n**Certifications:** ${[...new Set(certifications)].join(', ')}`);
  }
  
  // Look for years of experience
  const yearsMatch = html.match(/(\d+)\s+years?\s+(of\s+)?(experience|business|operation)/i);
  if (yearsMatch) {
    summaryParts.push(`\n\n**Experience:** ${yearsMatch[1]} years in business`);
  }
  
  // Look for location information
  const addressMatch = html.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*),?\s+([A-Z]{2}|\w+\s+\w+),?\s+(\d{5}|\w+)/);
  if (addressMatch) {
    summaryParts.push(`\n\n**Location:** ${addressMatch[0]}`);
  }
  
  summaryParts.push(`\n\n**Website:** ${website}`);
  
  if (summaryParts.length === 2) {
    summaryParts.push('\n\nThis company specializes in industrial supplies and manufacturing services.');
  }
  
  return summaryParts.join(' ');
}

/**
 * Handles estimating delivery cost.
 * Enhanced with more realistic calculations based on product and destination.
 */
export async function handleEstimateCost(
  productDescription: string,
  destination: string
): Promise<ActionResult<EstimateDeliveryCostOutput>> {
  if (USE_LIVE_SEARCH) {
    try {
      // More realistic cost estimation based on product and destination
      const baseCost = 50; // Base shipping cost
      const weightFactor = productDescription.length * 0.5; // Rough estimate based on description
      
      let distanceFactor = 1;
      const dest = destination.toLowerCase();
      
      if (dest.includes('singapore') || dest.includes('local')) {
        distanceFactor = 0.5;
      } else if (dest.includes('asia') || dest.includes('malaysia') || dest.includes('indonesia')) {
        distanceFactor = 0.8;
      } else if (dest.includes('china') || dest.includes('india')) {
        distanceFactor = 1.2;
      } else if (dest.includes('europe')) {
        distanceFactor = 2.0;
      } else if (dest.includes('america') || dest.includes('usa')) {
        distanceFactor = 2.5;
      }
      
      const estimatedCost = (baseCost + weightFactor) * distanceFactor;
      
      return {
        data: {
          estimatedCost: estimatedCost.toFixed(2),
          currency: 'USD',
        },
        error: null,
      };
    } catch (error: any) {
      console.error('Error estimating cost:', error);
      return mockEstimateCost(productDescription, destination);
    }
  } else {
    return mockEstimateCost(productDescription, destination);
  }
}

/**
 * Handles drafting an inquiry email.
 * Enhanced with more personalized content based on supplier information.
 */
export async function handleDraftEmail(
  productDescription: string,
  desiredAttributes: string,
  supplierName: string
): Promise<ActionResult<DraftEmailToSupplierOutput>> {
  if (USE_LIVE_SEARCH) {
    try {
      // Generate a more personalized email based on the supplier and product
      const emailDraft = generatePersonalizedEmail(
        productDescription,
        desiredAttributes,
        supplierName
      );
      
      return { data: { emailDraft }, error: null };
    } catch (error: any) {
      console.error('Error drafting email:', error);
      return mockDraftEmail({ productDescription, desiredAttributes, supplierName });
    }
  } else {
    return mockDraftEmail({ productDescription, desiredAttributes, supplierName });
  }
}

/**
 * Generate a personalized email draft
 */
function generatePersonalizedEmail(
  productDescription: string,
  desiredAttributes: string,
  supplierName: string
): string {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  
  return `Subject: RFQ - ${productDescription} - Urgent Inquiry

Dear ${supplierName} Team,

I hope this email finds you well. My name is [Your Name], and I am the [Your Title] at [Your Company Name], based in Singapore.

We are currently sourcing suppliers for the following products:

**Product Requirements:**
${productDescription}

**Specific Attributes Required:**
${desiredAttributes}

**Additional Requirements:**
- Delivery location: Singapore
- Expected order volume: [Specify quantity]
- Delivery timeline: [Specify timeline]
- Quality standards: Must meet industry standards and certifications

We would greatly appreciate if you could provide us with:

1. **Detailed quotation** including:
   - Unit prices for different order quantities (MOQ, 100 units, 500 units, 1000+ units)
   - Any available bulk discounts
   - Payment terms and conditions

2. **Product specifications** including:
   - Technical datasheets
   - Compliance certificates
   - Quality assurance documentation
   - Product samples (if available)

3. **Logistics information:**
   - Shipping options to Singapore
   - Estimated delivery times
   - Shipping costs for different order sizes
   - Insurance and tracking options

4. **Company information:**
   - Company profile and capabilities
   - Previous similar projects or clients
   - Manufacturing capacity
   - Lead times for different order sizes

5. **Terms and conditions:**
   - Warranty policy
   - Return/refund policy
   - After-sales support

We are looking to establish a long-term partnership with reliable suppliers and would be interested in discussing potential volume discounts for regular orders.

Please feel free to reach out if you need any clarification or additional information. We would appreciate a response by [Date - 5 business days from now] as we are working on a tight timeline.

Thank you for your time and consideration. We look forward to potentially working with you.

Best regards,

[Your Name]
[Your Title]
[Your Company Name]
[Your Email]
[Your Phone Number]

P.S. If you have a product catalog or company brochure, please include it with your response.

---
This email was sent on ${currentDate}`;
}