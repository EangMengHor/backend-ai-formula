/**
 * XSD Parser Module for EFAST2 Form 5500
 * 
 * Parses DOL XSD schema files and extracts:
 * - Element definitions with types
 * - Required vs optional elements
 * - Sequences and ordering
 * - Choice elements (US vs Foreign addresses)
 * - Type constraints (patterns, enumerations, min/max)
 * 
 * @module xsdParser
 */

import fs from 'fs';
import path from 'path';
import { XMLParser } from 'fast-xml-parser';

// EFAST2 Namespace - Using 2024 as DOL only supports 2022-2024
const EFAST_NAMESPACE = 'http://efast.gov/2024';

/**
 * XSD Parser Class
 * Parses XSD files and builds internal schema representation
 */
class XSDParser {
    constructor(schemaDir) {
        this.schemaDir = schemaDir;
        this.types = new Map();        // Store simple/complex type definitions
        this.elements = new Map();     // Store global element definitions
        this.parsedFiles = new Set();  // Track parsed files to avoid circular includes

        this.xmlParser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: '@_',
            textNodeName: '#text',
            parseAttributeValue: true,
            trimValues: true,
            isArray: (name) => {
                // Elements that can appear multiple times
                return ['xs:element', 'xsd:element', 'xs:attribute', 'xsd:attribute',
                    'xs:enumeration', 'xsd:enumeration', 'xs:sequence', 'xsd:sequence',
                    'xs:choice', 'xsd:choice', 'xs:include', 'xsd:include'].includes(name);
            }
        });
    }

    /**
     * Parse all schema files starting from Filing.xsd
     * @returns {Object} Complete schema definition
     */
    async parseSchemas() {
        console.log('[XSDParser] Starting schema parsing...');

        // Parse main filing schema (includes all others)
        await this.parseFile('Filing.xsd');

        // Build the complete schema structure
        const schema = this.buildSchemaStructure();

        console.log(`[XSDParser] Parsed ${this.types.size} types and ${this.elements.size} elements`);

        return schema;
    }

    /**
     * Parse a single XSD file
     * @param {string} filename - XSD filename
     */
    async parseFile(filename) {
        if (this.parsedFiles.has(filename)) {
            return; // Already parsed
        }

        const filePath = path.join(this.schemaDir, filename);

        if (!fs.existsSync(filePath)) {
            console.warn(`[XSDParser] Schema file not found: ${filePath}`);
            return;
        }

        console.log(`[XSDParser] Parsing: ${filename}`);
        this.parsedFiles.add(filename);

        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = this.xmlParser.parse(content);

        // Get schema element (handle both xs: and xsd: prefixes)
        const schema = parsed['xs:schema'] || parsed['xsd:schema'];
        if (!schema) {
            console.warn(`[XSDParser] No schema element found in ${filename}`);
            return;
        }

        // Process includes first
        await this.processIncludes(schema);

        // Process type definitions
        this.processSimpleTypes(schema);
        this.processComplexTypes(schema);

        // Process global elements
        this.processGlobalElements(schema);
    }

    /**
     * Process xs:include elements
     */
    async processIncludes(schema) {
        const includes = schema['xs:include'] || schema['xsd:include'] || [];

        for (const inc of includes) {
            const location = inc['@_schemaLocation'];
            if (location) {
                await this.parseFile(location);
            }
        }
    }

    /**
     * Process simple type definitions
     */
    processSimpleTypes(schema) {
        const simpleTypes = schema['xs:simpleType'] || schema['xsd:simpleType'] || [];
        const types = Array.isArray(simpleTypes) ? simpleTypes : [simpleTypes];

        for (const type of types) {
            if (!type || !type['@_name']) continue;

            const typeDef = {
                name: type['@_name'],
                kind: 'simple',
                base: null,
                pattern: null,
                enumeration: [],
                minLength: null,
                maxLength: null,
                minInclusive: null,
                maxInclusive: null,
                totalDigits: null,
                fractionDigits: null,
                documentation: this.extractDocumentation(type),
                errorText: this.extractErrorText(type)
            };

            // Get restriction
            const restriction = type['xs:restriction'] || type['xsd:restriction'];
            if (restriction) {
                typeDef.base = restriction['@_base'];

                // Pattern
                const pattern = restriction['xs:pattern'] || restriction['xsd:pattern'];
                if (pattern) {
                    typeDef.pattern = Array.isArray(pattern) ? pattern[0]['@_value'] : pattern['@_value'];
                }

                // Enumeration
                const enums = restriction['xs:enumeration'] || restriction['xsd:enumeration'] || [];
                const enumArr = Array.isArray(enums) ? enums : [enums];
                typeDef.enumeration = enumArr.filter(e => e).map(e => ({
                    value: e['@_value'],
                    documentation: this.extractDocumentation(e)
                }));

                // Length constraints
                const minLen = restriction['xs:minLength'] || restriction['xsd:minLength'];
                const maxLen = restriction['xs:maxLength'] || restriction['xsd:maxLength'];
                if (minLen) typeDef.minLength = minLen['@_value'];
                if (maxLen) typeDef.maxLength = maxLen['@_value'];

                // Numeric constraints
                const minInc = restriction['xs:minInclusive'] || restriction['xsd:minInclusive'];
                const maxInc = restriction['xs:maxInclusive'] || restriction['xsd:maxInclusive'];
                const totalDigits = restriction['xs:totalDigits'] || restriction['xsd:totalDigits'];
                const fractionDigits = restriction['xs:fractionDigits'] || restriction['xsd:fractionDigits'];

                if (minInc) typeDef.minInclusive = minInc['@_value'];
                if (maxInc) typeDef.maxInclusive = maxInc['@_value'];
                if (totalDigits) typeDef.totalDigits = totalDigits['@_value'];
                if (fractionDigits) typeDef.fractionDigits = fractionDigits['@_value'];
            }

            this.types.set(typeDef.name, typeDef);
        }
    }

    /**
     * Process complex type definitions
     */
    processComplexTypes(schema) {
        const complexTypes = schema['xs:complexType'] || schema['xsd:complexType'] || [];
        const types = Array.isArray(complexTypes) ? complexTypes : [complexTypes];

        for (const type of types) {
            if (!type || !type['@_name']) continue;

            const typeDef = {
                name: type['@_name'],
                kind: 'complex',
                elements: [],
                attributes: [],
                choice: null,
                documentation: this.extractDocumentation(type)
            };

            // Process sequence
            const sequence = type['xs:sequence'] || type['xsd:sequence'];
            if (sequence) {
                typeDef.elements = this.processSequence(sequence);
            }

            // Process choice at top level
            const choice = type['xs:choice'] || type['xsd:choice'];
            if (choice) {
                typeDef.choice = this.processChoice(choice);
            }

            // Process complexContent (extensions)
            const complexContent = type['xs:complexContent'] || type['xsd:complexContent'];
            if (complexContent) {
                const extension = complexContent['xs:extension'] || complexContent['xsd:extension'];
                if (extension) {
                    typeDef.base = extension['@_base'];
                    const extSeq = extension['xs:sequence'] || extension['xsd:sequence'];
                    if (extSeq) {
                        typeDef.elements = this.processSequence(extSeq);
                    }
                }
            }

            this.types.set(typeDef.name, typeDef);
        }
    }

    /**
     * Process a sequence of elements
     */
    processSequence(sequence) {
        const elements = [];
        const seqArray = Array.isArray(sequence) ? sequence : [sequence];

        for (const seq of seqArray) {
            // Process direct elements
            const elems = seq['xs:element'] || seq['xsd:element'] || [];
            const elemArr = Array.isArray(elems) ? elems : [elems];

            for (const elem of elemArr) {
                if (!elem) continue;
                elements.push(this.parseElement(elem));
            }

            // Process nested choices
            const choices = seq['xs:choice'] || seq['xsd:choice'] || [];
            const choiceArr = Array.isArray(choices) ? choices : [choices];

            for (const choice of choiceArr) {
                if (!choice) continue;
                elements.push({
                    kind: 'choice',
                    minOccurs: choice['@_minOccurs'] !== undefined ? parseInt(choice['@_minOccurs']) : 1,
                    maxOccurs: this.parseMaxOccurs(choice['@_maxOccurs']),
                    options: this.processChoice(choice)
                });
            }
        }

        return elements;
    }

    /**
     * Process a choice element
     */
    processChoice(choice) {
        const options = [];

        const elems = choice['xs:element'] || choice['xsd:element'] || [];
        const elemArr = Array.isArray(elems) ? elems : [elems];

        for (const elem of elemArr) {
            if (!elem) continue;
            options.push(this.parseElement(elem));
        }

        // Nested sequences in choice
        const sequences = choice['xs:sequence'] || choice['xsd:sequence'] || [];
        const seqArr = Array.isArray(sequences) ? sequences : [sequences];

        for (const seq of seqArr) {
            if (!seq) continue;
            options.push({
                kind: 'sequence',
                elements: this.processSequence(seq)
            });
        }

        return options;
    }

    /**
     * Parse a single element definition
     */
    parseElement(elem) {
        const element = {
            kind: 'element',
            name: elem['@_name'] || elem['@_ref'],
            type: elem['@_type'],
            ref: elem['@_ref'],
            minOccurs: elem['@_minOccurs'] !== undefined ? parseInt(elem['@_minOccurs']) : 1,
            maxOccurs: this.parseMaxOccurs(elem['@_maxOccurs']),
            default: elem['@_default'],
            documentation: this.extractDocumentation(elem)
        };

        // Handle inline complex type
        const inlineComplex = elem['xs:complexType'] || elem['xsd:complexType'];
        if (inlineComplex) {
            element.inlineType = {
                kind: 'complex',
                elements: []
            };

            const seq = inlineComplex['xs:sequence'] || inlineComplex['xsd:sequence'];
            if (seq) {
                element.inlineType.elements = this.processSequence(seq);
            }

            const choice = inlineComplex['xs:choice'] || inlineComplex['xsd:choice'];
            if (choice) {
                element.inlineType.choice = this.processChoice(choice);
            }
        }

        return element;
    }

    /**
     * Process global element definitions
     */
    processGlobalElements(schema) {
        const elements = schema['xs:element'] || schema['xsd:element'] || [];
        const elemArr = Array.isArray(elements) ? elements : [elements];

        for (const elem of elemArr) {
            if (!elem || !elem['@_name']) continue;

            const element = this.parseElement(elem);
            this.elements.set(element.name, element);
        }
    }

    /**
     * Parse maxOccurs value (handles 'unbounded')
     */
    parseMaxOccurs(value) {
        if (value === 'unbounded') return Infinity;
        if (value === undefined) return 1;
        return parseInt(value);
    }

    /**
     * Extract documentation from xs:annotation
     */
    extractDocumentation(node) {
        const annotation = node['xs:annotation'] || node['xsd:annotation'];
        if (!annotation) return null;

        const doc = annotation['xs:documentation'] || annotation['xsd:documentation'];
        if (!doc) return null;

        if (typeof doc === 'string') return doc;
        if (doc['#text']) return doc['#text'];
        return null;
    }

    /**
     * Extract error text from xs:appinfo
     */
    extractErrorText(node) {
        const annotation = node['xs:annotation'] || node['xsd:annotation'];
        if (!annotation) return null;

        const appinfo = annotation['xs:appinfo'] || annotation['xsd:appinfo'];
        if (!appinfo) return null;

        const errorText = appinfo['ErrorText'];
        if (typeof errorText === 'string') return errorText;
        if (errorText && errorText['#text']) return errorText['#text'];
        return null;
    }

    /**
     * Build the final schema structure for Form 5500
     */
    buildSchemaStructure() {
        // Get Form5500Type definition
        const form5500Type = this.types.get('Form5500Type');
        const filingHeaderType = this.types.get('FilingHeaderType');
        const sponsorDfeType = this.types.get('SponsorDfeType');
        const adminType = this.types.get('AdminType');

        return {
            namespace: EFAST_NAMESPACE,
            version: '2024v01.00',
            types: Object.fromEntries(this.types),
            elements: Object.fromEntries(this.elements),
            form5500: form5500Type ? this.expandType(form5500Type) : null,
            filingHeader: filingHeaderType ? this.expandType(filingHeaderType) : null,
            sponsorDfe: sponsorDfeType ? this.expandType(sponsorDfeType) : null,
            administrator: adminType ? this.expandType(adminType) : null
        };
    }

    /**
     * Expand a type definition with resolved references
     */
    expandType(typeDef, depth = 0) {
        if (depth > 10) return typeDef; // Prevent infinite recursion

        const expanded = { ...typeDef };

        if (typeDef.elements) {
            expanded.elements = typeDef.elements.map(elem => {
                if (elem.kind === 'element' && elem.type) {
                    const resolvedType = this.types.get(elem.type.replace(/^.*:/, ''));
                    if (resolvedType) {
                        return {
                            ...elem,
                            resolvedType: resolvedType.kind === 'complex'
                                ? this.expandType(resolvedType, depth + 1)
                                : resolvedType
                        };
                    }
                }
                return elem;
            });
        }

        return expanded;
    }

    /**
     * Get type constraints for validation
     * @param {string} typeName - Type name
     * @returns {Object} Type constraints
     */
    getTypeConstraints(typeName) {
        const cleanName = typeName.replace(/^.*:/, '');
        return this.types.get(cleanName) || null;
    }

    /**
     * Generate field documentation for AI context
     * @returns {string} Markdown documentation
     */
    generateFieldDocumentation() {
        let doc = '# Form 5500 Field Definitions (From XSD Schema)\n\n';

        const form5500Type = this.types.get('Form5500Type');
        if (!form5500Type) {
            return doc + 'Form5500Type not found in schema.\n';
        }

        doc += '## Form 5500 Elements\n\n';
        doc += '| Element | Type | Required | Description | Validation |\n';
        doc += '|---------|------|----------|-------------|------------|\n';

        const elements = form5500Type.elements || [];
        for (const elem of elements) {
            if (elem.kind === 'element') {
                const typeName = elem.type ? elem.type.replace(/^.*:/, '') : 'inline';
                const required = elem.minOccurs > 0 ? 'Yes' : 'No';
                const typeInfo = this.types.get(typeName);

                let validation = '';
                if (typeInfo) {
                    if (typeInfo.pattern) validation = `Pattern: ${typeInfo.pattern}`;
                    if (typeInfo.enumeration && typeInfo.enumeration.length > 0) {
                        validation = `Values: ${typeInfo.enumeration.map(e => e.value).join(', ')}`;
                    }
                    if (typeInfo.totalDigits) validation = `Max ${typeInfo.totalDigits} digits`;
                    if (typeInfo.errorText) validation = typeInfo.errorText;
                }

                doc += `| ${elem.name} | ${typeName} | ${required} | ${elem.documentation || ''} | ${validation} |\n`;
            }
        }

        // Add complex type documentation
        doc += '\n## Complex Types\n\n';

        const complexTypes = ['SponsorDfeType', 'AdminType', 'USAddressType', 'ForeignAddressType'];
        for (const typeName of complexTypes) {
            const type = this.types.get(typeName);
            if (type && type.kind === 'complex') {
                doc += `### ${typeName}\n\n`;
                doc += '| Element | Type | Required |\n';
                doc += '|---------|------|----------|\n';

                for (const elem of type.elements || []) {
                    if (elem.kind === 'element') {
                        const required = elem.minOccurs > 0 ? 'Yes' : 'No';
                        doc += `| ${elem.name} | ${elem.type || 'inline'} | ${required} |\n`;
                    } else if (elem.kind === 'choice') {
                        doc += `| (choice) | - | - |\n`;
                    }
                }
                doc += '\n';
            }
        }

        return doc;
    }
}

/**
 * Parse EFAST2 schemas and return schema definition
 * @param {string} schemaDir - Directory containing XSD files
 * @returns {Promise<Object>} Parsed schema
 */
export async function parseEfastSchemas(schemaDir) {
    const parser = new XSDParser(schemaDir);
    return await parser.parseSchemas();
}

/**
 * Get field documentation for AI context
 * @param {string} schemaDir - Directory containing XSD files
 * @returns {Promise<string>} Field documentation
 */
export async function getFieldDocumentation(schemaDir) {
    const parser = new XSDParser(schemaDir);
    await parser.parseSchemas();
    return parser.generateFieldDocumentation();
}

export { XSDParser };
export default XSDParser;
