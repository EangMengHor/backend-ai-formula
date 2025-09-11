// import axios from "axios";

// export async function futureHouseService(query, model) {
//     try {

//         const data = await axios.post(`${process.env.FUTURE_HOUSE_URL}/futurehouse/run-query`, {
//             question: query,
//             model: model
//         }, {
//             timeout: 1000 * 60 * 30, // 30 minutes timeout
//             headers: {
//                 "Content-Type": "application/json",
//             }
//         })

//         if (data.status !== 200) {
//             throw new Error("Failed to fetch data from Future House service");
//         }

//         return data.data;
//     } catch (error) {

//         console.error("Error in futureHouseService:", error);
//         throw new Error("Internal server error: " + error.message);

//     }
// }