
export function divertUserIntent(state) {
    const config = state.userChatModeConfig
    if (config && config.isSimulationOn) {
        return "swarm";
    } else if (config && !config?.isSimulationOn) {
        if (config.mode == "quick") {
            return "finalResult"
        }
        else if (config.mode == "helios") {
            return "helios"
        }
        else {
            return "cotAgent"
        }
    }
    else {
        return "finalResult";
    }
}

export function divertUserFlowToVerbosity(ctx) {
    const currSection = ctx.currSection || 0;
    const totalSections = ctx.verboseSection?.length || 0;

    if (ctx.isVerbosity && currSection < totalSections) {
        return "finalResult"; // keep looping
    }
    return "__end__"; // conversation done
}

export function divertHeliosComplexityFlow(ctx) {
    const complexity = ctx.HELIOS_Complexity || 0;
    if (complexity <= 0.5) {
        return "HELIOS_short"
    }
    else {
        return "HELIOS_swarm_exe"
    }
}