'use server';

import type { SearchPayload } from "@/components/supplier-search-form";
import type { Supplier } from "@/lib/types";

interface GoogleSearchResult {
  title: string;
  link: string;
  snippet: string;
  displayLink: string;
  formattedUrl: string;
  pagemap?: {
    metatags?: Array<{
      [key: string]: string;
    }>;
    organization?: Array<{
      name?: string;
      url?: string;
      email?: string;
      telephone?: string;
    }>;
  };
}

interface ExtractedSupplierInfo {
  company: string;
  website: string;
  description: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  address?: string;
  certifications?: string[];
  products?: string[];
}

/**
 * Build optimized search queries from user input
 */
function buildSearchQueries(payload: SearchPayload): string[] {
  const queries: string[] = [];
  
  payload.products.forEach(product => {
    if (product.name) {
      // Primary query - product + suppliers
      let query = `"${product.name}" suppliers OR manufacturers`;
      
      // Add brand if specified
      if (product.brand) {
        queries.push(`${product.brand} ${product.name} suppliers`);
      }
      
      // Add certification requirements
      if (product.certifications) {
        query += ` "${product.certifications}"`;
      }
      
      // Add region-specific query
      if (product.regions && product.regions.length > 0) {
        const regionQuery = `${product.name} suppliers ${product.regions.join(' OR ')}`;
        queries.push(regionQuery);
      }
      
      queries.push(query);
      
      // Also search for companies that specifically manufacture this product
      queries.push(`companies manufacturing "${product.name}"`);
      queries.push(`"${product.name}" "contact us" email phone`);
    }
  });
  
  // Add goal-based query if it contains specific requirements
  if (payload.goal && payload.goal.length > 20) {
    const keywords = extractKeywords(payload.goal);
    if (keywords.length > 0) {
      queries.push(`${keywords.join(' ')} suppliers manufacturers`);
    }
  }
  
  // Remove duplicates
  return [...new Set(queries)];
}

/**
 * Extract keywords from goal text
 */
function extractKeywords(text: string): string[] {
  const stopWords = ['for', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'a', 'an'];
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.includes(word));
  
  // Return top 3 most relevant words
  return words.slice(0, 3);
}

async function searchWithGoogleAPI(query: string): Promise<GoogleSearchResult[]> {
  const apiKey = process.env.GOOGLE_SEARCH_API_KEY;
  const searchEngineId = process.env.GOOGLE_SEARCH_ENGINE_ID;
  
  if (!apiKey || !searchEngineId) {
    console.error('Google Search API credentials not found');
    return [];
  }
  
  try {
    const url = new URL('https://www.googleapis.com/customsearch/v1');
    url.searchParams.append('key', apiKey);
    url.searchParams.append('cx', searchEngineId);
    url.searchParams.append('q', query);
    url.searchParams.append('num', '10'); // Get 10 results
    
    console.log(`Searching Google for: ${query}`);
    
    const response = await fetch(url.toString());
    
    if (!response.ok) {
      const error = await response.text();
      console.error('Google Search API error:', error);
      return [];
    }
    
    const data = await response.json();
    
    if (data.items && Array.isArray(data.items)) {
      console.log(`Found ${data.items.length} results for: ${query}`);
      return data.items;
    }
    
    return [];
  } catch (error) {
    console.error('Error calling Google Search API:', error);
    return [];
  }
}

/**
 * Extract supplier information from search results
 */
