import fs from 'fs';
import path from 'path';
import { extractPdfFormData } from '../../src/services/amendments/modules/pdf-extractor.mjs';

/**
 * Label Enhancement Service - Provides intelligent field label detection
 */
class LabelEnhancementService {

    /**
     * Enhance form data with better labels using multiple strategies
     * @param {Object} formData - Original form data
     * @returns {Object} Enhanced form data with improved labels
     */
    static enhanceLabels(formData) {

        const enhanced = {
            metadata: formData.metadata,
            formFields: [...formData.formFields],
            fieldsByPages: { ...formData.fieldsByPages },
            totalFields: formData.totalFields,
            hasForm: formData.hasForm,
            extractionMethod: formData.extractionMethod
        };

        enhanced.labelEnhancements = {
            enhancedAt: new Date().toISOString(),
            strategiesUsed: [],
            enhancedFields: 0,
            labelMappings: {}
        };

        for (const field of enhanced.formFields) {
            const originalLabel = field.label;
            const enhancement = this.detectBetterLabel(field, enhanced.formFields);

            if (enhancement.label && enhancement.label !== originalLabel) {
                field.enhancedLabel = enhancement.label;
                field.labelConfidence = enhancement.confidence;
                field.labelStrategy = enhancement.strategy;
                field.labelReasoning = enhancement.reasoning;

                enhanced.labelEnhancements.enhancedFields++;
                enhanced.labelEnhancements.labelMappings[field.name] = {
                    original: originalLabel,
                    enhanced: enhancement.label,
                    confidence: enhancement.confidence,
                    strategy: enhancement.strategy
                };

                if (!enhanced.labelEnhancements.strategiesUsed.includes(enhancement.strategy)) {
                    enhanced.labelEnhancements.strategiesUsed.push(enhancement.strategy);
                }
            }
        }

        // Update fieldsByPages with enhanced fields
        enhanced.fieldsByPages = {};
        for (const field of enhanced.formFields) {
            const pageInfo = LabelEnhancementService.extractPageFromFieldName(field.name);
            const pageKey = pageInfo || 'Page1';

            if (!enhanced.fieldsByPages[pageKey]) {
                enhanced.fieldsByPages[pageKey] = [];
            }
            enhanced.fieldsByPages[pageKey].push(field);
        }

        return enhanced;
    }

    /**
     * Detect better label for a field using multiple strategies
     */
    static detectBetterLabel(field, allFields) {
        const strategies = [
            () => this.patternBasedLabeling(field),
            () => this.positionBasedLabeling(field, allFields),
            () => this.contextualLabeling(field, allFields),
            () => this.semanticLabeling(field),
            () => this.indexBasedLabeling(field, allFields)
        ];

        let bestResult = { label: '', confidence: 0, strategy: 'none', reasoning: '' };

        for (const strategy of strategies) {
            try {
                const result = strategy();
                if (result && result.confidence > bestResult.confidence) {
                    bestResult = result;
                }
            } catch (error) {
                // Continue to next strategy
            }
        }

        return bestResult;
    }

    /**
     * Pattern-based labeling using field name patterns
     */
    static patternBasedLabeling(field) {
        const patterns = [
            // IRS Tax Form Patterns
            { pattern: /f1_01|tax.*year/i, label: 'Tax Year', confidence: 0.9 },
            { pattern: /f1_02|taxpayer.*name|primary.*name/i, label: 'Taxpayer Name', confidence: 0.9 },
            { pattern: /f1_03|address/i, label: 'Address', confidence: 0.8 },
            { pattern: /f1_04|city/i, label: 'City', confidence: 0.8 },
            { pattern: /f1_05|state/i, label: 'State', confidence: 0.8 },
            { pattern: /f1_06|zip/i, label: 'ZIP Code', confidence: 0.8 },
            { pattern: /f1_07|spouse.*name/i, label: 'Spouse Name', confidence: 0.9 },
            { pattern: /f1_08|spouse.*ssn/i, label: 'Spouse SSN', confidence: 0.9 },
            { pattern: /ssn|social.*security/i, label: 'Social Security Number', confidence: 0.95 },
            { pattern: /ein|employer.*id/i, label: 'Employer ID Number', confidence: 0.95 },

            // General Form Patterns
            { pattern: /first.*name/i, label: 'First Name', confidence: 0.9 },
            { pattern: /last.*name/i, label: 'Last Name', confidence: 0.9 },
            { pattern: /middle.*initial/i, label: 'Middle Initial', confidence: 0.8 },
            { pattern: /email/i, label: 'Email Address', confidence: 0.9 },
            { pattern: /phone/i, label: 'Phone Number', confidence: 0.9 },
            { pattern: /date.*birth|dob/i, label: 'Date of Birth', confidence: 0.9 },
            { pattern: /signature/i, label: 'Signature', confidence: 0.95 },
            { pattern: /check.*box|checkbox/i, label: 'Checkbox', confidence: 0.7 },

            // Financial Patterns
            { pattern: /income|wages|salary/i, label: 'Income Amount', confidence: 0.8 },
            { pattern: /deduction/i, label: 'Deduction Amount', confidence: 0.8 },
            { pattern: /refund/i, label: 'Refund Amount', confidence: 0.8 },
            { pattern: /owe|balance.*due/i, label: 'Amount Owed', confidence: 0.8 }
        ];

        for (const { pattern, label, confidence } of patterns) {
            if (pattern.test(field.name) || pattern.test(field.tooltip) || pattern.test(field.partialName)) {
                return {
                    label,
                    confidence,
                    strategy: 'pattern-based',
                    reasoning: `Matched pattern: ${pattern.source}`
                };
            }
        }

        return null;
    }

