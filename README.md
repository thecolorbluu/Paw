# How to use Paw
First, you should note that Paw currently only supports a few Scratch mods in addition to vanilla Scratch:
- TurboWarp
- NitroBolt
- PenguinMod

**Mods must follow Scratch's project format to be supported!**

If your project falls into one of those categories, simply download the sb3/pmp file and run this command in your Paw directory:

`npm run scan -- path/to/your/project.sb3`

You can also run this command on extracted project directories.

After scanning, Paw will report any found issues with the project data, such as invalid variable or block IDs, costume MD5 hashes, and file data.

**While Paw was designed with the intention of catching AI generated projects, do note that a flag does NOT mean the project was 100% made with AI! Pay attention to what flags are reporting, and come to a sensible conclusion.**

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