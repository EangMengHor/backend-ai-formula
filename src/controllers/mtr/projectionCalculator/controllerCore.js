import { MTR_Status_Codes } from "../../../services/mtrStatusCode.js";
import { apiError } from "../../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../../services/rest/response/apiResponse.response.js";
import { validateTaxInput } from "./validators/inputValidator.js";
import { federalTaxProjection } from "./utils/fed.js";
import { computeStateTax } from "./utils/stateTaxEngine.js";
import { calculateTaxWithExplanations } from "./utils/taxCalculator.js";
import { deductCredit } from "../../../services/mtr/deductCredit.js";
import { getStateDataFromDb } from "../../../db/services/MTR/getStateDataFromDb.js";
import developerApiUsageMonitering from "../logAndMoniter/logApiUsage.js";

/**
 * Main Tax Projection Calculator Controller
 * 
 * This controller handles comprehensive tax calculations including:
 * - Input validation and sanitization
 * - Federal tax calculations (regular tax, AMT, SE tax, NIIT, etc.)
 * - State tax calculations for all 50 states
 * - Credit calculations (CTC, EITC, education credits, etc.)
 * - K-1 income processing from partnerships/S-corps
 * - Detailed audit trails and explanations
 * 
 * Features:
 * - Complete validation of all 900+ possible input fields
 * - Support for complex tax scenarios (AMT, NIIT, NOL, capital loss carryovers)
 * - Real-time state tax rules fetched from database
 * - Step-by-step calculation explanations for transparency
 * - Credit deduction tracking for MTR service
 * 
 * @param {Object} req.body.input - Complete tax input data
 * @param {Object} req.body.options - Calculation options (optional)
 * @param {boolean} req.body.options.include_explanations - Include step-by-step explanations
 * @param {boolean} req.body.options.include_audit_trail - Include detailed audit information
 * @param {boolean} req.body.options.calculate_state - Include state tax calculation
 * @param {number} req.body.options.tax_year - Tax year for calculation (defaults to 2025)
 */
