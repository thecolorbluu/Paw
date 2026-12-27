import { makeFlag } from "../../utils/flag.js";

export default function scan(projectJSON, files) {
  const flags = [];
  const fileNames = files.map(file => file.name);

  projectJSON.targets.forEach(sprite => {
    sprite.sounds.forEach(sound => {
      if (!fileNames.includes(sound.md5ext)) {
        flags.push(makeFlag("high", ["sound", "file"], `'${sound.name}' under sprite '${sprite.name}' doesn't match to an existing sound file`));
      }
      if (!sound.md5ext.endsWith(sound.dataFormat)) {
        flags.push(makeFlag("high", ["sound", "file"], `'${sound.md5ext}' under sprite '${sprite.name}' doesn't have the same data format given (${sound.dataFormat})`))
      }
    })
  });

  return flags;
}