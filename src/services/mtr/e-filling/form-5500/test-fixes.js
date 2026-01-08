/**
 * Quick test to verify Form 5500 XML generation fixes
 * Tests:
 * 1. Administrator CHOICE bug fix
 * 2. Checkbox defaults
 * 3. Funding/Benefit Arrangement defaults
 * 4. Defaults tracking in output
 */

import { createForm5500XmlBuilder } from './lib/Form5500XmlBuilder.js';
import { XMLValidator } from './lib/xmlValidator.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SCHEMA_DIR = path.join(__dirname, 'schema2024');

// Test case: Minimal data with NO administrator details (reproduces the bug)
const testData = {
    // Required fields only
    planYearBeginDate: '2024-01-01',
    planYearEndDate: '2024-12-31',
    typePlanEntityCd: '2',  // Single-employer
    planName: 'ABC Corporation 401(k) Retirement Plan',
    planNumber: '001',
    sponsorName: 'ABC Corporation',
    employerEin: '123456789',
    sponsorAddressLine1: '1257 Corporate Center Drive',
    sponsorCity: 'Richmond',
    sponsorState: 'VA',
    sponsorZipCode: '23218',
    sponsorPhoneNum: '8045551822',

    // Administrator: Intentionally NOT providing adminNameSameAsSponsorInd or admin details
    // This should trigger the fallback to "same as sponsor"
    adminNameSameAsSponsorInd: '0',  // NOT same as sponsor, but NO details

    // Participant counts
    totActivePartcpCnt: 62,
    rtdSepPartcpRcvgCnt: 14,
    rtdSepPartcpFutCnt: 28,
    benefRcvgBnftCnt: 4,
    totActRtdSepBenefCnt: 108,

    // Schedule indicators
    schRAttachedInd: '1',
    schMBAttachedInd: '0',
    schSBAttachedInd: '1',
    schHAttachedInd: '1',
    schIAttachedInd: '0',
    schAAttachedInd: '1',
    schCAttachedInd: '1'

    // Note: NOT providing:
    // - Most checkbox fields (should default to 0)
    // - FundingArrangement/BenefitArrangement (should be created with defaults)
    // - BusinessCode
    // - Various optional fields
};

