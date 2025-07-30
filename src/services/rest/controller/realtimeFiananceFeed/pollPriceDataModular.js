import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone.js";
import { apiError } from "../../response/apiError.response.js";
import { FinancialFeedModule } from "./modules/financialFeedModule.js";

dayjs.extend(timezone);

export async function pollPriceData(req, res) {
    try {
        const {
            ticker,
            type,
            range = "1D",
            isGraph = true,
            isSummary = true,
            additionalRanges = []
        } = req.body;

        // Validate required parameters
        if (!ticker || !type || typeof ticker !== "string" || typeof type !== "string") {
            return res.status(400).json(new apiError(400, "Ticker and type are required and must be strings"));
        }

        // Validate optional parameters
        if (typeof isGraph !== "boolean" || typeof isSummary !== "boolean") {
            return res.status(400).json(new apiError(400, "isGraph and isSummary must be boolean values"));
        }

        if (!isGraph && !isSummary) {
            return res.status(400).json(new apiError(400, "At least one of isGraph or isSummary must be true"));
        }

        console.log(`[pollPriceData] Request for ${ticker} (${type}), Range: ${range}, Graph: ${isGraph}, Summary: ${isSummary}`);

        // Use the new modular system
        const financialData = await FinancialFeedModule.getFinancialData({
            ticker,
            type,
            range,
            isGraph,
            isSummary,
            additionalRanges: Array.isArray(additionalRanges) ? additionalRanges : []
        });

        if (!financialData.success) {
            console.warn(`[pollPriceData] Failed to fetch data for ${ticker}:`, financialData.error);
            return res.status(404).json(new apiError(404, financialData.error || "No data found for given parameters"));
        }

        // Prepare response based on what was requested
        const response = {
            ticker: financialData.ticker,
            type: financialData.type,
            range: financialData.range,
            success: true,
            responseDate: dayjs().tz("America/New_York").format("YYYY-MM-DDTHH:mm:ssZ")
        };

        // Add graph data if requested
        if (isGraph) {
            if (financialData.data.multiRangePriceData) {
                // Multiple ranges requested
                response.multiRangeData = financialData.data.multiRangePriceData;

                // Also include the main range data at root level for backward compatibility
                const mainRangeData = financialData.data.multiRangePriceData[range];
                if (mainRangeData && mainRangeData.data) {
                    response.data = mainRangeData.data;
                    response.count = mainRangeData.count;
                    response.timespan = mainRangeData.timespan;
                    response.from = mainRangeData.from;
                    response.to = mainRangeData.to;
                }
            } else if (financialData.data.priceData) {
                // Single range requested
                response.data = financialData.data.priceData.data;
                response.count = financialData.data.priceData.count;
                response.timespan = financialData.data.priceData.timespan;
                response.from = financialData.data.priceData.from;
                response.to = financialData.data.priceData.to;
                response.metadata = financialData.data.priceData.metadata;
            }
        }

        // Add summary data if requested
        if (isSummary && financialData.data.summaryMoverData) {
            const summaryData = financialData.data.summaryMoverData;

            // Use the corrected currentPrice calculated in FinancialFeedModule
            response.currentPrice = financialData.data.currentPrice || summaryData.currentPrice;
            response.dailySummary = summaryData.dailySummary;
            response.previousSummary = summaryData.previousSummary;
            response.currData = summaryData.currData;
            response.dayMove = financialData.data.dayMove; // Fresh dayMove from separate cache
            response.afterHours = summaryData.movements?.afterHours;
        }        // Add image data if available
        if (financialData.data.image) {
            response.imageIcon = financialData.data.image;
        }

        // Add convenience data
        response.requestedFeatures = {
            graph: isGraph,
            summary: isSummary,
            additionalRanges: additionalRanges
        };

        return res.status(200).json(response);

    } catch (error) {
        console.error("Error in pollPriceData:", error.message);
        return res.status(500).json(new apiError(500, error.message));
    }
}
