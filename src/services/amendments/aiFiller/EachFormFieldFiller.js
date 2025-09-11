import fs from 'fs';
import { PDFDocument, StandardFonts, PDFTextField, PDFCheckBox, PDFRadioGroup, PDFDropdown, PDFOptionList } from 'pdf-lib';
import { v4 as uuidv4 } from 'uuid';
import path from "path"
export async function fillFormField(pdfPath, formField, value) {
    try {
        // Read the existing PDF
        const pdfBytes = fs.readFileSync(pdfPath);
        const pdfDoc = await PDFDocument.load(pdfBytes);

        const form = pdfDoc.getForm();

        // Accept either { name: "..." } or { formFieldName: "..." }
        const fieldName = formField?.name ?? formField?.formFieldName;
        if (!fieldName) throw new Error(`No field name provided`);

        // Use getField (throws if missing) so we fail fast with a clear error
        let field;
        try {
            field = form.getField(fieldName);
        } catch (e) {
            throw new Error(`Field "${fieldName}" not found in PDF`);
        }

        // Optional but recommended: embed a standard font so text renders everywhere
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

        // Handle common field types
        if (field instanceof PDFTextField) {
            field.setText(String(value ?? ''));
        } else if (field instanceof PDFCheckBox) {
            // Treat several truthy inputs as "checked"
            const truthy =
                value === true ||
                value === 1 ||
                value === '1' ||
                String(value).toLowerCase() === 'yes' ||
                String(value).toLowerCase() === 'on' ||
                String(value).toLowerCase() === 'true';
            if (truthy) field.check();
            else field.uncheck();
        } else if (field instanceof PDFRadioGroup) {
            // For radios, value must match one of the group’s options
            // If your source data uses 1/Yes/On for radios, map that to the actual option name first
            field.select(String(value));
        } else if (field instanceof PDFDropdown || field instanceof PDFOptionList) {
            // Dropdown / listbox
            field.select(String(value));
        } else {
            // Fallback: try method introspection (covers future field types)
            if (typeof field.setText === 'function') {
                field.setText(String(value ?? ''));
            } else if (typeof field.check === 'function' && typeof field.uncheck === 'function') {
                const truthy =
                    value === true ||
                    value === 1 ||
                    value === '1' ||
                    String(value).toLowerCase() === 'yes' ||
                    String(value).toLowerCase() === 'on' ||
                    String(value).toLowerCase() === 'true';
                truthy ? field.check() : field.uncheck();
            } else if (typeof field.select === 'function') {
                field.select(String(value));
            } else {
                console.warn(`Unsupported field type for "${fieldName}"`);
            }
        }

        // Refresh widget appearances so changes are visible in viewers
        form.updateFieldAppearances(font);

        const updatedPdfBytes = await pdfDoc.save();
        fs.writeFileSync(pdfPath, updatedPdfBytes);
    } catch (error) {

        return "error filling the data : Either skip or stop" + error.message

    }
}


export function copyWithUUID(filePath, sessionId = null) {
    try {
        // Parse the path
        const dir = path.dirname(filePath);
        const ext = path.extname(filePath);
        const base = path.basename(filePath, ext);

        // Create session-specific processing directory to prevent concurrent job conflicts
        const timestamp = Date.now();
        const sessionPrefix = sessionId ? `${sessionId}_${timestamp}` : `session_${timestamp}`;
        const processingDir = `processing/${sessionPrefix}`;
        const newFileName = `${base}_${uuidv4()}${ext}`;
        const newFilePath = path.join(dir, processingDir, newFileName);

        console.log(`📁 Copying ${filePath} → ${newFilePath}`);

        // Ensure the session-specific processing directory exists
        const fullProcessingDir = path.join(dir, processingDir);
        if (!fs.existsSync(fullProcessingDir)) {
            fs.mkdirSync(fullProcessingDir, { recursive: true });
        }

        // Verify source file exists before copying
        if (!fs.existsSync(filePath)) {
            throw new Error(`Source file does not exist: ${filePath}`);
        }

        // Copy the file
        fs.copyFileSync(filePath, newFilePath);

        // Verify the copy was successful
        if (!fs.existsSync(newFilePath)) {
            throw new Error(`Failed to create copy at: ${newFilePath}`);
        }

        return newFilePath;
    } catch (error) {
        console.error(`❌ Error in copyWithUUID: ${error.message}`);
        console.error(`   Source: ${filePath}`);
        console.error(`   Session: ${sessionId}`);
        throw error;
    }

}
