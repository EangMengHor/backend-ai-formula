import { getRedisData, setRedisData } from "../../db/connections/redis.js";
import { getMTRServices } from "../../db/services/MTR/getMTRServices.js";

export async function getServices() {
    try {

        const cache = await getRedisData("mtr:services");
        if (cache) {
            return cache;
        }

        const services = await getMTRServices();
        await setRedisData({
            key: "mtr:services",
            value: services,
            expiryInSeconds: 1000 * 60 * 60 // 1 hour
        });
        return services;
    } catch (error) {

        console.error("Error in getServices service:", error);
        throw error;


    }
}