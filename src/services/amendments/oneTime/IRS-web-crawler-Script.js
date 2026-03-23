import { resultIRS } from "../../../config/IRSConstants.js";
import { formDependencyTreeData } from "../dump/formDependencyTree.js";
import fs from 'fs';
import path from 'path';

/**
 * Precise IRS form matching algorithm to merge two datasets
 * Dataset 1: formDependencyTreeData - contains relationship data with formID, triggers, dependencies, etc.
 * Dataset 2: resultIRS - contains basic form info with name, description, link, inst, path, instructionScrapped
 */

// Precise form ID extraction and normalization
function extractPreciseFormID(inputString) {
    if (!inputString) return null;
    
    const str = inputString.toString().trim();
    
    // Define precise patterns for different form types
    const patterns = [
        // Forms with numbers and letters
        { regex: /^(?:Form\s+)?(\d{4}[A-Z]?)$/i, type: 'form' },        // 1040X, 8949, 2441
        { regex: /^(?:Form\s+)?(\d{3,4}-[A-Z])$/i, type: 'form' },      // 1040-X, 8995-A
        { regex: /^(?:Form\s+)?(\d{3,4}[A-Z]{1,2})$/i, type: 'form' },  // 8915F
        
        // Schedules
        { regex: /^(?:Schedule\s+)?([A-Z])\s*\(Form\s+\d+\)$/i, type: 'schedule' },  // Schedule A (Form 1040)
        { regex: /^(?:Schedule\s+)?(\d+)\s*\(Form\s+\d+\)$/i, type: 'schedule' },   // Schedule 1 (Form 1040)
        { regex: /^(?:Schedule\s+)?(\d{4})\s*\(Form\s+\d+\)$/i, type: 'schedule' }, // Schedule 8812 (Form 1040)
        { regex: /^(?:Schedule\s+)?([A-Z]{2,3})\s*\(Form\s+\d+\)$/i, type: 'schedule' }, // Schedule SE, EIC
        { regex: /^(?:Schedule\s+)?(K-1)\s*\(Form\s+(\d+(?:-[A-Z])?)\)$/i, type: 'schedule_k1' }, // K-1 forms
        
        // Direct schedule references (from dependency tree)
        { regex: /^SCH([A-Z0-9]+)$/i, type: 'sch_code' },               // SCHA, SCH1, SCHSE, etc.
        { regex: /^SCH\s*([A-Z])\s*$/i, type: 'sch_letter' },          // SCH A, SCH E
        { regex: /^SCH(\d+)$/i, type: 'sch_number' },                   // SCH1, SCH2
        { regex: /^SCH([A-Z]{2,})$/i, type: 'sch_letters' },           // SCHSE, SCHEIC
        { regex: /^SCH(K1)$/i, type: 'sch_k1_generic' },               // SCHK1 (generic)
        { regex: /^SCH(K1S)$/i, type: 'sch_k1_s' },                    // SCHK1S (S-Corp specific)
        
        // W forms
        { regex: /^(?:Form\s+)?(W-\d+[a-z]?)$/i, type: 'w_form' },     // W-2c, W-3c
        
        // Standard forms
        { regex: /^(?:Form\s+)?(\d{3,5})$/i, type: 'form_number' },     // 1116, 8949
    ];
    
    for (const pattern of patterns) {
        const match = str.match(pattern.regex);
        if (match) {
            switch (pattern.type) {
                case 'form':
                case 'form_number':
                case 'w_form':
                    return { id: match[1].toUpperCase(), type: pattern.type, original: str };
                case 'schedule':
                    return { id: `SCH${match[1].toUpperCase()}`, type: pattern.type, original: str };
                case 'schedule_k1':
                    return { id: `SCHK1-${match[2]}`, type: pattern.type, original: str };
                case 'sch_code':
                case 'sch_letter':
                case 'sch_number':
                case 'sch_letters':
                    return { id: `SCH${match[1].toUpperCase()}`, type: pattern.type, original: str };
                case 'sch_k1_generic':
                    return { id: 'SCHK1', type: pattern.type, original: str };
                case 'sch_k1_s':
                    return { id: 'SCHK1S', type: pattern.type, original: str };
            }
        }
    }
    
    return null;
}

// Create mapping tables for better matching
function createFormMappings() {
    const dependencyMap = new Map();
    const irsMap = new Map();
    
    // Process dependency data
    formDependencyTreeData.forEach((item, index) => {
        const formInfo = extractPreciseFormID(item.formID);
        if (formInfo) {
            const key = formInfo.id;
            if (dependencyMap.has(key)) {
                console.warn(`Duplicate dependency form ID: ${key} (${item.formID})`);
            }
            dependencyMap.set(key, { item, index, formInfo });
        } else {
            console.warn(`Could not parse dependency form ID: ${item.formID}`);
        }
    });
    
    // Process IRS data
    resultIRS.forEach((item, index) => {
        const formInfo = extractPreciseFormID(item.name);
        if (formInfo) {
            const key = formInfo.id;
            if (irsMap.has(key)) {
                console.warn(`Duplicate IRS form ID: ${key} (${item.name})`);
            }
            irsMap.set(key, { item, index, formInfo });
        } else {
            console.warn(`Could not parse IRS form name: ${item.name}`);
        }
    });
    
    return { dependencyMap, irsMap };
}

