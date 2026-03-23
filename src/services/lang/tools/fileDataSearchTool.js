import { tool } from "@langchain/core/tools";
import { fileDataVector, textAda002 } from "../../../config/constants.js";
import { queryPinecone } from "../../pineconeStore.js";
import { fileDataToolSchemaDefination } from "./toolSchemaDefination.js";

export default function fileDataTool(userContextObject) {
    if (!userContextObject || !userContextObject.socket || !userContextObject.userId) {
        throw new Error("Invalid user context object provided.");
    }

    const fileDataSearchFn = userContextObject.wrapUserContext(
        async function (ctx, props) {
            const socket = ctx.socket;
            const searchQuery = props.searchQuery || "";
            const numOfDocuments = props.numOfDocuments || 50;
            const fileDataNamespace = ctx.fileDataNamespace || "";

            socket.emitFileData();
            socket.emitLoadingStatus("Reading Uploaded File");
            try {
                let pineConeData = [];
                try {
                    // get file data using the global variables for configration of file data.
                    pineConeData = await queryPinecone(
                        searchQuery || "",
                        typeof numOfDocuments == "number" && numOfDocuments > 50
                            ? numOfDocuments > 100
                                ? 90
                                : numOfDocuments
                            : 50,
                        {
                            indexName: fileDataVector,
                            namespace: fileDataNamespace || "",
                            embeddingModel: textAda002,
                        }
                    );
                    console.log(pineConeData.length, "pinecone data");
                    // check if data is there or not
                    if (!pineConeData || pineConeData.length == 0) {
                        return {
                            res: "No data found in the file for the given query. ignore this tool and move forward with the process",
                        };
                    }
                } catch (error) {
                    return {
                        res: "Error occurred while getting file data ,ignore this and move forward with the process",
                    };
                }
                const fileNames = []
                // merge all the embedded data into one string
                const fileDataMerged = pineConeData
                    .map((item) => {
                        if (item.metadata && item.metadata.fileName && !fileNames.includes(item.metadata.fileName)) {
                            fileNames.push(item.metadata.fileName);
                        }
                        const fileName = item.metadata.fileName || "";
                        if (fileName) {
                            return `<FILECONTENT> File Name: ${fileName} >  ${item.pageContent}<FILECONTENT>`;
                        }
                        return item.pageContent;
                    })
                    .join("<CHUNK>");

                const res = `This is the file that user have uploaded and this is the data that we have extracted from the file(YOU CAN CALL THIS TOOL AGAIN IF YOU WANT FURTHER DETAILS USING THIS DATA):
                ${fileNames.length > 0 ? `file names : ${fileNames.join(", ")}` : " "}
                ${fileDataMerged}`;

                console.log("file data content", res, fileDataMerged, fileNames);
                socket.emitLoadingStatus(
                    `File Read Completed ${fileNames.length > 5
                        ? fileNames
                            .map(item => (item.length > 10 ? "📂 " + item.slice(0, 11) + "..." : "📂 " + item))
                            .slice(0, 5)
                            .join(", ")
                        + " and " + (fileNames.length - 5) + " more files"
                        : fileNames.map(name => "📂 " + name).join(", ")
                    } `
                );

                return {
                    uploadedFileContext: res,
                };
            } catch (error) {
                return "error occurred while getting file data";
            }
        }
    )

    return tool(
        fileDataSearchFn,
        fileDataToolSchemaDefination
    )
}