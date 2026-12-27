import { makeFlag } from "../../utils/flag.js";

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

function stageChecks(stage) {
  const flags = [];
  const stageValues = {...expectedValues.stage, ...expectedValues.universal};

  if (stage.layerOrder !== 0) flags.push(makeFlag("high", "sprite", "Stage has a nonzero layerOrder value"));
  if (stage.name !== "Stage") flags.push(makeFlag("high", "sprite", "Stage isn't named 'Stage'"));

  for (const [typeName, typeShouldBe] of Object.entries(stageValues)) {
    const type = identifyType(stage[typeName]);

    if (type !== typeShouldBe && typeShouldBe !== undefined) {
      flags.push(makeFlag("medium", "sprite", `Data type mismatch in stage with '${typeName}' (type is ${type} but should be ${typeShouldBe})`));
    }
  } 

  return flags;
}

export default function scan(json) {
  const flags = [];
  const stage = json.targets.find(target => target.isStage);
  const sprites = json.targets.filter(target => !target.isStage);

  if (stage) {
    flags.push(...stageChecks(stage));
  } else flags.push(makeFlag("err", "sprite", "Stage does not exist, skipped stage checks"));

  const spriteValues = {...expectedValues.sprite, ...expectedValues.universal};
  sprites.forEach(sprite => {
    for (const [typeName, typeShouldBe] of Object.entries(spriteValues)) {
      const type = identifyType(sprite[typeName]);

      if (type !== typeShouldBe) {
        flags.push(makeFlag("medium", "sprite", `Data type mismatch in sprite '${sprite.name}' with '${typeName}' (type is ${type} but should be ${typeShouldBe})`));
      }
    };
  });

  return [
    flags,
    json.targets.length,
    json.targets.reduce((sum, sprite) =>
      Object.keys(sprite.blocks ?? {}).length +
      Object.keys(sprite.variables ?? {}).length +
      Object.keys(sprite.costumes ?? {}).length +
      Object.keys(sprite.sounds ?? {}).length +
      sum, 0
    )
  ];
}