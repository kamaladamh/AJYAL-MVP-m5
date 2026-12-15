from __future__ import annotations

import re
import shutil
from pathlib import Path

from lxml import etree, html

from ar_common import COLLECTIONS, COLOURS, COMMON
from ar_core import CORE, TITLES


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "ar"
TRANSLATIONS = {**COMMON, **CORE}


META = {
    "index.html": "أجيال شركة سعودية متخصصة في حلول الواجهات الشمسية BIPV والمباني المستدامة، وتدعم مشاريع الرياض والمملكة بخدمات التصميم والهندسة والتركيب.",
    "BIPV-Solar-products.html": "اكتشف ألواح الواجهات والأسقف الشمسية BIPV من أجيال وسولاريكس، مع مجموعات لونية وتصاميم مخصصة للمشاريع في السعودية.",
    "our-services.html": "خدمات أجيال المتكاملة للواجهات الشمسية: استشارات التصميم، SolarCheck، الهندسة، SolarScan، الإنتاج، التركيب والصيانة في السعودية.",
    "compliance.html": "حلول واجهات شمسية BIPV موثقة تدعم مستدام ومعايير IEC وEPD وLCA ومتطلبات كود البناء السعودي.",
    "projects.html": "استكشف مشاريع واجهات شمسية BIPV منفذة توضح تكامل التصميم المعماري وتوليد الطاقة والأداء المستدام.",
    "contact.html": "تواصل مع أجيال في الرياض لطلب SolarCheck أو استشارة تصميم وهندسة واجهات شمسية BIPV أو مناقشة مشروعك.",
}


PHRASES = {
    "Semi-matte, frost, glossy and relief": "شبه مطفي، ومصنفر، ولامع، وبارز",
    "Semi-matte, frost, glossy, and relief": "شبه مطفي، ومصنفر، ولامع، وبارز",
    "Glossy, matte and textured": "لامع، ومطفي، وملمس بارز",
    "Mix of light gray tones": "مزيج من درجات الرمادي الفاتح",
    "Mix of dark gray tones": "مزيج من درجات الرمادي الداكن",
    "Custom warm colour mix": "مزيج مخصص من الألوان الدافئة",
    "Custom colour mix": "مزيج ألوان مخصص",
    "Project-specific colour mix": "مزيج ألوان حسب متطلبات المشروع",
    "Single Colour": "لون واحد",
    "Multi Colour": "متعدد الألوان",
    "Custom Design": "تصميم مخصص",
    "All colours": "جميع الألوان",
    "panel options": "خيارًا من الألواح",
    "Facade view": "مشهد الواجهة",
    "sample": "عينة",
    "solar facade": "واجهة شمسية",
    "facade view": "مشهد الواجهة",
}


COLLECTION_DESCRIPTIONS = {
    "Dot": "تمنح النقاط المتراكبة وتدرجات الألوان الواجهة عمقًا وإيقاعًا وملمسًا بصريًا غنيًا.",
    "Line": "تضيف الخطوط الدقيقة إيقاعًا معماريًا مع الحفاظ على أداء قوي في توليد الطاقة.",
    "Line High Efficiency": "تكشف الخطوط الملونة الهادئة مساحة أكبر من الخلايا النشطة لتحقيق أعلى مستويات الإنتاج في المجموعة.",
    "Mono": "تخلق الألوان المعمارية الموحدة أسطح واجهات هادئة وبسيطة بهوية بصرية متجانسة.",
    "Effect": "تعزز اللمسات اللامعة الألوان الموحدة لتمنح الواجهة مظهرًا ماديًا راقيًا.",
    "Blend": "تندمج درجات لونية متعددة في أسطح تعبيرية ذات عمق على مستوى اللوح والمبنى.",
    "Metallic": "تتفاعل الدرجات المعدنية بصورة ديناميكية مع تغير ضوء النهار وزوايا الرؤية.",
    "White": "تخفي الأسطح البيضاء الساطعة الخلايا الشمسية ضمن تعبيرات موحدة أو منقوشة.",
    "Black": "توفر الألواح السوداء عالية الإنتاج تشطيبات لامعة ومطفية وذات ملمس لمفاهيم الواجهات الداكنة.",
}


