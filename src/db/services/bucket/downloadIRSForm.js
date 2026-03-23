// downloadIRSForm.js  →  FINAL, NO MORE BULLSHIT
import envVariables from "../../../config/envConfig.js";
import fs from "fs";
import path from "path";
import { sanitizeFileName } from "../../../utils/utils.js";



export async function downloadIRSForm(formName, destFolder = "") {
    if (destFolder.startsWith("/")) {
        destFolder = destFolder.slice(1);
    }

    const sanitized = sanitizeFileName(formName);
    const fileUrl = `${envVariables.SUPABASE_URL}/storage/v1/object/public/taxfillingdocument/irs-forms-2025/${sanitized}.pdf`;

    // ALWAYS treat the second argument as a FOLDER
    const targetFolder = path.isAbsolute(destFolder)
        ? destFolder
        : path.resolve(process.cwd(), destFolder);   // ← locked to CWD

    const finalFilePath = path.join(targetFolder, `${sanitized}.pdf`);

    console.log("CWD          :", process.cwd());
    console.log("Folder asked :", destFolder);
    console.log("Target folder:", targetFolder);
    console.log("Saving to    :", finalFilePath);
    console.log("---");

    await fs.promises.mkdir(targetFolder, { recursive: true });

    const response = await fetch(fileUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.promises.writeFile(finalFilePath, buffer);

    console.log(`SUCCESS → ${finalFilePath}`);
    return finalFilePath;
}