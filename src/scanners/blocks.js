import blockPalettes from "../data/blockPalettes.json" with { type: "json" };
import UIDs from "../data/uids.json" with { type: "json" };

function scanBlocks(sprite, mod) {
  const flags = [];

  const blocks = sprite.blocks;
  if (!blocks) return [`Sprite '${sprite.name}' does not contain blocks value.`];
  Object.entries(blocks).forEach(block => {
    const [id, {opcode, parent}] = block;
    if (opcode.startsWith("event") && parent) flags.push(`Block '${opcode}' under sprite '${sprite.name}' has a parent when it can't have one`);

    //                 "variables" for vanilla Scratch IDs vvvvvvvvvvvvvvvvvvvvvv "blocks" for TurboWarp optimized IDs
    id.split("").every(character => UIDs[id.length == 20 ? "variables" : "blocks"].includes(character))
      ? ""
      : flags.push(`Block '${opcode}' under sprite '${sprite.name}' has an invalid UID`);

    // if project.json detects a mod, also include its palette in addition to vanilla Scratch blocks
    // if there's no palette for that mod only include default blocks
    const validBlockPalettes = [...blockPalettes.Scratch.opcodes, ...blockPalettes[mod]?.opcodes ?? []];
    const validBlockCategories = [...blockPalettes.Scratch.categories, ...blockPalettes[mod]?.categories ?? []];
    
    if (!validBlockPalettes.includes(opcode) && validBlockCategories.includes(opcode.split("_")[0])) {
      // if it doesn't exist as an opcode or category, it could be an extension block, so take the safe route and ignore it
      // but if it doesn't exist yet its category does exist, it's not a real block (or the blockPalettes.json file is outdated; please update!)
      flags.push(`Block '${opcode}' doesn't exist in Scratch or the detected mod palette`);
    }
  });

  return flags;
}

export default scanBlocks;