export default function groupByExecutionThread(agents) {
  const grouped = {};

  for (const agent of agents) {
    const thread = agent.executionThread;
    if (!grouped[thread]) {
      grouped[thread] = [];
    }
    grouped[thread].push(agent);
  }

  return Object.keys(grouped)
    .sort((a, b) => Number(a) - Number(b))
    .map(thread => ({
      items: grouped[thread]
    }));
}


export function isVerboseRequest(userMessage) {
    const lowerCaseMessage = userMessage.toLowerCase();
    const verbosityKeywords = [
        "verbose",
        "detailed",
        "thorough",
        "in-depth",
        "indepth",
        "explain",
        "pdf",
        "report",
        "comprehensive",
        "elaborate",
        "full explanation",
        "step by step",
        "step-by-step",
        "long answer",
        "extensive",
        "complete",
        "all details",
        "summary",
        "summarize",
        "analysis",
        "analytical",
        "whitepaper",
        "documentation",
        "doc",
        "case study",
        "case-study",
        "overview",
        "background",
        "deep dive",
        "deep-dive",
        "breakdown"
    ];

    return verbosityKeywords.some(keyword => lowerCaseMessage.includes(keyword));
}

export function isHelloMessage(userMessage) {
    const lowerCaseMessage = userMessage.toLowerCase().trim();
    const helloKeywords = [
        "hello",
        "hi",
        "hey",
        "greetings",
        "howdy",
        "salutations",
        "what's up",
        "sup",
        "yo",
        "good morning",
        "good afternoon",
        "good evening",
        "hiya",
        "heya",
        "hey there",
        "hello there",
        "hi there",
        "hey!",
        "hi!",
        "hello!",
        "morning",
        "evening",
        "afternoon"
    ];

    // Check for exact match instead of substring inclusion
    return helloKeywords.includes(lowerCaseMessage);
}