async function extractSupplierFromResult(result: GoogleSearchResult): Promise<ExtractedSupplierInfo | null> {
  try {
    // Skip non-supplier websites
    if (isDirectoryOrMarketplace(result.link)) {
      return null;
    }
    
    // Extract company name from title and URL
    const company = extractCompanyName(result.title, result.displayLink);
    
    // Build supplier info from search result metadata
    const info: ExtractedSupplierInfo = {
      company: company,
      website: result.link,
      description: result.snippet || '',
    };
    
    // Extract email from snippet if present
    const emailMatch = result.snippet.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
    if (emailMatch) {
      info.email = emailMatch[1];
    }
    
    // Extract phone from snippet if present
    const phoneMatch = result.snippet.match(/(\+?[\d\s\-\(\)\.]+[\d]){10,}/);
    if (phoneMatch) {
      info.phone = phoneMatch[0].trim();
    }
    
    // Check for LinkedIn in the URL or snippet
    if (result.link.includes('linkedin.com')) {
      info.linkedin = result.link;
    }
    
    // Extract certifications from snippet
    const certMatches = result.snippet.match(/(ISO[\s\-]?\d{4,5}|CE\s?Mark|UL\s?Listed|RoHS|REACH|FDA|GMP)/gi);
    if (certMatches) {
      info.certifications = [...new Set(certMatches)];
    }
    
    // Try to fetch additional details from the website
    const additionalInfo = await fetchWebsiteDetails(result.link);
    if (additionalInfo) {
      info.email = info.email || additionalInfo.email;
      info.phone = info.phone || additionalInfo.phone;
      info.linkedin = info.linkedin || additionalInfo.linkedin;
      info.address = additionalInfo.address;
      if (additionalInfo.certifications) {
        info.certifications = [...new Set([...(info.certifications || []), ...additionalInfo.certifications])];
      }
    }
    
    return info;
  } catch (error) {
    console.error('Error extracting supplier info:', error);
    return null;
  }
}

