/**
 * Form 5500 Schema-Driven XML Builder Test
 * 
 * Tests the new robust Form 5500 XML generation system:
 * 1. Parse XSD schemas into JSON blueprint
 * 2. Build XML from AI values using deterministic walker
 * 3. Verify output structure
 */

import { parseForm5500Schema } from './lib/Form5500SchemaParser.js';
import { createForm5500XmlBuilder } from './lib/Form5500XmlBuilder.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SCHEMA_DIR = path.join(__dirname, 'schema2024');
const OUTPUT_DIR = path.join(__dirname, 'test-output');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

/**
 * Test 1: Parse XSD schemas and generate blueprint
 */
async function testSchemaParser() {
    console.log('\n========================================');
    console.log('TEST 1: Schema Parser');
    console.log('========================================\n');
    
    try {
        const blueprint = await parseForm5500Schema(SCHEMA_DIR);
        
        console.log('✅ Schema parsed successfully');
        console.log('   Namespace:', blueprint.namespace);
        console.log('   Version:', blueprint.version);
        console.log('   Types:', Object.keys(blueprint.types).length);
        console.log('   Filing structure:', blueprint.Filing?._name);
        
        // Save blueprint for inspection
        const blueprintPath = path.join(OUTPUT_DIR, 'form5500_blueprint.json');
        fs.writeFileSync(blueprintPath, JSON.stringify(blueprint, null, 2));
        console.log('   Blueprint saved to:', blueprintPath);
        
        return blueprint;
    } catch (error) {
        console.error('❌ Schema parsing failed:', error.message);
        throw error;
    }
}

/**
 * Test 2: Build XML from sample AI values
 */
async function testXmlBuilder() {
    console.log('\n========================================');
    console.log('TEST 2: XML Builder');
    console.log('========================================\n');
    
    // Sample AI values (flat key-value pairs - AI only provides these)
    const aiValues = {
        // Plan Year
        planYearBeginDate: '2024-01-01',
        planYearEndDate: '2024-12-31',
        
        // Plan Type (1=Single employer, 2=Multiple employer, 3=Multiemployer, 4=DFE)
        typePlanEntityCd: '1',
        
        // Filing indicators
        initialFilingInd: '0',
        amendedInd: '0',
        finalFilingInd: '0',
        
        // Plan identification
        planName: 'ABC Corporation 401(k) Retirement Plan',
        planNumber: '001',
        planEffDate: '2020-01-01',
        
        // Sponsor information
        sponsorName: 'ABC Corporation',
        employerEin: '123456789',
        sponsorPhoneNum: '8045551234',
        
        // Sponsor Address (US)
        sponsorAddressLine1: '100 Main Street',
        sponsorAddressLine2: 'Suite 500',
        sponsorCity: 'Richmond',
        sponsorState: 'VA',
        sponsorZipCode: '23219',
        
        // Administrator (same as sponsor)
        adminNameSameAsSponsorInd: '1',
        
        // Business code
        businessCode: '541330',
        
        // Participant counts
        totPartcpBoyCnt: '150',
        totActivePartcpCnt: '125',
        rtdSepPartcpRcvgCnt: '25',
        
        // Pension benefit codes (401k plan)
        pensionBnftCodes: ['2E', '2F', '2G'],
        
        // Funding arrangement
        FundingArrangement: {
            TrustInd: '1',
            InsuranceInd: '0',
            CdSection412Ind: '0',
            GeneralAssetInd: '0'
        },
        
        // Benefit arrangement
        BenefitArrangement: {
            TrustInd: '1',
            InsuranceInd: '0',
            CdSection412Ind: '0',
            GeneralAssetInd: '0'
        },
        
        // Schedule indicators
        schHAttachedInd: '1',
        schRAttachedInd: '1'
    };
    
    try {
        // Create builder
        const builder = await createForm5500XmlBuilder(SCHEMA_DIR);
        
        // Build XML
        const result = builder.build(aiValues);
        
        console.log('✅ XML built successfully');
        console.log('   Valid:', result.isValid);
        console.log('   Errors:', result.errors.length);
        console.log('   Warnings:', result.warnings.length);
        
        if (result.errors.length > 0) {
            console.log('\n   Errors:');
            for (const err of result.errors) {
                console.log(`     - [${err.type}] ${err.field}: ${err.message}`);
            }
        }
        
        if (result.warnings.length > 0) {
            console.log('\n   Warnings:');
            for (const warn of result.warnings.slice(0, 5)) {
                console.log(`     - [${warn.type}] ${warn.field}: ${warn.message}`);
            }
            if (result.warnings.length > 5) {
                console.log(`     ... and ${result.warnings.length - 5} more`);
            }
        }
        
        // Save XML for inspection
        const xmlPath = path.join(OUTPUT_DIR, 'form5500_test.xml');
        fs.writeFileSync(xmlPath, result.xml);
        console.log('\n   XML saved to:', xmlPath);
        
        // Print first 50 lines
        console.log('\n   Preview (first 50 lines):');
        console.log('   -----------------------------------');
        const lines = result.xml.split('\n').slice(0, 50);
        for (const line of lines) {
            console.log('   ' + line);
        }
        console.log('   ...');
        
        return result;
    } catch (error) {
        console.error('❌ XML building failed:', error.message);
        console.error(error.stack);
        throw error;
    }
}

