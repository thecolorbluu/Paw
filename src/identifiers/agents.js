import agents from "../data/agents.json" with { type: "json" };
import blockPalettes from "../data/blockPalettes.json" with { type: "json" };

// scratch doesn't have a "platform" value unlike basically every mod that comes from TW, so lack of it is likely scratch
function identifyJSON(json) {
  const metaFlags = [];

  let projectPlatform = json.meta.platform ?? { name: 'Scratch (assumed)', url: 'https://scratch.mit.edu/' };
  const projectAgent = json.meta.agent.toLowerCase();

  let identifiedAgent = projectAgent == "" ? "No agent provided" : "Unknown";
  for (const [agentName, agentKeywords] of Object.entries(agents)) {
    if (agentKeywords.some(keyword => projectAgent.includes(keyword))) {
      identifiedAgent = agentName;
      break;
    }
  };

  const knownScratchModsAndAlsoScratch = Object.keys(blockPalettes).map(palette => palette.toLowerCase());
  if (knownScratchModsAndAlsoScratch.includes(projectAgent) && !json.meta.platform) {
    metaFlags.push(`Agent is a known mod (${json.meta.agent}), instead of Platform containing the mod`);
    projectPlatform = { name: json.meta.agent, url: "Unknown (this should've been provided by a real JSON builder)" };
  }

  return [
    {"platform": projectPlatform, "agent": identifiedAgent},
    metaFlags
  ];
}

export default identifyJSON;