import fs from "node:fs";

export function generateBanner() {
  const file = fs.readFileSync("userscript.json", "utf-8");
  let metadata;
  let banner = `// ==UserScript==`;
  try {
    metadata = JSON.parse(file);
  } catch (error) {
    console.error("Failed to parse userscript.json");
    console.error(error);
    process.exit(1);
  }
  for (let key in metadata) {
    let value = metadata[key];
    if (typeof value == "string") {
      banner += `\n// @${key} ${value}`;
    } else if (typeof value == "object" && Array.isArray(value)) {
      for (let val of value) {
        banner += `\n// @${key} ${val}`;
      }
    } else {
      console.warn(`Invalid value for key ${key}`);
    }
  }
  banner += `\n// ==/UserScript==\n\n`;

  return banner;
}
