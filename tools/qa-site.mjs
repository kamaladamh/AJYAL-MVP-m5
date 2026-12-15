import { access, readFile, readdir } from "node:fs/promises";
import { extname, resolve } from "node:path";

const root = resolve(".");
const htmlFiles = (await readdir(root)).filter((file) => extname(file) === ".html" && file !== "404.html");
const mainPages = new Set([
  "index.html",
  "BIPV-Solar-products.html",
  "our-services.html",
  "compliance.html",
  "projects.html",
  "contact.html",
]);
const expectedNav = [
  "index.html#identity",
  "index.html#audience",
  "BIPV-Solar-products.html",
  "our-services.html",
  "compliance.html",
  "projects.html",
  "contact.html",
];
const expectedSocials = [
  "https://www.linkedin.com/company/ajyal-sustainable-building-solutions/",
  "https://www.facebook.com/people/AJYAL-%D8%A3%D8%AC%D9%8A%D8%A7%D9%84/61585039321925/?rdid=INkJrpuAVYraxHjN",
  "https://www.instagram.com/ajyal_sbs",
  "https://x.com/Ajyal_SBS",
];
const errors = [];

function extractTag(html, tag, className) {
  const pattern = new RegExp(
    `<${tag}\\b[^>]*class="[^"]*${className}[^"]*"[^>]*>[\\s\\S]*?<\\/${tag}>`,
    "i",
  );
  return html.match(pattern)?.[0] ?? "";
}

function localRefs(html) {
  return [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter(
      (ref) =>
        ref &&
        !ref.startsWith("#") &&
        !/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(ref),
    );
}

for (const file of htmlFiles) {
  const html = await readFile(resolve(root, file), "utf8");
  const header = extractTag(html, "header", "nav");
  const nav = extractTag(html, "nav", "nav-links");
  const footer = extractTag(html, "footer", "footer");

  if (!nav) errors.push(`${file}: missing main navigation`);
  if (!footer) errors.push(`${file}: missing footer`);

  for (const href of expectedNav) {
    if (!nav.includes(`href="${href}"`)) {
      errors.push(`${file}: navigation is missing ${href}`);
    }
  }
  if (/data-offline-page=/.test(html)) errors.push(`${file}: stale offline-page marker remains`);

  for (const href of expectedSocials) {
    if (!nav.includes(`href="${href}"`)) errors.push(`${file}: side panel is missing ${href}`);
    if (!footer.includes(`href="${href}"`)) errors.push(`${file}: footer is missing ${href}`);
  }

  if (mainPages.has(file) && file !== "index.html") {
    const currentCount = (nav.match(/aria-current="page"/g) ?? []).length;
    if (currentCount !== 1) {
      errors.push(`${file}: expected one active navigation link, found ${currentCount}`);
    }
  }

  for (const ref of localRefs(html)) {
    const path = ref.split(/[?#]/)[0];
    if (!path) continue;
    try {
      await access(resolve(root, path));
    } catch {
      errors.push(`${file}: missing local reference ${ref}`);
    }
  }

  const solarixUrls = [...html.matchAll(/https?:\/\/[^"'\s>]*solarix[^"'\s>]*/gi)].map((match) => match[0]);
  const isCatalogue = file === "BIPV-Solar-products.html";
  if (solarixUrls.length && !isCatalogue) {
    errors.push(`${file}: inherited Solarix URL found`);
  }
  for (const url of solarixUrls) {
    if (url !== "https://solarix-solar.com/en/collection") {
      errors.push(`${file}: unapproved Solarix URL ${url}`);
    }
  }

  const analyticsCount = (
    html.match(/<script src="assets\/js\/analytics\.js"><\/script>/g) ?? []
  ).length;
  if (analyticsCount !== 1) {
    errors.push(`${file}: expected one Analytics loader, found ${analyticsCount}`);
  }

  if (!header.includes('src="assets/img/ajyal-logotype-white.svg"')) {
    errors.push(`${file}: navigation is not using the shared AJYAL logo asset`);
  }
  if (!footer.includes('src="assets/img/ajyal-logotype-white.svg"')) {
    errors.push(`${file}: footer is not using the shared AJYAL logo asset`);
  }
  if (!footer.includes("<p>AJYAL Sustainable Building Solutions</p>")) {
    errors.push(`${file}: footer brand copy is not synchronized`);
  }
  if (/ajyal-full-lockup-white\.svg/i.test(html)) {
    errors.push(`${file}: legacy footer lockup reference remains`);
  }

  const placeholderLinks = [...html.matchAll(/<a\b[^>]*href="#"[^>]*>/g)].map(
    (match) => match[0],
  );
  for (const link of placeholderLinks) {
    errors.push(`${file}: unresolved placeholder link ${link}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Site QA passed across ${htmlFiles.length} HTML pages.`);
}
