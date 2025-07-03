import axios from "axios";
import { dummyPDL } from "../../../dump/PDL.js";
import { getChatSessionData } from "../../db/services/exploitationStore/getChatSessionData.js";
import envVariables from "../../envConfig.js";
import { appendToOSINTDump } from "../../db/services/osint/appendToOSINTDump.js";
import { addDocuments } from "../pineconeStore.js";
import { OpenAIEmbeddings } from "@langchain/openai";
import { embeddingAda2 } from "../lang/llmModels.js";
import { AddOsintNameSpaceToSession } from "../../db/services/osint/AddOsintNameSpaceToSession.js";

export class OSINT {
    constructor({
        sessonId,
        prompt,
        socket
    }) {
        this.sessonId = sessonId;
        this.prompt = prompt;
        this.sessionData;
        this.osintNamespaces = "";
        this.socket = socket;
        console.log("[OSINT] Constructor called with:", { sessonId, prompt });
    }

    async init() {
        try {
            console.log("[OSINT] Initializing OSINT...");
            this.sessionData = await getChatSessionData(this.sessonId);
            console.log("[OSINT] Session data fetched:", this.sessionData);
            if (!this.sessionData) {
                throw new Error("Session data not found");
            }
            this.statusUpdate({
                status: "OSINT Initialized",
                sessionId: this.sessonId,
                prompt: this.prompt,
                data: this.sessionData
            });
            this.osintNamespaces = this.sessionData?.options?.osintNamespaces;
            console.log("[OSINT] osintNamespaces:", this.osintNamespaces);

            if (!this.osintNamespaces || this.osintNamespaces === "") {
                this.statusUpdate("no vector store namespaces found for OSINT");
                console.log("[OSINT] No vector store namespaces found, creating new one...");
                await this.createNewOsintVectorStore();
            }

        } catch (error) {
            console.error("error creating OSINT", error.message)
            throw new Error(`Error Creating OSINT`)
        }
    }

    async createNewOsintVectorStore() {
        try {
            console.log("[OSINT] Creating new OSINT vector store...");
            // this.socket.emitLoadingStatus("Started New OSINT Job")
            this.statusUpdate("Started New OSINT Job");

            const newVectorIdData = await AddOsintNameSpaceToSession(this.sessonId);
            console.log("[OSINT] New vector ID data:", newVectorIdData);

            if (!newVectorIdData || !newVectorIdData.osintNamespace) {
                console.error("Failed to create new OSINT vector store namespace.");
                throw new Error("Failed to create new OSINT vector store namespace.");
            }

            this.osintNamespaces = newVectorIdData.osintNamespace;

            // Refresh session data to get the updated namespace
            this.sessionData = await getChatSessionData(this.sessonId);

            this.statusUpdate({
                status: "New OSINT Vector Store Created",
                osintNamespace: this.osintNamespaces
            });
            console.log("[OSINT] New osintNamespaces set:", this.osintNamespaces);
        } catch (error) {
            console.error("[OSINT] Error in createNewOsintVectorStore:", error.message);
            throw error; // Re-throw to prevent continuing with undefined namespace
        }
    }

    async searchPerson(name) {
        try {
            console.log("[OSINT] searchPerson called with name:", name);
            // if (!this.apiKey) {
            //     console.warn("People's Data Lab API key not configured");
            //     return { personalInfo: {}, emails: [], phones: [], citations: [] };
            // }

            // const params = new URLSearchParams({
            //     query: JSON.stringify({
            //         bool: {
            //             must: [
            //                 { term: { full_name: name } }
            //             ]
            //         }
            //     }),
            //     size: 10
            // });

            // const response = await axios.get(`${this.baseUrl}/person/search?${params}`, {
            //     headers: {
            //         'X-Api-Key': this.apiKey,
            //         'Content-Type': 'application/json'
            //     }
            // });
            // console.log("test -  PDL")
            // return this.formatPDLResponse(response.data);
            const response = {
                data: dummyPDL
            }
            console.log("People's Data Lab search response:", response.data);
            const storedPDL = await appendToOSINTDump("pdl", response.data);
            console.log("[OSINT] Data appended to OSINT dump:", storedPDL);
            if (!storedPDL) {
                console.error("Failed to append People's Data Lab data to OSINT dump.");
                throw new Error("Failed to append People's Data Lab data to OSINT dump.");
            }
            return storedPDL;
        } catch (error) {
            console.error("People's Data Lab search failed:", error);
            return null;
        }
    }

    async dehashedAndStore(query, page = 1) {
        try {
            console.log("[OSINT] dehashedAndStore called with:", { query, page });
            const apiKey = envVariables.DEHASHED_API_KEY;

            if (!apiKey) {
                console.warn("Dehashed API key not configured.");
                return null;
            }

            const response = await axios.post(
                'https://api.dehashed.com/v2/search',
                {
                    query: query,
                    page: page || 1,
                    size: 1000,
                    regex: false,
                    wildcard: false,
                    de_dupe: false
                },
                {
                    headers: {
                        'Dehashed-Api-Key': apiKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log("Dehashed v2 response:", response.data);

            const { entries } = response.data;
            if (!entries || !Array.isArray(entries)) {
                console.warn("No entries found in Dehashed response.");
                return null;
            }

            const documents = entries.map((entry) => {
                const flatString = Object.entries(entry)
                    .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
                    .join(' | ');

                return {
                    value: flatString,
                    metadata: entry
                };
            });
            console.log("using : ", this.osintNamespaces)
            await addDocuments({
                documents: documents,
                embedder: new OpenAIEmbeddings({
                    openAIApiKey: envVariables.OPENAI_API_KEY,
                    model: embeddingAda2,
                }),
                indexName: "ai-formula-session-001",
                namespace: `osint-${this.osintNamespaces}`
            });
            console.log("[OSINT] Documents added to Pinecone store.");

            const dbData = await appendToOSINTDump("dehashed", response.data);
            console.log("[OSINT] Dehashed data appended to OSINT dump:", dbData);
            return dbData;

        } catch (error) {
            console.error("Dehashed search failed:", error.response?.data || error.message);
            return null;
        }
    }



    statusUpdate(data) {
        console.log("[OSINT] Status Update:", data);
    }
}