import { financialModelTool } from "../services/lang/financialModel/financilaModel.js";

const data = await financialModelTool("What is the financial health of Apple Inc. in the last 5 years?");
console.log("Financial Model Data:", data);