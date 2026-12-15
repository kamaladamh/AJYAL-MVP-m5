import { readFile, readdir, writeFile } from "node:fs/promises";

const pages = (await readdir(".")).filter((file) => file.endsWith(".html"));
let changed = 0;

for (const file of pages) {
  const before = await readFile(file, "utf8");
  const after = before
    .replace(
      /(<img class="brand-logo brand-logo-footer" src=")assets\/img\/ajyal-full-lockup-white\.svg(")/g,
      "$1assets/img/ajyal-logotype-white.svg$2",
    )
    .replace(
      /(<img class="brand-logo brand-logo-footer"[^>]*><\/a>)\s*<p>Building the sustainable cities of tomorrow\.<\/p>/gi,
      "$1<p>AJYAL Sustainable Building Solutions</p>",
    );
  if (after !== before) {
    await writeFile(file, after);
    changed += 1;
  }
}

console.log(`Synchronized shared logo and footer copy in ${changed} HTML pages.`);
