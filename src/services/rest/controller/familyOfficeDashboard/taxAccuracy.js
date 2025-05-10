import fs from "fs";
import path from "path";
import { familyOfficeDashboard } from "./main.js";
import { apiError } from "../../response/apiError.response.js";

export async function testTaxAccuracy(req, res) {
    try {
        const numRuns =10; // You can change this to 30 if needed
        const testLogDir = path.join(process.cwd(), "testLog");

        // Ensure testLog directory exists
        if (!fs.existsSync(testLogDir)) {
            fs.mkdirSync(testLogDir);
        }

        function createMockRes() {
            let data = {};
            return {
                status: function (code) {
                    data.status = code;
                    return this;
                },
                json: function (obj) {
                    data.body = obj;
                    return this;
                },
                getResult: function () {
                    return data;
                }
            };
        }

        // Run all in parallel, write each result as soon as it's done
        const runPromises = Array.from({ length: numRuns }).map((_, idx) => {
            const mockRes = createMockRes();
            return familyOfficeDashboard(req, mockRes).then(() => {
                const result = mockRes.getResult();
                const filePath = path.join(testLogDir, `result_${idx + 1}.json`);
                fs.writeFileSync(filePath, JSON.stringify(result, null, 2), "utf-8");
                return { file: `testLog/result_${idx + 1}.json`, status: result.status };
            });
        });

        const fileSummaries = await Promise.all(runPromises);

        res.status(200).json({
            status: 200,
            message: `Tested ${numRuns} times. Each result written to a separate file in testLog/`,
            files: fileSummaries
        });
    } catch (error) {
        console.error('Error in testTaxAccuracy:', error);
        res.status(500).json(
            new apiError(
                500,
                'Internal Server Error',
                'An error occurred while processing your request.',
                error.message
            )
        );
    }
}
