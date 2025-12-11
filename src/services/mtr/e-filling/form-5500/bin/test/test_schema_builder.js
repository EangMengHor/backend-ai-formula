/**
 * Test file for the new Schema-Driven XML Builder
 * 
 * This demonstrates the optimal architecture:
 * 1. AI provides ONLY key-value pairs (no XML)
 * 2. SchemaXmlBuilder walks the blueprint to generate valid XML
 * 3. FilingPipeline validates against XSD
 * 
 * Run with: node test_schema_builder.js
 */

import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Get directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import the new modules
import { createFilingPipeline } from './lib/filingPipeline.js';
import { createSchemaXmlBuilder } from './lib/schemaXmlBuilder.js';
import { generateSchemaBlueprint } from './lib/schemaBlueprint.js';

// Schema directory
const SCHEMA_DIR = path.join(__dirname, 'schema2024');

/**
 * Example AI-generated key-value data
 * This is what the AI should produce - simple key-value pairs
 * NO XML structure, NO element ordering knowledge required
 */
const sampleAIData = {
    // Plan Year Information
    planYearBeginDate: '2024-01-01',
    planYearEndDate: '2024-12-31',
    
    // Plan Type
    typePlanEntityCd: '2',  // Single-employer plan
    
    // Filing Status
    initialFilingInd: '0',
    amendedInd: '0',
    finalFilingInd: '0',
    
    // Plan Identification
    planName: 'ABC Corporation 401k Retirement Plan',
    planNumber: '001',
    planEffDate: '2020-01-01',
    
    // Business Code
    businessCode: '541110',  // Legal services
    
    // Sponsor Information
    sponsorName: 'ABC Corporation',
    employerEin: '123456789',
    sponsorAddressLine1: '123 Main Street',
    sponsorAddressLine2: 'Suite 100',
    sponsorCity: 'Richmond',
    sponsorState: 'VA',
    sponsorZipCode: '23219',
    sponsorPhoneNum: '8045551234',
    
    // Administrator - Same as sponsor
    adminNameSameAsSponsorInd: '1',
    
    // Participant Counts
    totPartcpBoyCnt: '150',
    totActivePartcpCnt: '125',
    
    // Pension Benefit Codes (can be array or comma-separated)
    pensionBnftCodes: ['2A', '2E', '2F'],
    
    // Funding Arrangement
    fundingTrustInd: '1',
    
    // Benefit Arrangement  
    benefitTrustInd: '1',
    
    // Schedule Indicators
    schHAttachedInd: '1'
};

/**
 * Alternative format: Using dot notation for nested values
 * This is also supported by the builder
 */
const sampleAIDataDotNotation = {
    'PlanYearBeginDate': '2024-01-01',
    'PlanYearEndDate': '2024-12-31',
    'TypePlanEntityCd': '2',
    'PlanName': 'XYZ Company Pension Plan',
    'SponsDfePlanNum': '002',
    
    // Nested using dot notation
    'SponsorDfe.Name': 'XYZ Company Inc',
    'SponsorDfe.EIN': '987654321',
    'SponsorDfe.USMailingAddress.AddressLine1': '456 Corporate Blvd',
    'SponsorDfe.USMailingAddress.City': 'New York',
    'SponsorDfe.USMailingAddress.State': 'NY',
    'SponsorDfe.USMailingAddress.ZipCode': '10001',
    'SponsorDfe.PhoneNum': '2125559876',
    
    // Administrator same as sponsor
    'Administrator.NameSameAsSponsorInd': '1'
};

/**
 * Test 1: Generate Schema Blueprint
 */
