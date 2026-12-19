import UIDs from "../data/uids.json" with { type: "json" };
import { makeFlag } from "../utils/flag.js";

function getUIDGenerationOrder(UID, pool) {
  const base = pool.length;
  let order = 0;

  for (const character of UID) {
    const digit = pool.indexOf(character);
    if (digit === -1) return -1;

    order = order * base + digit;
  }

  const shorterUIDs = (base ** UID.length - base) / (base - 1);
  return shorterUIDs + order;
}

function identifyUIDPool(UIDs, pools) {
  const UIDString = UIDs.join("");
  let validPools = Object.entries(pools);
  let collectedCharacters = "";

  for (const character of UIDString.split("")) {
    if (!collectedCharacters.includes(character)) collectedCharacters += character;
    // weed out UID pools that don't store one or more of the characters that exist in the UIDs because they're clearly not what it's using
    validPools = validPools.filter(pool => collectedCharacters.split("").every(character => pool[1].includes(character)));
    if (validPools.length <= 1) return validPools.at(0);
  }
  return validPools.sort((a, b) => a[1].length - b[1].length);
}

function scanUIDs(UIDPool, poolOverride) {
  console.log("Checking UIDs");

  UIDPool = UIDPool // remove scratch variables (if it's purely scratch this should leave an empty array, so no checks)
    .filter(UID => UID.length !== 20)
    .filter(UID => UID !== "`jEk@4|i[#Fk?(8x)AV.-my variable");

  let validPools = poolOverride ? [[poolOverride, UIDs[poolOverride]]] : identifyUIDPool(UIDPool, UIDs);
  if (!validPools?.length) return [[makeFlag("err", "uid", "Couldn't find a valid UID pool for project UIDs; skipping UID checks.")], null];
  const poolData = {};

  validPools.forEach(validPool => {
    const poolFlags = [];
    const UIDPoolConfigured = UIDPool
      .map(UID => [UID, getUIDGenerationOrder(UID, validPool[1])])
      .sort((a, b) => a[1] - b[1]);

    for (let UIDIndex = 1; UIDIndex < UIDPoolConfigured.length; UIDIndex++) {
      const lastUID = UIDPoolConfigured[UIDIndex - 1];
      const currentUID = UIDPoolConfigured[UIDIndex];

      const orderDifference = currentUID[1] - lastUID[1] - 1;

      if (orderDifference > 500) { // sometimes there's small gaps, and AI will name the IDs something stupid that skips like trillions of generations so be nice
        poolFlags.push(makeFlag(
          orderDifference < 1000 ? "low"
          : orderDifference < 5000 ? "medium"
          : "high",
          "uid", `UID '${currentUID[0]}' proceeds UID '${lastUID[0]}' skipping ${orderDifference > 10000 ? "more than 10000" : orderDifference} generations`
        ));
      }
    }
    poolData[validPool[0]] = poolFlags;
  });
  // if multiple pools were tested, give the one that flagged the least (sometimes many are compatible but their order causes false positives)
  const bestPool = Object.entries(poolData).sort((a, b) => a[1].length - b[1].length).at(0).reverse();
  return bestPool;
}

function getAllUIDs(json) {
  const ProjectUIDs = [];

  json.targets.forEach(sprite => ProjectUIDs.push(...Object.keys(sprite.variables), ...Object.keys(sprite.blocks)));
  return ProjectUIDs;
}

export { scanUIDs, getAllUIDs };