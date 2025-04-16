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


