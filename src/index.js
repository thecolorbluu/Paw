import scanSprites from "./scanners/sprites.js";
import { getAllUIDs, scanUIDs } from "./scanners/checkUIDs.js";
import { listFlags } from "./utils/flag.js";
import identifyJSON from "./identifiers/agents.js";
import openProject from "./extract.js";
import { time } from "discord.js";

const inPath = process.argv[2];
if (!inPath) {
  console.error("Path required\nUse: npm run scan -- path/to/file.name");
  process.exit(1);
}

const scanFlags = process.argv.slice(3).flatMap(flag => flag.split("="));
function hasFlag(flag) {
  return [scanFlags.includes(flag), scanFlags.indexOf(flag)];
}

const beforeScanTime = Date.now();

const [ projectJSON, projectFiles ] = await openProject(inPath);
console.log("Starting checks\n");

const [ usingPool, poolToUse ] = hasFlag("pool");

const flags = [];

const [meta, metaFlags] = identifyJSON(projectJSON);
const [spriteFlags, spritesScanned, spriteAssetsScanned] = scanSprites(projectJSON, meta, projectFiles);
const [UIDFlags, usedPool] = scanUIDs(getAllUIDs(projectJSON), usingPool ? scanFlags[poolToUse + 1] : undefined);

flags.push(...spriteFlags, ...metaFlags, ...UIDFlags);

const afterScanTime = Date.now();
let timeToScan = afterScanTime - beforeScanTime;
timeToScan = new Intl.DurationFormat("en", {style: "short"})
  .format({
    minutes: Math.floor(timeToScan / 60000) % 60,
    seconds: Math.floor(timeToScan / 1000) % 60,
    milliseconds: timeToScan % 1000
  });

console.log(
  flags.length
    ? "\n--- FLAGS ---\n" + listFlags(flags) + "\n-------------\n" + `${flags.length} flag${flags.length > 1 ? "s" : ""}`
    : "\nNo flags were found."
);

console.log(`Project platform: ${meta.platform.name} || URL: ${meta.platform.url}`);
console.log(`Project agent: ${meta.agent}`);

if (hasFlag("verbose")[0]) {
  console.log('\n' + `Scan time: ${timeToScan}`);
  console.log(`Scanned project: ${inPath.split("/").at(-1).replace(/\..+$/, "")}`);
  console.log(`Used UID pool: ${usedPool}`);
  console.log(`Scanned ${spritesScanned} sprites`);
  console.log(`Scanned ${spriteAssetsScanned} total sprite assets`);
}