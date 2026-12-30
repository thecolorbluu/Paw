import { listFlags, makeFlag } from "./flag.js";
import identifyJSON from "../identifiers/agents.js";
import { openProject, getMods } from "../extract.js";
import getScanners from "../scanners/getScanners.js";

function hasFlag(flag, flags) {
  return [flags.includes(flag), flags.indexOf(flag)];
}

export default async function scanProject(path, flags) {
  const beforeScanTime = Date.now();

  let [overrideMod, modOverride] = hasFlag("mod", flags);
  if (overrideMod) modOverride = flags[modOverride + 1];
  modOverride = modOverride ? modOverride : meta.platform?.name;

  const [ projectJSON, projectFiles ] = await openProject(path);
  const [ usingPool, poolToUse ] = hasFlag("pool", flags);

  const [meta, metaFlags] = (() => {
    try {
      return identifyJSON(projectJSON);
    } catch (err) {
      console.log(err);
      return [{agent: "Unknown", platform: {name: "Unknown", url: "Unknown"}}, [makeFlag("err", "meta", "Failed to get project meta for an unknown reason")]]
    }
  })();
  const projectFlags = [];
  const projectMod = getMods().includes(modOverride)
    ? modOverride
    : getMods().includes(meta.platform.name)
      ? meta.platform.name
      : "Generic";
  const scanFunctions = await getScanners(projectMod);

  const [spriteFlags, spritesScanned, spriteAssetsScanned] = scanFunctions.Sprites(projectJSON, meta, projectFiles);
  const [UIDFlags, usedPool] = scanFunctions.UIDs(projectJSON, usingPool ? scanFlags[poolToUse + 1] : undefined);
  const blockFlags = scanFunctions.Blocks(projectJSON, projectMod);
  projectFlags.push(...metaFlags, ...spriteFlags, ...UIDFlags, ...blockFlags);

  Object.keys(scanFunctions).forEach(scan => {
    if (scan === "Sprites" || scan === "UIDs" || scan === "Blocks") return;
    try {
      projectFlags.push(...scanFunctions[scan](projectJSON, projectFiles));
    } catch (err) {
      console.log(err);
      projectFlags.push(makeFlag("err", "file", `Failed to run scanner for '${scan}' for an unknown reason`));
    }
  });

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
    console.log(`Scan time: ${timeToScan}`);

    if (hasFlag("verbose", flags)[0]) {
      console.log('\n' + `Scanned project: ${path.split("/").at(-1).replace(/\..+$/, "")}`);
      console.log(`Used UID pool: ${usedPool}`);
      console.log(`Used mod checks: ${projectMod}`);
      console.log(`Scanned ${spritesScanned} sprites`);
      console.log(`Scanned ${spriteAssetsScanned} total sprite assets`);
    }
  }

  return {
    flags: projectFlags,
    count: projectFlags.length,
    platform: meta.platform.name,
    url: meta.platform.url,
    agent: meta.platform.agent,
    time: scanTimeDiff,

    usedPool: usedPool,
    projectMod: projectMod,
    sprites: spritesScanned,
    assets: spriteAssetsScanned
  }
}