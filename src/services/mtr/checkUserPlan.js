import { getRedisData } from "../../db/redis.js";

function checkDateAndStatus(obj) {

}


export async function checkUserPlan(userId) {
    try {

        if (!userId) {
            throw new Error("User ID is required");
        }

        // check cache 
        const data = await getRedisData(`mtr:userPlan:${userId}`);
        if (data) {
            return data; // Return cached plan data
        }



    } catch (error) {


        console.error("Error in checkUserPlan service:", error);
        throw error;

    }
}