    /**
     * Position-based labeling using field coordinates
     */
    static positionBasedLabeling(field, allFields) {
        if (!field.position) return null;

        const yPos = field.position.y;
        const xPos = field.position.x;

        // Top section (header information)
        if (yPos > 650) {
            if (xPos < 300) return { label: 'Header Info (Left)', confidence: 0.6, strategy: 'position-based', reasoning: 'Top-left position' };
            else return { label: 'Header Info (Right)', confidence: 0.6, strategy: 'position-based', reasoning: 'Top-right position' };
        }

        // Middle section (main form content)
        if (yPos > 200 && yPos <= 650) {
            if (field.index < 10) return { label: 'Personal Information', confidence: 0.7, strategy: 'position-based', reasoning: 'Early field in middle section' };
            return { label: 'Form Data', confidence: 0.5, strategy: 'position-based', reasoning: 'Middle section field' };
        }

        // Bottom section (signatures, totals)
        if (yPos <= 200) {
            return { label: 'Signature/Total Section', confidence: 0.7, strategy: 'position-based', reasoning: 'Bottom section position' };
        }

        return null;
    }

    /**
     * Contextual labeling based on surrounding fields
     */
    static contextualLabeling(field, allFields) {
        if (!field.position) return null;

        // Simple contextual hint based on relative position
        if (field.position.x < 200) {
            return { label: 'Left Column Field', confidence: 0.4, strategy: 'contextual', reasoning: 'Left column position' };
        } else if (field.position.x > 400) {
            return { label: 'Right Column Field', confidence: 0.4, strategy: 'contextual', reasoning: 'Right column position' };
        }

        return null;
    }

    /**
     * Semantic labeling based on field properties
     */
    static semanticLabeling(field) {
        let label = '';
        let confidence = 0;
        const reasoning = [];

        // Analyze field type and properties
        if (field.type === 'checkbox') {
            label = 'Checkbox Option';
            confidence = 0.6;
            reasoning.push('Field type is checkbox');
        } else if (field.type === 'text') {
            // Analyze text field properties
            if (field.maxLength) {
                if (field.maxLength <= 4) {
                    label = 'Short Code/Year';
                    confidence = 0.6;
                    reasoning.push(`Max length ${field.maxLength} suggests short input`);
                } else if (field.maxLength <= 20) {
                    label = 'Name/Short Text';
                    confidence = 0.5;
                    reasoning.push(`Max length ${field.maxLength} suggests name or short text`);
                } else if (field.maxLength > 100) {
                    label = 'Long Text/Description';
                    confidence = 0.6;
                    reasoning.push(`Max length ${field.maxLength} suggests long text`);
                }
            }

            if (field.isMultiline) {
                label = 'Multi-line Text';
                confidence = Math.max(confidence, 0.7);
                reasoning.push('Multi-line field suggests longer text input');
            }
        }

        // Analyze field size
        if (field.size) {
            if (field.size.width < 50) {
                label = label || 'Short Input';
                confidence = Math.max(confidence, 0.5);
                reasoning.push('Narrow width suggests short input');
            } else if (field.size.width > 200) {
                label = label || 'Long Text Input';
                confidence = Math.max(confidence, 0.5);
                reasoning.push('Wide field suggests longer input');
            }
        }

        if (label) {
            return {
                label,
                confidence,
                strategy: 'semantic',
                reasoning: reasoning.join('; ')
            };
        }

        return null;
    }

