/**
 * Form 5500 Schema Parser
 * 
 * Dynamically parses DOL XSD schemas (2024) and generates a complete JSON blueprint.
 * This blueprint is the SINGLE SOURCE OF TRUTH for XML generation.
 * 
 * Architecture:
 * 1. Parse all 4 required XSD files: Filing.xsd, Form5500.xsd, efastTypes.xsd, MessageTypes.xsd
 * 2. Resolve all type references and includes
 * 3. Build a complete JSON tree with:
 *    - Element order (from xs:sequence)
 *    - Choice groups (xs:choice)
 *    - Required/optional (minOccurs)
 *    - Type constraints (patterns, enumerations, length limits)
 * 4. Cache the blueprint for reuse
 * 
 * @module Form5500SchemaParser
 */

import fs from 'fs';
import path from 'path';
import { XMLParser } from 'fast-xml-parser';

const EFAST_NAMESPACE = 'http://efast.gov/2024';
const EFAST_PREFIX = 'efast';

/**
 * Form5500 Schema Parser
 * Parses XSD files and builds a complete JSON blueprint
 */
class Form5500SchemaParser {
    constructor(schemaDir) {
        this.schemaDir = schemaDir;
        this.simpleTypes = new Map();
        this.complexTypes = new Map();
        this.globalElements = new Map();
        this.parsedFiles = new Set();

        this.xmlParser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: '@_',
            textNodeName: '#text',
            parseAttributeValue: false, // Keep as strings
            trimValues: true,
            isArray: (name) => [
                'xs:element', 'xsd:element',
                'xs:attribute', 'xsd:attribute',
                'xs:enumeration', 'xsd:enumeration',
                'xs:sequence', 'xsd:sequence',
                'xs:choice', 'xsd:choice',
                'xs:include', 'xsd:include'
            ].includes(name)
        });
    }

    /**
     * Parse all schemas and generate the complete blueprint
     * @returns {Object} Complete JSON blueprint for Form 5500
     */
    async parse() {
        console.log('[Form5500SchemaParser] Starting schema parsing...');

        // Parse efastTypes.xsd first (contains all type definitions)
        await this.parseFile('efastTypes.xsd');

        // Parse Form5500.xsd (Form5500Type and SponsorDfeType)
        await this.parseFile('Form5500.xsd');

        // Parse Filing.xsd but skip missing includes (we only need Form5500)
        await this.parseFilingSchema('Filing.xsd');

        console.log(`[Form5500SchemaParser] Parsed ${this.simpleTypes.size} simple types, ${this.complexTypes.size} complex types`);

        // Generate the complete blueprint
        return this.generateBlueprint();
    }

    /**
     * Parse Filing.xsd specifically (handles missing includes gracefully)
     */
    async parseFilingSchema(filename) {
        if (this.parsedFiles.has(filename)) return;

        const filePath = path.join(this.schemaDir, filename);
        if (!fs.existsSync(filePath)) {
            console.warn(`[Form5500SchemaParser] File not found: ${filename}`);
            return;
        }

        console.log(`[Form5500SchemaParser] Parsing: ${filename}`);
        this.parsedFiles.add(filename);

        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = this.xmlParser.parse(content);

        const schema = parsed['xs:schema'] || parsed['xsd:schema'];
        if (!schema) {
            console.warn(`[Form5500SchemaParser] No schema element in ${filename}`);
            return;
        }

        // Skip includes - we only need Form5500 types which are already parsed
        // from efastTypes.xsd and Form5500.xsd

        // Process simple types
        const simpleTypes = this.toArray(schema['xs:simpleType'] || schema['xsd:simpleType']);
        for (const type of simpleTypes) {
            if (type?.['@_name']) {
                this.simpleTypes.set(type['@_name'], this.parseSimpleType(type));
            }
        }

        // Process complex types
        const complexTypes = this.toArray(schema['xs:complexType'] || schema['xsd:complexType']);
        for (const type of complexTypes) {
            if (type?.['@_name']) {
                this.complexTypes.set(type['@_name'], this.parseComplexType(type));
            }
        }

        // Process global elements
        const elements = this.toArray(schema['xs:element'] || schema['xsd:element']);
        for (const elem of elements) {
            if (elem?.['@_name']) {
                this.globalElements.set(elem['@_name'], this.parseElement(elem));
            }
        }
    }

    /**
     * Parse a single XSD file
     */
    async parseFile(filename) {
        if (this.parsedFiles.has(filename)) return;

        const filePath = path.join(this.schemaDir, filename);
        if (!fs.existsSync(filePath)) {
            console.warn(`[Form5500SchemaParser] File not found: ${filename}`);
            return;
        }

        console.log(`[Form5500SchemaParser] Parsing: ${filename}`);
        this.parsedFiles.add(filename);

        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = this.xmlParser.parse(content);

        const schema = parsed['xs:schema'] || parsed['xsd:schema'];
        if (!schema) {
            console.warn(`[Form5500SchemaParser] No schema element in ${filename}`);
            return;
        }

        // Process includes
        const includes = this.toArray(schema['xs:include'] || schema['xsd:include']);
        for (const inc of includes) {
            if (inc?.['@_schemaLocation']) {
                await this.parseFile(inc['@_schemaLocation']);
            }
        }

        // Process simple types
        const simpleTypes = this.toArray(schema['xs:simpleType'] || schema['xsd:simpleType']);
        for (const type of simpleTypes) {
            if (type?.['@_name']) {
                this.simpleTypes.set(type['@_name'], this.parseSimpleType(type));
            }
        }

        // Process complex types
        const complexTypes = this.toArray(schema['xs:complexType'] || schema['xsd:complexType']);
        for (const type of complexTypes) {
            if (type?.['@_name']) {
                this.complexTypes.set(type['@_name'], this.parseComplexType(type));
            }
        }

        // Process global elements
        const elements = this.toArray(schema['xs:element'] || schema['xsd:element']);
        for (const elem of elements) {
            if (elem?.['@_name']) {
                this.globalElements.set(elem['@_name'], this.parseElement(elem));
            }
        }
    }

    /**
     * Parse a simple type definition
     */
    parseSimpleType(type) {
        const def = {
            name: type['@_name'],
            kind: 'simple',
            base: null,
            pattern: null,
            enumeration: [],
            minLength: null,
            maxLength: null,
            totalDigits: null,
            fractionDigits: null,
            minInclusive: null,
            maxInclusive: null,
            documentation: this.getDocumentation(type),
            errorText: this.getErrorText(type)
        };

        const restriction = type['xs:restriction'] || type['xsd:restriction'];
        if (restriction) {
            def.base = restriction['@_base'];

            // Pattern
            const pattern = restriction['xs:pattern'] || restriction['xsd:pattern'];
            if (pattern) {
                def.pattern = Array.isArray(pattern) ? pattern[0]['@_value'] : pattern['@_value'];
            }

            // Enumeration
            const enums = this.toArray(restriction['xs:enumeration'] || restriction['xsd:enumeration']);
            def.enumeration = enums.filter(e => e).map(e => e['@_value']);

            // Length constraints
            const minLen = restriction['xs:minLength'] || restriction['xsd:minLength'];
            const maxLen = restriction['xs:maxLength'] || restriction['xsd:maxLength'];
            if (minLen) def.minLength = parseInt(minLen['@_value']);
            if (maxLen) def.maxLength = parseInt(maxLen['@_value']);

            // Numeric constraints
            const totalDigits = restriction['xs:totalDigits'] || restriction['xsd:totalDigits'];
            const fractionDigits = restriction['xs:fractionDigits'] || restriction['xsd:fractionDigits'];
            const minInc = restriction['xs:minInclusive'] || restriction['xsd:minInclusive'];
            const maxInc = restriction['xs:maxInclusive'] || restriction['xsd:maxInclusive'];

            if (totalDigits) def.totalDigits = parseInt(totalDigits['@_value']);
            if (fractionDigits) def.fractionDigits = parseInt(fractionDigits['@_value']);
            if (minInc) def.minInclusive = parseFloat(minInc['@_value']);
            if (maxInc) def.maxInclusive = parseFloat(maxInc['@_value']);
        }

        return def;
    }

    /**
     * Parse a complex type definition
     */
    parseComplexType(type) {
        const def = {
            name: type['@_name'],
            kind: 'complex',
            children: [],
            documentation: this.getDocumentation(type)
        };

        // Handle sequence
        const sequence = type['xs:sequence'] || type['xsd:sequence'];
        if (sequence) {
            def.children = this.parseSequence(sequence);
        }

        // Handle choice at top level
        const choice = type['xs:choice'] || type['xsd:choice'];
        if (choice) {
            def.children = [{
                kind: 'choice',
                minOccurs: this.parseOccurs(choice['@_minOccurs'], 1),
                maxOccurs: this.parseMaxOccurs(choice['@_maxOccurs']),
                options: this.parseChoiceOptions(choice)
            }];
        }

        // Handle complexContent (extension/restriction)
        const complexContent = type['xs:complexContent'] || type['xsd:complexContent'];
        if (complexContent) {
            const extension = complexContent['xs:extension'] || complexContent['xsd:extension'];
            if (extension) {
                def.base = extension['@_base'];
                const extSeq = extension['xs:sequence'] || extension['xsd:sequence'];
                if (extSeq) {
                    def.children = this.parseSequence(extSeq);
                }
            }
        }

        return def;
    }

    /**
     * Parse a sequence of elements
     */
    parseSequence(sequence) {
        const children = [];
        const seqArray = this.toArray(sequence);

        for (const seq of seqArray) {
            // Process elements
            const elements = this.toArray(seq['xs:element'] || seq['xsd:element']);
            for (const elem of elements) {
                if (elem) children.push(this.parseElement(elem));
            }

            // Process nested choices
            const choices = this.toArray(seq['xs:choice'] || seq['xsd:choice']);
            for (const choice of choices) {
                if (choice) {
                    children.push({
                        kind: 'choice',
                        minOccurs: this.parseOccurs(choice['@_minOccurs'], 1),
                        maxOccurs: this.parseMaxOccurs(choice['@_maxOccurs']),
                        options: this.parseChoiceOptions(choice)
                    });
                }
            }
        }

        return children;
    }

    /**
     * Parse choice options
     */
    parseChoiceOptions(choice) {
        const options = [];

        // Elements in choice
        const elements = this.toArray(choice['xs:element'] || choice['xsd:element']);
        for (const elem of elements) {
            if (elem) options.push(this.parseElement(elem));
        }

        // Sequences in choice
        const sequences = this.toArray(choice['xs:sequence'] || choice['xsd:sequence']);
        for (const seq of sequences) {
            if (seq) {
                options.push({
                    kind: 'sequence',
                    children: this.parseSequence(seq)
                });
            }
        }

        return options;
    }

    /**
     * Parse an element definition
     */
    parseElement(elem) {
        // Handle element references (ref="FilingHeader")
        const refName = elem['@_ref'];
        if (refName) {
            // This is a reference to a global element
            const cleanRef = refName.replace(/^.*:/, '');
            const globalElem = this.globalElements.get(cleanRef);
            if (globalElem) {
                return {
                    ...globalElem,
                    minOccurs: this.parseOccurs(elem['@_minOccurs'], globalElem.minOccurs || 1),
                    maxOccurs: this.parseMaxOccurs(elem['@_maxOccurs']) || globalElem.maxOccurs || 1
                };
            }
            // Reference not found - return placeholder with name
            return {
                kind: 'element',
                name: cleanRef,
                type: null,
                minOccurs: this.parseOccurs(elem['@_minOccurs'], 1),
                maxOccurs: this.parseMaxOccurs(elem['@_maxOccurs']),
                isReference: true
            };
        }

        const def = {
            kind: 'element',
            name: elem['@_name'],
            type: elem['@_type']?.replace(/^.*:/, ''), // Remove namespace prefix
            minOccurs: this.parseOccurs(elem['@_minOccurs'], 1),
            maxOccurs: this.parseMaxOccurs(elem['@_maxOccurs']),
            default: elem['@_default'],
            documentation: this.getDocumentation(elem)
        };

        // Handle inline complex type
        const inlineComplex = elem['xs:complexType'] || elem['xsd:complexType'];
        if (inlineComplex) {
            def.inlineType = {
                kind: 'complex',
                children: []
            };

            const seq = inlineComplex['xs:sequence'] || inlineComplex['xsd:sequence'];
            if (seq) {
                def.inlineType.children = this.parseSequence(seq);
            }

            const choice = inlineComplex['xs:choice'] || inlineComplex['xsd:choice'];
            if (choice) {
                def.inlineType.children = [{
                    kind: 'choice',
                    minOccurs: this.parseOccurs(choice['@_minOccurs'], 1),
                    maxOccurs: this.parseMaxOccurs(choice['@_maxOccurs']),
                    options: this.parseChoiceOptions(choice)
                }];
            }
        }

        return def;
    }

    /**
     * Generate the complete blueprint
     */
    generateBlueprint() {
        // Build Filing structure
        const filingType = this.complexTypes.get('FilingType');
        const filingHeaderType = this.complexTypes.get('FilingHeaderType');
        const form5500Type = this.complexTypes.get('Form5500Type');

        const blueprint = {
            namespace: EFAST_NAMESPACE,
            prefix: EFAST_PREFIX,
            version: '2024',
            generatedAt: new Date().toISOString(),

            // Type constraints for validation
            types: this.buildTypeConstraints(),

            // The Filing structure (root element)
            Filing: this.expandElement({
                kind: 'element',
                name: 'Filing',
                type: 'FilingType',
                minOccurs: 1,
                maxOccurs: 1
            })
        };

        return blueprint;
    }

    /**
     * Expand an element with its type definition
     */
    expandElement(elem, depth = 0) {
        if (depth > 15) return elem; // Prevent infinite recursion

        // Handle element references that weren't resolved during parsing
        if (elem.isReference && elem.name) {
            // Try to find the global element now
            const globalElem = this.globalElements.get(elem.name);
            if (globalElem && !globalElem.isReference) {
                return this.expandElement({
                    ...globalElem,
                    minOccurs: elem.minOccurs,
                    maxOccurs: elem.maxOccurs
                }, depth);
            }

            // Try to find a type with the same name (e.g., FilingDataType for FilingData)
            const typeName = elem.name + 'Type';
            const complexType = this.complexTypes.get(typeName);
            if (complexType) {
                return {
                    _name: elem.name,
                    _required: elem.minOccurs > 0,
                    _maxOccurs: elem.maxOccurs,
                    _type: 'complex',
                    _children: complexType.children.map(child =>
                        this.expandChild(child, depth + 1)
                    )
                };
            }
        }

        const expanded = {
            _name: elem.name,
            _required: elem.minOccurs > 0,
            _maxOccurs: elem.maxOccurs,
            _documentation: elem.documentation
        };

        // Handle inline complex type
        if (elem.inlineType) {
            expanded._type = 'complex';
            expanded._children = elem.inlineType.children.map(child =>
                this.expandChild(child, depth + 1)
            );
            return expanded;
        }

        // Handle typed element
        if (elem.type) {
            const complexType = this.complexTypes.get(elem.type);
            if (complexType) {
                expanded._type = 'complex';
                expanded._children = complexType.children.map(child =>
                    this.expandChild(child, depth + 1)
                );
                return expanded;
            }

            const simpleType = this.simpleTypes.get(elem.type);
            if (simpleType) {
                expanded._type = elem.type;
                expanded._simpleType = simpleType;
                return expanded;
            }

            // Assume built-in type
            expanded._type = elem.type;
        }

        return expanded;
    }

    /**
     * Expand a child node (element, choice, or sequence)
     */
    expandChild(child, depth) {
        if (child.kind === 'element') {
            return this.expandElement(child, depth);
        }

        if (child.kind === 'choice') {
            return {
                _choice: true,
                _required: child.minOccurs > 0,
                _options: child.options.map(opt => this.expandChild(opt, depth))
            };
        }

        if (child.kind === 'sequence') {
            return {
                _sequence: true,
                _children: child.children.map(c => this.expandChild(c, depth))
            };
        }

        // If child is already in expanded format (from an element reference), return as-is
        if (child._name) {
            return child;
        }

        return child;
    }

    /**
     * Build type constraints map for validation
     */
    buildTypeConstraints() {
        const constraints = {};

        for (const [name, type] of this.simpleTypes) {
            constraints[name] = {
                base: type.base,
                pattern: type.pattern,
                enumeration: type.enumeration,
                minLength: type.minLength,
                maxLength: type.maxLength,
                totalDigits: type.totalDigits,
                fractionDigits: type.fractionDigits,
                minInclusive: type.minInclusive,
                maxInclusive: type.maxInclusive,
                errorText: type.errorText || type.documentation
            };
        }

        return constraints;
    }

    // === UTILITY METHODS ===

    toArray(val) {
        if (!val) return [];
        return Array.isArray(val) ? val : [val];
    }

    parseOccurs(val, defaultVal) {
        if (val === undefined || val === null) return defaultVal;
        return parseInt(val, 10);
    }

    parseMaxOccurs(val) {
        if (val === 'unbounded') return Infinity;
        if (val === undefined || val === null) return 1;
        return parseInt(val, 10);
    }

    getDocumentation(node) {
        const annotation = node['xs:annotation'] || node['xsd:annotation'];
        if (!annotation) return null;
        const doc = annotation['xs:documentation'] || annotation['xsd:documentation'];
        if (!doc) return null;
        return typeof doc === 'string' ? doc : (doc['#text'] || null);
    }

    getErrorText(node) {
        const annotation = node['xs:annotation'] || node['xsd:annotation'];
        if (!annotation) return null;
        const appinfo = annotation['xs:appinfo'] || annotation['xsd:appinfo'];
        if (!appinfo) return null;
        const errorText = appinfo['ErrorText'];
        return typeof errorText === 'string' ? errorText : (errorText?.['#text'] || null);
    }
}

/**
 * Parse Form 5500 schemas and generate blueprint
 * @param {string} schemaDir - Directory containing XSD files
 * @returns {Promise<Object>} Complete blueprint
 */
export async function parseForm5500Schema(schemaDir) {
    const parser = new Form5500SchemaParser(schemaDir);
    return await parser.parse();
}

export { Form5500SchemaParser };
export default Form5500SchemaParser;
