import fs from 'fs';
import path from 'path';
import { PDFDocument } from 'pdf-lib';

/**
 * Extracts complete digital PDF form data including field names, labels, and metadata
 * @param {string} pdfPath - Path to the PDF file
 * @returns {Object} Extracted form data in JSON format
 */
async function extractPdfFormData(pdfPath) {
    try {
        // Validate file exists
        if (!fs.existsSync(pdfPath)) {
            throw new Error(`PDF file not found at path: ${pdfPath}`);
        }

        console.log(`Reading PDF file: ${pdfPath}`);
        const pdfBytes = fs.readFileSync(pdfPath);
        const pdfDoc = await PDFDocument.load(pdfBytes);

        console.log('PDF loaded successfully');

        // Initialize the result object
        const formData = {
            metadata: {
                fileName: path.basename(pdfPath),
                filePath: pdfPath,
                fileSize: fs.statSync(pdfPath).size,
                extractedAt: new Date().toISOString(),
                pageCount: pdfDoc.getPageCount(),
                title: pdfDoc.getTitle() || '',
                author: pdfDoc.getAuthor() || '',
                subject: pdfDoc.getSubject() || '',
                creator: pdfDoc.getCreator() || '',
                producer: pdfDoc.getProducer() || '',
                creationDate: pdfDoc.getCreationDate()?.toISOString() || null,
                modificationDate: pdfDoc.getModificationDate()?.toISOString() || null,
                keywords: pdfDoc.getKeywords() || ''
            },
            formFields: [],
            fieldsByPages: {},
            totalFields: 0,
            hasForm: false,
            extractionMethod: 'pdf-lib'
        };

        // Get the form from the PDF
        const form = pdfDoc.getForm();
        const fields = form.getFields();

        console.log(`Found ${fields.length} form fields`);

        if (fields.length === 0) {
            console.log('No form fields found in this PDF');
            return formData;
        }

        formData.hasForm = true;
        formData.totalFields = fields.length;

        // Process each field
        for (let i = 0; i < fields.length; i++) {
            if (i % 20 === 0) {
                console.log(`Processing field ${i + 1}/${fields.length}...`);
            }

            const field = fields[i];
            const fieldData = extractFieldData(field, i);

            formData.formFields.push(fieldData);

            // Group by page - extract page info from field name
            const pageInfo = extractPageFromFieldName(fieldData.name);
            const pageKey = pageInfo || 'Unknown';

            if (!formData.fieldsByPages[pageKey]) {
                formData.fieldsByPages[pageKey] = [];
            }
            formData.fieldsByPages[pageKey].push(fieldData);
        }

        console.log('Field extraction completed');
        return formData;

    } catch (error) {
        throw new Error(`Error extracting PDF form data: ${error.message}`);
    }
}

function extractFieldData(field, index) {
    const fieldData = {
        index: index,
        name: field.getName() || `unnamed_field_${index}`,
        type: getFieldType(field),
        value: getFieldValue(field),
        defaultValue: getDefaultValue(field),
        isRequired: false,
        isReadOnly: false,
        isMultiline: false,
        maxLength: null,
        options: [],
        position: null,
        size: null,
        tooltip: '',
        label: '',
        partialName: '',
        fullyQualifiedName: '',
        // Enhanced form rules and validation properties
        rules: {
            maxLength: null,
            minLength: null,
            required: false,
            readOnly: false,
            hidden: false,
            noExport: false,
            locked: false,
            format: null,
            mask: null,
            validate: null,
            calculate: null,
            defaultStyle: null,
            richText: false,
            fileSelect: false,
            multiSelect: false,
            sort: false,
            spellCheck: true,
            scrollLongText: false,
            password: false,
            commitOnSelChange: false,
            textAlignment: null
        }
    };

    try {
        // Get basic field properties
        fieldData.tooltip = getTooltip(field);
        fieldData.partialName = getPartialName(field);
        fieldData.fullyQualifiedName = getFullyQualifiedName(field);
        fieldData.isReadOnly = getReadOnlyStatus(field);

        // Type-specific data extraction
        if (field.constructor.name === 'PDFTextField') {
            fieldData.isMultiline = getMultilineStatus(field);
            fieldData.maxLength = getMaxLength(field);
        } else if (field.constructor.name === 'PDFDropdown') {
            fieldData.options = getDropdownOptions(field);
            fieldData.isEditable = getEditableStatus(field);
        } else if (field.constructor.name === 'PDFCheckBox') {
            fieldData.isChecked = getCheckedStatus(field);
        } else if (field.constructor.name === 'PDFRadioGroup') {
            fieldData.options = getRadioOptions(field);
            fieldData.selectedOption = getSelectedOption(field);
        }

        // Extract position and size information
        fieldData.position = getFieldPosition(field);
        fieldData.size = getFieldSize(field);

        // Extract comprehensive form rules and validation
        fieldData.rules = extractFormRules(field);

        // Set label (fallback to name)
        fieldData.label = fieldData.tooltip || fieldData.partialName || fieldData.name;

    } catch (error) {
        console.warn(`Warning: Error extracting data for field ${fieldData.name}:`, error.message);
    }

    return fieldData;
}

