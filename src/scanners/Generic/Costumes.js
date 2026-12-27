import { createHash } from "node:crypto";
import { makeFlag } from "../../utils/flag.js";

function validateHash(filename, content) {
  const validMd5 = createHash("md5").update(content).digest("hex");
  const expectedMd5 = filename.split("/").pop().split(".")[0];

  return expectedMd5 === validMd5;
}

export default function scan(projectJSON, files) {
  const flags = [];

  files.forEach(file => {
    if (file.name.endsWith("project.json")) return;
    if (!validateHash(file.name, file.content)) {
      flags.push(makeFlag("high", "file", `'${file.name}' has an invalid MD5 hash`));
    }
  });
  const fileNames = files.map(file => file.name);

  projectJSON.targets.forEach(sprite => {
    sprite.costumes.forEach(costume => {
      if (!fileNames.includes(costume.md5ext)) {
        flags.push(makeFlag("high", ["costume", "file"], `'${costume.name}' under sprite '${sprite.name}' doesn't match to an existing costume file`));
      }
      if (!costume.md5ext.endsWith(costume.dataFormat)) {
        flags.push(makeFlag("high", ["costume", "file"], `'${costume.md5ext}' under sprite '${sprite.name}' doesn't have the same data format given (${costume.dataFormat})`))
      }
    });
  });

  return flags;
}