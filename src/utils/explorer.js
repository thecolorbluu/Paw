import openProject from "../extract.js";
const [inPath, jsonRoute] = process.argv.slice(2,4);

if (!inPath) {
  console.error("Path required\nUse: npm run view -- path/to/file.name path/to/json/value");
  process.exit(1);
}

const [ projectJSON, projectFiles ] = await openProject(inPath);
const jsonPoints = jsonRoute.split("/").filter(point => point); // remove any empty points for convenience, if you chose to do /path/to/value/
let pointer = projectJSON;

jsonPoints.forEach((point, pointIndex) => {
  pointer = pointer[point];
  if (pointer == null) {
    console.error(`Couldn't find '${point}' under '${jsonPoints[pointIndex - 1]}' in your JSON path. Try again.`);
    process.exit(1);
  }
});
console.log(`Value of '${jsonRoute}' in '${inPath}'`, '\n\n', pointer);