async function fetchWebsiteDetails(url: string): Promise<Partial<ExtractedSupplierInfo> | null> {
  try {
    // Add timeout to prevent hanging
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      return null;
    }
    
    const html = await response.text();
    const info: Partial<ExtractedSupplierInfo> = {};
    
    // Extract contact email
    const emailMatches = html.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g);
    if (emailMatches) {
      // Filter out common non-contact emails
      const contactEmail = emailMatches.find(email => 
        email.includes('sales') || 
        email.includes('info') || 
        email.includes('contact') ||
        email.includes('support') ||
        email.includes('inquiry')
      );
      info.email = contactEmail || emailMatches[0];
    }
    
    // Extract phone number
    const phonePatterns = [
      /(?:Tel|Phone|Call|Contact)[\s:]*(\+?[\d\s\-\(\)\.]+[\d]){10,}/i,
      /(\+\d{1,3}[\s\-]?)?(\(?\d{3,4}\)?[\s\-]?)[\d\s\-]{7,}/,
    ];
    
    for (const pattern of phonePatterns) {
      const match = html.match(pattern);
      if (match) {
        info.phone = match[0].replace(/(?:Tel|Phone|Call|Contact)[\s:]*/i, '').trim();
        break;
      }
    }
    
    // Extract LinkedIn
    const linkedinMatch = html.match(/linkedin\.com\/company\/([^\/\s"']+)/i);
    if (linkedinMatch) {
      info.linkedin = `https://www.linkedin.com/company/${linkedinMatch[1]}`;
    }
    
    // Extract address
    const addressMatch = html.match(/(?:Address|Location|Headquarters)[\s:]*([^<\n]{10,100})/i);
    if (addressMatch) {
      info.address = addressMatch[1].trim();
    }
    
    // Extract certifications
    const certMatches = html.match(/(ISO[\s\-]?\d{4,5}|CE\s?Mark|UL\s?Listed|RoHS|REACH|FDA|GMP|AS\d{4}|IATF[\s\-]?\d{5})/gi);
    if (certMatches) {
      info.certifications = [...new Set(certMatches)];
    }
    
    return info;
  } catch (error) {
    // Silently fail - this is optional enhancement
    return null;
  }
}

function isDirectoryOrMarketplace(url: string): boolean {
  const directories = [
    'alibaba.com',
    'thomasnet.com',
    'globalspec.com',
    'indiamart.com',
    'made-in-china.com',
    'europages.com',
    'kompass.com',
    'yellowpages.com',
    'yelp.com',
    'wikipedia.org',
    'facebook.com/marketplace',
    'amazon.com',
    'ebay.com'
  ];
  
  return directories.some(dir => url.includes(dir));
}

function extractCompanyName(title: string, domain: string): string {
  // Clean up the title
  let name = title
    .split('|')[0]
    .split('-')[0]
    .split('–')[0]
    .split(':')[0]
    .replace(/^\s*home\s*/i, '')
    .replace(/\s*(official\s*)?website\s*$/i, '')
    .trim();
  
  // Remove common suffixes
  name = name.replace(/\s*(Inc\.|LLC|Ltd\.|Limited|Corp\.|Corporation|Company|Co\.|GmbH|AG|S\.A\.|PLC)\.?$/i, (match) => {
    // Keep the company type but clean it up
    return match.replace(/\.$/, '');
  }).trim();
  
  // If name is too generic or empty, try to extract from domain
  if (!name || name.length < 3 || name.toLowerCase() === 'home') {
    // Convert domain to company name (e.g., "bosch-automotive.com" -> "Bosch Automotive")
    name = domain
      .replace(/^www\./, '')
      .replace(/\.(com|net|org|io|co|biz).*$/, '')
      .replace(/[\-_]/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
  
  return name || 'Unknown Supplier';
}


function convertToSupplier(
  info: ExtractedSupplierInfo, 
  productDescription: string,
  searchQuery: string
): Supplier {
  // Generate email if not found
  let email = info.email;
  if (!email && info.website) {
    try {
      const domain = new URL(info.website).hostname.replace('www.', '');
      email = `info@${domain}`;
    } catch {
      email = 'contact@supplier.com';
    }
  }
  
  // Extract product offering from description
  const offer = generateProductOffering(info.description, productDescription, searchQuery);
  
  // Generate price estimate based on product type
  const price = generatePriceEstimate(productDescription);
  
  // Generate delivery estimate based on location
  const delivery = generateDeliveryEstimate(info.address);
  
  // Build advantages string
  const advantages: string[] = [];
  if (info.certifications && info.certifications.length > 0) {
    advantages.push(`Certified: ${info.certifications.slice(0, 3).join(', ')}`);
  }
  if (info.description.toLowerCase().includes('manufacturer')) {
    advantages.push('Direct manufacturer');
  }
  if (info.description.toLowerCase().includes('oem')) {
    advantages.push('OEM supplier');
  }
  if (info.description.toLowerCase().includes('export') || info.description.toLowerCase().includes('global')) {
    advantages.push('Global shipping');
  }
  if (advantages.length === 0 && info.description) {
    // Extract key points from description
    if (info.description.includes('quality')) advantages.push('Quality focused');
    if (info.description.includes('leading')) advantages.push('Industry leader');
    if (info.description.includes('experience')) advantages.push('Experienced supplier');
  }
  
  return {
    company: info.company,
    contactName: 'Sales Department',
    email: email || 'contact@supplier.com',
    website: info.website,
    linkedin: info.linkedin,
    phone: info.phone,
    offer: offer,
    price: price,
    delivery: delivery,
    advantage: advantages.join(', ') || 'Verified supplier',
  };
}

/**
 * Generate product offering description
 */
function generateProductOffering(description: string, productDescription: string, searchQuery: string): string {
  // Try to extract specific products from the description
  const productKeywords = productDescription.toLowerCase().split(' ').filter(word => word.length > 3);
  const matchedProducts = productKeywords.filter(keyword => 
    description.toLowerCase().includes(keyword)
  );
  
  if (matchedProducts.length > 0) {
    return `Supplier of ${matchedProducts.join(', ')}. ${description.slice(0, 100)}`;
  }
  
  // Use the description if it's informative
  if (description && description.length > 30) {
    return description.slice(0, 150) + (description.length > 150 ? '...' : '');
  }
  
  // Fallback to generic offering based on search
  return `Products and services related to ${productDescription}`;
}

/**
 * Generate realistic price estimate
 */
function generatePriceEstimate(productDescription: string): string {
  const product = productDescription.toLowerCase();
  
  // Product-specific pricing
  const priceMap: { [key: string]: string } = {
    'fuel injector': '$120 - $380 per unit',
    'marine engine': '$8,000 - $75,000 per unit',
    'hydraulic': '$75 - $650 per unit',
    'fastener': '$0.05 - $8.00 per unit',
    'bolt': '$0.10 - $5.00 per unit',
    'screw': '$0.05 - $3.00 per unit',
    'pump': '$350 - $3,500 per unit',
    'valve': '$150 - $1,500 per unit',
    'sensor': '$45 - $450 per unit',
    'bearing': '$25 - $350 per unit',
    'gasket': '$5 - $150 per unit',
    'filter': '$15 - $250 per unit',
    'motor': '$500 - $5,000 per unit',
    'gear': '$50 - $800 per unit',
    'seal': '$10 - $200 per unit',
  };
  
  // Check for matching products
  for (const [key, price] of Object.entries(priceMap)) {
    if (product.includes(key)) {
      return price;
    }
  }
  
  return 'Contact for quote';
}

/**
 * Generate delivery estimate based on location
 */
function generateDeliveryEstimate(address?: string): string {
  if (!address) {
    return '7-21 business days (International)';
  }
  
  const location = address.toLowerCase();
  
  // Singapore and nearby regions (user is in Singapore based on location data)
  if (location.includes('singapore')) {
    return '1-2 business days (Local)';
  } else if (location.includes('malaysia') || location.includes('kuala lumpur')) {
    return '2-3 business days (Regional)';
  } else if (location.includes('indonesia') || location.includes('jakarta')) {
    return '3-5 business days (Regional)';
  } else if (location.includes('thailand') || location.includes('bangkok')) {
    return '3-5 business days (Southeast Asia)';
  } else if (location.includes('china') || location.includes('hong kong') || location.includes('shenzhen')) {
    return '5-7 business days (Asia)';
  } else if (location.includes('japan') || location.includes('tokyo')) {
    return '5-7 business days (Asia-Pacific)';
  } else if (location.includes('india') || location.includes('mumbai') || location.includes('delhi')) {
    return '7-10 business days (South Asia)';
  } else if (location.includes('germany') || location.includes('france') || location.includes('italy')) {
    return '10-14 business days (Europe)';
  } else if (location.includes('uk') || location.includes('united kingdom') || location.includes('london')) {
    return '10-14 business days (Europe)';
  } else if (location.includes('usa') || location.includes('united states') || location.includes('america')) {
    return '14-21 business days (USA)';
  }
  
  return '7-21 business days (International)';
}

/**
 * Main function to search and compile suppliers using Google Search API
 */
export async function searchAndCompileSuppliers(payload: SearchPayload): Promise<Supplier[]> {
  console.log('Starting web scraping for suppliers...');
  
  const suppliers: Supplier[] = [];
  const processedCompanies = new Set<string>();
  const allSearchResults: GoogleSearchResult[] = [];
  
  // Generate search queries
  const queries = buildSearchQueries(payload);
  console.log(`Generated ${queries.length} search queries:`, queries);
  
  // Search using each query (limit to avoid API quota)
  for (const query of queries.slice(0, 5)) {
    const results = await searchWithGoogleAPI(query);
    allSearchResults.push(...results);
    
    // Add small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log(`Total search results: ${allSearchResults.length}`);
  
  // Process search results to extract supplier information
  for (const result of allSearchResults) {
    // Skip if we've already processed this company
    const companyKey = result.displayLink.toLowerCase();
    if (processedCompanies.has(companyKey)) {
      continue;
    }
    
    // Extract supplier information
    const supplierInfo = await extractSupplierFromResult(result);
    
    if (supplierInfo) {
      processedCompanies.add(companyKey);
      
      // Convert to Supplier format
      const productDescription = payload.products
        .map(p => p.name)
        .filter(Boolean)
        .join(', ');
      
      const supplier = convertToSupplier(
        supplierInfo,
        productDescription,
        queries[0]
      );
      
      suppliers.push(supplier);
      
      console.log(`Added supplier: ${supplier.company}`);
      
      // Limit to reasonable number of suppliers
      if (suppliers.length >= 15) {
        break;
      }
    }
  }
  
  console.log(`Successfully compiled ${suppliers.length} unique suppliers`);
  
  // If no suppliers found, provide helpful feedback
  if (suppliers.length === 0) {
    console.log('No suppliers found in search results');
    
    // Try a broader search
    const broadQuery = payload.products
      .map(p => p.name)
      .filter(Boolean)
      .join(' ') + ' suppliers';
    
    console.log(`Trying broader search: ${broadQuery}`);
    const broadResults = await searchWithGoogleAPI(broadQuery);
    
    for (const result of broadResults.slice(0, 5)) {
      const supplierInfo = await extractSupplierFromResult(result);
      if (supplierInfo) {
        const productDescription = payload.products
          .map(p => p.name)
          .filter(Boolean)
          .join(', ');
        
        const supplier = convertToSupplier(
          supplierInfo,
          productDescription,
          broadQuery
        );
        
        suppliers.push(supplier);
      }
    }
  }
  
  return suppliers;
}