async function testSchemaBlueprint() {
    console.log('\n=== Test 1: Generate Schema Blueprint ===\n');
    
    try {
        const blueprint = await generateSchemaBlueprint(SCHEMA_DIR);
        
        console.log('Blueprint generated successfully!');
        console.log('Namespace:', blueprint.namespace);
        console.log('Version:', blueprint.version);
        console.log('Number of type constraints:', Object.keys(blueprint.types).length);
        
        // Show sample type constraints
        console.log('\nSample type constraints:');
        console.log('- EINType:', JSON.stringify(blueprint.types.EINType, null, 2));
        console.log('- CheckboxType:', JSON.stringify(blueprint.types.CheckboxType, null, 2));
        
        // Save blueprint to file for inspection
        const outputPath = path.join(__dirname, 'processingIRSFile', 'test-output', 'schema_blueprint.json');
        fs.mkdirSync(path.dirname(outputPath), { recursive: true });
        fs.writeFileSync(outputPath, JSON.stringify(blueprint, null, 2));
        console.log(`\nBlueprint saved to: ${outputPath}`);
        
        return true;
    } catch (error) {
        console.error('Blueprint generation failed:', error);
        return false;
    }
}

/**
 * Test 2: Build XML using SchemaXmlBuilder
 */
async function testSchemaXmlBuilder() {
    console.log('\n=== Test 2: Schema-Driven XML Builder ===\n');
    
    try {
        const builder = await createSchemaXmlBuilder(SCHEMA_DIR);
        
        console.log('Building XML from AI data...');
        const result = builder.buildFiling(sampleAIData, { formYear: '2024' });
        
        console.log('\nBuild Result:');
        console.log('- Is Valid:', result.isValid);
        console.log('- Errors:', result.errors.length);
        console.log('- Warnings:', result.warnings.length);
        
        if (result.errors.length > 0) {
            console.log('\nErrors:');
            result.errors.forEach(e => console.log(`  - ${e.message}`));
        }
        
        if (result.warnings.length > 0) {
            console.log('\nWarnings:');
            result.warnings.slice(0, 5).forEach(w => console.log(`  - ${w.message}`));
            if (result.warnings.length > 5) {
                console.log(`  ... and ${result.warnings.length - 5} more`);
            }
        }
        
        // Save XML to file
        const outputPath = path.join(__dirname, 'processingIRSFile', 'test-output', 'schema_builder_output.xml');
        fs.writeFileSync(outputPath, result.xml);
        console.log(`\nXML saved to: ${outputPath}`);
        
        // Show first 50 lines of XML
        console.log('\nGenerated XML (first 50 lines):');
        console.log(result.xml.split('\n').slice(0, 50).join('\n'));
        
        return result.isValid;
    } catch (error) {
        console.error('XML building failed:', error);
        return false;
    }
}

/**
 * Test 3: Full Pipeline with Validation
 */
async function testFilingPipeline() {
    console.log('\n=== Test 3: Complete Filing Pipeline ===\n');
    
    try {
        const pipeline = await createFilingPipeline(SCHEMA_DIR);
        
        console.log('Processing AI data through pipeline...');
        const result = await pipeline.process(sampleAIData, {
            formYear: '2024',
            continueOnError: true  // Continue even if there are errors
        });
        
        console.log('\nPipeline Result:');
        console.log('- Success:', result.success);
        console.log('- Errors:', result.errors.length);
        console.log('- Warnings:', result.warnings.length);
        console.log('- AI Corrections:', result.aiCorrections.length);
        
        if (result.errors.length > 0) {
            console.log('\nErrors (for AI to fix):');
            result.errors.forEach(e => console.log(`  - [${e.field || e.path || 'general'}] ${e.message}`));
        }
        
        if (result.aiCorrections.length > 0) {
            console.log('\nAI Corrections:');
            result.aiCorrections.forEach(c => {
                console.log(`  - Field: ${c.field}`);
                console.log(`    Message: ${c.message}`);
                if (c.suggestion) console.log(`    Suggestion: ${c.suggestion}`);
            });
        }
        
        if (result.xml) {
            const outputPath = path.join(__dirname, 'processingIRSFile', 'test-output', 'pipeline_output.xml');
            fs.writeFileSync(outputPath, result.xml);
            console.log(`\nXML saved to: ${outputPath}`);
        }
        
        // Show AI context
        console.log('\n--- AI Context (for prompts) ---');
        const context = pipeline.generateAIContext();
        console.log(context.slice(0, 1000) + '...\n');
        
        return result.success || result.xml !== null;
    } catch (error) {
        console.error('Pipeline processing failed:', error);
        return false;
    }
}

