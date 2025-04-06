import { getSupabaseClient } from "../connectdb.db.js";
import { knowledgenamespaces } from "../tables.js";

export async function getFileOfChat(sessionId){
        const supabaseClient = await getSupabaseClient()
        try {
            const getFiles = await supabaseClient.
            from(knowledgenamespaces)
            .select('*')
            .eq('sessionid', sessionId)
            .limit(1);
            if(getFiles){
                return getFiles.data[0]
            }
            else{
                return []
            }
            console.log(getFiles, "getFiles")
        } catch (error) {
            throw error; // Rethrow the error to be handled by the caller
        }
}