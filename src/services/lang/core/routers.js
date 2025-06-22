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

