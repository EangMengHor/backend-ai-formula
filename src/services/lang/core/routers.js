
export function divertUserIntent(state) {
    const config = state.userChatModeConfig
    console.log(config)
    if (config && config.isSimulationOn) {
        return "swarm";
    }
    else if (config && !config?.isSimulationOn) {
        if (config.mode == "quick") {
            return "finalResult"
        }
        else if (config.mode == "helios") {
            return "heliosContextBuilder"
        }
        else if (config.mode == "abliterated") {
            console.log("abliterated mode selected");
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

export function divertUserFlowToVerbosity(ctx) {
    const currSection = ctx.currSection || 0;
    const totalSections = ctx.verboseSection?.length || 0;

    if (ctx.isVerbosity && currSection < totalSections) {
        return "finalResult"; // keep looping
    }
    return "__end__"; // conversation done
}

export function divertHeliosComplexityFlow(ctx, _) {
    const complexity = ctx.HELIOS_Metadata?.complexity || 0;
    if (complexity <= 0.5) {
        return "HELIOS_short_exe"
    }
    else {
        return "HELIOS_swarm_exe"
    }
}

export function divertHeliosSelfImprovementFlow(ctx, _) {
    console.log(ctx, " in self improvement router")
    const responseQuality = (ctx.HELIOS_Aud_agent_Response.qualityScore) / 100 || 0;
    const longTermImprovements = ctx.HELIOS_Aud_agent_Response.longTermImprovements || [];
    // if (responseQuality <= 0.6 && longTermImprovements.length > 0) {
    return "heliosPerformSelfImprovement"
    // }
    // else {
    // return "finalResult"
    // }
}
