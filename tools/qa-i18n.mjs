import { access, readFile, readdir } from "node:fs/promises";
import { extname, resolve } from "node:path";

const root = resolve(".");
const arRoot = resolve("ar");
const sourceFiles = (await readdir(root)).filter((file) => extname(file) === ".html" && file !== "404.html").sort();
const arabicFiles = (await readdir(arRoot)).filter((file) => extname(file) === ".html" && file !== "404.html").sort();
const errors = [];

if (sourceFiles.length !== arabicFiles.length) {
  errors.push(`Arabic page count ${arabicFiles.length} does not match source count ${sourceFiles.length}`);
}

const untranslatedUi = [
  "Skip to content",
  "Open menu",
  "About AJYAL",
  "Who We Serve",
  "BIPV Solar Products",
  "Our Services",
  "Showcase of Projects",
  "Get a SolarCheck",
  "Request a review",
  "Technical information",
  "View project",
];

function localRefs(html) {
  return [...html.matchAll(/\b(?:href|src|action|data-product-image)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter(
      (ref) =>
        ref &&
        !ref.startsWith("#") &&
        !/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(ref),
    );
}

for (const file of arabicFiles) {
  const html = await readFile(resolve(arRoot, file), "utf8");
  if (!/<html\b[^>]*\blang="ar"[^>]*\bdir="rtl"/i.test(html)) {
    errors.push(`${file}: missing Arabic language or RTL direction`);
  }
  if (!html.includes('href="../assets/css/rtl.css"')) {
    errors.push(`${file}: missing RTL stylesheet`);
  }
  if (!/<title>[^<\u0600-\u06ff]*[\u0600-\u06ff]/i.test(html)) {
    errors.push(`${file}: title is not localized`);
  }
  const description = html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1] ?? "";
  if (!/[\u0600-\u06ff]/.test(description)) {
    errors.push(`${file}: meta description is not localized`);
  }
  if (/\bDiamond\b|ماسي/i.test(html)) {
    errors.push(`${file}: contains prohibited Diamond terminology`);
  }
  for (const phrase of untranslatedUi) {
    if (html.includes(`>${phrase}<`)) errors.push(`${file}: untranslated UI phrase ${phrase}`);
  }
  if (/^(?:panel-|white-)/.test(file)) {
    const panelLeaks = [
      /\bUp to\b/i,
      /\bWp\b/,
      /\bkg\s*\/\s*m(?:2|²)\b/i,
      /\bMix of\b/i,
      /\bcollection features\b/i,
      /\bCompare\s+[^<]+\s+panels\b/i,
      /\bShow image\b/i,
      /\bpanel overview\b/i,
      /\bpanel detail\b/i,
      />\s*Flat glass\s*</i,
      />\s*Frost\s*</i,
      />\s*Relief\s*</i,
      />\s*Su[eè]de\s*</i,
    ];
    for (const pattern of panelLeaks) {
      if (pattern.test(html)) errors.push(`${file}: untranslated panel copy matching ${pattern}`);
    }
  }
  if (file === "BIPV-Solar-products.html") {
    if (/data-product-image="assets\//i.test(html)) {
      errors.push(`${file}: catalogue product image paths are not rebased for /ar/`);
    }
    if (/data-option-wp="[^"]*(?:Up to|\bWp\b)/i.test(html)) {
      errors.push(`${file}: catalogue wattage data is not localized`);
    }
    const iconCount = (html.match(/collection-icons\/[^"]+\.svg/g) ?? []).length;
    if (iconCount !== 10) {
      errors.push(`${file}: expected 10 collection symbols, found ${iconCount}`);
    }
  }
  if (/^projects?/.test(file)) {
    const projectLeaks = [
      />\s*Built references\s*</i,
      />\s*Building typologies\s*</i,
      />\s*Delivered projects\s*</i,
      /Maximum reuse meets/i,
      /The former data centre/i,
      /A complete facade renewal/i,
      /The former bright-/i,
      /The renewed facade combines/i,
      /The municipality, architect/i,
      /A detailed feasibility/i,
      /coloured panels were selected/i,
      /Matte black panels support/i,
      /\b(?:kWh|kg\/yr|m2)\b/i,
    ];
    for (const pattern of projectLeaks) {
      if (pattern.test(html)) errors.push(`${file}: untranslated project copy matching ${pattern}`);
    }
  }
  for (const ref of localRefs(html)) {
    const target = resolve(arRoot, decodeURIComponent(ref.split("#")[0]));
    try {
      await access(target);
    } catch {
      errors.push(`${file}: missing local reference ${ref}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Arabic site QA passed across ${arabicFiles.length} HTML pages.`);
