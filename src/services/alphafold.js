import axios from 'axios';

/**
 * Fetches AlphaFold prediction data for a given UniProt accession.
 *
 * @param {string} uniprotId - The UniProt accession (e.g. "P0DTC2").
 * @returns {Promise<Object>} The JSON payload containing structure URLs, pLDDT scores, PAE data, etc.
 * @throws {Error} If the network request fails or the accession is not found.
 */
export async function getAlphafoldData(uniprotId) {
    if (!uniprotId) {
        throw new Error("A UniProt ID must be provided");
    }

    const url = `https://alphafold.ebi.ac.uk/api/prediction/${encodeURIComponent(uniprotId)}`;

    try {
        const response = await axios.get(url);
        return response.data;
    } catch (err) {
        if (err.response) {
            // Server responded with a status outside 2xx
            if (err.response.status === 404) {
                throw new Error(`No AlphaFold model found for UniProt ID "${uniprotId}"`);
            }
            throw new Error(`AlphaFold API error: ${err.response.status} ${err.response.statusText}`);
        } else if (err.request) {
            // Request was made but no response
            throw new Error(`No response received from AlphaFold API: ${err.message}`);
        } else {
            // Something happened setting up the request
            throw new Error(`Error setting up AlphaFold request: ${err.message}`);
        }
    }
}