PANEL_INTROS = {
    "Dot": "يمنح تصميم Dot الواجهة عمقًا مستوحى من الحجر من خلال تدرجات لونية وملمس هادئ يظهر بوضوح من المسافات القريبة والبعيدة.",
    "Line": "يضيف تصميم Line إيقاعًا خطيًا دقيقًا إلى الواجهة الشمسية، ليجمع بين التعبير المعماري والأداء في توليد الطاقة.",
    "Line High Efficiency": "يجمع تصميم Line عالي الكفاءة بين خطوط لونية هادئة ومساحة نشطة أكبر من الخلايا لتحقيق إنتاج مرتفع مع مظهر معماري متوازن.",
    "Mono": "يقدم تصميم Mono سطحًا معماريًا موحدًا وهادئًا يدمج توليد الطاقة ضمن واجهة ذات هوية لونية متماسكة.",
    "Effect": "يضيف تصميم Effect لمسات لامعة إلى اللون الأساسي ليمنح الواجهة الشمسية عمقًا ماديًا يتغير مع الضوء وزاوية الرؤية.",
    "Blend": "يمزج تصميم Blend درجات متعددة في سطح تعبيري غني يظهر بتفاصيل مختلفة على مستوى اللوح والواجهة الكاملة.",
    "Metallic": "يمنح التشطيب المعدني اللوح حضورًا متغيرًا مع ضوء النهار وزوايا الرؤية، مع دمج الخلايا الشمسية في سطح معماري راقٍ.",
    "White": "يقدم اللوح الأبيض مظهرًا مشرقًا ومتجانسًا يخفي الخلايا الشمسية ويلائم المباني البيضاء ومشاريع التجديد والإنشاء الجديد.",
    "Black": "يقدم اللوح الأسود إنتاجًا مرتفعًا ومظهرًا داكنًا راقيًا مع خيارات تشطيب تقلل ظهور الخلايا الشمسية.",
}


OFFLINE_PAGES = set()


FINISHES = {
    "Flat glass": "زجاج مسطح",
    "Frost": "زجاج مصنفر",
    "Relief": "زجاج بارز الملمس",
    "Suède": "ملمس شمواه",
    "Suede": "ملمس شمواه",
    "suéde": "ملمس شمواه",
    "Matt-Snow": "زجاج مطفي محبب",
}


def clean(value: str) -> str:
    return " ".join(value.split())


def translate_colour_text(value: str) -> str:
    result = value
    for english in sorted(COLOURS, key=len, reverse=True):
        result = re.sub(rf"\b{re.escape(english)}\b", COLOURS[english], result, flags=re.I)
    for english, arabic in PHRASES.items():
        result = result.replace(english, arabic)
    result = re.sub(r"\bUp to\s+([0-9]+(?:[.,][0-9]+)?\s*Wp)\b", r"حتى \1", result)
    result = re.sub(r"\b([0-9]+) panel options\b", r"\1 خيارًا من الألواح", result)
    result = result.replace("Terra", "تيراكوتا")
    for english, arabic in FINISHES.items():
        result = result.replace(english, arabic)
    mix = re.fullmatch(r"Mix of (.+) tones", result, flags=re.I)
    if mix:
        colours = mix.group(1)
        colours = re.sub(r"\blight\s+", "فاتح ", colours, flags=re.I)
        colours = re.sub(r"\bdark\s+", "داكن ", colours, flags=re.I)
        colours = re.sub(r"\bgr[ae]y\b", "رمادي", colours, flags=re.I)
        colours = colours.replace(" and ", " و").replace(", ", "، ")
        result = f"مزيج من درجات {colours}"
    return result