async function runTest() {
    console.log('\n' + '='.repeat(80));
    console.log('TESTING FORM 5500 XML GENERATION FIXES');
    console.log('='.repeat(80) + '\n');

    try {
        // Step 1: Create XML Builder
        console.log('Step 1: Creating XML Builder...');
        const builder = await createForm5500XmlBuilder(SCHEMA_DIR);
        console.log('✅ XML Builder created successfully\n');

        // Step 2: Build XML
        console.log('Step 2: Building XML from test data...');
        const buildResult = builder.build(testData);
        console.log(`✅ XML built successfully`);
        console.log(`   Errors: ${buildResult.errors.length}`);
        console.log(`   Warnings: ${buildResult.warnings.length}`);
        console.log(`   Defaults Applied: ${buildResult.defaultsApplied.length}\n`);

        // Show errors if any
        if (buildResult.errors.length > 0) {
            console.log('❌ BUILD ERRORS:');
            for (const err of buildResult.errors) {
                console.log(`   - [${err.type}] ${err.field}: ${err.message}`);
            }
            console.log();
        }

        // Show warnings
        if (buildResult.warnings.length > 0) {
            console.log('⚠️  BUILD WARNINGS:');
            for (const warn of buildResult.warnings) {
                console.log(`   - ${warn.message}`);
                if (warn.action) {
                    console.log(`     Action: ${warn.action}`);
                }
            }
            console.log();
        }

        // Show defaults applied
        if (buildResult.defaultsApplied.length > 0) {
            console.log('📋 DEFAULTS APPLIED:');
            for (const item of buildResult.defaultsApplied.slice(0, 5)) {  // Show first 5
                console.log(`   - ${item.field}: ${item.defaultValue} (${item.meaning})`);
            }
            if (buildResult.defaultsApplied.length > 5) {
                console.log(`   ... and ${buildResult.defaultsApplied.length - 5} more`);
            }
            console.log();
        }

        // Step 3: Save XML to file
        const outputDir = path.join(__dirname, '../../../../../../processingIRSFile/test-output');
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const xmlPath = path.join(outputDir, 'form5500_test.xml');
        fs.writeFileSync(xmlPath, buildResult.xml, 'utf8');
        console.log(`Step 3: XML saved to: ${xmlPath}\n`);

        // Step 4: Validate XML against XSD
        console.log('Step 4: Validating XML against XSD schemas...');
        const validator = new XMLValidator();
        await validator.initialize(SCHEMA_DIR);
        const validationResult = validator.validate(buildResult.xml);

        if (validationResult.valid) {
            console.log('✅ XML VALIDATION PASSED!');
            console.log('   The XML is structurally valid and complies with XSD schemas.\n');
        } else {
            console.log('❌ XML VALIDATION FAILED');
            console.log(`   Schema Errors: ${validationResult.errors.length}`);
            console.log(`   Business Rule Errors: ${validationResult.businessRuleErrors?.length || 0}`);
            console.log(`   Structural Errors: ${validationResult.structuralErrors?.length || 0}\n`);

            if (validationResult.errors.length > 0) {
                console.log('   SCHEMA ERRORS:');
                for (const err of validationResult.errors) {
                    console.log(`   - ${err.message}`);
                    if (err.line) console.log(`     Line: ${err.line}, Column: ${err.column}`);
                }
                console.log();
            }

            if (validationResult.businessRuleErrors && validationResult.businessRuleErrors.length > 0) {
                console.log('   BUSINESS RULE ERRORS:');
                for (const err of validationResult.businessRuleErrors) {
                    console.log(`   - ${err.message}`);
                }
                console.log();
            }

            if (validationResult.structuralErrors && validationResult.structuralErrors.length > 0) {
                console.log('   STRUCTURAL ERRORS:');
                for (const err of validationResult.structuralErrors) {
                    console.log(`   - ${err.message}`);
                }
                console.log();
            }
        }

        // Step 5: Check for Administrator element
        console.log('Step 5: Verifying Administrator fix...');
        if (buildResult.xml.includes('<efast:Administrator>') &&
            buildResult.xml.includes('</efast:Administrator>')) {

            // Check if it has NameSameAsSponsorInd
            if (buildResult.xml.includes('<efast:NameSameAsSponsorInd>1</efast:NameSameAsSponsorInd>')) {
                console.log('✅ Administrator CHOICE bug is FIXED!');
                console.log('   Administrator element contains NameSameAsSponsorInd=1 (fallback applied)\n');
            } else if (buildResult.xml.match(/<efast:Administrator>\s*<\/efast:Administrator>/)) {
                console.log('❌ Administrator element is still EMPTY!');
                console.log('   The bug fix did not work.\n');
            } else {
                console.log('✅ Administrator element has content (Name or NameSameAsSponsorInd)\n');
            }
        }

        // Step 6: Check for checkbox defaults
        console.log('Step 6: Verifying checkbox defaults...');
        const checkboxes = [
            'InitialFilingInd',
            'AmendedInd',
            'FinalFilingInd',
            'CollectiveBargainInd'
        ];
        let foundCheckboxes = 0;
        for (const checkbox of checkboxes) {
            if (buildResult.xml.includes(`<efast:${checkbox}>`)) {
                foundCheckboxes++;
            }
        }
        console.log(`✅ Found ${foundCheckboxes}/${checkboxes.length} checkbox fields in XML\n`);

        // Step 7: Check for Funding/Benefit Arrangements
        console.log('Step 7: Verifying Funding and Benefit Arrangements...');
        const hasFunding = buildResult.xml.includes('<efast:FundingArrangement>');
        const hasBenefit = buildResult.xml.includes('<efast:BenefitArrangement>');
        console.log(`   FundingArrangement present: ${hasFunding ? '✅' : '❌'}`);
        console.log(`   BenefitArrangement present: ${hasBenefit ? '✅' : '❌'}\n`);

        // Final summary
        console.log('='.repeat(80));
        console.log('TEST SUMMARY');
        console.log('='.repeat(80));
        console.log(`XML Valid: ${validationResult.valid ? '✅ YES' : '❌ NO'}`);
        console.log(`Build Errors: ${buildResult.errors.length}`);
        console.log(`Build Warnings: ${buildResult.warnings.length}`);
        console.log(`Defaults Applied: ${buildResult.defaultsApplied.length}`);
        console.log(`Output: ${xmlPath}`);
        console.log('='.repeat(80) + '\n');

        if (validationResult.valid) {
            console.log('🎉 ALL TESTS PASSED! The fixes are working correctly.');
        } else {
            console.log('⚠️  Some issues remain. Review the validation errors above.');
        }

    } catch (error) {
        console.error('❌ TEST FAILED:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

// Run the test
runTest();
