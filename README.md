# AJYAL MVP V5.6

Standalone, cPanel-ready website for AJYAL Sustainable Building Solutions.

## Project Structure

- `index.html` - homepage
- `BIPV-Solar-products.html` - filterable collection catalogue with non-clickable panel previews and collection-level Solarix references
- `projects.html` and `project-*.html` - project library and case studies
- `our-services.html`, `compliance.html`, and `contact.html` - primary subpages
- `our-services.html` - selected V5.2 Trial 01 design-to-energy services design
- `compliance.html` - selected V5.1 Trial 03 Mostadam evidence-pathway design
- `ar/` - complete Arabic counterparts for every public HTML page
- `assets/css/styles.css` - brand styling and responsive layout
- `assets/css/services-selected.css` and `assets/css/sustainability-selected.css` - promoted responsive page designs
- `assets/js/main.js` - navigation, filters, galleries, scroll reveals, and form interactions
- `assets/js/analytics.js` - shared Google Analytics loader
- `assets/img/` - localized and optimized imagery
- `contact.php` - basic PHP `mail()` contact handler
- `tools/` - local generators and QA scripts; `qa-arabic-content.py` checks Arabic copy and glossary compliance

All public pages use the homepage footer structure. Navigation, footer links, and social links are synchronized across English and Arabic views. Individual panel-detail pages were retired in V5.6; collection cards retain local previews and direct visitors to the canonical Solarix collection catalogue for extended product information.

## Deployment

Upload the repository contents to a PHP-enabled cPanel web root, or configure cPanel Git deployment to deploy this repository.

Before launch, open `contact.php` and confirm:

```php
$recipient_email = 'sales@ajyal.com.sa';
```

The form uses PHP `mail()`. Deliverability depends on the hosting account mail configuration. Google Analytics is configured once in `assets/js/analytics.js`.

## Notes

This project intentionally has no runtime Node, React, Vite, or build step. It runs as static HTML/CSS/JS with a small PHP mail endpoint. Node is only used locally for optional page generation and QA.
