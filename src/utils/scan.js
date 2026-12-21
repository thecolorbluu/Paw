import scanSprites from "../scanners/sprites.js";
import { getAllUIDs, scanUIDs } from "../scanners/checkUIDs.js";
import { listFlags } from "./flag.js";
import identifyJSON from "../identifiers/agents.js";
import openProject from "../extract.js";

function hasFlag(flag, flags) {
  return [flags.includes(flag), flags.indexOf(flag)];
}

async function scanProject(path, flags) {
  const beforeScanTime = Date.now();

  const [ projectJSON, projectFiles ] = await openProject(path);
  const [ usingPool, poolToUse ] = hasFlag("pool", flags);

  const projectFlags = [];
  const [meta, metaFlags] = identifyJSON(projectJSON);
  const [spriteFlags, spritesScanned, spriteAssetsScanned] = scanSprites(projectJSON, meta, projectFiles);
  const [UIDFlags, usedPool] = scanUIDs(getAllUIDs(projectJSON), usingPool ? scanFlags[poolToUse + 1] : undefined);
  projectFlags.push(...spriteFlags, ...metaFlags, ...UIDFlags);

  const afterScanTime = Date.now();
  const scanTimeDiff = afterScanTime - beforeScanTime;
  const timeToScan = new Intl.DurationFormat("en", {style: "short"})
    .format({
      minutes: Math.floor(scanTimeDiff / 60000) % 60,
      seconds: Math.floor(scanTimeDiff / 1000) % 60,
      milliseconds: scanTimeDiff % 1000
    });

  if (!hasFlag("silent", flags)[0]) {
    console.log(
      projectFlags.length
        ? "\n--- FLAGS ---\n" + listFlags(projectFlags) + "\n-------------\n" + `${projectFlags.length} flag${projectFlags.length > 1 ? "s" : ""}`
        : "\nNo flags were found."
    );

    console.log(`Project platform: ${meta.platform.name} || URL: ${meta.platform.url}`);
    console.log(`Project agent: ${meta.agent}`);

    if (hasFlag("verbose", flags)[0]) {
      console.log('\n' + `Scan time: ${timeToScan}`);
      console.log(`Scanned project: ${path.split("/").at(-1).replace(/\..+$/, "")}`);
      console.log(`Used UID pool: ${usedPool}`);
      console.log(`Scanned ${spritesScanned} sprites`);
      console.log(`Scanned ${spriteAssetsScanned} total sprite assets`);
    }
  }

  return {
    flags: projectFlags,
    count: projectFlags.length,
    sprites: spritesScanned,
    assets: spriteAssetsScanned,
    platform: meta.platform.name,
    url: meta.platform.url,
    agent: meta.platform.agent,
    time: scanTimeDiff
  }
}

export default scanProject;