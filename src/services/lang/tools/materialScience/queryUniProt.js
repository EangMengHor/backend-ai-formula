import { tool } from "@langchain/core/tools";
import { queryUniProtSchema } from "../../../../config/Schema.js";

export function queryUniProt(socket) {
    return tool(
        async function ({ query }) {
            socket.emitLoadingStatus(`Querying UniProt for: ${query}`);

            try {
                const baseUrl = 'https://rest.uniprot.org/uniprotkb/search';
                const params = new URLSearchParams({
                    query: query,
                    format: 'json',
                    size: '25'
                });

                const apiResponse = await fetch(`${baseUrl}?${params}`);

                if (!apiResponse.ok) {
                    throw new Error(`UniProt API error: ${apiResponse.status} ${apiResponse.statusText}`);
                }

                const data = await apiResponse.json();

                socket.emitLoadingStatus(`Found ${data.results?.length || 0} UniProt entries`);

                // Minimal essential data for AI
                const transformedResults = data.results?.map(entry => ({
                    id: entry.primaryAccession,
                    name: `${entry.uniProtkbId} - ${entry.proteinDescription?.recommendedName?.fullName?.value || 'Unknown'}`,
                    organism: entry.organism?.scientificName,
                    gene: entry.genes?.[0]?.geneName?.value,
                    function: entry.comments?.find(c => c.commentType === 'FUNCTION')?.texts?.[0]?.value,
                    disease: entry.comments?.find(c => c.commentType === 'DISEASE')?.disease?.diseaseId,
                    quality: entry.annotationScore === 5 ? 'High (Swiss-Prot)' : 'Standard (TrEMBL)',
                    sequenceLength: entry.sequence?.length
                })) || [];

                const result = {
                    query: query,
                    total: data.results?.length || 0,
                    results: transformedResults,
                    summary: `Found ${transformedResults.length} proteins. ${transformedResults.filter(r => r.quality.includes('High')).length} high-quality entries.`
                };

                socket.emitLoadingStatus(`UniProt search completed`);
                return {
                    data: result,
                    message: "now use this to query other material science tools. or if you need more clerification ask user by showing this data to get more context"
                };

            } catch (error) {
                socket.emitLoadingStatus(`Error: ${error.message}`);
                throw new Error(`Failed to query UniProt: ${error.message}`);
            }
        },
        {
            name: "queryUniProt",
            description: `This tool queries the UniProt database for protein information.
            It takes a query string as input (protein name, gene name, UniProt ID, or keyword) 
            and returns comprehensive protein data including function, disease associations, 
            sequence information, and cross-references to other databases.
            
            Examples of queries:
            - "insulin" - search for insulin proteins
            - "P04637" - search by UniProt accession
            - "TP53" - search by gene name
            - "diabetes AND human" - complex search with organism filter`,
            schema: queryUniProtSchema,
        }
    )
}