def translate_text(value: str) -> str:
    normalized = clean(value)
    if not normalized:
        return value
    if normalized in TRANSLATIONS:
        return TRANSLATIONS[normalized]
    result = translate_colour_text(normalized)
    result = re.sub(r"Solarix design number\s+", "رقم تصميم سولاريكس ", result)
    result = re.sub(r"Equivalent to the average CO2 absorption of ([0-9]+) trees?", r"يعادل متوسط امتصاص ثاني أكسيد الكربون لـ \1 أشجار", result)
    result = re.sub(r"([0-9,]+ kg / m2) over a 35-year service life", r"\1 على مدى عمر تشغيلي يبلغ 35 سنة", result)
    for english, arabic in COLLECTIONS.items():
        result = result.replace(f"{english} collection", f"مجموعة {arabic}")
        result = result.replace(f"Compare {english} panels.", f"قارن ألواح مجموعة {arabic}.")
    result = result.replace("BIPV Solar Facade", "واجهة شمسية BIPV")
    result = result.replace("BIPV Solar Sunroof", "سقف شمسي BIPV")
    return result


def relative_asset(value: str) -> str:
    if not value or value.startswith(("#", "http:", "https:", "mailto:", "tel:", "data:", "javascript:")):
        return value
    if value.endswith(".html") or ".html#" in value:
        return value
    if value.startswith("../"):
        return value
    return f"../{value}"


def panel_collection(doc) -> str | None:
    label = doc.xpath("string(//div[contains(@class,'section-label')]//p)")
    heading = doc.xpath("string(//div[contains(@class,'product-detail-heading')]/h1)")
    source = f"{label} {heading}"
    for collection in sorted(COLLECTIONS, key=len, reverse=True):
        if collection.lower() in source.lower():
            return collection
    return None


def translate_panel_units(value: str) -> str:
    value = re.sub(r"\bUp to\s+([0-9]+(?:[.,][0-9]+)?)\s*Wp\b", r"حتى \1 واط ذروة", value, flags=re.I)
    value = re.sub(r"\b([0-9]+(?:[.,][0-9]+)?)\s*Wp\b", r"\1 واط ذروة", value, flags=re.I)
    value = re.sub(r"([0-9,]+)\s*kg\s*/\s*m(?:2|²)", r"\1 كجم/م²", value, flags=re.I)
    value = re.sub(r"\bShow image ([0-9]+) of ([0-9]+)\b", r"عرض الصورة \1 من \2", value, flags=re.I)
    value = re.sub(r"\bpanel overview\b", "نظرة عامة على اللوح", value, flags=re.I)
    value = re.sub(r"\bpanel detail\b", "تفاصيل اللوح", value, flags=re.I)
    value = re.sub(r"\bfacade view\b", "مشهد الواجهة", value, flags=re.I)
    value = value.replace("CO2", "CO₂")
    for english in sorted(COLLECTIONS, key=len, reverse=True):
        value = value.replace(english, COLLECTIONS[english])
    return value


def disconnect_offline_pages(doc) -> None:
    for link in doc.xpath("//a[@href]"):
        href = link.get("href", "")
        path = href.split("#", 1)[0].replace("../", "")
        if path in OFFLINE_PAGES:
            link.set("href", "#")
            link.set("data-offline-page", Path(path).stem)


