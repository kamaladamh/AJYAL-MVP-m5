import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(".");
const errors = [];
const pages = [
  {
    file: "our-services.html",
    bodyClass: "services-one",
    stylesheet: "services-selected.css",
    markers: ["sv1-hero", "sv1-paths", "sv1-tabs", "sv1-solarcheck", "sv1-process", "sv1-delivery"],
  },
  {
    file: "compliance.html",
    bodyClass: "sustainability-three",
    stylesheet: "sustainability-selected.css",
    markers: ["s3-hero", "s3-dashboard", "s3-matrix", "s3-tabs", "s3-evidence", "s3-cta"],
  },
];

function visibleText(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:amp|nbsp|copy|rarr);/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

for (const page of pages) {
  const english = await readFile(resolve(root, page.file), "utf8");
  const arabic = await readFile(resolve(root, "ar", page.file), "utf8");

  if (!english.includes(`class="trial-page ${page.bodyClass}`)) errors.push(`${page.file}: selected body class missing`);
  if (!english.includes(`href="assets/css/${page.stylesheet}"`)) errors.push(`${page.file}: selected stylesheet missing`);
  if (!arabic.includes(`href="../assets/css/${page.stylesheet}"`)) errors.push(`ar/${page.file}: selected stylesheet path missing`);
  if (/trial-switcher|\.\.\/v5\//.test(english)) errors.push(`${page.file}: trial-only navigation or path remains`);
  if (!english.includes("data-tabs") || !english.includes("data-tab") || !english.includes("data-panel")) {
    errors.push(`${page.file}: selected interactive tabs missing`);
  }

  for (const marker of page.markers) {
    if (!english.includes(marker)) errors.push(`${page.file}: selected section ${marker} missing`);
    if (!arabic.includes(marker)) errors.push(`ar/${page.file}: selected section ${marker} missing`);
  }

  const englishPhrases = [...english.matchAll(/>([^<>]+)</g)]
    .map((match) => match[1].replace(/&amp;/g, "&").replace(/\s+/g, " ").trim())
    .filter((text) => (text.match(/[A-Za-z]{3,}/g) ?? []).length >= 2)
    .filter((text) => !/@|Copyright 2026/.test(text));
  const arabicText = visibleText(arabic);
  for (const phrase of englishPhrases) {
    if (arabicText.includes(phrase)) errors.push(`ar/${page.file}: untranslated phrase "${phrase}"`);
  }

  for (const source of [...english.matchAll(/\bsrc="([^"]+)"/g)].map((match) => match[1])) {
    if (/^(?:https?:|data:)/i.test(source)) continue;
    try {
      await access(resolve(root, source));
    } catch {
      errors.push(`${page.file}: missing asset ${source}`);
    }
  }
}

for (const stylesheet of ["services-selected.css", "sustainability-selected.css"]) {
  const css = await readFile(resolve(root, "assets", "css", stylesheet), "utf8");
  const responsiveRules = (css.match(/@media\s*\(max-width:/g) ?? []).length;
  if (responsiveRules < 2) errors.push(`${stylesheet}: insufficient responsive breakpoint coverage`);
  if (/\.\.\/v5\//.test(css)) errors.push(`${stylesheet}: external trial asset path remains`);
}

const sharedScript = await readFile(resolve(root, "assets", "js", "main.js"), "utf8");
if (!sharedScript.includes('querySelectorAll("[data-tabs]")')) errors.push("main.js: shared selected-page tab behavior missing");
if (!sharedScript.includes('panel.hidden = panel.getAttribute("data-panel") !== target')) errors.push("main.js: tab panel switching behavior missing");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("Selected services and sustainability page QA passed in English and Arabic.");
