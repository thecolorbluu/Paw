import scanVariables from "./variables.js";
import scanBlocks from "./blocks.js";
import scanCostumes from "./costumes.js";
import scanSounds from "./sounds.js";
import { makeFlag } from "../utils/flag.js";
import matches from "../data/valueMatches.json" with { type: "json" }; // values that, if present, can only be or must contain whatever is given in this JSON

const { sprites } = matches;
const stageMatches = Object.fromEntries(
  Object.entries(sprites).filter(([key, check]) => check.forStage)
);
const spriteMatches = Object.fromEntries(
  Object.entries(sprites).filter(([key, check]) => !check.forStage)
);

const expectedSpriteValues = {
  isStage: "boolean",
  name: "string",
  variables: "object",
  lists: "object",
  broadcasts: "object",
  blocks: "object",
  comments: "object",
  currentCostume: "number",
  costumes: "array",
  sounds: "array",
  volume: "number",
  layerOrder: "number"
}

function identifyType(value) {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  return typeof value
}

function compareTypes(sprite, matchArray) {
  const flags = [];

  Object.entries(matchArray).forEach(([key, conditions]) => {
    const values = conditions.values;
    const isValue = sprite[key];
    if (!values.some(value => value === isValue)) {
      flags.push(makeFlag("medium", "sprite", `'${sprite.name}' has value ${key} which has an impossible value`));
    }
  });
  return flags;
}

function scanSprites(json, meta, files) {
  const flags = [];
  const stage = json.targets.find(target => target.isStage);
  const sprites = json.targets.filter(target => !target.isStage);

  json.targets.forEach(sprite => {
    console.log(`Checking sprite '${sprite.name}'`);

    Object.keys(expectedSpriteValues).forEach(value => {
      const type = identifyType(sprite[value]);
      const typeShouldBe = expectedSpriteValues[value];

      if (type !== typeShouldBe) {
        flags.push(makeFlag("medium", "sprite", `Data type mismatch in sprite '${sprite.name}' with '${value}' (type is ${type} but should be ${typeShouldBe})`));
      }
    });

    if (sprite.isStage && sprite.name !== "Stage") flags.push("Stage isn't named 'Stage'");

    const variableFlags = scanVariables(sprite);
    if (variableFlags.length) {
      flags.push(...variableFlags);
    }
  });

  const matchFlags = compareTypes(stage, stageMatches);
  sprites.forEach((sprite) => {
    matchFlags.push(...compareTypes(sprite, spriteMatches));
    flags.push(...scanBlocks(sprite, meta.platform?.name));
    flags.push(...scanCostumes(sprite, files));
    flags.push(...scanSounds(sprite, files));
  });
  flags.push(...matchFlags);

  return [
    flags,
    json.targets.length,
    json.targets.reduce((sum, sprite) =>
      Object.keys(sprite.blocks ?? {}).length +
      Object.keys(sprite.variables ?? {}).length +
      Object.keys(sprite.costumes ?? {}).length +
      sum, 0
    )
  ];
}

export default scanSprites;