import { sonarPro } from "../../src/services/lang/llmModels.js";
import { perplexityLLm } from "../../src/services/lang/llms.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const per = perplexityLLm(sonarPro)


const res = await per.invoke([
    new HumanMessage("tsla price today precise answer")
])

console.log(res.content)