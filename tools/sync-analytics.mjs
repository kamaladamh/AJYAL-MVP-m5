import { readFile, readdir, writeFile } from "node:fs/promises";

const analyticsTag = '    <script src="assets/js/analytics.js"></script>';
const pages = (await readdir(".")).filter((file) => file.endsWith(".html"));
let changed = 0;

for (const file of pages) {
  const before = await readFile(file, "utf8");
  const withoutDuplicates = before.replace(
    /\s*<script src="assets\/js\/analytics\.js"><\/script>/g,
    "",
  );
  const after = withoutDuplicates.replace(
    /\s*<\/head>/,
    `\n${analyticsTag}\n  </head>`,
  );

  if (after !== before) {
    await writeFile(file, after);
    changed += 1;
  }
}

console.log(`Synchronized Analytics across ${changed} HTML pages.`);
