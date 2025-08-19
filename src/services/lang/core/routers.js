import { GPT4_1 } from "../llmModels";
import { openaiLLm } from "../llms";

export function divertUserIntent(state) {
    const config = state.userChatModeConfig
    if (config && config.isSimulationOn) {
        return "swarm";
    } else if (config && !config?.isSimulationOn) {
        if (config.mode == "quick") {
            return "finalResult"
        }
        else {
            return "cotAgent"
        }
    }
    else {
        return "finalResult";
    }
}


export function intentDetector(state){
    try {
        // is verbose section

        const llm = openaiLLm(GPT4_1);

        


    


    } catch (error) {

        console.error("Error occurred while detecting intent:", error);
        throw error;
    }
}

