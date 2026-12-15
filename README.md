# How to Use Paw
First, you should note that Paw currently only supports a few Scratch mods in addition to vanilla Scratch:
- TurboWarp
- NitroBolt
- PenguinMod

**Mods must follow Scratch's project format to be supported!**

**Additionally, some projects use JSON compressors unlike TurboWarp's. Please make an issue post if a certain compressor or mod should be supported.**

**While Paw was designed with the intention of catching AI generated projects, do note that a flag does NOT mean the project was 100% made with AI! Pay attention to what flags are reporting, and come to a sensible conclusion.**

## Package Commands
Paw currently has these package commands you can use:

`npm run scan -- path/to/your/project.sb3`
- Scans the given project zip (or extracted directory) and flags bad values
- Flags don't mean a project is 100% AI! The project may be using an unsupported mod, compressor, or otherwise.

`npm run view -- path/to/your/project.sb3 path/to/a/projectJSON/value`
- View a specific value inside the project JSON
- Explored like a normal JS object; `targets/0/name` is equal to `projectJSON[targets][0][name]` which will return `Stage`
- Your first value should be from the JSON, not the JSON itself (ie; `targets` in the above example is `projectJSON.targets`)

## Reports

Upon using `scan` from the package, the project's JSON and files will be checked and a report will be printed to the console.

Paw's reports are structured like so:
```
--- FLAGS ---
Variable 'Score' has a UID that does not contain exactly 20 characters
-------------
1 flag
Project platform: Scratch (assumed) || URL: https://scratch.mit.edu/
Project agent: No agent provided
```
The flag in this example means the `Score` variable's ID does not follow Scratch (or the detected mod's) variable ID assignment rules, making it impossible.