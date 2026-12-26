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

const expectedValues = {
  sprite: {
    visible: "boolean",
    x: "number",
    y: "number",
    size: "number",
    direction: "number",
    draggable: "boolean",
    rotationStyle: "string"
  },
  stage: {
    tempo: "number",
    videoTransparency: "number",
    videoState: "string"
  },
  universal: {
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

function stageChecks(stage) {
  const flags = [];
  const stageValues = {...expectedValues.stage, ...expectedValues.universal};

  if (stage.layerOrder !== 0) flags.push(makeFlag("high", "sprite", "Stage has a nonzero layerOrder value"));
  if (stage.name !== "Stage") flags.push(makeFlag("high", "sprite", "Stage isn't named 'Stage'"));

  for (const [key, value] of Object.entries(stage)) {
    const type = identifyType(value);
    const typeShouldBe = stageValues[key];

    if (type !== typeShouldBe && typeShouldBe !== undefined) {
      flags.push(makeFlag("medium", "sprite", `Data type mismatch in stage with '${value}' (type is ${type} but should be ${typeShouldBe})`));
    }
  } 

  return flags;
}

function scanSprites(json, meta, files) {
  const flags = [];
  const stage = json.targets.find(target => target.isStage);
  const sprites = json.targets.filter(target => !target.isStage);

  if (stage) {
    flags.push(...stageChecks(stage));
  } else flags.push(makeFlag("err", "sprite", "Stage does not exist, skipped stage checks"));

  const spriteValues = {...expectedValues.sprite, ...expectedValues.universal};
  json.targets.forEach(sprite => {
    if (sprite.isStage) return;

    for (const [key, value] of Object.entries(sprite)) {
      const type = identifyType(value);
      const typeShouldBe = spriteValues[key];

      if (type !== typeShouldBe) {
        flags.push(makeFlag("medium", "sprite", `Data type mismatch in sprite '${sprite.name}' with '${value}' (type is ${type} but should be ${typeShouldBe})`));
      }
    };

    const variableFlags = scanVariables(sprite);
    if (variableFlags.length) {
      flags.push(...variableFlags);
    }
  });

  const matchFlags = compareTypes(stage, stageMatches);
  sprites.forEach((sprite) => {
    matchFlags.push(...compareTypes(sprite, spriteMatches));
    flags.push(...scanBlocks(sprite, meta.platform?.name, json.extensions));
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