function getFieldType(field) {
    const constructorName = field.constructor.name;
    const typeMap = {
        'PDFTextField': 'text',
        'PDFDropdown': 'dropdown',
        'PDFCheckBox': 'checkbox',
        'PDFRadioGroup': 'radio',
        'PDFButton': 'button',
        'PDFSignature': 'signature'
    };
    return typeMap[constructorName] || 'unknown';
}

function getFieldValue(field) {
    try {
        const constructorName = field.constructor.name;
        if (constructorName === 'PDFTextField') return field.getText() || '';
        if (constructorName === 'PDFDropdown') return field.getSelected() || null;
        if (constructorName === 'PDFCheckBox') return field.isChecked() || false;
        if (constructorName === 'PDFRadioGroup') return field.getSelected() || null;
        return null;
    } catch (error) {
        return null;
    }
}

function getDefaultValue(field) {
    try {
        return (typeof field.getDefaultValue === 'function') ? field.getDefaultValue() : null;
    } catch (error) {
        return null;
    }
}

function getTooltip(field) {
    try {
        return (typeof field.getTooltip === 'function') ? field.getTooltip() : '';
    } catch (error) {
        return '';
    }
}

function getPartialName(field) {
    try {
        return (typeof field.getPartialName === 'function') ? field.getPartialName() : '';
    } catch (error) {
        return '';
    }
}

function getFullyQualifiedName(field) {
    try {
        return (typeof field.getFullyQualifiedName === 'function') ? field.getFullyQualifiedName() : field.getName();
    } catch (error) {
        return field.getName();
    }
}

function getReadOnlyStatus(field) {
    try {
        return (typeof field.isReadOnly === 'function') ? field.isReadOnly() : false;
    } catch (error) {
        return false;
    }
}

function getMultilineStatus(field) {
    try {
        return (typeof field.isMultiline === 'function') ? field.isMultiline() : false;
    } catch (error) {
        return false;
    }
}

function getMaxLength(field) {
    try {
        return (typeof field.getMaxLength === 'function') ? field.getMaxLength() : null;
    } catch (error) {
        return null;
    }
}

function getDropdownOptions(field) {
    try {
        return (typeof field.getOptions === 'function') ? field.getOptions() : [];
    } catch (error) {
        return [];
    }
}

function getEditableStatus(field) {
    try {
        return (typeof field.isEditable === 'function') ? field.isEditable() : false;
    } catch (error) {
        return false;
    }
}

function getCheckedStatus(field) {
    try {
        return (typeof field.isChecked === 'function') ? field.isChecked() : false;
    } catch (error) {
        return false;
    }
}

function getRadioOptions(field) {
    try {
        return (typeof field.getOptions === 'function') ? field.getOptions() : [];
    } catch (error) {
        return [];
    }
}

function getSelectedOption(field) {
    try {
        return (typeof field.getSelected === 'function') ? field.getSelected() : null;
    } catch (error) {
        return null;
    }
}

function getFieldPosition(field) {
    try {
        if (field.acroField && typeof field.acroField.getWidgets === 'function') {
            const widgets = field.acroField.getWidgets();
            if (widgets && widgets.length > 0) {
                const widget = widgets[0];
                if (typeof widget.getRectangle === 'function') {
                    const rect = widget.getRectangle();
                    if (rect) {
                        return { x: rect.x || 0, y: rect.y || 0 };
                    }
                }
            }
        }
        return null;
    } catch (error) {
        return null;
    }
}