def customize_panel(doc, filename: str, collection: str | None) -> None:
    heading = doc.xpath("//div[contains(@class,'product-detail-heading')]")
    if collection and heading:
        paragraphs = heading[0].xpath("./p[not(contains(@class,'product-detail-type'))]")
        if paragraphs:
            colour = doc.xpath("string(//details[contains(@class,'product-accordion')][1]//dl/div[2]/dd)")
            colour_ar = translate_colour_text(colour) if colour else "هذا اللون"
            paragraphs[0].text = f"يقدم {colour_ar} من مجموعة {COLLECTIONS[collection]} حلًا جماليًا للواجهة الشمسية. {PANEL_INTROS[collection]}"
            h1 = heading[0].xpath("./h1")
            if h1:
                h1[0].text = f"{COLLECTIONS[collection]} - {colour_ar}"

        label = doc.xpath("//section[contains(@class,'product-related-strip')]//*[contains(@class,'section-label')]/p")
        if label:
            label[0].text = f"مجموعة {COLLECTIONS[collection]}"
        compare = doc.xpath("//section[contains(@class,'product-related-strip')]//*[contains(@class,'section-heading')]//h2")
        if compare:
            compare[0].text = f"قارن ألواح مجموعة {COLLECTIONS[collection]}."

    for element in doc.xpath("//main//*[not(self::script or self::style)]"):
        if element.text:
            element.text = translate_panel_units(translate_colour_text(element.text))
        if element.tail:
            element.tail = translate_panel_units(translate_colour_text(element.tail))
        for attr in ("aria-label", "title", "placeholder", "alt"):
            if element.get(attr):
                element.set(attr, translate_panel_units(translate_colour_text(element.get(attr))))

    title = doc.find(".//title")
    code = doc.xpath("string(//*[contains(@class,'product-sheet-code')])")
    h1 = doc.xpath("string(//h1)")
    if title is not None:
        title.text = f"{translate_colour_text(h1)} {code.split()[-1] if code else ''} | ألواح واجهات شمسية من أجيال".strip()
    meta = doc.xpath("//meta[@name='description']")
    if meta:
        meta[0].set("content", f"تفاصيل ومواصفات {translate_colour_text(h1)}، أحد ألواح الواجهات الشمسية BIPV التي توفرها أجيال عبر مجموعات سولاريكس في السعودية.")


def customize_core(doc, filename: str) -> None:
    title = doc.find(".//title")
    if title is not None and filename in TITLES:
        title.text = TITLES[filename]
    meta = doc.xpath("//meta[@name='description']")
    if meta and filename in META:
        meta[0].set("content", META[filename])

    if filename == "BIPV-Solar-products.html":
        for summary in doc.xpath("//*[contains(@class,'catalogue-summary')]"):
            name = clean(summary.xpath("string(.//*[contains(@class,'catalogue-title')])")).replace(" collection", "")
            desc = summary.xpath(".//*[contains(@class,'catalogue-description')]")
            if desc and name in COLLECTION_DESCRIPTIONS:
                desc[0].text = COLLECTION_DESCRIPTIONS[name]
            icon = summary.xpath(".//*[contains(@class,'catalogue-icon-media')]/img")
            title = clean(summary.xpath("string(.//*[contains(@class,'catalogue-title')])"))
            if icon and title:
                icon[0].set("alt", f"رمز {title}")


def customize_project(doc, filename: str) -> None:
    name = clean(doc.xpath("string(//h1)"))
    title = doc.find(".//title")
    if title is not None:
        title.text = f"{name} | مشاريع أجيال للواجهات الشمسية"
    meta = doc.xpath("//meta[@name='description']")
    if meta:
        meta[0].set("content", f"تعرف على مشروع {name} وتفاصيل تصميم الواجهة الشمسية وأدائها ونهج تنفيذها ضمن مراجع سولاريكس التي تقدمها أجيال.")