// Precise matching function
function findPreciseMatch(dependencyKey, dependencyData, irsMap) {
    // 1. Direct exact match
    if (irsMap.has(dependencyKey)) {
        return {
            match: irsMap.get(dependencyKey),
            matchType: 'exact',
            confidence: 100
        };
    }
    
    // 2. Handle special cases and variations
    const variations = generateFormVariations(dependencyKey);
    
    for (const variation of variations) {
        if (irsMap.has(variation)) {
            return {
                match: irsMap.get(variation),
                matchType: 'variation',
                confidence: 95
            };
        }
    }
    
    return null;
}

// Generate possible variations of a form ID
function generateFormVariations(formID) {
    const variations = [];
    
    // Handle common variations
    if (formID.includes('-')) {
        // Try without hyphen: "1040-X" -> "1040X"
        variations.push(formID.replace('-', ''));
    } else {
        // Try with hyphen: "1040X" -> "1040-X"
        if (formID.match(/^\d{4}[A-Z]$/)) {
            variations.push(formID.slice(0, 4) + '-' + formID.slice(4));
        }
    }
    
    // Handle schedule variations
    if (formID.startsWith('SCH')) {
        const schedPart = formID.substring(3);
        // SCH1 -> SCHEDULE1, SCHA -> SCHEDULEA
        variations.push(`SCHEDULE${schedPart}`);
    }
    
    // Handle K-1 special cases
    if (formID === 'SCHK1') {
        // SCHK1 could match any K-1 form
        variations.push('SCHK1-1065', 'SCHK1-1120-S', 'SCHK1-1041');
    }
    
    if (formID === 'SCHK1S') {
        // SCHK1S likely refers to S-Corp K-1
        variations.push('SCHK1-1120-S');
    }
    
    return variations;
}

// Enhanced precise matching that handles one-to-many relationships
function findPreciseMatchWithVariations(dependencyKey, dependencyData, irsMap) {
    // 1. Direct exact match
    if (irsMap.has(dependencyKey)) {
        return {
            match: irsMap.get(dependencyKey),
            matchType: 'exact',
            confidence: 100
        };
    }
    
    // 2. Handle special cases and variations
    const variations = generateFormVariations(dependencyKey);
    
    for (const variation of variations) {
        if (irsMap.has(variation)) {
            return {
                match: irsMap.get(variation),
                matchType: 'variation',
                confidence: 95
            };
        }
    }
    
    // 3. Special handling for generic K-1 cases
    if (dependencyKey === 'SCHK1') {
        // For generic SCHK1, prefer the most common one (Partnership K-1)
        const k1Options = ['SCHK1-1065', 'SCHK1-1120-S', 'SCHK1-1041'];
        for (const option of k1Options) {
            if (irsMap.has(option)) {
                return {
                    match: irsMap.get(option),
                    matchType: 'k1_generic',
                    confidence: 85
                };
            }
        }
    }
    
    return null;
}

