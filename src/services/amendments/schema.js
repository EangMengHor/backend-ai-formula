        const isAmendmentRequiredSchema = z.object({
            isAmendmentFound: z.boolean().describe("Indicates if an amendment is found, properly decide this field after analyzing the 1040 analysis and 1040 audit report , decide if any amendment was found, if found then return true otherwise return false"),
            reason: z.string().describe("reason for your decision, if amendment is found then give the reason why it is found, if not found then give the reason why it is not found ,based on analysis and audit report given in the context")
        })