import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cataloguePath = path.join(rootDir, "BIPV-Solar-products.html");
const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

function localReferences(html) {
  return [...html.matchAll(/(?:href|src)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((reference) => reference
      && !reference.startsWith("#")
      && !/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(reference));
}

function duplicateIds(html) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  return ids.filter((id, index) => ids.indexOf(id) !== index);
}

async function exists(reference, owner) {
  const cleanReference = reference.split("#")[0];
  const absolute = path.resolve(rootDir, cleanReference);
  check(absolute.startsWith(rootDir), `${owner}: reference escapes the site root: ${reference}`);
  try {
    const stats = await fs.stat(absolute);
    check(stats.isFile(), `${owner}: local reference is not a file: ${reference}`);
  } catch {
    failures.push(`${owner}: missing local reference: ${reference}`);
  }
}

async function htmlFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html") && entry.name !== "404.html")
    .map((entry) => path.join(directory, entry.name));
}

const catalogue = await fs.readFile(cataloguePath, "utf8");
const items = [...catalogue.matchAll(/<details class="catalogue-item"[^>]*data-collection-key="([^"]+)"[\s\S]*?<\/details>/g)];
const collectionKeys = items.map((match) => match[1]);
const externalLinks = [...catalogue.matchAll(/<a class="catalogue-external" href="([^"]+)" target="_blank" rel="noopener noreferrer"[^>]*>/g)]
  .map((match) => match[1]);
const options = [...catalogue.matchAll(/<span[^>]*data-product-code="([^"]+)"[^>]*data-product-image="([^"]+)"[^>]*data-option-colour="([^"]*)"[^>]*data-option-wp="([^"]+)"/g)]
  .map((match) => ({ code: match[1], image: match[2], colour: match[3], wp: match[4] }));

check(duplicateIds(catalogue).length === 0, `Catalogue has duplicate ids: ${duplicateIds(catalogue).join(", ")}`);
check(items.length === 9, `Expected 9 collection groups, found ${items.length}.`);
check(new Set(collectionKeys).size === 9, "Collection keys are not unique.");
check(externalLinks.length === 9, `Expected 9 Solarix read-more links, found ${externalLinks.length}.`);
check(new Set(externalLinks).size === 1, "Collection read-more links do not share the single approved destination.");
externalLinks.forEach((href) => {
  check(href === "https://solarix-solar.com/en/collection", `Unapproved external collection destination: ${href}`);
});
check(options.length === 128, `Expected 128 local panel previews, found ${options.length}.`);
check(new Set(options.map((option) => option.code)).size === 128, "Panel preview codes are not unique.");
check(options.every((option) => option.image && option.colour && option.wp), "A panel preview is missing image, colour, or output metadata.");
check(!/<a[^>]*class="product-option"/i.test(catalogue), "A panel preview is still clickable.");
check(!/href="(?:panel-|white-(?:full|standard|w-))/i.test(catalogue), "Catalogue still links to a retired panel page.");
check((catalogue.match(/class="catalogue-actions"/g) || []).length === 9, "Every collection must expose both catalogue actions.");
check((catalogue.match(/class="catalogue-toggle">View options/g) || []).length === 9, "Every collection must expose View options.");

for (const reference of localReferences(catalogue)) {
  await exists(reference, "BIPV-Solar-products.html");
}

for (const option of options) {
  await exists(option.image, `panel ${option.code}`);
}

const iconDir = path.join(rootDir, "assets", "img", "collection-icons");
for (const key of collectionKeys) {
  const iconPath = path.join(iconDir, `${key}.svg`);
  try {
    const svg = await fs.readFile(iconPath, "utf8");
    check(svg.includes("#0D0D0D"), `${key}.svg does not use the black collection mark.`);
    check(!svg.includes("#D3AD7A"), `${key}.svg still contains the former gold treatment.`);
  } catch {
    failures.push(`Missing collection icon: ${key}.svg`);
  }
}

const css = await fs.readFile(path.join(rootDir, "assets", "css", "styles.css"), "utf8");
check(css.includes("V5.6 terminal overrides"), "V5.6 catalogue overrides are missing.");
check(/\.product-catalogue \.catalogue-icon-media\s*\{[\s\S]*?background:\s*transparent/.test(css), "Collection thumbnails are not explicitly transparent.");
check(/\.product-catalogue \.catalogue-icon-media img\s*\{[\s\S]*?width:\s*82%[\s\S]*?height:\s*82%/.test(css), "Collection marks do not use the enlarged treatment.");
check(/@media \(max-width: 620px\)[\s\S]*?\.product-catalogue \.catalogue-meta[^}]*display:\s*flex/.test(css), "Mobile collection eyebrows are hidden.");
check(/@media \(max-width: 620px\)[\s\S]*?\.product-catalogue \.catalogue-description[^}]*display:\s*block/.test(css), "Mobile collection descriptions are hidden.");

const retiredRoot = (await htmlFiles(rootDir)).filter((file) => /(?:^panel-|^white-(?:full|standard|w-))/i.test(path.basename(file)));
const arDir = path.join(rootDir, "ar");
let retiredArabic = [];
try {
  retiredArabic = (await htmlFiles(arDir)).filter((file) => /(?:^panel-|^white-(?:full|standard|w-))/i.test(path.basename(file)));
} catch {
  // Arabic is regenerated as part of the full QA workflow.
}
check(retiredRoot.length === 0, `Retired English panel pages remain: ${retiredRoot.map((file) => path.basename(file)).join(", ")}`);
check(retiredArabic.length === 0, `Retired Arabic panel pages remain: ${retiredArabic.map((file) => path.basename(file)).join(", ")}`);

const publicEnglishPages = await htmlFiles(rootDir);
const homepage = await fs.readFile(path.join(rootDir, "index.html"), "utf8");
const standardFooter = homepage.match(/<footer class="footer"[\s\S]*?<\/footer>/)?.[0] || "";
check(Boolean(standardFooter), "Homepage footer could not be read.");
for (const file of publicEnglishPages) {
  const html = await fs.readFile(file, "utf8");
  const footer = html.match(/<footer class="footer"[\s\S]*?<\/footer>/)?.[0] || "";
  check(footer === standardFooter, `${path.basename(file)}: footer differs from the homepage standard.`);
}

if (failures.length) {
  console.error(`V5.6 catalogue QA failed with ${failures.length} issue(s):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log("V5.6 catalogue QA passed");
  console.log(`Collections: ${items.length}`);
  console.log(`Local non-clickable panel previews: ${options.length}`);
  console.log(`Verified Solarix collection handoffs: ${externalLinks.length}`);
  console.log(`Retired detail pages: ${retiredRoot.length + retiredArabic.length}`);
  console.log(`Homepage-standard English footers: ${publicEnglishPages.length}`);
}
