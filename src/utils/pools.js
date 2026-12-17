import UIDPools from '../data/uids.json' with { type: "json" };

console.log('Logged variable/block UID pools:\n\n' + Object.keys(UIDPools).join('\n'));