    /**
     * Index-based labeling using field sequence
     */
    static indexBasedLabeling(field, allFields) {
        const totalFields = allFields.length;
        const fieldIndex = field.index;
        const percentage = fieldIndex / totalFields;

        // Common form sections based on field order
        if (percentage < 0.1) {
            return { label: 'Form Header', confidence: 0.6, strategy: 'index-based', reasoning: 'Early field in form sequence' };
        } else if (percentage < 0.3) {
            return { label: 'Personal Information', confidence: 0.7, strategy: 'index-based', reasoning: 'Early-middle field typically personal info' };
        } else if (percentage < 0.8) {
            return { label: 'Form Body', confidence: 0.5, strategy: 'index-based', reasoning: 'Middle field in form sequence' };
        } else {
            return { label: 'Form Footer', confidence: 0.6, strategy: 'index-based', reasoning: 'Late field typically signature/totals' };
        }
    }

    /**
     * Generate a comprehensive label mapping report
     */
    static generateLabelReport(enhancedFormData) {
        const report = {
            totalFields: enhancedFormData.totalFields,
            enhancedFields: enhancedFormData.labelEnhancements.enhancedFields,
            enhancementRate: ((enhancedFormData.labelEnhancements.enhancedFields / enhancedFormData.totalFields) * 100).toFixed(1),
            strategiesUsed: enhancedFormData.labelEnhancements.strategiesUsed,
            labelsByStrategy: {},
            confidenceDistribution: { high: 0, medium: 0, low: 0 },
            sampleMappings: []
        };

        // Analyze by strategy
        for (const field of enhancedFormData.formFields) {
            if (field.enhancedLabel) {
                const strategy = field.labelStrategy;
                if (!report.labelsByStrategy[strategy]) {
                    report.labelsByStrategy[strategy] = 0;
                }
                report.labelsByStrategy[strategy]++;

                // Confidence distribution
                if (field.labelConfidence >= 0.8) report.confidenceDistribution.high++;
                else if (field.labelConfidence >= 0.6) report.confidenceDistribution.medium++;
                else report.confidenceDistribution.low++;

                // Sample mappings (first 10)
                if (report.sampleMappings.length < 10) {
                    report.sampleMappings.push({
                        fieldName: field.name,
                        originalLabel: field.label,
                        enhancedLabel: field.enhancedLabel,
                        confidence: field.labelConfidence,
                        strategy: field.labelStrategy,
                        reasoning: field.labelReasoning
                    });
                }
            }
        }

        return report;
    }

    static extractPageFromFieldName(fieldName) {
        if (!fieldName) return null;

        // Look for Page patterns like Page1, Page2, etc.
        const pageMatch = fieldName.match(/Page(\d+)/i);
        if (pageMatch) {
            return `Page${pageMatch[1]}`;
        }

        // Look for P patterns like P1, P2, etc.
        const pMatch = fieldName.match(/\bP(\d+)\b/);
        if (pMatch) {
            return `Page${pMatch[1]}`;
        }

        // Look for page patterns in subforms
        const subformMatch = fieldName.match(/page(\d+)|pg(\d+)/i);
        if (subformMatch) {
            const pageNum = subformMatch[1] || subformMatch[2];
            return `Page${pageNum}`;
        }

        return null;
    }
}

/**
 * Main function to enhance existing form data
 */
async function main() {
    try {
        const args = process.argv.slice(2);

        if (args.length === 0) {
            process.exit(1);
        }

        const pdfPath = args[0];
        const outputPath = args[1] || path.join(
            path.dirname(pdfPath),
            path.basename(pdfPath, '.pdf') + '.enhanced-labels.json'
        );


        // First extract basic form data
        const basicFormData = await extractPdfFormData(pdfPath);

        // Then enhance the labels
        const enhancedFormData = LabelEnhancementService.enhanceLabels(basicFormData);

        // Generate report
        const report = LabelEnhancementService.generateLabelReport(enhancedFormData);
        enhancedFormData.labelReport = report;

        // Save enhanced data
        const jsonString = JSON.stringify(enhancedFormData, null, 2);
        fs.writeFileSync(outputPath, jsonString, 'utf8');
    } catch (error) {
        console.error('ERROR:', error.message);
        process.exit(1);
    }
}

// Run if executed directly
if (process.argv[1] && process.argv[1].includes('enhanced-pdf-extractor.mjs')) {
    main();
}

export { LabelEnhancementService };
