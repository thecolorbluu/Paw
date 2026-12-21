console.log(`
List of commands:

npm run ...
scan path/to/project                    Scans a project zip or directory for JSON generation errors.
view path/to/project value/in/json      Prints the value of the given JSON path in the project JSON.
pools                                   Lists all UID pools for variables and blocks for UID checks.

List of flags:

npm run scan ...
pool=UIDPool                            Overrides automatic UID pool detection to use a specific UID pool.
verbose                                 Logs additional information such as time to scan, UID pool used, count of things scanned.
silent                                  Disables all console logs. Function still returns data.
`);