/**
 * Test 4: Dot notation data format
 */
async function testDotNotation() {
    console.log('\n=== Test 4: Dot Notation Data Format ===\n');
    
    try {
        const builder = await createSchemaXmlBuilder(SCHEMA_DIR);
        
        console.log('Building XML from dot-notation data...');
        const result = builder.buildFiling(sampleAIDataDotNotation, { formYear: '2024' });
        
        console.log('Build Result:');
        console.log('- Is Valid:', result.isValid);
        console.log('- Errors:', result.errors.length);
        
        // Save XML
        const outputPath = path.join(__dirname, 'processingIRSFile', 'test-output', 'dot_notation_output.xml');
        fs.writeFileSync(outputPath, result.xml);
        console.log(`XML saved to: ${outputPath}`);
        
        return result.isValid;
    } catch (error) {
        console.error('Test failed:', error);
        return false;
    }
}

/**
 * Test 5: Error handling and AI feedback
 */
async function testErrorHandling() {
    console.log('\n=== Test 5: Error Handling & AI Feedback ===\n');
    
    // Intentionally bad data
    const badData = {
        planYearBeginDate: '2024-12-31',  // End before begin
        planYearEndDate: '2024-01-01',
        typePlanEntityCd: '4',  // DFE but missing DFE type
        planName: 'Test Plan',
        planNumber: '1',  // Invalid - should be 001
        employerEin: '00123456',  // Invalid prefix
        sponsorName: 'Test Corp'
        // Missing Administrator
    };
    
    try {
        const pipeline = await createFilingPipeline(SCHEMA_DIR);
        
        console.log('Processing intentionally bad data...');
        const result = await pipeline.process(badData, { continueOnError: true });
        
        console.log('\nResult:');
        console.log('- Success:', result.success);
        console.log('- Errors:', result.errors.length);
        
        if (result.errors.length > 0) {
            console.log('\nErrors detected (as expected):');
            result.errors.forEach(e => 
                console.log(`  ❌ [${e.field || e.rule || 'general'}] ${e.message}`)
            );
        }
        
        if (result.aiCorrections.length > 0) {
            console.log('\nSuggestions for AI:');
            result.aiCorrections.forEach(c => {
                console.log(`  📝 ${c.field}: ${c.suggestion || c.message}`);
            });
        }
        
        return result.errors.length > 0;  // Expected to have errors
    } catch (error) {
        console.error('Test failed:', error);
        return false;
    }
}

/**
 * Run all tests
 */
async function runAllTests() {
    console.log('╔══════════════════════════════════════════════════════════════╗');
    console.log('║     EFAST2 Form 5500 - Schema-Driven XML Builder Tests       ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    
    const results = {
        schemaBlueprint: await testSchemaBlueprint(),
        schemaXmlBuilder: await testSchemaXmlBuilder(),
        filingPipeline: await testFilingPipeline(),
        dotNotation: await testDotNotation(),
        errorHandling: await testErrorHandling()
    };
    
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                      Test Results Summary                     ║');
    console.log('╠══════════════════════════════════════════════════════════════╣');
    
    for (const [test, passed] of Object.entries(results)) {
        const status = passed ? '✅ PASS' : '❌ FAIL';
        console.log(`║ ${test.padEnd(25)} ${status.padEnd(35)} ║`);
    }
    
    console.log('╚══════════════════════════════════════════════════════════════╝');
    
    const allPassed = Object.values(results).every(r => r);
    console.log(`\nOverall: ${allPassed ? '✅ All tests passed!' : '❌ Some tests failed'}`);
    
    return allPassed;
}

// Run tests
runAllTests().then(success => {
    process.exit(success ? 0 : 1);
}).catch(error => {
    console.error('Test runner failed:', error);
    process.exit(1);
});
