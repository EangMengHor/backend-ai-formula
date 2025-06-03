import { getSupabaseClient } from "../../connectdb.db.js";

export async function createNewAutomation(
  autoName = "New Automation",
  task = "Daily Task",
  nextRun,
  outputFormat,
  otherInstructions = "No specific instructions",
  email,
  phoneNumber,
  userId
) {
  try {
    const supabase = await getSupabaseClient();

    const { data, error } = await supabase
      .from("automations")
      .insert([
        {
          name: autoName,
          task,
          nextRun: nextRun, // Send the full timestamp
          lastRun: null,
          otherInstructions: otherInstructions,
          email,
          phone_no: phoneNumber,
          outputFormat: outputFormat || "text",
          selfImprovement: "none",
          userId: userId || null, // Ensure userId is included if provided
        },
      ])
      .select();

    if (error) {
      console.error("Error inserting new automation:", error);
      throw new Error(`Failed to create new automation: ${error.message}`);
    }

    console.log("New automation created successfully:", data);
    return data[0]; // Return the newly created automation record
  } catch (error) {
    console.error("Error creating new automation:", error);
    throw new Error(`Failed to create new automation: ${error.message}`);
  }
}