def localize_project_details(doc) -> None:
    locations = {
        "Utrecht, NL": "أوترخت، هولندا",
        "Amsterdam Osdorp, NL": "أمستردام أوسدورب، هولندا",
        "Amsterdam, NL": "أمستردام، هولندا",
        "Helmond, NL": "هيلموند، هولندا",
        "Almere, NL": "ألميره، هولندا",
    }
    for element in doc.xpath("//main//*[not(self::script or self::style)]"):
        for field in ("text", "tail"):
            value = getattr(element, field)
            if not value:
                continue
            for english, arabic in locations.items():
                value = value.replace(english, arabic)
            value = re.sub(r"\b([0-9,.]+)\s*m2\b", r"\1 م²", value, flags=re.I)
            value = re.sub(r"\b([0-9,.]+)\s*kWh\s*/\s*(?:yr|year)\b", r"\1 كيلوواط ساعة/سنة", value, flags=re.I)
            value = re.sub(r"\b([0-9,.]+)\s*kg\s*/\s*yr\b", r"\1 كجم/سنة", value, flags=re.I)
            value = re.sub(r"\b([0-9,.]+)\s*mm\b", r"\1 مم", value, flags=re.I)
            value = value.replace("CO2", "CO₂")
            setattr(element, field, value)


def add_language_switch(doc, filename: str) -> None:
    nav_inner = doc.xpath("//header[contains(@class,'nav')]//*[contains(@class,'nav-inner')]")
    if not nav_inner:
        return
    link = etree.Element("a")
    link.set("class", "language-switch")
    link.set("href", f"../{filename}")
    link.set("lang", "en")
    link.set("dir", "ltr")
    link.set("aria-label", "النسخة الإنجليزية")
    link.text = "EN"
    nav_inner[0].append(link)


def process(filename: str) -> None:
    source = ROOT / filename
    parser = html.HTMLParser(encoding="utf-8")
    doc = html.fromstring(source.read_bytes(), parser=parser)
    collection = panel_collection(doc) if filename.startswith(("panel-", "white-")) else None
    doc.set("lang", "ar")
    doc.set("dir", "rtl")

    body = doc.find("body")
    body.set("class", f"{body.get('class', '')} rtl-page".strip())

    for element in doc.iter():
        if element.tag in {"script", "style", "svg", "path"}:
            continue
        if element.text and clean(element.text):
            element.text = translate_text(element.text)
        if element.tail and clean(element.tail):
            element.tail = translate_text(element.tail)
        for attr in ("aria-label", "title", "placeholder", "alt"):
            if element.get(attr):
                element.set(attr, translate_text(element.get(attr)))

    if filename.startswith("panel-") or filename.startswith("white-"):
        customize_panel(doc, filename, collection)
    elif filename.startswith("project-"):
        customize_project(doc, filename)
        localize_project_details(doc)
    elif filename in TITLES:
        customize_core(doc, filename)

    if filename == "projects.html":
        localize_project_details(doc)

    for element in doc.xpath("//*[@src]"):
        element.set("src", relative_asset(element.get("src")))
    for element in doc.xpath("//*[@data-product-image]"):
        element.set("data-product-image", relative_asset(element.get("data-product-image")))
    for element in doc.xpath("//*[@data-option-wp]"):
        element.set("data-option-wp", translate_panel_units(element.get("data-option-wp")))
    for element in doc.xpath("//link[@href]"):
        element.set("href", relative_asset(element.get("href")))
    for element in doc.xpath("//form[@action]"):
        element.set("action", relative_asset(element.get("action")))

    head = doc.find("head")
    rtl_css = etree.Element("link", rel="stylesheet", href="../assets/css/rtl.css")
    head.append(rtl_css)
    add_language_switch(doc, filename)
    disconnect_offline_pages(doc)

    output = OUT / filename
    rendered = "<!doctype html>\n" + html.tostring(
        doc, encoding="unicode", method="html", pretty_print=True
    )
    rendered = rendered.replace("\r\n", "\n").replace("\r", "\n")
    rendered = "\n".join(line.rstrip() for line in rendered.split("\n")).rstrip() + "\n"
    output.write_text(rendered, encoding="utf-8", newline="\n")


def main() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    files = sorted(path.name for path in ROOT.glob("*.html"))
    for filename in files:
        process(filename)
    print(f"Generated {len(files)} Arabic HTML pages in {OUT}")


if __name__ == "__main__":
    main()
