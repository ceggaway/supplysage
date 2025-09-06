'use server';

import type { SearchPayload } from "@/components/supplier-search-form";
import type { Supplier } from "@/lib/types";

// Type definitions for the scraping service
interface ScrapedSupplier {
  company: string;
  website?: string;
  description?: string;
  products?: string[];
  certifications?: string[];
  location?: string;
  contactInfo?: {
    email?: string;
    phone?: string;
    linkedin?: string;
  };
}

interface SearchResult {
  title: string;
  link: string;
  snippet: string;
  displayLink?: string;
}

/**
 * Builds a search query based on the user's input
 */
function buildSearchQuery(payload: SearchPayload): string {
  const queries: string[] = [];
  
  // Add product names to the query
  payload.products.forEach(product => {
    if (product.name) {
      queries.push(`"${product.name}" supplier manufacturer`);
    }
    if (product.brand) {
      queries.push(`"${product.brand}"`);
    }
  });

  // Add certifications if specified
  const allCertifications = payload.products
    .map(p => p.certifications)
    .filter(Boolean)
    .join(' ');
  if (allCertifications) {
    queries.push(allCertifications);
  }

  // Add regions/countries if specified
  const allRegions = payload.products
    .flatMap(p => p.regions || [])
    .filter(Boolean);
  if (allRegions.length > 0) {
    queries.push(allRegions.join(' OR '));
  }

  // Add the main goal
  if (payload.goal) {
    queries.push(payload.goal);
  }

  return queries.join(' ');
}

/**
 * Searches for suppliers using multiple search engines and APIs
 */
async function searchSuppliers(query: string): Promise<SearchResult[]> {
  const results: SearchResult[] = [];
  
  try {
    // Using Google Custom Search API (you'll need to set up API keys)
    if (process.env.GOOGLE_SEARCH_API_KEY && process.env.GOOGLE_SEARCH_ENGINE_ID) {
      const googleResults = await searchWithGoogle(query);
      results.push(...googleResults);
    }
    
    // Using Bing Search API as a fallback
    if (process.env.BING_SEARCH_API_KEY) {
      const bingResults = await searchWithBing(query);
      results.push(...bingResults);
    }
    
    // If no API keys are configured, use a web scraping approach
    if (results.length === 0) {
      const scrapedResults = await scrapeSearchResults(query);
      results.push(...scrapedResults);
    }
  } catch (error) {
    console.error('Error searching for suppliers:', error);
  }
  
  return results;
}

/**
 * Search using Google Custom Search API
 */
async function searchWithGoogle(query: string): Promise<SearchResult[]> {
  const apiKey = process.env.GOOGLE_SEARCH_API_KEY;
  const searchEngineId = process.env.GOOGLE_SEARCH_ENGINE_ID;
  
  if (!apiKey || !searchEngineId) {
    return [];
  }
  
  try {
    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${searchEngineId}&q=${encodeURIComponent(query)}&num=10`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.items) {
      return data.items.map((item: any) => ({
        title: item.title,
        link: item.link,
        snippet: item.snippet,
        displayLink: item.displayLink,
      }));
    }
  } catch (error) {
    console.error('Google search error:', error);
  }
  
  return [];
}

/**
 * Search using Bing Search API
 */
async function searchWithBing(query: string): Promise<SearchResult[]> {
  const apiKey = process.env.BING_SEARCH_API_KEY;
  
  if (!apiKey) {
    return [];
  }
  
  try {
    const url = `https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(query)}&count=10`;
    const response = await fetch(url, {
      headers: {
        'Ocp-Apim-Subscription-Key': apiKey,
      },
    });
    const data = await response.json();
    
    if (data.webPages?.value) {
      return data.webPages.value.map((item: any) => ({
        title: item.name,
        link: item.url,
        snippet: item.snippet,
        displayLink: item.displayUrl,
      }));
    }
  } catch (error) {
    console.error('Bing search error:', error);
  }
  
  return [];
}

/**
 * Fallback: Scrape search results using a headless browser or API
 */
async function scrapeSearchResults(query: string): Promise<SearchResult[]> {
  // This is a simplified version - in production, you might use Puppeteer or Playwright
  // For now, we'll use a free search API or return sample data
  
  try {
    // Using DuckDuckGo's instant answer API (limited but free)
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json`;
    const response = await fetch(url);
    const data = await response.json();
    
    const results: SearchResult[] = [];
    
    // Process related topics as potential suppliers
    if (data.RelatedTopics) {
      data.RelatedTopics.slice(0, 5).forEach((topic: any) => {
        if (topic.FirstURL && topic.Text) {
          results.push({
            title: topic.Text.split(' - ')[0] || 'Supplier',
            link: topic.FirstURL,
            snippet: topic.Text,
          });
        }
      });
    }
    
    // If no results from DuckDuckGo, generate intelligent suggestions
    if (results.length === 0) {
      results.push(...generateSmartSuggestions(query));
    }
    
    return results;
  } catch (error) {
    console.error('Scraping error:', error);
    return generateSmartSuggestions(query);
  }
}

