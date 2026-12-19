import UIDs from "../data/uids.json" with { type: "json" };
import { makeFlag } from "../utils/flag.js";

function scanVariables(sprite) {
  const flags = [];
  let defaultVariableUsed = false;

  const variables = sprite.variables;
  if (!variables) return [makeFlag("high", "sprite", `Sprite '${sprite.name}' does not contain variables value.`)];
  Object.entries(variables).forEach(variable => {
    let [id, [name, value]] = variable;

    // for some reason scratch put the name of the default 'my variable' in its UID.. and nothing else does this
    // unfortunately this is because scratch lazily reuses the same project.json for a new project, disregarding if it has outdated methods
    // so let's just safely assume that if it does exist, this is the default variable and may aswell be correct
    if (id === "`jEk@4|i[#Fk?(8x)AV.-my variable") {
      if (!defaultVariableUsed) {
        return defaultVariableUsed = true;
      } else {
        flags.push(makeFlag("high", "uid", `Variable '${name}' reuses the default 'my variable' variable's UID`));
      }
    }
    if (id.split("").some(char => !UIDs.variables.includes(char))) {
      flags.push(makeFlag("medium", "uid", `Variable '${name}' contains invalid characters in its UID`));
    }
  });

  return flags;
}

export default scanVariables;