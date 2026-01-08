/**
 * Test Suite for Form 5500 E-Filing Library
 * 
 * Tests XSD parsing, XML building, and validation without AI agent
 */

import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Import library modules
import { XSDParser, parseEfastSchemas } from './lib/xsdParser.js';
import { XMLBuilder, createXMLBuilder } from './lib/xmlBuilder.js';
import { XMLValidator, createXMLValidator } from './lib/xmlValidator.js';
import { generateAIContext, normalizeValues, validateFields, FORM5500_FIELDS } from './lib/fieldMapper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Using 2024 schema as DOL only supports 2022-2024 form years
const SCHEMA_DIR = path.join(__dirname, 'schema2024');

// Test data - realistic Form 5500 values
const TEST_VALUES = {
    // Filing Header
    formYear: '2024',
    filingId: '000000000000000000001',
    filingSoftwareId: '000000000',  // Required field with default

    // Plan Year
    planYearBeginDate: '2024-01-01',
    planYearEndDate: '2024-12-31',

    // Plan Type
    typePlanEntityCd: '2',  // Single employer

    // Filing Status
    initialFilingInd: '0',
    amendedInd: '0',
    finalFilingInd: '0',
    shortPlanYrInd: '0',
    collectiveBargainInd: '0',

    // Plan Info
    planName: 'ABC Corporation 401(k) Retirement Plan',
    planNumber: '001',
    planEffDate: '2020-01-01',

    // Sponsor Info
    sponsorName: 'ABC Corporation',
    sponsorDbaName: 'ABC Corp',
    sponsorAddressLine1: '123 Main Street',
    sponsorAddressLine2: 'Suite 400',
    sponsorCity: 'New York',
    sponsorState: 'NY',
    sponsorZipCode: '10001',
    employerEin: '123456789',
    sponsorPhoneNum: '2125551234',
    businessCode: '541110',

    // Administrator (same as sponsor)
    adminNameSameAsSponsorInd: '1',

    // Participants
    totPartcpBoyCnt: '150',
    totActPartcpBoyCnt: '140',
    totActivePartcpCnt: '145',
    rtdSepPartcpRcvgCnt: '5',
    rtdSepPartcpFutCnt: '10',
    subtlActRtdSepCnt: '160',
    benefRcvgBnftCnt: '2',
    totActRtdSepBenefCnt: '162',
    partcpAccountBalCntBoy: '148',
    partcpAccountBalCnt: '152',
    sepPartcpPartlVstdCnt: '3',
    contribEmployersCnt: '1',

    // Benefit Codes
    pensionBnftCodes: ['1C', '1G'],  // Profit-sharing with 401(k)

    // Funding
    fundingTrustInd: '1',
    fundingInsuranceInd: '0',
    fundingCdSection412Ind: '0',
    fundingGeneralAssetInd: '0',

    // Benefits
    benefitTrustInd: '1',
    benefitInsuranceInd: '0',
    benefitCdSection412Ind: '0',
    benefitGeneralAssetInd: '0',

    // Schedules
    schRAttachedInd: '1',
    schHAttachedInd: '0',
    schIAttachedInd: '1',

    // M-1
    subjM1FilingRqmtInd: '0'
};

// ANSI color codes for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
    console.log('\n' + '─'.repeat(70));
    log(title, 'cyan');
    console.log('─'.repeat(70));
}

function logTest(name, passed, details = '') {
    const status = passed ? `${colors.green}✓ PASS${colors.reset}` : `${colors.red}✗ FAIL${colors.reset}`;
    console.log(`  ${status} ${name}${details ? ` - ${details}` : ''}`);
    return passed;
}