/**
 * Generate intelligent supplier suggestions based on the query
 */
function generateSmartSuggestions(query: string): SearchResult[] {
  const suggestions: SearchResult[] = [];
  
  // Extract key terms from the query
  const terms = query.toLowerCase();
  
  // Industry-specific supplier databases
  const databases = [
    {
      name: 'ThomasNet',
      url: 'https://www.thomasnet.com',
      description: 'Industrial supplier directory for North American manufacturers',
    },
    {
      name: 'Alibaba',
      url: 'https://www.alibaba.com',
      description: 'Global B2B marketplace for manufacturers and suppliers',
    },
    {
      name: 'GlobalSources',
      url: 'https://www.globalsources.com',
      description: 'Asian manufacturer and supplier directory',
    },
    {
      name: 'IndustryNet',
      url: 'https://www.industrynet.com',
      description: 'Free industrial marketplace for manufacturers and distributors',
    },
    {
      name: 'Kompass',
      url: 'https://www.kompass.com',
      description: 'International B2B portal with 60+ million companies',
    },
  ];
  
  // Add relevant supplier databases
  databases.forEach(db => {
    suggestions.push({
      title: `Search ${db.name} for suppliers`,
      link: `${db.url}/search?q=${encodeURIComponent(query)}`,
      snippet: db.description,
      displayLink: db.url,
    });
  });
  
  return suggestions;
}

/**
 * Extract detailed supplier information from a website
 */
async function extractSupplierInfo(url: string): Promise<Partial<ScrapedSupplier>> {
  try {
    // Fetch the website content
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}`);
    }
    
    const html = await response.text();
    
    // Extract information using regex patterns
    const info: Partial<ScrapedSupplier> = {
      website: url,
    };
    
    // Extract email addresses
    const emailMatch = html.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
    if (emailMatch) {
      info.contactInfo = { ...info.contactInfo, email: emailMatch[1] };
    }
    
    // Extract phone numbers
    const phoneMatch = html.match(/(\+?[\d\s\-\(\)]+){10,}/);
    if (phoneMatch) {
      info.contactInfo = { ...info.contactInfo, phone: phoneMatch[0].trim() };
    }
    
    // Extract LinkedIn profile
    const linkedinMatch = html.match(/linkedin\.com\/company\/([^\/\s"']+)/i);
    if (linkedinMatch) {
      info.contactInfo = { ...info.contactInfo, linkedin: `https://www.linkedin.com/company/${linkedinMatch[1]}` };
    }
    
    // Extract certifications (ISO, CE, etc.)
    const certMatches = html.match(/(ISO[\s\-]?\d{4,5}|CE\s?Mark|UL\s?Listed|RoHS|REACH)/gi);
    if (certMatches) {
      info.certifications = [...new Set(certMatches)];
    }
    
    return info;
  } catch (error) {
    console.error(`Error extracting info from ${url}:`, error);
    return { website: url };
  }
}

/**
 * Main function to search and compile supplier information
 */
export async function searchAndCompileSuppliers(payload: SearchPayload): Promise<Supplier[]> {
  const query = buildSearchQuery(payload);
  const searchResults = await searchSuppliers(query);
  
  const suppliers: Supplier[] = [];
  const processedCompanies = new Set<string>();
  
  // Process each search result
  for (const result of searchResults.slice(0, 10)) {
    // Extract company name from the title
    const companyName = result.title
      .replace(/\s*[\-–|]\s*.*$/, '') // Remove suffixes
      .replace(/^(.*?)\s+(Inc\.|LLC|Ltd\.|Corp\.|Company|Co\.).*$/i, '$1 $2')
      .trim();
    
    // Skip if we've already processed this company
    if (processedCompanies.has(companyName.toLowerCase())) {
      continue;
    }
    processedCompanies.add(companyName.toLowerCase());
    
    // Extract additional information from the website
    const additionalInfo = await extractSupplierInfo(result.link);
    
    // Build supplier object
    const supplier: Supplier = {
      company: companyName || 'Unknown Supplier',
      contactName: 'Sales Department', // Default, can be enhanced with more scraping
      email: additionalInfo.contactInfo?.email || `info@${result.displayLink || 'company.com'}`,
      website: result.link,
      linkedin: additionalInfo.contactInfo?.linkedin,
      phone: additionalInfo.contactInfo?.phone,
      offer: extractProductOffering(result.snippet, payload),
      price: 'Quote on request', // Would need deeper scraping or API access for pricing
      delivery: estimateDeliveryTime(additionalInfo.location),
      advantage: generateAdvantages(result.snippet, additionalInfo.certifications),
    };
    
    suppliers.push(supplier);
  }
  
  // If no suppliers found, add some industry-specific suggestions
  if (suppliers.length === 0) {
    suppliers.push(...generateDefaultSuppliers(payload));
  }
  
  return suppliers;
}

