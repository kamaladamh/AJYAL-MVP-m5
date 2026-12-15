import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const shell = fs.readFileSync(path.join(root, "projects.html"), "utf8");
const header = shell.match(/    <header class="nav"[\s\S]*?<\/header>/)?.[0];
const footer = shell.match(/    <footer class="footer"[\s\S]*?<\/footer>/)?.[0];

if (!header || !footer) {
  throw new Error("Could not extract the shared header and footer from projects.html.");
}

const projects = [
  {
    slug: "project-baobab",
    title: "Baobab | De Kwekerij",
    descriptor: "A robust second skin for a transformed data centre.",
    intro: "Maximum reuse meets a productive new facade in this Utrecht redevelopment. Black aesthetic panels turn the retained structure into student housing with a strong architectural identity.",
    year: "2023",
    client: "Jebber BV / SSH",
    location: "Utrecht, NL",
    type: "Redevelopment",
    total: "1,352 m2",
    active: "917 m2",
    yield: "105,000 kWh / year",
    finish: "Suede black",
    impact: [
      ["78,086", "kg CO2 reduction / year"],
      ["3,360", "tree absorption equivalent"],
      ["600 x 1,200 mm", "standard design module"]
    ],
    images: ["baobab-01.webp", "baobab-02.webp", "baobab-03.webp"],
    storyTitle: "Reuse first. Add energy where the building has surface.",
    story: [
      "The former data centre at De Kwekerij was transformed with the existing concrete structure, lift, stairs, and steel facade elements retained wherever possible. The new facade material is primarily black aesthetic solar panels.",
      "The result is a durable second skin that gives the building a robust expression while operating as an energy plant for the renewed asset."
    ],
    designTitle: "A scalable black solar facade",
    design: [
      "The facade layout was developed with MOR Studio around Solarix's standard 600 x 1,200 mm module. Matching dummy panels resolve the remaining dimensions without interrupting the visual rhythm.",
      "The panels sit between matte and glossy, while the existing steelwork was selectively extended to carry the new horizontal mounting structure."
    ],
    team: "MOR Studio, Wattco, Van Mierlo Dinkq, Van Dillen, and Solarix",
    process: "Solarix joined during engineering to coordinate module layout, finish selection, facade mounting, PV installation, and electrical integration."
  },
  {
    slug: "project-de-kikker",
    title: "De Kikker School",
    descriptor: "A colourful energy facade for the next generation.",
    intro: "A complete facade renewal replaces outdated cladding with custom green and yellow solar panels, making sustainability visible across a school and community building.",
    year: "2024",
    client: "Municipality of Amsterdam",
    location: "Amsterdam Osdorp, NL",
    type: "Redevelopment",
    total: "1,444 m2",
    active: "1,373 m2",
    yield: "67,000 kWh / year",
    finish: "Custom colour / textured glass",
    impact: [
      ["49,829", "kg CO2 reduction / year"],
      ["2,144", "tree absorption equivalent"],
      ["1,444 m2", "renewed solar facade"]
    ],
    images: ["de-kikker-01.webp", "de-kikker-02.webp", "de-kikker-03.webp"],
    storyTitle: "A public building that teaches through its facade",
    story: [
      "The renovation of De Kikker, originally designed by DOK Architects, gave the Amsterdam school complex a complete visual and energy-focused transformation.",
      "The former bright-green cladding was replaced with custom Solarix panels, creating an educational example of how public real estate can make the energy transition tangible."
    ],
    designTitle: "Colour, texture, and performance in one envelope",
    design: [
      "The renewed facade combines multiple green and yellow shades with textured glass. Its lively character responds to the two schools, daycare centre, and community health use within the building.",
      "Solarix and DOK Architects developed the colour scheme to support the original architecture while making productive facade area part of the new identity."
    ],
    team: "DOK Architects, Kernbouw, Royal Kuijpers, and Solarix",
    process: "The municipality, architect, contractor, engineering partner, and Solarix coordinated design samples, a facade mock-up, technical development, and final installation."
  },
  {
    slug: "project-kuijpers",
    title: "Kuijpers Head Office",
    descriptor: "The world-first application of Solar Design in a facade.",
    intro: "A headquarters redevelopment where energy generation became a defining part of the architecture, establishing an early precedent for expressive BIPV.",
    year: "2018",
    client: "Kuijpers",
    location: "Helmond, NL",
    type: "Redevelopment",
    total: "130 m2",
    active: "89 m2",
    yield: "5,617 kWh / year",
    finish: "Custom warm colour mix",
    impact: [
      ["4,172", "kg CO2 reduction / year"],
      ["179", "tree absorption equivalent"],
      ["World first", "Solar Design facade"]
    ],
    images: ["kuijpers-01.webp", "kuijpers-02.webp", "kuijpers-03.webp"],
    storyTitle: "A productive facade became the building's new identity",
    story: [
      "Kuijpers approached its redevelopment from a design perspective, combining local renewable energy generation with a distinctive new expression for its engineering headquarters.",
      "At night, integrated LED lighting changes colour with the seasons, extending the facade's role from productive envelope to visible urban object."
    ],
    designTitle: "Angled modules, warm tones, precise corners",
    design: [
      "Solar panels were integrated into aluminium composite carrier elements that allow the modules to sit at varied angles. Carefully coordinated connections and corner details keep the new skin visually coherent.",
      "A mix of colour shades gives the facade warmth and movement, demonstrating that functional solar technology can carry a strong architectural concept."
    ],
    team: "Sorba, Kameleon, Kuijpers, and Solarix",
    process: "Solarix designed the carrier geometry and panel colour in coordination with the aluminium facade elements, while the project team developed and realised the first Solar Design facade."
  },
  {
    slug: "project-loft-office",
    title: "Loft Office Amsterdam",
    descriptor: "Matte black solar panels renew an urban office facade.",
    intro: "A 2024 renovation uses the replacement of an ageing timber facade as an opportunity to create a coherent, productive building envelope.",
    year: "2024",
    client: "Stonemedia",
    location: "Amsterdam, NL",
    type: "Renovation",
    total: "391 m2",
    active: "365 m2",
    yield: "Project-specific",
    finish: "Black Frost",
    impact: [
      ["391 m2", "total solar facade"],
      ["365 m2", "active solar area"],
      ["Black Frost", "architectural finish"]
    ],
    images: ["loft-office-01.webp", "loft-office-02.webp", "loft-office-03.webp"],
    storyTitle: "A necessary replacement became an architectural upgrade",
    story: [
      "Originally designed by VMX Architects in 2008, Loft Office was renovated and extended with an additional floor in 2024. Replacing the existing timber rear facade opened the way for a fully sustainable solar envelope.",
      "The intervention improves the working environment and demonstrates how an existing urban asset can combine functional renewal with visible environmental ambition."
    ],
    designTitle: "A quiet finish with a strong urban rhythm",
    design: [
      "Matte black panels support optimal energy generation while reinforcing the building's contemporary character. Their arrangement aligns with the cadence of the windows and the new upper level.",
      "The restrained material palette allows the productive facade to read as architecture first, with the solar function integrated into the composition."
    ],
    team: "VMX Architects, Van Wijnen, Bosman & van Citters, Solar NRG, Kenwell Energy, and Solarix",
    process: "The project team coordinated the architectural upgrade, facade replacement, solar engineering, electrical work, and installation as one renovation programme."
  },
  {
    slug: "project-ing-almere",
    title: "ING Office Almere",
    descriptor: "A clay-coloured retrofit shaped by SolarScan.",
    intro: "A detailed feasibility and shadow study informed a refined solar facade that supports ING's energy ambitions while respecting the existing brick architecture.",
    year: "2025",
    client: "ING",
    location: "Almere, NL",
    type: "Redevelopment",
    total: "165 m2",
    active: "158 m2",
    yield: "Project-specific",
    finish: "Line High Efficiency - Clay",
    impact: [
      ["164", "facade panels installed"],
      ["138 m2", "clay-coloured panels"],
      ["27 m2", "black technical-room panels"]
    ],
    images: ["ing-almere-01.webp", "ing-almere-02.webp", "ing-almere-03.webp"],
    storyTitle: "Feasibility translated into a buildable facade",
    story: [
      "The project began with a SolarScan covering solar potential, shadow analysis, positioning, design options, detailing, cost guidance, and expected payback. These findings formed the basis for architectural advice and the permit proposal.",
      "The completed facade marks the start of a broader ambition to improve ING's real-estate portfolio through smart, aesthetic energy solutions."
    ],
    designTitle: "Matched to the existing brick, clear in its purpose",
    design: [
      "Clay-coloured Line High Efficiency panels were selected for the main facade, with black panels applied to the rooftop technical room. Colour, gloss, and texture samples were assessed against the building in natural daylight.",
      "The result is recognisable as a new sustainable layer yet remains composed with the existing architecture, showing how retrofit BIPV can add value without overpowering the building."
    ],
    team: "Hurks, Breedveld & Schroder, ING, and Solarix",
    process: "SolarScan, facade sampling, design development, permitting, facade installation, and electrical coordination were connected through a single collaborative process."
  }
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function projectCard(project) {
  return `<a class="project-related-card" href="${project.slug}.html">
            <img src="assets/img/projects/${project.images[1]}" alt="${escapeHtml(project.title)} solar facade">
            <span>${escapeHtml(project.location)} | ${escapeHtml(project.year)}</span>
            <strong>${escapeHtml(project.title)}</strong>
          </a>`;
}

function render(project) {
  const sharedHeader = header.replace(
    /<a href="projects\.html" aria-current="page">/,
    '<a href="projects.html" aria-current="page">'
  );
  const related = projects.filter((item) => item.slug !== project.slug).slice(0, 4);
  const figures = project.images.map((image, index) => `
          <figure>
            <img src="assets/img/projects/${image}" alt="${escapeHtml(project.title)} solar facade view ${index + 1}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
            <figcaption>${index === 0 ? "Project overview" : index === 1 ? "Architectural context" : "Facade detail"}</figcaption>
          </figure>`).join("");
  const impact = project.impact.map(([value, label]) => `
              <div><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></div>`).join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(project.title)} | AJYAL Projects</title>
    <meta name="description" content="${escapeHtml(project.descriptor)} Explore the facade strategy, performance and delivery behind this Solarix project presented by AJYAL.">
    <link rel="stylesheet" href="assets/css/styles.css">
    <script src="assets/js/analytics.js"></script>
  </head>
  <body class="project-detail-body project-detail-refined">
    <a class="skip-link" href="#main">Skip to content</a>
${sharedHeader}

    <main id="main" class="project-detail-page">
      <section class="project-sheet-intro" aria-label="Project navigation">
        <div class="project-eyebrow-grid reveal">
          <div class="project-sheet-kicker"><a href="projects.html">Projects</a></div>
          <p class="project-sheet-code">${escapeHtml(project.location)} / ${escapeHtml(project.year)}</p>
        </div>
      </section>

      <section class="project-sheet-grid" aria-labelledby="page-title">
        <div class="product-scroll-gallery project-scroll-gallery reveal" aria-label="${escapeHtml(project.title)} project images">
${figures}
          <span class="project-gallery-credit">&copy;Solarix</span>
        </div>
        <aside class="project-info-stack reveal" aria-label="Project information">
          <div class="project-detail-heading">
            <p class="project-detail-type">${escapeHtml(project.type)}</p>
            <h1 id="page-title">${escapeHtml(project.title)}</h1>
            <p>${escapeHtml(project.intro)}</p>
          </div>
          <dl class="project-fact-grid">
            <div><dt>Client</dt><dd>${escapeHtml(project.client)}</dd></div>
            <div><dt>Location</dt><dd>${escapeHtml(project.location)}</dd></div>
            <div><dt>Total facade</dt><dd>${escapeHtml(project.total)}</dd></div>
            <div><dt>Active facade</dt><dd>${escapeHtml(project.active)}</dd></div>
            <div><dt>Expected yield</dt><dd>${escapeHtml(project.yield)}</dd></div>
            <div><dt>Finish</dt><dd>${escapeHtml(project.finish)}</dd></div>
          </dl>
          <div class="project-contact-panel">
            <p>Explore what the same design and engineering approach could unlock for your building.</p>
            <a class="button gold" href="contact.html">Discuss a project</a>
          </div>
        </aside>
      </section>

      <section class="project-impact-strip" aria-label="Project impact">
        <div class="project-impact-grid reveal">
${impact}
        </div>
      </section>

      <section class="project-story-section" aria-labelledby="story-title">
        <div class="project-story-heading reveal">
          <div class="section-label copper"><span></span><p>The Project</p></div>
          <h2 id="story-title">${escapeHtml(project.storyTitle)}</h2>
        </div>
        <div class="project-story-copy reveal">
          ${project.story.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("\n          ")}
        </div>
      </section>

      <section class="project-design-section dark" aria-labelledby="design-title">
        <div class="project-design-inner">
          <div class="project-design-heading reveal">
            <div class="section-label"><span></span><p>Facade Strategy</p></div>
            <h2 id="design-title">${escapeHtml(project.designTitle)}</h2>
          </div>
          <div class="project-design-copy reveal">
            ${project.design.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("\n            ")}
          </div>
          <dl class="project-delivery-grid reveal">
            <div><dt>Realisation team</dt><dd>${escapeHtml(project.team)}</dd></div>
            <div><dt>Delivery approach</dt><dd>${escapeHtml(project.process)}</dd></div>
          </dl>
        </div>
      </section>

      <section class="project-related-section" aria-labelledby="related-title">
        <div class="section-heading reveal">
          <div><div class="section-label copper"><span></span><p>More References</p></div><h2 id="related-title">Continue through the project library.</h2></div>
          <a class="text-link" href="projects.html">View all projects &rarr;</a>
        </div>
        <div class="project-related-grid reveal">
          ${related.map(projectCard).join("\n          ")}
        </div>
      </section>
    </main>

${footer}
    <script src="assets/js/main.js"></script>
    <script src="assets/js/product-gallery-drag.js"></script>
  </body>
</html>
`;
}

for (const project of projects) {
  fs.writeFileSync(path.join(root, `${project.slug}.html`), render(project));
}

console.log(`Generated ${projects.length} project pages.`);
