# How to Use Paw
First, you should note that Paw currently only supports a few Scratch mods in addition to vanilla Scratch:
- TurboWarp
- NitroBolt
- PenguinMod

**Mods must follow Scratch's project format to be supported!**

**Additionally, some projects use JSON compressors unlike TurboWarp's. Please make an issue post if a certain compressor or mod should be supported.**

**While Paw was designed with the intention of catching AI generated projects, do note that a flag does NOT mean the project was 100% made with AI! Pay attention to what flags are reporting, and come to a sensible conclusion.**

## Package Commands
There's a handful of commands Paw has, which you can learn about using `npm run help` which will print everything about those commands.

More importantly, if you want to use Paw for its intention (which is to scan Scratch projects) you should use `npm run scan`:

`npm run scan -- path/to/your/project.sb3`
- Scans the given project zip (or extracted directory) and flags bad values
- Flags don't mean a project is 100% AI! The project may be using an unsupported mod, compressor, or otherwise.
- Flags are all classified and include a severity. Higher severity means it's more of a concern and could hint towards AI.

## Flag Classification and Severity
Paw has 3 (technically 4) severities for flags:
- LOW
  * Small mistake probably caused by weird generation
  * Can be AI but you shouldn't get suspicious
- MED
  * Larger mistake that would require file tampering or weird generation
  * If this happens on a legit project, the JSON may have been modified or Paw made a mistake
- HIGH
  * Very large concern that couldn't have been done by a JSON generator or JSON compressor
  * JSON was 100% modified from the original, or Paw doesn't support the given project's JSON compressor or mod
- ERR
  * Paw couldn't do an action due to a missing value
  * Likely an issue with the project, and should raise concerns