function getFieldSize(field) {
    try {
        if (field.acroField && typeof field.acroField.getWidgets === 'function') {
            const widgets = field.acroField.getWidgets();
            if (widgets && widgets.length > 0) {
                const widget = widgets[0];
                if (typeof widget.getRectangle === 'function') {
                    const rect = widget.getRectangle();
                    if (rect) {
                        return { width: rect.width || 0, height: rect.height || 0 };
                    }
                }
            }
        }
        return null;
    } catch (error) {
        return null;
    }
}

function extractAppearanceProperties(field) {
    const appearance = {
        fontSize: null,
        fontColor: null,
        backgroundColor: null,
        borderColor: null,
        borderWidth: null,
        textAlignment: null
    };

    try {
        if (field.acroField && typeof field.acroField.getDefaultAppearance === 'function') {
            const da = field.acroField.getDefaultAppearance();
            if (da) {
                const daStr = da.toString();
                const fontSizeMatch = daStr.match(/(\d+(?:\.\d+)?)\s+Tf/);
                if (fontSizeMatch) {
                    appearance.fontSize = parseFloat(fontSizeMatch[1]);
                }
            }
        }
    } catch (error) {
        // Continue with defaults
    }

    return appearance;
}

/**
 * Extract comprehensive form rules and validation properties
 * @param {Object} field - PDF form field
 * @returns {Object} Form rules and validation properties
 */
function extractFormRules(field) {
    const rules = {
        maxLength: null,
        minLength: null,
        required: false,
        readOnly: false,
        hidden: false,
        noExport: false,
        locked: false,
        format: null,
        mask: null,
        validate: null,
        calculate: null,
        defaultStyle: null,
        richText: false,
        fileSelect: false,
        multiSelect: false,
        sort: false,
        spellCheck: true,
        scrollLongText: false,
        password: false,
        commitOnSelChange: false,
        textAlignment: null
    };

    try {
        // Extract basic field properties
        rules.readOnly = getReadOnlyStatus(field);

        // Extract max length for text fields
        if (field.constructor.name === 'PDFTextField') {
            rules.maxLength = getMaxLength(field);
        }

        // Extract basic field properties without complex flag parsing
        if (field.acroField) {
            try {
                // Try to extract some basic properties if available
                if (typeof field.acroField.hasFlag === 'function') {
                    // Check for common flags without detailed parsing
                    rules.required = field.acroField.hasFlag ? field.acroField.hasFlag(2) : false; // Required flag
                    rules.readOnly = field.acroField.hasFlag ? field.acroField.hasFlag(1) : false; // ReadOnly flag
                }
            } catch (error) {
                // Continue with defaults
            }
        }

        // Type-specific rule extraction
        const fieldType = getFieldType(field);
        
        if (fieldType === 'text') {
            // Try to extract character limits from field dictionary
            if (field.acroField && field.acroField.dict) {
                try {
                    const dict = field.acroField.dict;
                    if (dict.get && typeof dict.get === 'function') {
                        // Look for character limit in dictionary
                        const maxLen = dict.get('MaxLen');
                        if (maxLen && typeof maxLen.value === 'number') {
                            rules.maxLength = maxLen.value;
                        }
                    }
                } catch (e) {
                    // Dictionary access failed
                }
            }
        } else if (fieldType === 'dropdown') {
            // For dropdown fields, we can check for editable options
            try {
                if (field.constructor.name === 'PDFDropdown') {
                    rules.multiSelect = false; // Dropdowns are single-select by default
                }
            } catch (e) {
                // Continue with defaults
            }
        }

    } catch (error) {
        console.warn(`Warning: Error extracting rules for field ${field.getName()}:`, error.message);
    }

    return rules;
}

/**
 * Extract page information from field name
 * @param {string} fieldName - Field name
 * @returns {string} Page identifier
 */
function extractPageFromFieldName(fieldName) {
    if (!fieldName) return 'Page1';
    
    // Look for Page1, Page2, etc. in field name
    const pageMatch = fieldName.match(/Page(\d+)/i);
    if (pageMatch) {
        return `Page${pageMatch[1]}`;
    }

    // Look for other page indicators
    const pagePatterns = [
        /\.p(\d+)\[/i,  // .p1[, .p2[
        /page_(\d+)/i,  // page_1, page_2
        /pg(\d+)/i      // pg1, pg2
    ];

    for (const pattern of pagePatterns) {
        const match = fieldName.match(pattern);
        if (match) {
            return `Page${match[1]}`;
        }
    }

    return 'Page1'; // Default to Page1 if no page info found
}

export { extractPdfFormData };
