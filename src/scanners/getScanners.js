import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export default async function getScanners(mod) {
  const scanners = fs.readdirSync(`${path.dirname(fileURLToPath(import.meta.url))}/${mod}`);
  return Object.fromEntries(
    await Promise.all(
      scanners.map(async scanner => [
        scanner.replace(/\..+$/, ""),
        (await import(`./${mod}/${scanner}`)).default
      ])
    )
  );
}