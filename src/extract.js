import path from "node:path";
import fs from "node:fs";
import yauzl from "yauzl";

async function openProject(inPath) {
  const absPath = path.resolve(inPath);
  const stats = fs.statSync(absPath);
  let projectFiles = [];
  let projectJSON;

  if (stats.isFile()) {
    const zip = await new Promise((resolve, reject) => {
      yauzl.open(absPath, { lazyEntries: true }, (err, zipfile) => {
        if (err) reject(err);
        else resolve(zipfile);
      });
    });

    projectFiles = await new Promise((resolve, reject) => {
      const files = [];

      zip.on("error", reject);
      zip.on("entry", entry => {
        if (entry.fileName.endsWith("/")) {
          zip.readEntry();
          return;
        }

        zip.openReadStream(entry, (err, stream) => {
          if (err) return reject(err);

          const chunks = [];
          stream.on("data", chunk => chunks.push(chunk));
          stream.on("error", reject);
          stream.on("end", () => {
            files.push({
              name: entry.fileName,
              content: Buffer.concat(chunks)
            });
            zip.readEntry();
          });
        });
      });
      zip.on("end", () => {
        zip.close();
        resolve(files);
      });
      zip.readEntry();
    });
  } else if (stats.isDirectory()) {
    projectFiles = fs.readdirSync(absPath)
      .filter(file => fs.statSync(path.join(absPath, file)).isFile())
      .map(file => ({
        name: file,
        content: fs.readFileSync(path.join(absPath, file))
      }));
  } else {
    console.error("Not a scratch project; path must be to an SB3, ZIP, various scratch mod files, or a project's extracted directory.");
    process.exit(1);
  }
  const projectEntry = projectFiles.find(file => file.name === "project.json" || file.name.endsWith("/project.json"));

  if (!projectEntry) {
    console.error("Could not find project.json.");
    process.exit(1);
  }

  try {
    projectJSON = JSON.parse(projectEntry.content.toString("utf8"));
  } catch (err) {
    console.error(`Failed to parse project.json: ${err}`);
    process.exit(1);
  }
  return [ projectJSON, projectFiles ];
}

function getMods() {
  return fs.readdirSync('./src/scanners').filter(file => fs.statSync(`./src/scanners/${file}`).isDirectory());
}

export { openProject, getMods };