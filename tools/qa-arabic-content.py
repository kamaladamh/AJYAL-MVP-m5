from __future__ import annotations

import re
import sys
from pathlib import Path

from lxml import html


ROOT = Path(__file__).resolve().parents[1]
AR_ROOT = ROOT / "ar"
SKIP_TAGS = {"script", "style", "svg", "path", "noscript"}
TEXT_ATTRIBUTES = ("alt", "aria-label", "placeholder", "title")
ARABIC = re.compile(r"[\u0600-\u06ff]")
LATIN = re.compile(r"[A-Za-z]")
MOJIBAKE = re.compile(r"(?:Ã.|Â.|Ø.|Ù.|â€|ï¿½|�)")
PROHIBITED = re.compile(r"(?:\bDiamond\b|ماسي|التصنيف الماسي)", re.I)

# Latin-script names, standards, product families, units, and project titles that
# the approved glossary explicitly preserves.
APPROVED_LATIN = re.compile(
    r"^(?:"
    r"AJYAL|Solarix|BIPV|SolarCheck|SolarScan|"
    r"Dot|Line|Mono|Effect|Blend|Metallic|White|Black|"
    r"Kuijpers|Baobab|ING Almere|De Kikker|Loft Office|"
    r"Mostadam|LEED|BENG|BREEAM|EPD|LCA|NMD|IEC|SBC|HVAC|IP|SDG|"
    r"(?:IEC|SBC)\s*[\d/]+|IP\d+(?:/IP\d+)?|B-s1,?\s*d0|EN\s*\d+-?\d*|"
    r"[A-Z]{1,4}-?\d+(?:-\d+)*|\d+(?:[.,]\d+)?\s*(?:Wp|kWp|kWh|kg|m²|m2|mm|Pa|%)"
    r")$",
    re.I,
)

APPROVED_LITERALS = {
    "LinkedIn",
    "Twitter/X",
    "Instagram",
    "Facebook",
    "www.ajyal.com.sa",
    "+966 5X XXX XXXX",
    "©Solarix",
    "Baobab | De Kwekerij",
    "De Kikker School",
    "Kuijpers Head Office",
    "Loft Office Amsterdam",
    "ING Office Almere",
    "Jebber BV / SSH",
    "ING",
    "Stonemedia",
}

APPROVED_LATIN_TOKENS = {
    "AJYAL", "Solarix", "BIPV", "SolarCheck", "SolarScan", "Solar", "Design",
    "Dot", "Line", "Mono", "Effect", "Blend", "Metallic", "White", "Black",
    "Mostadam", "LEED", "BENG", "BREEAM", "EPD", "LCA", "NMD", "IEC", "SBC",
    "HVAC", "IP", "SDG", "Wp", "kWp", "kWh", "Pa", "CO", "RAL", "NCS", "Pantone",
    "Baobab", "De", "Kwekerij", "Kikker", "School", "Kuijpers", "Head", "Office",
    "Loft", "Amsterdam", "ING", "Almere", "Jebber", "BV", "SSH", "Stonemedia",
    "MOR", "Studio", "Wattco", "Van", "Mierlo", "Dinkq", "Dillen", "DOK", "Architects",
    "Kernbouw", "Royal", "Hurks", "Breedveld", "Schroder", "Sorba", "Kameleon", "VMX",
    "Bosman", "van", "Citters", "NRG", "Kenwell", "Energy", "High", "Efficiency",
    "Lichtenberg", "Wijnen",
    "EPC", "JavaScript", "LED", "N", "Terra", "s", "d", "m", "mm", "kg",
    "D", "L", "LH", "M", "E", "BL", "ME", "W", "B", "T", "x",
}


def clean(value: str | None) -> str:
    return re.sub(r"\s+", " ", value or "").strip()


def is_visible(element) -> bool:
    return isinstance(element.tag, str) and element.tag.lower() not in SKIP_TAGS


def text_records(document) -> list[tuple[str, str]]:
    records: list[tuple[str, str]] = []
    tree = document.getroottree()
    for element in document.iter():
        if not is_visible(element):
            continue
        location = tree.getpath(element)
        value = clean(element.text)
        if value:
            records.append((f"{location}/text()", value))
        for attribute in TEXT_ATTRIBUTES:
            value = clean(element.get(attribute))
            if value:
                records.append((f"{location}/@{attribute}", value))
        tail = clean(element.tail)
        if tail and element.getparent() is not None and is_visible(element.getparent()):
            records.append((f"{location}/tail()", tail))
    return records


