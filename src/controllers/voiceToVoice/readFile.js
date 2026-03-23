import { fileDataVector, textAda002 } from "../../config/constants.js";
import { queryPinecone } from "../../services/pineconeStore.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function readFiles(req, res) {
    try {
        const { query, namespace } = req.body;

        // 1️⃣ Validate input
        if (!query || typeof query !== "string" || query.trim() === "") {
            return res
                .status(400)
                .json(
                    new apiError(
                        400,
                        "Bad Request",
                        "Query is required and must be a non-empty string"
                    )
                );
        }

        // 2️⃣ Fetch from Pinecone
        let pineConeData;
        try {
            pineConeData = await queryPinecone(query, 30, {
                indexName: fileDataVector,
                namespace: namespace || "",
                embeddingModel: textAda002,
            });
        } catch (err) {
            console.error("Pinecone lookup failed:", err);
            // We return a 200 here so the model can ignore this tool and continue
            return res
                .status(200)
                .json(
                    new apiResponse(
                        200,
                        { fileData: "" },
                        "Error fetching file data—ignoring this tool and continuing."
                    )
                );
        }

        // 3️⃣ Handle “no hits”
        if (!pineConeData || pineConeData.length === 0) {
            return res
                .status(200)
                .json(
                    new apiResponse(
                        200,
                        { fileData: "" },
                        "No data found in the file for the given query—ignoring and moving on."
                    )
                );
        }

        // 4️⃣ Merge your file contents
        const fileNames = [];
        const fileDataMerged = pineConeData
            .map((item) => {
                const name = item.metadata?.fileName || "";
                if (name && !fileNames.includes(name)) fileNames.push(name);
                return name
                    ? `<FILECONTENT> File Name: ${name} >  ${item.pageContent}<FILECONTENT>`
                    : item.pageContent;
            })
            .join("<CHUNK>");

        const responseText = `
This is the file data extracted from uploads:
${fileNames.length > 0 ? `File names: ${fileNames.join(", ")}` : ""}
${fileDataMerged}
(You can call this tool again if you need more details.)
`.trim();

        console.log("file data content:", responseText);

        // 5️⃣ Send final success
        return res
            .status(200)
            .json(new apiResponse(200, { fileData: responseText }, "Success"));

    } catch (error) {
        console.error("Error reading files:", error);
        return res
            .status(500)
            .json(
                new apiError(500, "Internal Server Error", "Failed to read files")
            );
    }
}
