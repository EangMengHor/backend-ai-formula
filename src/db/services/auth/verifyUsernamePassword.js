import { getSupabaseClient } from "../../connectdb.db.js"
import { user } from "../../tables.js"
import { comparePassword } from "./becrypt.js"

export async function verifyUsernameAndPassword({
    email,
    password
}) {
    try {
        const supabaseClient = await getSupabaseClient()

        const userEntry = await supabaseClient
            .from(user)
            .select("*")
            .eq("email", email)
            .single()
        console.log("userEntry", userEntry)
        if (!userEntry.data) {
            throw new Error("User not found")
        }
        const hashedPassword = userEntry.data.password
        console.log(`
                password: ${password}
                hashedPassword: ${hashedPassword}
            `)
        const isPasswordValid = await comparePassword(password, hashedPassword)
        if (!isPasswordValid) {
            throw new Error("Invalid password")
        }

        console.log("User verified successfully:", userEntry.data)

        return userEntry.data // Return the verified user data



    } catch (error) {

        console.error("error in verifying username and password")
        throw new Error(error.message)

    }
}