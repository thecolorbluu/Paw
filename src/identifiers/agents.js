import blockPalettes from "../data/blockPalettes.json" with { type: "json" };
import { makeFlag } from "../utils/flag.js";

// scratch doesn't have a "platform" value unlike basically every mod that comes from TW, so lack of it is likely scratch
function identifyJSON(json) {
  const metaFlags = [];

  let projectPlatform = json.meta.platform ?? { name: 'Scratch (assumed)', url: 'https://scratch.mit.edu/' };
  const projectAgent = json.meta.agent;

  const knownScratchModsAndAlsoScratch = Object.keys(blockPalettes).map(palette => palette.toLowerCase());
  if (knownScratchModsAndAlsoScratch.includes(projectAgent.toLowerCase()) && !json.meta.platform) {
    metaFlags.push(makeFlag("high", "meta", `Agent is a known mod (${json.meta.agent}), instead of Platform containing the mod`));
    projectPlatform = { name: json.meta.agent, url: "Unknown (this should've been provided by a real JSON builder)" };
  }

  // it's the same thing over again
  knownScratchModsAndAlsoScratch.forEach(platform => {
    if (projectAgent.toLowerCase().includes(platform) && projectAgent.toLowerCase() !== platform) {
      metaFlags.push(makeFlag("high", "meta", `Agent is a known mod (${json.meta.agent}), instead of Platform containing the mod`));
      projectPlatform = { name: json.meta.agent, url: "Unknown (this should've been provided by a real JSON builder)" };
    }
  });

  return [
    {"platform": projectPlatform, "agent": projectAgent || "No agent provided."},
    metaFlags
  ];
}

export default identifyJSON;