async function runTests() {
    log('\n' + '█'.repeat(70), 'bright');
    log('█  FORM 5500 E-FILING LIBRARY TEST SUITE', 'bright');
    log('█'.repeat(70) + '\n', 'bright');

    let totalTests = 0;
    let passedTests = 0;

    // =========================================
    // TEST 1: XSD Parser
    // =========================================
    logSection('TEST 1: XSD PARSER');

    try {
        const parser = new XSDParser(SCHEMA_DIR);
        const schema = await parser.parseSchemas();

        totalTests++;
        if (logTest('Parse Filing.xsd', schema !== null)) passedTests++;

        totalTests++;
        if (logTest('Types loaded', schema.types && Object.keys(schema.types).length > 0,
            `${Object.keys(schema.types).length} types`)) passedTests++;

        totalTests++;
        if (logTest('Elements loaded', schema.elements && Object.keys(schema.elements).length > 0,
            `${Object.keys(schema.elements).length} elements`)) passedTests++;

        totalTests++;
        if (logTest('Form5500Type found', schema.form5500 !== null)) passedTests++;

        // Check specific types
        const hasEINType = schema.types['EINType'] !== undefined;
        totalTests++;
        if (logTest('EINType defined', hasEINType)) passedTests++;

        const hasCheckboxType = schema.types['CheckboxType'] !== undefined;
        totalTests++;
        if (logTest('CheckboxType defined', hasCheckboxType)) passedTests++;

        // Generate documentation
        const doc = parser.generateFieldDocumentation();
        totalTests++;
        if (logTest('Generate field documentation', doc && doc.length > 100)) passedTests++;

        console.log(`\n  Schema namespace: ${schema.namespace}`);
        console.log(`  Form version: ${schema.version}`);

    } catch (error) {
        totalTests += 7;
        logTest('XSD Parser', false, error.message);
    }

    // =========================================
    // TEST 2: Field Mapper
    // =========================================
    logSection('TEST 2: FIELD MAPPER');

    try {
        // Test field definitions
        totalTests++;
        if (logTest('Field definitions loaded', Object.keys(FORM5500_FIELDS).length > 50,
            `${Object.keys(FORM5500_FIELDS).length} fields`)) passedTests++;

        // Test required fields
        const requiredFields = Object.entries(FORM5500_FIELDS)
            .filter(([_, def]) => def.required)
            .map(([id, _]) => id);
        totalTests++;
        if (logTest('Required fields identified', requiredFields.length > 0,
            `${requiredFields.length} required`)) passedTests++;

        // Test AI context generation
        const context = generateAIContext();
        totalTests++;
        if (logTest('Generate AI context', context && context.length > 1000,
            `${context.length} chars`)) passedTests++;

        // Test normalization
        const rawValues = {
            employerEin: '12-3456789',  // With dash
            sponsorPhoneNum: '(212) 555-1234',  // With formatting
            sponsorState: 'ny',  // Lowercase
            initialFilingInd: 'yes'  // String
        };
        const normalized = normalizeValues(rawValues);

        totalTests++;
        if (logTest('Normalize EIN (remove dash)', normalized.employerEin === '123456789',
            `"${normalized.employerEin}"`)) passedTests++;

        totalTests++;
        if (logTest('Normalize phone (remove formatting)', normalized.sponsorPhoneNum === '2125551234',
            `"${normalized.sponsorPhoneNum}"`)) passedTests++;

        totalTests++;
        if (logTest('Normalize state (uppercase)', normalized.sponsorState === 'NY',
            `"${normalized.sponsorState}"`)) passedTests++;

        totalTests++;
        if (logTest('Normalize checkbox', normalized.initialFilingInd === '1',
            `"${normalized.initialFilingInd}"`)) passedTests++;

        // Test validation
        const validation = validateFields(TEST_VALUES);
        totalTests++;
        if (logTest('Validate test values', validation.valid,
            validation.valid ? 'All valid' : `${validation.errors.length} errors`)) passedTests++;

    } catch (error) {
        totalTests += 9;
        logTest('Field Mapper', false, error.message);
    }

    // =========================================
    // TEST 3: XML Builder
    // =========================================
    logSection('TEST 3: XML BUILDER');

    let generatedXml = null;

    try {
        const builder = new XMLBuilder();
        await builder.initialize(SCHEMA_DIR);

        totalTests++;
        if (logTest('Initialize builder', builder.schema !== null)) passedTests++;

        // Build XML from test values
        const buildResult = builder.buildFiling(TEST_VALUES);
        generatedXml = buildResult.xml;

        totalTests++;
        if (logTest('Build XML', generatedXml && generatedXml.length > 500,
            `${generatedXml.length} chars`)) passedTests++;

        // Check XML structure
        totalTests++;
        if (logTest('Has XML declaration', generatedXml.includes('<?xml version="1.0"'))) passedTests++;

        totalTests++;
        if (logTest('Has Filing element', generatedXml.includes('<efast:Filing'))) passedTests++;

        totalTests++;
        if (logTest('Has correct namespace', generatedXml.includes('http://efast.gov/2024'))) passedTests++;

        totalTests++;
        if (logTest('Has FilingHeader', generatedXml.includes('<efast:FilingHeader>'))) passedTests++;

        totalTests++;
        if (logTest('Has Form5500', generatedXml.includes('<efast:Form5500>'))) passedTests++;

        totalTests++;
        if (logTest('Has SponsorDfe', generatedXml.includes('<efast:SponsorDfe>'))) passedTests++;

        totalTests++;
        if (logTest('Has Administrator', generatedXml.includes('<efast:Administrator>'))) passedTests++;

        totalTests++;
        if (logTest('Has PensionCodeTable', generatedXml.includes('<efast:PensionCodeTable>'))) passedTests++;

        // Check specific values
        totalTests++;
        if (logTest('Contains plan name', generatedXml.includes('ABC Corporation 401(k) Retirement Plan'))) passedTests++;

        totalTests++;
        if (logTest('Contains EIN', generatedXml.includes('123456789'))) passedTests++;

        totalTests++;
        if (logTest('Contains plan number', generatedXml.includes('<efast:SponsDfePlanNum>001</efast:SponsDfePlanNum>'))) passedTests++;

        // Print XML snippet
        console.log('\n  Generated XML snippet (first 500 chars):');
        console.log('  ' + '─'.repeat(50));
        console.log(generatedXml.substring(0, 500).split('\n').map(l => '  ' + l).join('\n'));
        console.log('  ...');

    } catch (error) {
        totalTests += 14;
        logTest('XML Builder', false, error.message);
        console.error(error);
    }

    // =========================================
    // TEST 4: XML Validator
    // =========================================
    logSection('TEST 4: XML VALIDATOR');

    try {
        const validator = new XMLValidator();
        await validator.initialize(SCHEMA_DIR);

        totalTests++;
        if (logTest('Initialize validator', true)) passedTests++;

        if (generatedXml) {
            // Validate generated XML
            const validationResult = validator.validate(generatedXml);

            totalTests++;
            if (logTest('Validate generated XML', validationResult !== null)) passedTests++;

            totalTests++;
            if (logTest('XML is well-formed', validationResult.errors.filter(e => e.type === 'parse').length === 0)) passedTests++;

            totalTests++;
            const structuralPass = validationResult.structuralErrors.length === 0;
            if (logTest('Required fields present', structuralPass,
                structuralPass ? '' : `${validationResult.structuralErrors.length} missing`)) passedTests++;

            totalTests++;
            const businessPass = validationResult.businessRuleErrors.length === 0;
            if (logTest('Business rules pass', businessPass,
                businessPass ? '' : `${validationResult.businessRuleErrors.length} violations`)) passedTests++;

            // Print validation summary
            console.log('\n  Validation Summary:');
            console.log(validator.getSummary(validationResult).split('\n').map(l => '  ' + l).join('\n'));
        }

        // Test with invalid XML
        const invalidXml = '<invalid>not valid form 5500</invalid>';
        const invalidResult = validator.validate(invalidXml);
        totalTests++;
        if (logTest('Detect invalid XML', !invalidResult.valid || invalidResult.structuralErrors.length > 0)) passedTests++;

    } catch (error) {
        totalTests += 6;
        logTest('XML Validator', false, error.message);
    }

    // =========================================
    // TEST 5: Save Output Files
    // =========================================
    logSection('TEST 5: FILE OUTPUT');

    const testOutputDir = path.join(process.cwd(), 'processingIRSFile', 'test-output');

    try {
        // Create output directory
        if (!fs.existsSync(testOutputDir)) {
            fs.mkdirSync(testOutputDir, { recursive: true });
        }

        totalTests++;
        if (logTest('Create output directory', fs.existsSync(testOutputDir))) passedTests++;

        if (generatedXml) {
            // Save XML
            const xmlPath = path.join(testOutputDir, 'form5500_test.xml');
            fs.writeFileSync(xmlPath, generatedXml, 'utf8');

            totalTests++;
            if (logTest('Save XML file', fs.existsSync(xmlPath))) passedTests++;

            // Save values JSON
            const valuesPath = path.join(testOutputDir, 'form5500_test_values.json');
            fs.writeFileSync(valuesPath, JSON.stringify(TEST_VALUES, null, 2), 'utf8');

            totalTests++;
            if (logTest('Save values JSON', fs.existsSync(valuesPath))) passedTests++;

            // Save AI context
            const contextPath = path.join(testOutputDir, 'ai_context.md');
            const context = generateAIContext();
            fs.writeFileSync(contextPath, context, 'utf8');

            totalTests++;
            if (logTest('Save AI context', fs.existsSync(contextPath))) passedTests++;

            console.log(`\n  Output directory: ${testOutputDir}`);
        }

    } catch (error) {
        totalTests += 4;
        logTest('File Output', false, error.message);
    }

    // =========================================
    // FINAL SUMMARY
    // =========================================
    console.log('\n' + '═'.repeat(70));
    log('TEST SUMMARY', 'bright');
    console.log('═'.repeat(70));

    const percentage = Math.round((passedTests / totalTests) * 100);
    const summaryColor = percentage === 100 ? 'green' : percentage >= 80 ? 'yellow' : 'red';

    log(`\n  Total Tests: ${totalTests}`, 'bright');
    log(`  Passed: ${passedTests}`, 'green');
    log(`  Failed: ${totalTests - passedTests}`, totalTests - passedTests > 0 ? 'red' : 'green');
    log(`  Success Rate: ${percentage}%\n`, summaryColor);

    if (percentage === 100) {
        log('  ✓ ALL TESTS PASSED!', 'green');
    } else {
        log('  ✗ Some tests failed. Review output above.', 'red');
    }

    console.log('\n' + '═'.repeat(70) + '\n');

    return passedTests === totalTests;
}

// Run tests
runTests()
    .then(success => {
        process.exit(success ? 0 : 1);
    })
    .catch(error => {
        console.error('Test execution failed:', error);
        process.exit(1);
    });
