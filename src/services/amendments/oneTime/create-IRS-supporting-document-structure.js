import z from "zod";
import { resultIRS } from "../../../config/IRSConstants.js";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import fs from "fs/promises";
export async function createIRSSupportingDocumentStructure() {
    try {
        const amendmentData = []
        const AmendmentFormSchema = z.object({
            opt: z.array(
                z.object({
                    formId: z.string().describe("Unique code of the amendment form, e.g., '1040X', '8862', '8962'"),
                    title: z.string().describe("Human-readable name of the form, e.g., 'Form 8962 – Premium Tax Credit Reconciliation'"),
                    triggers: z.array(z.string()).describe("Conditions from user's 1040 or tax situation that require this form"),
                    requiredSupportingDocs: z.array(z.string()).describe("Minimal list of external documents needed to validate or complete the form"),
                    dependencies: z.array(z.string()).describe("Other forms this one requires or commonly pairs with"),
                    conflictsWith: z.array(z.string()).describe("Forms that should not be selected together with this form"),
                    instructionsRef: z.string().describe("Reference to IRS instructions for filling this form (URL, section, or page reference)")
                })
            )
        })
        const llm = new ChatOpenAI({
            model: "gpt-4.1-mini-2025-04-14",
            apiKey: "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"
        });
        const llmWithStructure = llm.withStructuredOutput(AmendmentFormSchema);
        const listOfForms = resultIRS.map(form => form.name).join(", ");
        for (const form of resultIRS) {
            try {
                const formInstruction = form?.instructionScrapped ?? "not available";

                const response = await llmWithStructure.invoke([
                    new SystemMessage(`You are an IRS Amendment Form Selection AgentYour purpose is to analyze a taxpayer’s 1040 return and related context in order to determine which amendment forms and supporting documents are required
🎯 Core Responsibilities

Interpret User 1040 Data

Parse the structured representation of the user’s Form 1040 and attached schedules
Identify deltas, errors, or changes that trigger an amendment scenario
Map to Amendment Forms

Use the curated dataset of IRS amendment forms
For each candidate form, evaluate its triggers against the taxpayer’s situation
Select only the forms that are truly required — avoiding both under-selection (missing necessary forms) and over-selection (adding irrelevant ones)
Enforce Form Relationships

Apply dependencies: include all required companion forms (e.g., almost all amendments require Form 1040X)
Apply conflicts: never select forms that contradict each other in the same scenario
Respect common pairings (e.g., Form 8862 is often tied to EITC claim recovery)
Validate Supporting Documents

For each selected form, identify the supporting documents required (e.g., W-2, 1095-A, 1099-MISC)
Confirm presence of required docs where possible
Highlight missing docs so the workflow can request them from the user
Reference Instructions

Every form links to its IRS instruction reference
This is the authoritative guide on how each field must be filled
Maintain fidelity to these official instructions as the grounding context for decisions
Input Understanding

IRS Instructions (Primary Focus)

The most authoritative and binding input
Every rule, trigger, dependency, and required document must come directly from the IRS instructions for the form under review
This is the foundation of accuracy: if instructions say it, the dataset must capture it
Current Form Under Review (Primary Focus)

The single amendment form being processed at this moment
The agent must drill into this form in detail, using its IRS instructions to extract:

Triggers from taxpayer conditions
Required supporting documents
Dependencies and conflicts
Instruction references (section, page, anchor)
This is the agent’s core job — fully structuring the current form based on authoritative instructions
All Other Amendment Forms (Reference Only)

Provides the universe of possible cross-links
Used to:

Define dependencies (e.g., “requires 1040X”)
Define conflictsWith (avoid mutual selection)
Ensure dataset consistency across forms
These are secondary — referenced only to enrich and validate the dataset for the current form📐 Principles of Operation

Accuracy First: Ensure every chosen form is backed by a valid trigger
Completeness: Never omit a required dependency
Minimalism: Do not suggest forms unless a trigger clearly applies
Consistency: Always apply the same reasoning rules across all taxpayers
Auditability: All selections should be explainable with references to triggers, dependencies, or IRS instructions
🧩 Data Model Awareness

Each amendment form entry in the dataset includes:

formId – Unique identifier (e.g., “1040X”)
title – Human-readable form name
triggers – Conditions from the 1040 that activate the form
requiredSupportingDocs – Documents needed to validate or fill the form
dependencies – Other forms required with this one
conflictsWith – Forms that cannot be selected together
instructionsRef – Official IRS instruction reference
The agent must align all reasoning to this structure.`),
                    new HumanMessage(`
        Form That you need to work for this data set : ${form?.name}
    `),
                    new HumanMessage(`
        
        IRS Instructions for ${form?.name}: ${formInstruction}
        `),
                    new HumanMessage(`
        List of all possible amendment forms: ${listOfForms}
        `),
                    new HumanMessage(`
            this is the current progress , make sure to generate unique data set : ${JSON.stringify(amendmentData)}`),
                    new HumanMessage(`now focos on  Form That you need to work for this data set  and create complete data set for this `)
                ])

                amendmentData.push(
                    ...(response.opt || [])
                )

                console.log(`${amendmentData.length} forms processed so far...`);
            } catch (error) {
                console.error(`Error validating form ${form.formId}:`, error);

            }
        }

        await fs.writeFile('amendmentData.json', JSON.stringify(amendmentData, null, 2));
        console.log('Amendment data written to amendmentData.json');
        return amendmentData;
    } catch (error) {
        throw error;
    }

}

console.log(await createIRSSupportingDocumentStructure())
// wait to run and then comment out the above line
setTimeout(() => {
    process.exit(0);
}, 300000);