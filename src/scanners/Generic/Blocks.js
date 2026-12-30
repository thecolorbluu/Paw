import blockPalettes from "../../data/blockPalettes.json" with { type: "json" };
import UIDs from "../../data/uids.json" with { type: "json" };
import { makeFlag } from "../../utils/flag.js";

function checkPrimitiveTypes(primitive) {
  if (primitive === null) return true;
  if (!Array.isArray(primitive)) return typeof primitive === "string"; // block ID, not a primitive
  const [type, value, id] = primitive;

  const numValue = Number(value); // do stupid 'numValue === numValue' checks on this, because NaN is a number, but not equal to itself
  switch (type) {
    case 4: return numValue === numValue; // generic number
    case 5: return numValue === numValue && numValue >= 0; // number (positive only)
    case 6: return numValue === numValue && numValue >= 0 && Math.floor(numValue) === numValue; // integer (positive only)
    case 7: return numValue === numValue && Math.floor(numValue) === numValue; // integer
    case 8: return numValue === numValue; // angle (number but cooler)
    case 9: return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value); // color (hex)
    case 10: return typeof value === "string"; // string
    case 11: case 12: case 13: return typeof value === "string" && typeof id === "string"; // broadcasts, variables, lists
  }
}

function checkInputTypes(blockInputs) {
  const flags = [];

  Object.values(blockInputs).forEach(input => {
    const [shadowState, usedValue, shadowOriginal] = input;
    switch (shadowState) {
      case 1: { // shadow, nothing covers it                      vvv because list deletes using "last" work, but flag. I'm not adding checks for that.
        if (!checkPrimitiveTypes(usedValue)) flags.push(makeFlag("low", "block", "Block input's value doesn't match its type"));
        if (shadowOriginal !== undefined) {
          flags.push(makeFlag("medium", "block", "Block has a value overriding its original, but its shadow state doesn't reflect that"));
        }
        break;
      }
      case 2: { // no shadow, maybe it has a block?
        if (!checkPrimitiveTypes(usedValue)) flags.push(makeFlag("medium", "block", "Block input's value doesn't match its type"));
        if (Array.isArray(usedValue) && usedValue[0] < 12) {
          flags.push(makeFlag("medium", "block", "Block input has no shadow, but contains a primitive"));
        }
        if (shadowOriginal !== undefined) {
          flags.push(makeFlag("medium", "block", "Block has a value overriding its original, but its shadow state doesn't reflect that"));
        }
        break;
      }
      case 3: { // shadow, but something is overriding it
        if (shadowOriginal === undefined) {
          flags.push(makeFlag("medium", "block", "Block shadow state says a block is overriding its original value, but nothing is overriding it"));
        } else {
          if (!checkPrimitiveTypes(usedValue)) flags.push(makeFlag("medium", "block", "Block input's value doesn't match its type"));
          if (!checkPrimitiveTypes(shadowOriginal)) flags.push(makeFlag("medium", "block", "Block input shadow's type does not match its actual value"));
        }
        break;
      }
      default: flags.push(makeFlag("high", "block", "Block has an invalid shadow state"));
    }
  });
  return flags;
}

export default function scan(projectJSON, mod) {
  const flags = [];

  projectJSON.targets.forEach(sprite => {
    if (!sprite.blocks) return [`Sprite '${sprite.name}' does not contain blocks value.`];
    Object.entries(sprite.blocks).forEach(block => {
      const [id, {opcode, parent, inputs}] = block;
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

      flags.push(...checkInputTypes(inputs ?? {}));
    });
  });

  return flags;
}