/**
 * Test 3: Validate generated XML structure
 */
async function testXmlStructure() {
    console.log('\n========================================');
    console.log('TEST 3: XML Structure Validation');
    console.log('========================================\n');
    
    try {
        const xmlPath = path.join(OUTPUT_DIR, 'form5500_test.xml');
        const xml = fs.readFileSync(xmlPath, 'utf-8');
        
        // Check required elements
        const requiredElements = [
            '<efast:Filing',
            '<efast:FilingHeader>',
            '<efast:FilingId>',
            '<efast:Timestamp>',
            '<efast:EIN>',
            '<efast:PN>',
            '<efast:PlanYearBeginDate>',
            '<efast:PlanYearEndDate>',
            '<efast:FormYear>',
            '<efast:FormVersion>',
            '<efast:FilingData>',
            '<efast:Form5500>',
            '<efast:PlanName>',
            '<efast:SponsDfePlanNum>',
            '<efast:SponsorDfe>',
            '<efast:Administrator>'
        ];
        
        let allFound = true;
        for (const elem of requiredElements) {
            if (xml.includes(elem)) {
                console.log(`   ✅ Found: ${elem}`);
            } else {
                console.log(`   ❌ Missing: ${elem}`);
                allFound = false;
            }
        }
        
        // Check choice handling (should only have US OR Foreign address, not both)
        const hasUSMailing = xml.includes('<efast:USMailingAddress>');
        const hasForeignMailing = xml.includes('<efast:ForeignMailingAddress>');
        
        if (hasUSMailing && hasForeignMailing) {
            console.log('   ❌ ERROR: Both US and Foreign mailing addresses present (choice violation)');
            allFound = false;
        } else if (hasUSMailing) {
            console.log('   ✅ Choice: US Mailing Address (correct)');
        } else if (hasForeignMailing) {
            console.log('   ✅ Choice: Foreign Mailing Address (correct)');
        }
        
        // Check Administrator choice
        const hasSameAsSponsor = xml.includes('<efast:NameSameAsSponsorInd>');
        const hasAdminName = xml.includes('<efast:Administrator>') && xml.includes('<efast:Name>');
        
        if (hasSameAsSponsor) {
            console.log('   ✅ Administrator: Same as Sponsor');
        } else if (hasAdminName) {
            console.log('   ✅ Administrator: Separate name provided');
        }
        
        console.log('\n   Overall:', allFound ? '✅ All checks passed' : '❌ Some checks failed');
        
        return allFound;
    } catch (error) {
        console.error('❌ Structure validation failed:', error.message);
        throw error;
    }
}

/**
 * Test 4: Test with dot notation input
 */
async function testDotNotation() {
    console.log('\n========================================');
    console.log('TEST 4: Dot Notation Input');
    console.log('========================================\n');
    
    // Test AI values using dot notation (as AI might provide)
    const aiValues = {
        'planYearBeginDate': '2024-01-01',
        'planYearEndDate': '2024-12-31',
        'planName': 'XYZ Corp Pension Plan',
        'planNumber': '002',
        'SponsorDfe.Name': 'XYZ Corporation',
        'SponsorDfe.EIN': '987654321',
        'SponsorDfe.USMailingAddress.AddressLine1': '500 Corporate Drive',
        'SponsorDfe.USMailingAddress.City': 'New York',
        'SponsorDfe.USMailingAddress.State': 'NY',
        'SponsorDfe.USMailingAddress.ZipCode': '10001',
        'Administrator.NameSameAsSponsorInd': '1',
        'typePlanEntityCd': '2',
        'businessCode': '523110'
    };
    
    try {
        const builder = await createForm5500XmlBuilder(SCHEMA_DIR);
        const result = builder.build(aiValues);
        
        console.log('✅ Dot notation values processed');
        console.log('   Valid:', result.isValid);
        console.log('   Errors:', result.errors.length);
        
        // Check that SponsorDfe was properly expanded
        if (result.xml.includes('<efast:SponsorDfe>') && 
            result.xml.includes('XYZ Corporation') &&
            result.xml.includes('987654321')) {
            console.log('   ✅ SponsorDfe correctly expanded from dot notation');
        } else {
            console.log('   ❌ SponsorDfe not correctly expanded');
        }
        
        // Save for inspection
        const xmlPath = path.join(OUTPUT_DIR, 'form5500_dotnotation.xml');
        fs.writeFileSync(xmlPath, result.xml);
        console.log('   XML saved to:', xmlPath);
        
        return result;
    } catch (error) {
        console.error('❌ Dot notation test failed:', error.message);
        throw error;
    }
}

/**
 * Run all tests
 */
async function runTests() {
    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║  Form 5500 Schema-Driven XML Builder Tests         ║');
    console.log('╚════════════════════════════════════════════════════╝');
    
    try {
        await testSchemaParser();
        await testXmlBuilder();
        await testXmlStructure();
        await testDotNotation();
        
        console.log('\n========================================');
        console.log('ALL TESTS COMPLETED');
        console.log('========================================\n');
        console.log('Output files saved to:', OUTPUT_DIR);
        
    } catch (error) {
        console.error('\n\n❌ TEST SUITE FAILED:', error.message);
        process.exit(1);
    }
}

// Run tests
runTests();
