import scanProject from "./utils/scan.js";

const inPath = process.argv[2];
if (!inPath) {
  console.error("Path required\nUse: npm run scan -- path/to/file.name");
  process.exit(1);
}
const scanFlags = process.argv.slice(3).flatMap(flag => flag.split("="));

await scanProject(inPath, scanFlags);