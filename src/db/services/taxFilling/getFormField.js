import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling_form_field } from "../../tables.js";

export async function getFormField(formName) {
    try {
        const supabase = await getSupabaseClient()

        const { data, error } = await supabase
            .from(MTR_taxfilling_form_field)
            .select("*")
            .eq("formName", formName)
            .single();
        if (error) {
            throw error;
        }
        return data.formFields?.flatMap(item => item.fields ?? [])   // get the fields array (or empty if missing)
            .flat(Infinity);
    } catch (error) {

        throw error;

    }
}