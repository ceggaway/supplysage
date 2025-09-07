import { searchAndCompileSuppliers } from './web-scraping-service';
import type { SearchPayload } from '../components/supplier-search-form';

process.env.GOOGLE_SEARCH_API_KEY = 'AIzaSyDgOtxltVOVzQ0iLJPrX59zvrW7nZ5KWAQ';
process.env.GOOGLE_SEARCH_ENGINE_ID = '8202b07e7b4b14a1c';

async function testSupplierSearch() {
  console.log('🚀 Testing Supplier Search Function\n');
  
  // Test payload - search for fuel injectors
  const testPayload: SearchPayload = {
    goal: 'Source high-quality fuel injectors for marine engines',
    urgency: 'normal',
    products: [
      {
        name: 'Fuel Injectors',
        productCode: '4LHA-STP',
        brand: 'Yanmar',
        regions: ['Singapore', 'Malaysia'],
        certifications: 'ISO 9001',
        remarks: 'Need OEM quality parts'
      }
    ]
  };
  
  console.log('📋 Search Parameters:');
  console.log('─'.repeat(50));
  console.log(`Goal: ${testPayload.goal}`);
  console.log(`Product: ${testPayload.products[0].name}`);
  console.log(`Brand: ${testPayload.products[0].brand || 'Any'}`);
  console.log(`Regions: ${testPayload.products[0].regions?.join(', ') || 'Any'}`);
  console.log(`Certifications: ${testPayload.products[0].certifications || 'None'}`);
  console.log('─'.repeat(50));
  
  try {
    console.log('\n🔍 Searching for suppliers...\n');
    
    const startTime = Date.now();
    const suppliers = await searchAndCompileSuppliers(testPayload);
    const endTime = Date.now();
    
    console.log(`\n✅ Search completed in ${(endTime - startTime) / 1000} seconds`);
    console.log(`Found ${suppliers.length} suppliers:\n`);
    
    if (suppliers.length === 0) {
      console.log('❌ No suppliers found!');
      console.log('\nPossible issues:');
      console.log('1. Check if your API keys are correct');
      console.log('2. Verify your search engine is configured to search the entire web');
      console.log('3. You may have exceeded your daily quota (100 searches/day)');
      console.log('4. Try simpler product names like "pumps" or "valves"');
    } else {
      // Display results in a nice table format
      suppliers.forEach((supplier, index) => {
        console.log(`\n${index + 1}. ${supplier.company}`);
        console.log('─'.repeat(50));
        console.log(`   Website: ${supplier.website || 'N/A'}`);
        console.log(`   Email: ${supplier.email}`);
        console.log(`   Phone: ${supplier.phone || 'N/A'}`);
        console.log(`   LinkedIn: ${supplier.linkedin || 'N/A'}`);
        console.log(`   Offer: ${supplier.offer}`);
        console.log(`   Price: ${supplier.price}`);
        console.log(`   Delivery: ${supplier.delivery}`);
        console.log(`   Advantages: ${supplier.advantage}`);
      });
    }
    
    // Test with different products
    console.log('\n\n' + '='.repeat(50));
    console.log('Testing with different product types...');
    console.log('='.repeat(50));
    
    const otherProducts = [
      { name: 'Hydraulic Pumps', description: 'Industrial hydraulic pumps' },
      { name: 'Marine Engine Parts', description: 'Yanmar marine engine components' },
      { name: 'Stainless Steel Fasteners', description: 'Bulk order of fasteners' }
    ];
    
    for (const product of otherProducts) {
      console.log(`\n🔍 Quick search for: ${product.name}`);
      
      const quickPayload: SearchPayload = {
        goal: product.description,
        urgency: 'normal',
        products: [{ name: product.name }]
      };
      
      const quickResults = await searchAndCompileSuppliers(quickPayload);
      console.log(`   Found ${quickResults.length} suppliers`);
      
      if (quickResults.length > 0) {
        console.log(`   Top result: ${quickResults[0].company} (${quickResults[0].website || 'No website'})`);
      }
    }
    
  } catch (error) {
    console.error('\n❌ Error during search:', error);
    console.log('\nTroubleshooting:');
    console.log('1. Check your internet connection');
    console.log('2. Verify API keys are correct');
    console.log('3. Check if Google Search API is enabled in your Google Cloud Console');
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('Testing complete!');
  console.log('='.repeat(50));
}

// Run the test
testSupplierSearch().catch(console.error);