def approved_latin(value: str) -> bool:
    if value in APPROVED_LITERALS:
        return True
    if APPROVED_LATIN.fullmatch(value):
        return True
    if re.fullmatch(r"[\d\s.,:+/%²–—-]+", value):
        return True
    if re.fullmatch(r"[^\s@]+@[^\s@]+", value) or value.startswith(("http://", "https://")):
        return True
    if re.fullmatch(r"[\d\s.x×-]+\s*(?:mm|m²|m2)", value, re.I):
        return True
    if re.fullmatch(r"\d+(?:-\d+)?\s*Wp/(?:m²|m2)", value, re.I):
        return True
    # Compact combinations of approved technical tokens are acceptable.
    tokens = re.findall(r"[A-Za-z][A-Za-z0-9-]*|\d+(?:[.,]\d+)?|[^\w\s]", value)
    return bool(tokens) and all(
        APPROVED_LATIN.fullmatch(token)
        or re.fullmatch(r"\d+(?:[.,]\d+)?|[&/+.,:()²–—-]", token)
        for token in tokens
    )


def editorial_report() -> None:
    selectors = (
        "//h1|//h2|//h3|//button|//summary|"
        "//*[contains(concat(' ', normalize-space(@class), ' '), ' eyebrow ') or "
        "contains(concat(' ', normalize-space(@class), ' '), ' section-lead ') or "
        "contains(concat(' ', normalize-space(@class), ' '), ' trial-kicker ') or "
        "contains(concat(' ', normalize-space(@class), ' '), ' trial-lead ')]"
    )
    for page in sorted(AR_ROOT.glob("*.html")):
        document = html.fromstring(page.read_bytes(), parser=html.HTMLParser(encoding="utf-8"))
        print(f"\n### {page.name}")
        for element in document.xpath(selectors):
            value = clean(" ".join(element.itertext()))
            if value:
                print(f"{element.tag}: {value}")


def main() -> int:
    failures: list[str] = []
    source_files = sorted(ROOT.glob("*.html"))
    arabic_files = sorted(AR_ROOT.glob("*.html"))
    source_names = {file.name for file in source_files}
    arabic_names = {file.name for file in arabic_files}
    if source_names != arabic_names:
        failures.append("Arabic and English page inventories differ.")

    for source_path in source_files:
        arabic_path = AR_ROOT / source_path.name
        if not arabic_path.exists():
            continue
        parser = html.HTMLParser(encoding="utf-8")
        source_doc = html.fromstring(source_path.read_bytes(), parser=parser)
        arabic_raw = arabic_path.read_text(encoding="utf-8")
        arabic_doc = html.fromstring(arabic_path.read_bytes(), parser=html.HTMLParser(encoding="utf-8"))
        source_records = dict(text_records(source_doc))
        arabic_records = dict(text_records(arabic_doc))

        source_headings = [element.tag.lower() for element in source_doc.xpath("//h1|//h2|//h3")]
        arabic_headings = [element.tag.lower() for element in arabic_doc.xpath("//h1|//h2|//h3")]
        if source_headings != arabic_headings:
            failures.append(f"{source_path.name}: heading hierarchy differs from English source.")

        if MOJIBAKE.search(arabic_raw):
            failures.append(f"{source_path.name}: contains mojibake characters.")
        if PROHIBITED.search(arabic_raw):
            failures.append(f"{source_path.name}: contains prohibited Diamond terminology.")

        for location, value in arabic_records.items():
            source_value = source_records.get(location, "")
            if value == source_value and LATIN.search(value) and not approved_latin(value):
                failures.append(f"{source_path.name}: untranslated copy at {location}: {value}")
            if LATIN.search(value) and not ARABIC.search(value) and len(value.split()) > 1 and not approved_latin(value):
                failures.append(f"{source_path.name}: Latin-only user copy at {location}: {value}")
            if LATIN.search(value) and ARABIC.search(value):
                latin_tokens = re.findall(r"[A-Za-z][A-Za-z]*", value)
                unknown_tokens = sorted({token for token in latin_tokens if token not in APPROVED_LATIN_TOKENS})
                if unknown_tokens:
                    failures.append(
                        f"{source_path.name}: unapproved mixed-language tokens at {location}: "
                        f"{', '.join(unknown_tokens)} in {value}"
                    )

        for element in arabic_doc.xpath("//h1|//h2|//h3|//button|//summary|//label"):
            value = clean(" ".join(element.itertext()))
            if value and not ARABIC.search(value) and not approved_latin(value):
                location = arabic_doc.getroottree().getpath(element)
                failures.append(f"{source_path.name}: untranslated interface text at {location}: {value}")

    failures = list(dict.fromkeys(failures))
    if failures:
        print(f"Arabic content QA failed with {len(failures)} issue(s):")
        for failure in failures:
            print(f"- {failure}")
        return 1

    print(f"Arabic content QA passed across {len(arabic_files)} pages.")
    print("Checked headings, leads, visible copy, controls, metadata attributes, glossary exclusions, and mojibake.")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if "--report" in sys.argv:
        editorial_report()
        sys.exit(0)
    sys.exit(main())
