import { mergePDFs } from "../../src/utils/utils.js"
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
(
    async function () {
        const filePath = "forms/f1040sb.pdf";
        // Parse the path
        const dir = path.dirname(filePath);
        const ext = path.extname(filePath);
        const base = path.basename(filePath, ext);

        // Create new file name with UUID

        const merge = await mergePDFs(
            [
                "forms\\processing\\f1040sb_19ce0e35-75a3-4d1b-898c-9a976dcf9183.pdf",
                "forms\\processing\\f1040sa_bd12ac42-4d3c-4eed-bfd6-b51396f45521.pdf"
            ],
            "forms/merged/merged.pdf"
        )

    }
)()