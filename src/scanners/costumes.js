import { createHash } from "node:crypto";
import { makeFlag } from "../utils/flag.js";

function validateHash(filename, content) {
  const validMd5 = createHash("md5").update(content).digest("hex");
  const expectedMd5 = filename.split("/").pop().split(".")[0];

  return expectedMd5 === validMd5;
}

function scanCostumes(sprite, files) {
  const flags = [];

  files.forEach(file => {
    if (file.name.endsWith("project.json")) return;
    if (!validateHash(file.name, file.content)) {
      flags.push(makeFlag("high", "file", `File '${file.name}' has an invalid MD5 hash`));
    }
  });

  const fileNames = files.map(file => file.name);
  sprite.costumes.forEach(costume => {
    if (!fileNames.includes(costume.md5ext)) {
      flags.push(makeFlag("high", "file", `Costume '${costume.name}' under sprite '${sprite.name}' doesn't match to an existing costume file`));
    }
  });

  return flags;
}

export default scanCostumes;