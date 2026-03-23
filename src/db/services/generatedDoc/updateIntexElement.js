import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { generatedDocTable } from "../../tables.js";

/**
 * Updates a section, status, error state, or fileBucketPath in a generated document.
 * Always returns { success, id, message } for easier consumption.
 */
export async function updateIndexElement({
    id,
    index,
    isLoading = false,
    isError = false,
    isCompleted = false,
    content = "",
    isNewStatus = false,
    status = "Section Updated",
    fileBucketPath = null,
}) {
    try {
        console.log({
            id,
            index,
            isLoading: false,
            isError: false,
            isCompleted: false,
            content: "",
            isNewStatus: false,
            status: "Section Updated",
            fileBucketPath: null,
        }, " updateIndexElement called with parameters");
        const supabaseClient = await getSupabaseClient();

        // 1. Fetch the existing document
        const { data: existingData, error: fetchError } = await supabaseClient
            .from(generatedDocTable)
            .select("*")
            .eq("id", id)
            .single();

        if (fetchError) {
            console.error("Error fetching existing document:", fetchError);
            return { success: false, id: null, message: "Failed to fetch existing document" };
        }

        // Only skip if we're trying to update fileBucketPath and it already exists
        if (fileBucketPath && existingData?.fileBucketPath?.length > 0) {
            console.warn("Document already has a file bucket path, skipping fileBucketPath update.");
            return { success: true, id: existingData.id, message: "File bucket path already exists" };
        }

        // Defensive copy of content array (sections)
        const allSections = Array.isArray(existingData?.content) ? [...existingData.content] : [];

        // 2. Update document status only
        if (isNewStatus) {
            const { data: updatedData, error: updateError } = await supabaseClient
                .from(generatedDocTable)
                .update({ status })
                .eq("id", id)
                .select("*")
                .single();
            if (updateError) {
                console.error("Error updating document status:", updateError);
                return { success: false, id: null, message: "Failed to update document status" };
            }
            console.log("Document status updated successfully:", updatedData);
            return { success: true, id: updatedData?.id ?? null, message: "Status updated" };
        }

        // 3. Set error state for section/document
        if (isError) {
            const { data: updatedData, error: updateError } = await supabaseClient
                .from(generatedDocTable)
                .update({
                    isError: true,
                    status: status || "Section Update Failed"
                })
                .eq("id", id)
                .select("*")
                .single();

            if (updateError) {
                console.error("Error updating document status to error:", updateError);
                return { success: false, id: null, message: "Failed to update document error status" };
            }
            console.log("Document status updated to error:", updatedData);
            return { success: true, id: updatedData?.id ?? null, message: "Error status set" };
        }

        // 4. Bulk update: set fileBucketPath and mark all sections completed
        if (fileBucketPath) {
            const updatedContent = allSections.map(section => ({
                ...section,
                isLoading: false,
                isCompleted: true,
                content: section.content || "",
            }));

            const { data: updatedData, error: updateError } = await supabaseClient
                .from(generatedDocTable)
                .update({
                    content: updatedContent,
                    fileBucketPath,
                    status: existingData.status || "Document Generated",
                    isError: false
                })
                .eq("id", id)
                .select("*")
                .single();

            if (updateError) {
                console.error("Error updating file bucket path:", updateError);
                return { success: false, id: null, message: "Failed to update file bucket path" };
            }
            console.log("File bucket path updated successfully:", fileBucketPath);
            return { success: true, id: updatedData?.id ?? null, message: "File bucket path updated" };
        }

        // 5. Update a specific section (only if index is valid)
        if (typeof index === "number" && index >= 0 && index < allSections.length) {
            let toUpdateItem = { ...allSections[index] };
            toUpdateItem.isLoading = isLoading;
            toUpdateItem.isCompleted = isCompleted;
            toUpdateItem.content = content;
            allSections[index] = toUpdateItem;

            const { data: updatedData, error: updateError } = await supabaseClient
                .from(generatedDocTable)
                .update({
                    content: allSections,
                    status: existingData.status || "Section Updated",
                    isError: false
                })
                .eq("id", id)
                .select("*")
                .single();

            if (updateError) {
                console.error("Error updating document:", updateError);
                return { success: false, id: null, message: "Failed to update section" };
            }

            console.log("Document updated successfully:", updatedData);
            return { success: true, id: updatedData?.id ?? null, message: "Section updated" };
        } else if (typeof index === "number") {
            console.warn(`Index ${index} is out of bounds for existing sections.`);
            return { success: false, id: null, message: "Index out of bounds" };
        }
        // 6. If we reach here, it means no specific operation was requested
        return { success: false, id: null, message: "No valid operation specified" };
    } catch (error) {
        console.error("Error updating index element:", error);
        return { success: false, id: null, message: error?.message || "Unknown error" };
    }
}