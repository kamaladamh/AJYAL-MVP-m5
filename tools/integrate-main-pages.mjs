import { readFile, writeFile } from "node:fs/promises";

const pages = [
  ["index.html", null],
  ["BIPV-Solar-products.html", "BIPV-Solar-products.html"],
  ["our-services.html", "our-services.html"],
  ["compliance.html", "compliance.html"],
  ["projects.html", "projects.html"],
  ["contact.html", "contact.html"],
];

const navTargets = [
  "BIPV-Solar-products.html",
  "our-services.html",
  "compliance.html",
  "projects.html",
  "contact.html",
];

for (const [file, activeTarget] of pages) {
  let html = await readFile(file, "utf8");
  html = html.replace(/ aria-current="page"/g, "");
  html = html.replace(
    /<nav class="nav-links"[\s\S]*?<\/nav>/,
    (nav) => {
      let updatedNav = file === "index.html"
        ? nav
            .replace('<a href="#">Our Services</a>', '<a href="our-services.html">Our Services</a>')
            .replace('<a href="#">Sustainability</a>', '<a href="compliance.html">Sustainability</a>')
            .replace('<a href="#">Showcase of Projects</a>', '<a href="projects.html">Showcase of Projects</a>')
        : nav;
      for (const target of navTargets) {
        const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const navLink = new RegExp(`<a href="${escaped}"(?: aria-current="page")?>`, "g");
        updatedNav = updatedNav.replace(
          navLink,
          `<a href="${target}"${target === activeTarget ? ' aria-current="page"' : ""}>`,
        );
      }
      return updatedNav;
    },
  );

  if (file === "index.html") {
    html = html
      .replace('<a href="#">Projects</a>', '<a href="projects.html">Projects</a>')
      .replace('<a href="#">Compliance</a>', '<a href="compliance.html">Compliance</a>')
      .replace('<a href="#">Technical Preview</a>', '<a href="our-services.html#technical">Technical Preview</a>')
      .replace('<a href="#">SolarCheck</a>', '<a href="our-services.html#solarcheck">SolarCheck</a>')
      .replace('<a href="#">SolarScan</a>', '<a href="our-services.html#process">SolarScan</a>');
  }

  await writeFile(file, html);
}

console.log(`Integrated navigation across ${pages.length} main pages.`);
