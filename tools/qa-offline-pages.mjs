import { readFile, readdir } from "node:fs/promises";
import { extname, resolve } from "node:path";

const root = resolve(".");
const folders = [root, resolve("ar")];
const errors = [];
let checked = 0;

for (const folder of folders) {
  const files = (await readdir(folder)).filter((file) => extname(file) === ".html");
  for (const file of files) {
    checked += 1;
    const html = await readFile(resolve(folder, file), "utf8");
    if (/data-offline-page=/.test(html)) {
      errors.push(`${folder.endsWith("ar") ? "ar/" : ""}${file}: stale offline marker`);
    }
    for (const target of ["our-services.html", "compliance.html"]) {
      if (!html.includes(`href="${target}"`)) {
        errors.push(`${folder.endsWith("ar") ? "ar/" : ""}${file}: missing ${target}`);
      }
    }
  }
}

if (errors.length) {
  console.error(`Offline page links remain:\n${errors.join("\n")}`);
  process.exit(1);
}

console.log(`Services and sustainability linkage QA passed across ${checked} HTML pages.`);