// Main merge function with precise matching
function mergeDatasetsPrecise() {
    console.log('=== Starting Precise Merge Process ===');
    console.log(`FormDependencyTree items: ${formDependencyTreeData.length}`);
    console.log(`ResultIRS items: ${resultIRS.length}`);
    
    const { dependencyMap, irsMap } = createFormMappings();
    
    console.log(`\nParsed dependency items: ${dependencyMap.size}`);
    console.log(`Parsed IRS items: ${irsMap.size}`);
    
    const mergedData = [];
    const matchedIRSKeys = new Set();
    const unmatchedDependencyItems = [];
    
    // Process each dependency item
    console.log('\n=== Matching Process ===');
    for (const [depKey, depData] of dependencyMap) {
        const matchResult = findPreciseMatchWithVariations(depKey, depData, irsMap);
        
        if (matchResult) {
            const { match, matchType, confidence } = matchResult;
            console.log(`✓ ${depKey} -> ${match.formInfo.id} (${matchType}, ${confidence}%)`);
            
            // Create merged object
            const mergedItem = {
                formID: depData.item.formID,
                instructionScrapped: depData.item.instructionScrapped || match.item.instructionScrapped || '',
                relationship: depData.item.relationship || {},
                path: match.item.path || '',
                source: {
                    link: match.item.link || '',
                    inst: match.item.inst || ''
                },
                _meta: {
                    mergeScore: confidence,
                    matchType: matchType,
                    sourceDataset: 'both',
                    originalIRSName: match.item.name,
                    originalIRSDescription: match.item.description,
                    dependencyFormID: depKey,
                    irsFormID: match.formInfo.id
                }
            };
            
            mergedData.push(mergedItem);
            matchedIRSKeys.add(match.formInfo.id);
        } else {
            console.log(`✗ No match found for: ${depKey} (${depData.item.formID})`);
            
            // Add unmatched dependency item
            const mergedItem = {
                formID: depData.item.formID,
                instructionScrapped: depData.item.instructionScrapped || '',
                relationship: depData.item.relationship || {},
                path: '',
                source: {
                    link: '',
                    inst: ''
                },
                _meta: {
                    mergeScore: 0,
                    matchType: 'unmatched',
                    sourceDataset: 'dependencyOnly',
                    dependencyFormID: depKey
                }
            };
            
            mergedData.push(mergedItem);
            unmatchedDependencyItems.push(depData.item);
        }
    }
    
    // Add unmatched IRS items
    console.log('\n=== Adding Unmatched IRS Items ===');
    const unmatchedIRSItems = [];
    for (const [irsKey, irsData] of irsMap) {
        if (!matchedIRSKeys.has(irsKey)) {
            console.log(`+ Adding unmatched IRS item: ${irsKey} (${irsData.item.name})`);
            
            const mergedItem = {
                formID: irsData.formInfo.id,
                instructionScrapped: irsData.item.instructionScrapped || '',
                relationship: {
                    triggers: [],
                    requiredSupportingDocs: [],
                    dependencies: [],
                    conflictsWith: [],
                    instructionsRef: irsData.item.inst || ''
                },
                path: irsData.item.path || '',
                source: {
                    link: irsData.item.link || '',
                    inst: irsData.item.inst || ''
                },
                _meta: {
                    mergeScore: 0,
                    matchType: 'irs_only',
                    sourceDataset: 'irsOnly',
                    originalIRSName: irsData.item.name,
                    originalIRSDescription: irsData.item.description,
                    irsFormID: irsKey
                }
            };
            
            mergedData.push(mergedItem);
            unmatchedIRSItems.push(irsData.item);
        }
    }
    
    // Summary
    const matched = mergedData.filter(item => item._meta.sourceDataset === 'both').length;
    const dependencyOnly = unmatchedDependencyItems.length;
    const irsOnly = unmatchedIRSItems.length;
    
    console.log(`\n=== Final Merge Summary ===`);
    console.log(`Total merged items: ${mergedData.length}`);
    console.log(`Successfully matched: ${matched}`);
    console.log(`Unmatched dependency items: ${dependencyOnly}`);
    console.log(`Unmatched IRS items: ${irsOnly}`);
    console.log(`Match rate: ${((matched / dependencyMap.size) * 100).toFixed(1)}%`);
    
    return {
        mergedData,
        stats: {
            total: mergedData.length,
            matched: matched,
            unmatchedDependency: dependencyOnly,
            unmatchedIRS: irsOnly,
            matchRate: (matched / dependencyMap.size) * 100,
            dependencyTotal: dependencyMap.size,
            irsTotal: irsMap.size
        }
    };
}

// Execute the merge and save results
function main() {
    try {
        const result = mergeDatasetsPrecise();
        
        // Save the merged data to a.json
        const outputPath = path.join(process.cwd(), 'a.json');
        fs.writeFileSync(outputPath, JSON.stringify(result.mergedData, null, 2));
        
        console.log(`\n✓ Merged data saved to: ${outputPath}`);
        
        // Save detailed statistics
        const statsPath = path.join(process.cwd(), 'merge-stats.json');
        const statsData = {
            ...result.stats,
            timestamp: new Date().toISOString(),
            matchedItems: result.mergedData
                .filter(item => item._meta.sourceDataset === 'both')
                .map(item => ({
                    formID: item.formID,
                    matchType: item._meta.matchType,
                    score: item._meta.mergeScore,
                    dependencyFormID: item._meta.dependencyFormID,
                    irsFormID: item._meta.irsFormID,
                    originalIRSName: item._meta.originalIRSName
                })),
            unmatchedDependency: result.mergedData
                .filter(item => item._meta.sourceDataset === 'dependencyOnly')
                .map(item => ({
                    formID: item.formID,
                    dependencyFormID: item._meta.dependencyFormID
                })),
            unmatchedIRS: result.mergedData
                .filter(item => item._meta.sourceDataset === 'irsOnly')
                .map(item => ({
                    formID: item.formID,
                    irsFormID: item._meta.irsFormID,
                    originalIRSName: item._meta.originalIRSName
                }))
        };
        fs.writeFileSync(statsPath, JSON.stringify(statsData, null, 2));
        
        console.log(`✓ Detailed merge statistics saved to: ${statsPath}`);
        
    } catch (error) {
        console.error('Error during merge process:', error);
        throw error;
    }
}

// Run the script
main();

