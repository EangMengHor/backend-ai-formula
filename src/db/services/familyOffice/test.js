import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function testDatabase(response) {
  try {
    // create new entry in test table
    const supabaseClient = await getSupabaseClient();
    const { data, error } = await supabaseClient
      .from("test")
      .insert([
        {
          res: response,
        },
      ])
      .select("*");
    if (error) {
      console.error("Error inserting data:", error);
      throw new Error("Failed to insert data into the test table.");
    }
    return data; // Return the inserted data
  } catch (error) {
    console.error("Error inserting data:", error);
    throw new Error("Failed to insert data into the test table.");
  }
}
