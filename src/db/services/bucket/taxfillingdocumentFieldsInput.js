import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function taxFillingDocumentFieldInput({
    fields,
    formName
}) {
    try {

        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from("MTR_tax_filling_fields")
            .insert([
                {
                    formName: formName,
                    formFields: fields
                }
            ])
            .select();

        if (error) {
            throw error;
        }

        return data;

    } catch (error) {

        throw error;

    }
}