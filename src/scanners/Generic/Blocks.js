import blockPalettes from "../../data/blockPalettes.json" with { type: "json" };
import UIDs from "../../data/uids.json" with { type: "json" };
import { makeFlag } from "../../utils/flag.js";

export default function scan(projectJSON, mod) {
  const flags = [];

  projectJSON.targets.forEach(sprite => {
    if (!sprite.blocks) return [`Sprite '${sprite.name}' does not contain blocks value.`];
    Object.entries(sprite.blocks).forEach(block => {
      const [id, {opcode, parent}] = block;
      let blockHasOpcode = opcode ? true : false;

      if (!blockHasOpcode && !Array.isArray(block[1])) { // sometimes, weird things happen where some 'blocks' are just [id, [values]] so skip a few checks if this happens
        flags.push(makeFlag("medium", "block", `Block '${id}' doesn't have an opcode when it should`));
      }

      if (blockHasOpcode && opcode.startsWith("event_when") && parent) {
        flags.push(makeFlag("medium", "block", `Block '${opcode}' under sprite '${sprite.name}' has a parent when it can't have one`));
      }

      if (!id.split("").every(character => UIDs.variables.includes(character))) {
        flags.push(makeFlag("medium", ["block", "uid"], `Block '${opcode}' under sprite '${sprite.name}' has an invalid UID`));
      }

      // if project.json detects a mod, also include its palette in addition to vanilla Scratch blocks
      // if there's no palette for that mod only include default blocks
      const validBlockPalettes = [...blockPalettes.Scratch.opcodes, ...blockPalettes[mod]?.opcodes ?? []];
      const validBlockCategories = [...blockPalettes.Scratch.categories, ...blockPalettes[mod]?.categories ?? [], ...projectJSON.extensions];
      
      if (blockHasOpcode && !validBlockPalettes.includes(opcode) && validBlockCategories.includes(opcode.split("_")[0])) {
        // specially ignore extension blocks; we have no idea what it contains! it's an extension!
        if (projectJSON.extensions.includes(opcode.split("_")[0])) return;

        // if it doesn't exist, yet its category does exist, it's not a real block (or the blockPalettes.json file is outdated; please update!)
        flags.push(makeFlag("medium", "block", `'${opcode}' doesn't exist in Scratch, the detected mod palette, or any extensions`));
      }
    });
  });

  return flags;
}