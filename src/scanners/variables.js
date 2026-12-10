import UIDs from "../data/uids.json" with { type: "json" };

function scanVariables(sprite) {
  const flags = [];
  let defaultVariableUsed = false;

  const variables = sprite.variables;
  if (!variables) return [`Sprite '${sprite.name}' does not contain variables value.`];
  Object.entries(variables).forEach(variable => {
    let [id, [name, value]] = variable;

    // for some reason scratch put the name of the default 'my variable' in its UID.. and nothing else does this
    // unfortunately this is because scratch lazily reuses the same project.json for a new project, disregarding if it has outdated methods
    // so let's just safely assume that if it does exist, this is the default variable and may aswell be correct
    if (/-my variable$/.test(id)) {
      if (!defaultVariableUsed) {
        defaultVariableUsed = true;
        return;
      } else {
        flags.push(`Variable '${name}' contains '-my variable' in its UID, when that already exists in a different variable`);
      }
    }
    if (id.split("").some(char => !UIDs.variables.includes(char))) {
      flags.push(`Variable '${name}' contains invalid characters in its UID`);
    }
    if (id.length != 20) flags.push(`Variable '${name}' has a UID that does not contain exactly 20 characters`);
  });

  return flags;
}

export default scanVariables;