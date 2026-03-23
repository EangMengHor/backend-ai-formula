import fs from 'fs';
import fetch from 'node-fetch';
import { amendmentForms } from '../../../config/constants.js';
import FirecrawlApp from '@mendable/firecrawl-js';
import envVariables from '../../../config/envConfig.js';

const firecrawlScrape = async (urlPath) => {
    const fc = new FirecrawlApp({
        apiKey: envVariables.FIRECRAWL_API_KEY
    });

    const data = await fc.scrapeUrl(urlPath, {
        formats: ["markdown"],
        onlyMainContent: true
    });

    // Convert markdown → plain text
    let text = data.markdown || "";

    // Remove markdown symbols (basic cleanup)
    text = text
        .replace(/[#>*_`~\-]/g, "")       // remove common markdown chars
        .replace(/\[(.*?)\]\(.*?\)/g, "$1") // convert [link](url) → link text
        .replace(/!\[(.*?)\]\(.*?\)/g, "$1"); // convert images → alt text

    // Collapse whitespace/newlines into a single \n
    text = text
        .split(/\n+/)        // split by any number of newlines
        .map(l => l.trim())  // trim each line
        .filter(l => l)      // drop empty lines
        .join(" ");          // join into one paragraph

    return text;
};


const inputData = [
    { "name": "Form 1040-X", "description": "Amended U.S. Individual Income Tax Return—attach every changed form/schedule.", "link": "https://www.irs.gov/pub/irs-pdf/f1040x.pdf", "inst": "https://www.irs.gov/instructions/i1040x" },
    { "name": "Schedule 1 (Form 1040)", "description": "Additional Income and Adjustments—use if other income or above-the-line deductions change.", "link": "https://www.irs.gov/pub/irs-pdf/f1040s1.pdf", "inst": "https://www.irs.gov/instructions/i1040gi" },
    { "name": "Schedule 2 (Form 1040)", "description": "Additional Taxes—AMT, excess APTC, other add-on taxes.", "link": "https://www.irs.gov/pub/irs-pdf/f1040s2.pdf", "inst": "https://www.irs.gov/instructions/i1040gi" },
    { "name": "Schedule 3 (Form 1040)", "description": "Additional Credits and Payments—nonrefundable/refundable credits or payments.", "link": "https://www.irs.gov/pub/irs-pdf/f1040s3.pdf", "inst": "https://www.irs.gov/instructions/i1040gi" },
    { "name": "Schedule A (Form 1040)", "description": "Itemized Deductions—medical, SALT, interest, charity, casualty/theft (disaster years).", "link": "https://www.irs.gov/pub/irs-pdf/f1040sa.pdf", "inst": "https://www.irs.gov/instructions/i1040sca" },
    { "name": "Schedule B (Form 1040)", "description": "Interest and Ordinary Dividends; foreign accounts questions.", "link": "https://www.irs.gov/pub/irs-pdf/f1040sb.pdf", "inst": "https://www.irs.gov/instructions/i1040sb" },
    { "name": "Schedule C (Form 1040)", "description": "Profit or Loss From Business (sole proprietorship).", "link": "https://www.irs.gov/pub/irs-pdf/f1040sc.pdf", "inst": "https://www.irs.gov/instructions/i1040sc" },
    { "name": "Schedule D (Form 1040)", "description": "Capital Gains and Losses; attach Form 8949 if transaction details change.", "link": "https://www.irs.gov/pub/irs-pdf/f1040sd.pdf", "inst": "https://www.irs.gov/instructions/i1040sd" },
    { "name": "Schedule E (Form 1040)", "description": "Supplemental Income and Loss—rentals, royalties, partnerships/S-corps, trusts, REMICs.", "link": "https://www.irs.gov/pub/irs-pdf/f1040se.pdf", "inst": "https://www.irs.gov/instructions/i1040se" },
    { "name": "Schedule SE (Form 1040)", "description": "Self-Employment Tax—recompute if SE income/deductions change.", "link": "https://www.irs.gov/pub/irs-pdf/f1040sse.pdf", "inst": "https://www.irs.gov/instructions/i1040sse" },
    { "name": "Schedule F (Form 1040)", "description": "Profit or Loss From Farming.", "link": "https://www.irs.gov/pub/irs-pdf/f1040sf.pdf", "inst": "https://www.irs.gov/instructions/i1040sf" },
    { "name": "Schedule H (Form 1040)", "description": "Household Employment Taxes (nanny tax).", "link": "https://www.irs.gov/pub/irs-pdf/f1040sh.pdf", "inst": "https://www.irs.gov/instructions/i1040sh" },
    { "name": "Schedule EIC (Form 1040)", "description": "Earned Income Credit—qualifying child information schedule.", "link": "https://www.irs.gov/pub/irs-pdf/f1040sei.pdf", "inst": "https://www.irs.gov/instructions/i1040gi" },
    { "name": "Schedule 8812 (Form 1040)", "description": "Credits for Qualifying Children & Other Dependents (CTC/ODC/ACTC).", "link": "https://www.irs.gov/pub/irs-pdf/f1040s8.pdf", "inst": "https://www.irs.gov/instructions/i1040s8" },
    { "name": "Form 8949", "description": "Sales and Other Dispositions of Capital Assets—detail transactions for Schedule D.", "link": "https://www.irs.gov/pub/irs-pdf/f8949.pdf", "inst": "https://www.irs.gov/instructions/i8949" },
    { "name": "Form 8962", "description": "Premium Tax Credit—reconcile with corrected Form 1095-A when amending ACA amounts.", "link": "https://www.irs.gov/pub/irs-pdf/f8962.pdf", "inst": "https://www.irs.gov/instructions/i8962" },
    { "name": "Form 2441", "description": "Child and Dependent Care Expenses—credit and employer-provided care exclusions.", "link": "https://www.irs.gov/pub/irs-pdf/f2441.pdf", "inst": "https://www.irs.gov/instructions/i2441" },
    { "name": "Form 8863", "description": "Education Credits (AOTC/LLC).", "link": "https://www.irs.gov/pub/irs-pdf/f8863.pdf", "inst": "https://www.irs.gov/instructions/i8863" },
    { "name": "Form 1116", "description": "Foreign Tax Credit (Individual).", "link": "https://www.irs.gov/pub/irs-pdf/f1116.pdf", "inst": "https://www.irs.gov/instructions/i1116" },
    { "name": "Form 6251", "description": "Alternative Minimum Tax—Individuals.", "link": "https://www.irs.gov/pub/irs-pdf/f6251.pdf", "inst": "https://www.irs.gov/instructions/i6251" },
    { "name": "Form 2210", "description": "Underpayment of Estimated Tax—figure or waive penalty where applicable.", "link": "https://www.irs.gov/pub/irs-pdf/f2210.pdf", "inst": "https://www.irs.gov/instructions/i2210" },
    { "name": "Form 5329", "description": "Additional Taxes on Qualified Plans/IRAs/Other Accounts (early distributions, excess contribs, etc.).", "link": "https://www.irs.gov/pub/irs-pdf/f5329.pdf", "inst": "https://www.irs.gov/instructions/i5329" },
    { "name": "Form 8889", "description": "Health Savings Accounts (HSAs)—contributions/distributions and related taxes.", "link": "https://www.irs.gov/pub/irs-pdf/f8889.pdf", "inst": "https://www.irs.gov/instructions/i8889" },
    { "name": "Form 8606", "description": "Nondeductible IRAs; basis; Roth conversions/recharacterizations.", "link": "https://www.irs.gov/pub/irs-pdf/f8606.pdf", "inst": "https://www.irs.gov/instructions/i8606" },
    { "name": "Form 4797", "description": "Sales of Business Property (§1231/§1245/§1250).", "link": "https://www.irs.gov/pub/irs-pdf/f4797.pdf", "inst": "https://www.irs.gov/instructions/i4797" },
    { "name": "Form 6781", "description": "Gains/Losses from §1256 Contracts and Straddles (commodities/futures).", "link": "https://www.irs.gov/pub/irs-pdf/f6781.pdf", "inst": "https://www.irs.gov/instructions/i6781" },
    { "name": "Form 8829", "description": "Expenses for Business Use of Your Home (home office).", "link": "https://www.irs.gov/pub/irs-pdf/f8829.pdf", "inst": "https://www.irs.gov/instructions/i8829" },
    { "name": "Form 2555", "description": "Foreign Earned Income Exclusion/Housing Exclusion or Deduction.", "link": "https://www.irs.gov/pub/irs-pdf/f2555.pdf", "inst": "https://www.irs.gov/instructions/i2555" },
    { "name": "Form 5405", "description": "Repayment of First-Time Homebuyer Credit—recapture/repayment exceptions.", "link": "https://www.irs.gov/pub/irs-pdf/f5405.pdf", "inst": "https://www.irs.gov/instructions/i5405" },
    { "name": "Form 8960", "description": "Net Investment Income Tax (NIIT).", "link": "https://www.irs.gov/pub/irs-pdf/f8960.pdf", "inst": "https://www.irs.gov/instructions/i8960" },
    { "name": "Form 8379", "description": "Injured Spouse Allocation—protect refund from spouse’s debts.", "link": "https://www.irs.gov/pub/irs-pdf/f8379.pdf", "inst": "https://www.irs.gov/instructions/i8379" },
    { "name": "Form 4684", "description": "Casualties and Thefts—including federally declared disaster losses.", "link": "https://www.irs.gov/pub/irs-pdf/f4684.pdf", "inst": "https://www.irs.gov/instructions/i4684" },
    { "name": "Form 8582", "description": "Passive Activity Loss Limitations—rentals/K-1 activities.", "link": "https://www.irs.gov/pub/irs-pdf/f8582.pdf", "inst": "https://www.irs.gov/instructions/i8582" },
    { "name": "Form 8853", "description": "Archer MSAs & Long-Term Care Insurance Contracts.", "link": "https://www.irs.gov/pub/irs-pdf/f8853.pdf", "inst": "https://www.irs.gov/instructions/i8853" },
    { "name": "Form 4952", "description": "Investment Interest Expense Deduction (Schedule A).", "link": "https://www.irs.gov/pub/irs-pdf/f4952.pdf", "inst": "https://www.irs.gov/instructions/i4952" },
    { "name": "Form 8814", "description": "Parent’s Election to Report Child’s Interest/Dividends.", "link": "https://www.irs.gov/pub/irs-pdf/f8814.pdf", "inst": "https://www.irs.gov/instructions/i8814" },
    { "name": "Form 8815", "description": "Exclusion of Interest From U.S. Savings Bonds for Education.", "link": "https://www.irs.gov/pub/irs-pdf/f8815.pdf", "inst": "https://www.irs.gov/instructions/i8815" },
    { "name": "Form 6252", "description": "Installment Sale Income.", "link": "https://www.irs.gov/pub/irs-pdf/f6252.pdf", "inst": "https://www.irs.gov/instructions/i6252" },
    { "name": "Form 4835", "description": "Farm Rental Income and Expenses (not Schedule E).", "link": "https://www.irs.gov/pub/irs-pdf/f4835.pdf", "inst": "https://www.irs.gov/instructions/i4835" },
    { "name": "Form 8995", "description": "Qualified Business Income Deduction (Simplified).", "link": "https://www.irs.gov/pub/irs-pdf/f8995.pdf", "inst": "https://www.irs.gov/instructions/i8995" },
    { "name": "Form 8995-A", "description": "Qualified Business Income Deduction (Full).", "link": "https://www.irs.gov/pub/irs-pdf/f8995a.pdf", "inst": "https://www.irs.gov/instructions/i8995a" },
    { "name": "Form 8862", "description": "Information to Claim Certain Credits After Disallowance (EIC/CTC/ODC/AOTC).", "link": "https://www.irs.gov/pub/irs-pdf/f8862.pdf", "inst": "https://www.irs.gov/instructions/i8862" },
    { "name": "Form 8867", "description": "Paid Preparer’s Due Diligence Checklist (EIC/CTC/AOTC/HOH).", "link": "https://www.irs.gov/pub/irs-pdf/f8867.pdf", "inst": "https://www.irs.gov/instructions/i8867" },
    { "name": "Form 8880", "description": "Credit for Qualified Retirement Savings Contributions (Saver’s Credit).", "link": "https://www.irs.gov/pub/irs-pdf/f8880.pdf", "inst": "https://www.irs.gov/instructions/i8880" },
    { "name": "Form 8888", "description": "Allocation of Refund (split refund to multiple accounts/savings bonds).", "link": "https://www.irs.gov/pub/irs-pdf/f8888.pdf", "inst": "https://www.irs.gov/instructions/i8888" },
    { "name": "Form 8915-F", "description": "Qualified Disaster Retirement Plan Distributions and Repayments (current series).", "link": "https://www.irs.gov/pub/irs-pdf/f8915f.pdf", "inst": "https://www.irs.gov/instructions/i8915f" },
    { "name": "Form W-2c", "description": "Corrected Wage and Tax Statement (SSA filing; attach copy as support if relevant).", "link": "https://www.irs.gov/pub/irs-pdf/fw2c.pdf", "inst": "https://www.irs.gov/instructions/iw2w3" },
    { "name": "Form W-3c", "description": "Transmittal of Corrected Wage and Tax Statements (SSA).", "link": "https://www.irs.gov/pub/irs-pdf/fw3c.pdf", "inst": "https://www.irs.gov/instructions/iw2w3" },
    { "name": "Form 1095-A", "description": "Health Insurance Marketplace Statement—values feed Form 8962.", "link": "https://www.irs.gov/pub/irs-pdf/f1095a.pdf", "inst": "https://www.irs.gov/instructions/i1095a" },
    { "name": "Schedule K-1 (Form 1065)", "description": "Partner’s Share of Income, Deductions, Credits—attach revised K-1 as support.", "link": "https://www.irs.gov/pub/irs-pdf/f1065sk1.pdf", "inst": "https://www.irs.gov/instructions/i1065sk1" },
    { "name": "Schedule K-1 (Form 1120-S)", "description": "Shareholder’s Share of Income, Deductions, Credits—attach revised K-1 as support.", "link": "https://www.irs.gov/pub/irs-pdf/f1120ssk1.pdf", "inst": "https://www.irs.gov/instructions/i1120ssk1" },
    { "name": "Schedule K-1 (Form 1041)", "description": "Beneficiary’s Share from an Estate or Trust—attach revised K-1 as support.", "link": "https://www.irs.gov/pub/irs-pdf/f1041sk1.pdf", "inst": "https://www.irs.gov/instructions/i1041sk1" },
    { "name": "Form 1310", "description": "Statement of Person Claiming Refund Due a Deceased Taxpayer.", "link": "https://www.irs.gov/pub/irs-pdf/f1310.pdf", "inst": "https://www.irs.gov/instructions/i1310" }
]

async function processForms() {
    const results = [];

    // Create forms directory if it doesn't exist
    if (!fs.existsSync('irsForms')) {
        fs.mkdirSync('irsForms');
    }

    for (const item of inputData) {
        console.log(`Processing ${item.name}...`);

        const formPath = `irsForms/${item.name}.pdf`;
        try {
            const response = await fetch(item.link);
            const buffer = await response.buffer();
            fs.writeFileSync(formPath, buffer);
            console.log(`Downloaded ${item.name} to ${formPath}`);
            item.formPath = formPath;
        } catch (error) {
            console.error(`Error downloading ${item.name}: ${error.message}`);
        }
        try {
            const markdown = await firecrawlScrape(item.inst);
            item.instructionScrapped = markdown;
            console.log(`Scraped instructions for ${item.name}`);
        } catch (error) {
            console.error(`Error scraping instructions for ${item.name}: ${error.message}`);
        }

        results.push(item);
    }

    // Save results to resultIRS.json
    fs.writeFileSync('resultIRS.json', JSON.stringify(results, null, 2));
    console.log('Processing complete. Results saved to resultIRS.json');
}

processForms();
// firecrawlScrape('https://www.irs.gov/instructions/i6251').then(console.log).catch(console.error);


