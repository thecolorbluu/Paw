import scanSprites from "./scanners/sprites.js";
import identifyJSON from "./identifiers/agents.js";
import openProject from "./extract.js";

const inPath = process.argv[2];
if (!inPath) {
  console.error("Path required\nUse: npm run scan -- path/to/file.name");
  process.exit(1);
}

const [ projectJSON, projectFiles ] = await openProject(inPath);
console.log("Starting checks");

const flags = [];

const [meta, metaFlags] = identifyJSON(projectJSON);
const spriteFlags = scanSprites(projectJSON, meta, projectFiles);

flags.push(...spriteFlags, ...metaFlags);

console.log(
  flags.length
    ? "\n--- FLAGS ---\n" + flags.join("\n") + "\n-------------\n" + `${flags.length} flag${flags.length > 1 ? "s" : ""}`
    : "No flags were found."
);

console.log(`Project platform: ${meta.platform.name} || URL: ${meta.platform.url}`);
console.log(`Project agent: ${meta.agent}`);