function makeFlag(severity, types, reason) {
  let colorCode = "";
  let typeCodes = [];
  let severityInt;

  switch (severity) {
    case "low": colorCode = '\x1b[1;37mLOW\x1b[0m'; severityInt = 0; break;
    case "medium": colorCode = '\x1b[1;33mMED\x1b[0m'; severityInt = 1; break;
    case "high": colorCode = '\x1b[1;31mHIGH\x1b[0m'; severityInt = 2; break;
    case "err": colorCode = '\x1b[1;37;41mERR\x1b[0m'; severityInt = 3; break;
  }

  for (const type of Array.isArray(types) ? types : [types]) {
    switch (type) {
      case "file": typeCodes.push('\x1b[1;38;2;255;102;26mFILE\x1b[0m'); break;
      case "uid": typeCodes.push('\x1b[1;38;2;15;189;140mUID\x1b[0m'); break;
      case "sprite": typeCodes.push('\x1b[1;38;2;255;191;0mSPRITE\x1b[0m'); break;
      case "meta": typeCodes.push('\x1b[1;38;2;89;192;89mMETA\x1b[0m'); break;
      case "block": typeCodes.push('\x1b[1;38;2;76;151;255mBLOCK\x1b[0m'); break;
      case "sound": typeCodes.push('\x1b[1;38;2;207;99;207mSOUND\x1b[0m'); break;
      case "costume": typeCodes.push('\x1b[1;38;2;153;102;255mCOSTUME\x1b[0m'); break;
    }
  }

  return {
    severity: severityInt,
    log: colorCode + " " + typeCodes.join(" ") + " " + reason
  };
}

function listFlags(flags) {
  flags.sort((a, b) => a.severity - b.severity);
  flags = flags.map(flag => flag.log);

  return flags.join("\n");
}

export { makeFlag, listFlags };