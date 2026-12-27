import UIDs from "../../data/uids.json" with { type: "json" };
import { makeFlag } from "../../utils/flag.js";

export default function scan(projectJSON) {
  const flags = [];
  let defaultVariableUsed = false;

  projectJSON.targets.forEach(sprite => {
    const variables = sprite.variables;
    if (!variables) return [makeFlag("err", "sprite", `Sprite '${sprite.name}' does not contain variables value.`)];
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
  });

  const stage = projectJSON.targets.find(sprite => sprite.isStage);
  projectJSON.monitors.forEach(monitor => {
    const { id, spriteName, params, value, visible } = monitor;
    const mode = monitor.mode === "list" ? monitor.mode : "variable"; // yeah that name sucks

    const myMonitorSprite = monitor.spriteName === null
      ? stage
      : projectJSON.targets.find(sprite => Object.keys(sprite[`${mode}s`] ?? {}).includes(id));

    if (spriteName && !projectJSON.targets.find(sprite => sprite.name === spriteName)) {
      return flags.push(makeFlag("high", "sprite", `Variable monitor for variable UID ${id} is assigned to sprite '${spriteName}' which doesn't exist`));
    } else if (!myMonitorSprite) {
      return flags.push(makeFlag("high", "sprite", `Variable monitor for variable UID '${id}' doesn't exist in its assigned sprite`));
    }

    const myMonitorVariable = (() => {
      const temp = myMonitorSprite[`${mode}s`][id];
      return {
        UID: id,
        name: temp[0],
        value: JSON.stringify(temp[1]) // flatten annoying objects into perfectly friendly strings
      };
    })();

    // invisible monitors' values are always 0 because why would we match the value when we can just set 0 for fun?
    if (myMonitorVariable.value !== JSON.stringify(value) && visible) {
      flags.push(makeFlag("medium", "sprite", `Variable monitor for variable UID '${id}' doesn't reflect the same value as its variable`));
    }
    if (myMonitorVariable.name !== params[mode.toUpperCase()]) {
      flags.push(makeFlag("medium", "sprite", `Variable monitor for variable UID '${id}' doesn't reflect the same name as its variable`));
    }
  });

  return flags;
}