export async function controllerCore(req, res) {
    const startTime = Date.now();

    try {
        // ============================================
        // STEP 1: Extract and validate request body
        // ============================================
        const { input, options = {} } = req.body;

        if (!input) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(
                    MTR_Status_Codes.BAD_REQUEST,
                    "Bad Request",
                    "Missing required field 'input' in request body"
                )
            );
        }

        // Set default options
        const calculationOptions = {
            include_explanations: options.include_explanations !== false, // Default true
            include_audit_trail: options.include_audit_trail !== false,   // Default true
            calculate_state: options.calculate_state !== false,            // Default true
            tax_year: options.tax_year || 2025,
            rounding_policy: options.rounding_policy || 'nearest_cent'
        };

        console.log(`[Tax Projection] Starting calculation for user ${req.user?.id || 'unknown'}`);
        console.log(`[Tax Projection] Options:`, calculationOptions);

        // ============================================
        // STEP 2: Comprehensive input validation
        // ============================================
        console.log('[Tax Projection] Validating input...');
        const validationResult = validateTaxInput(input);

        if (!validationResult.isValid) {
            console.error('[Tax Projection] Validation failed:', validationResult.errors);

            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(
                    MTR_Status_Codes.BAD_REQUEST,
                    "Validation Failed",
                    "Input validation failed. Please check the errors field for details.",
                    {
                        errors: validationResult.errors,
                        warnings: validationResult.warnings,
                        summary: validationResult.summary
                    }
                )
            );
        }

        // Log warnings if any
        if (validationResult.warnings.length > 0) {
            console.warn('[Tax Projection] Validation warnings:', validationResult.warnings);
        }

        const sanitizedInput = validationResult.sanitizedInput;

        // ============================================
        // STEP 3: Fetch state tax rules from database
        // ============================================
        let stateRules = null;
        let stateResult = null;

        if (calculationOptions.calculate_state && sanitizedInput.state) {
            try {
                console.log(`[Tax Projection] Fetching state rules for ${sanitizedInput.state}...`);
                const stateData = await getStateDataFromDb(sanitizedInput.state);

                if (stateData && stateData.json) {
                    stateRules = stateData.json;
                    console.log(`[Tax Projection] State rules loaded successfully for ${sanitizedInput.state}`);
                } else {
                    console.warn(`[Tax Projection] No state rules found for ${sanitizedInput.state}, proceeding with federal only`);
                }
            } catch (stateError) {
                console.error('[Tax Projection] Error fetching state rules:', stateError);
                // Continue with federal calculation only
                validationResult.warnings.push({
                    field: 'state',
                    message: `Unable to fetch state tax rules for ${sanitizedInput.state}. State tax will not be calculated.`,
                    code: 'STATE_RULES_ERROR'
                });
            }
        }

        // ============================================
        // STEP 4: Perform tax calculations
        // ============================================
        let federalResult = null;
        let calculationSteps = [];
        let calculationTime = 0;

        try {
            const calcStartTime = Date.now();

            if (calculationOptions.include_explanations) {
                // Use the enhanced calculator with explanations
                console.log('[Tax Projection] Calculating with explanations...');
                const fullResult = calculateTaxWithExplanations(sanitizedInput, stateRules);

                federalResult = fullResult.result;
                stateResult = fullResult.stateResult;
                calculationSteps = fullResult.steps;

                console.log('[Tax Projection] Calculation with explanations complete');
            } else {
                // Use standard calculators for faster processing
                console.log('[Tax Projection] Calculating federal tax...');
                federalResult = federalTaxProjection(sanitizedInput, null);

                if (stateRules) {
                    console.log('[Tax Projection] Calculating state tax...');
                    stateResult = computeStateTax(
                        sanitizedInput,
                        stateRules,
                        federalResult.federal_tax_liability
                    );
                }

                console.log('[Tax Projection] Standard calculation complete');
            }

            calculationTime = Date.now() - calcStartTime;
            console.log(`[Tax Projection] Calculation took ${calculationTime}ms`);

        } catch (calcError) {
            console.error('[Tax Projection] Calculation error:', calcError);

            return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
                new apiError(
                    MTR_Status_Codes.INTERNAL_SERVER_ERROR,
                    "Calculation Error",
                    "An error occurred during tax calculation. Please verify your input data.",
                    {
                        error: calcError.message,
                        stack: process.env.NODE_ENV === 'development' ? calcError.stack : undefined
                    }
                )
            );
        }

        // ============================================
        // STEP 5: Deduct credits (MTR service billing)
        // ============================================
        if (req.user?.id && req.serviceId && req.deductCredit) {
            try {
                await deductCredit(req.user.id, req.serviceId, req.deductCredit);
                console.log(`[Tax Projection] Credits deducted for user ${req.user.id}`);
            } catch (creditError) {
                console.error('[Tax Projection] Credit deduction failed:', creditError);
                // Don't fail the request, just log the error
            }
        }

        // ============================================
        // STEP 6: Build comprehensive response
        // ============================================
        const totalTime = Date.now() - startTime;

        const responseData = {
            // Federal Results
            federal: {
                tax_liability: federalResult.federal_tax_liability,
                refund_or_owed: federalResult.federal_refund,
                is_refund: federalResult.federal_refund > 0,
                amount: Math.abs(federalResult.federal_refund)
            },

            // State Results (if calculated)
            state: stateResult ? {
                state_code: sanitizedInput.state,
                state_name: getStateName(sanitizedInput.state),
                tax_liability: stateResult.state_tax_liability,
                refund_or_owed: stateResult.state_tax_refund,
                is_refund: stateResult.state_tax_refund > 0,
                amount: Math.abs(stateResult.state_tax_refund)
            } : null,

            // Combined Summary
            summary: {
                total_tax_liability: federalResult.federal_tax_liability + (stateResult?.state_tax_liability || 0),
                total_refund_or_owed: federalResult.federal_refund + (stateResult?.state_tax_refund || 0),
                effective_tax_rate: federalResult.audit.agi > 0
                    ? ((federalResult.federal_tax_liability + (stateResult?.state_tax_liability || 0)) / federalResult.audit.agi)
                    : 0,
                agi: federalResult.audit.agi,
                taxable_income: federalResult.audit.taxable_income,
                filing_status: sanitizedInput.filing_status,
                state: sanitizedInput.state,
                tax_year: calculationOptions.tax_year
            },

            // Audit Trail (if requested)
            audit: calculationOptions.include_audit_trail ? {
                federal: federalResult.audit,
                state: stateResult?.audit || null
            } : undefined,

            // Step-by-step explanations (if requested)
            steps: calculationOptions.include_explanations ? calculationSteps : undefined,

            // Validation feedback
            validation: {
                warnings: validationResult.warnings,
                warnings_count: validationResult.warnings.length
            },

            // Metadata
            metadata: {
                calculation_time_ms: calculationTime,
                total_time_ms: totalTime,
                calculation_date: new Date().toISOString(),
                calculator_version: '2.0.0',
                tax_year: calculationOptions.tax_year,
                includes_state: !!stateResult,
                includes_explanations: calculationOptions.include_explanations,
                includes_audit: calculationOptions.include_audit_trail
            }
        };

        console.log(`[Tax Projection] Request completed successfully in ${totalTime}ms`);


        // only deduct credit on success and only to external client

        if (!req.isInternalClient) {

            developerApiUsageMonitering({
                developerId: req.developerMetadata?.developerId,
                apiKeyId: req.developerMetadata?.apiKeyId,
                creditToDeduct: req.developerMetadata?.creditsUsed,
                apiEndpoint: req.developerMetadata?.cleanedEndpoint
            })

        }
        // Return successful response
        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(
                MTR_Status_Codes.SUCCESS,
                responseData,
                "Tax projection calculated successfully"
            )
        );

    } catch (error) {
        console.error("[Tax Projection] Unexpected error in controllerCore:", error);

        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(
                MTR_Status_Codes.INTERNAL_SERVER_ERROR,
                "Internal Server Error",
                "An unexpected error occurred while processing the tax projection request.",
                {
                    error: error.message,
                    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
                }
            )
        );
    }
}

/**
 * Helper function to get full state name from state code
 */
function getStateName(stateCode) {
    const stateNames = {
        'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas',
        'CA': 'California', 'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware',
        'FL': 'Florida', 'GA': 'Georgia', 'HI': 'Hawaii', 'ID': 'Idaho',
        'IL': 'Illinois', 'IN': 'Indiana', 'IA': 'Iowa', 'KS': 'Kansas',
        'KY': 'Kentucky', 'LA': 'Louisiana', 'ME': 'Maine', 'MD': 'Maryland',
        'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota', 'MS': 'Mississippi',
        'MO': 'Missouri', 'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada',
        'NH': 'New Hampshire', 'NJ': 'New Jersey', 'NM': 'New Mexico', 'NY': 'New York',
        'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio', 'OK': 'Oklahoma',
        'OR': 'Oregon', 'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina',
        'SD': 'South Dakota', 'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah',
        'VT': 'Vermont', 'VA': 'Virginia', 'WA': 'Washington', 'WV': 'West Virginia',
        'WI': 'Wisconsin', 'WY': 'Wyoming'
    };

    return stateNames[stateCode?.toUpperCase()] || stateCode;
}

export default controllerCore;