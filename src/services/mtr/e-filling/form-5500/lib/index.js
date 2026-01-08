/**
 * Form 5500 E-Filing Library
 * 
 * Production-ready, XSD-based XML generation for DOL EFAST2 Form 5500.
 * 
 * ARCHITECTURE:
 * 
 *   1. XSD Schemas (DOL 2024) → Form5500SchemaParser → JSON Blueprint
 *   2. AI Values (flat key-value) → Form5500XmlBuilder → Valid XML
 *   3. XML → XMLValidator → Validated Result
 * 
 * KEY PRINCIPLES:
 *   - AI NEVER generates XML, only flat key-value pairs
 *   - XML is built DETERMINISTICALLY by walking the schema blueprint
 *   - Element ORDER follows XSD sequence exactly
 *   - CHOICE groups handled correctly (only one option output)
 *   - Type validation happens BEFORE XML generation
 * 
 * @module form-5500/lib
 */

// ========================================
// CORE MODULES
// ========================================

// Schema Parser - Parses DOL XSD schemas and generates JSON blueprint
export { Form5500SchemaParser, parseForm5500Schema } from './Form5500SchemaParser.js';

// XML Builder - Deterministic, schema-driven XML generation
export { Form5500XmlBuilder, createForm5500XmlBuilder } from './Form5500XmlBuilder.js';

// XML Validator - Validates generated XML against XSD schemas
export { XMLValidator, createXMLValidator } from './xmlValidator.js';

// Field Mapper - AI context generation and value normalization
export {
    FORM5500_FIELDS,
    getFieldDefinition,
    getRequiredFields,
    generateAIContext,
    normalizeValues,
    validateFields
} from './fieldMapper.js';
