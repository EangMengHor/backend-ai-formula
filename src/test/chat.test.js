import { session } from "neo4j-driver";
import { chat } from "../services/lang/chat/main.js";
import { runMultipleAIEvals } from "./testScripts/moduleTest.js";

runMultipleAIEvals({
    times: 1,
    moduleFn: chat,
    stateGenerator: () => [
        {
            prompt: `A CFO wants to predict next year’s compliance costs for each division, accounting for changing regulations 
and anticipated incident rates. Map input process, prediction logic, and sample output.`,
            sessionId: "a20cb5e4-5a32-4697-83c3-4fdbbed550cd",
            mode: "normal",
        },
    ],
    logPath: './logs/chatFeatureEndGoalModule/',
});