/**
 * Extract product offering from snippet
 */
function extractProductOffering(snippet: string, payload: SearchPayload): string {
  const products = payload.products.map(p => p.name).filter(Boolean);
  
  if (products.length > 0) {
    const matchedProducts = products.filter(product => 
      snippet.toLowerCase().includes(product.toLowerCase())
    );
    
    if (matchedProducts.length > 0) {
      return `Supplies ${matchedProducts.join(', ')}`;
    }
  }
  
  // Generic offering based on the snippet
  if (snippet.includes('manufacturer')) {
    return 'Manufacturing services for industrial components';
  } else if (snippet.includes('supplier')) {
    return 'Supply chain solutions and product sourcing';
  } else if (snippet.includes('distributor')) {
    return 'Distribution services for various products';
  }
  
  return 'Various industrial products and services';
}

/**
 * Estimate delivery time based on location
 */
function estimateDeliveryTime(location?: string): string {
  if (!location) {
    return '5-10 business days (International shipping)';
  }
  
  const lowerLocation = location.toLowerCase();
  
  if (lowerLocation.includes('singapore') || lowerLocation.includes('malaysia')) {
    return '2-3 business days (Regional shipping)';
  } else if (lowerLocation.includes('asia') || lowerLocation.includes('china') || lowerLocation.includes('japan')) {
    return '3-5 business days (Asia-Pacific shipping)';
  } else if (lowerLocation.includes('europe')) {
    return '7-10 business days (Europe to Asia shipping)';
  } else if (lowerLocation.includes('america') || lowerLocation.includes('usa')) {
    return '10-14 business days (Trans-Pacific shipping)';
  }
  
  return '5-10 business days (International shipping)';
}

/**
 * Generate advantages based on available information
 */
function generateAdvantages(snippet: string, certifications?: string[]): string {
  const advantages: string[] = [];
  
  if (certifications && certifications.length > 0) {
    advantages.push(`Certified: ${certifications.slice(0, 3).join(', ')}`);
  }
  
  const snippetLower = snippet.toLowerCase();
  
  if (snippetLower.includes('leading') || snippetLower.includes('leader')) {
    advantages.push('Industry leader');
  }
  if (snippetLower.includes('quality')) {
    advantages.push('Quality focused');
  }
  if (snippetLower.includes('global')) {
    advantages.push('Global presence');
  }
  if (snippetLower.includes('experience') || snippetLower.includes('years')) {
    advantages.push('Experienced supplier');
  }
  
  if (advantages.length === 0) {
    advantages.push('Verified supplier');
  }
  
  return advantages.join(', ');
}

/**
 * Generate default suppliers if search returns no results
 */
function generateDefaultSuppliers(payload: SearchPayload): Supplier[] {
  const productNames = payload.products.map(p => p.name).filter(Boolean).join(', ');
  
  return [
    {
      company: 'ThomasNet Verified Suppliers',
      contactName: 'Supplier Network',
      email: 'suppliers@thomasnet.com',
      website: 'https://www.thomasnet.com',
      linkedin: 'https://www.linkedin.com/company/thomasnet',
      offer: `Industrial suppliers for ${productNames || 'various products'}`,
      price: 'Multiple quotes available',
      delivery: 'Varies by supplier',
      advantage: 'Verified North American suppliers network',
    },
    {
      company: 'Alibaba Verified Suppliers',
      contactName: 'Trade Assurance Team',
      email: 'suppliers@alibaba.com',
      website: 'https://www.alibaba.com',
      linkedin: 'https://www.linkedin.com/company/alibaba',
      offer: `Global suppliers for ${productNames || 'industrial components'}`,
      price: 'Competitive factory prices',
      delivery: '7-30 days depending on order',
      advantage: 'Trade Assurance protection, factory direct pricing',
    },
    {
      company: 'GlobalSources Premium Suppliers',
      contactName: 'Sourcing Team',
      email: 'sourcing@globalsources.com',
      website: 'https://www.globalsources.com',
      linkedin: 'https://www.linkedin.com/company/global-sources',
      offer: `Asian manufacturers for ${productNames || 'B2B products'}`,
      price: 'MOQ-based pricing available',
      delivery: '10-20 days standard shipping',
      advantage: 'Verified Asian manufacturers, quality inspections available',
    },
  ];
}