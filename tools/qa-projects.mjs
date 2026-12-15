import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const listing = fs.readFileSync(path.join(root, "projects.html"), "utf8");
const pages = [
  "project-baobab.html",
  "project-de-kikker.html",
  "project-kuijpers.html",
  "project-loft-office.html",
  "project-ing-almere.html"
];
const errors = [];

for (const page of pages) {
  if (!listing.includes(`href="${page}"`)) {
    errors.push(`projects.html does not link to ${page}`);
  }

  const html = fs.readFileSync(path.join(root, page), "utf8");
  const galleryImages = [...html.matchAll(/assets\/img\/projects\/([^"]+)/g)]
    .map((match) => match[1])
    .filter((name, index, names) => names.indexOf(name) === index);

  if (galleryImages.length < 3) {
    errors.push(`${page} has fewer than three unique local project images`);
  }
  if (!html.includes('class="product-scroll-gallery project-scroll-gallery')) {
    errors.push(`${page} is missing the interactive project gallery`);
  }
  if (!html.includes('href="contact.html">Discuss a project</a>')) {
    errors.push(`${page} is missing the project consultation route`);
  }
  if (/solarix(?:-solar)?\.com|solarix\.prod/i.test(html)) {
    errors.push(`${page} contains a remote Solarix URL`);
  }
}

const images = fs.readdirSync(path.join(root, "assets", "img", "projects"))
  .filter((name) => name.endsWith(".webp"));

if (images.length !== 15) {
  errors.push(`Expected 15 optimized project images, found ${images.length}`);
}

for (const image of images) {
  const size = fs.statSync(path.join(root, "assets", "img", "projects", image)).size;
  if (size > 600_000) {
    errors.push(`${image} exceeds the 600 KB project-image budget`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Project QA passed: ${pages.length} pages, ${images.length} optimized images.`);
}
