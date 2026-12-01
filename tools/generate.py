"""Generate the static homepages and sitemap with Python's standard library."""

from html import escape
import json
from pathlib import Path
from string import Template

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
SITE = "https://huyawo.com"
LANGUAGES = {
    "en": "English", "hi": "हिन्दी", "pt": "Português", "es": "Español",
    "it": "Italiano", "fr": "Français", "de": "Deutsch", "el": "Ελληνικά",
    "tr": "Türkçe", "fa": "فارسی", "ar": "العربية", "ru": "Русский",
    "uk": "Українська", "zh": "简体中文", "ja": "日本語", "ko": "한국어",
}


def route(code):
    return "/" if code == "en" else f"/{code}/"


def language_choices(current):
    items = []
    for code, name in LANGUAGES.items():
        selected = ' aria-current="page"' if current == code else ""
        items.append(
            f'<li><a href="{route(code)}" lang="{code}" hreflang="{code}"{selected}>'
            f'<span aria-hidden="true">{code.upper()}</span><bdi>{name}</bdi></a></li>'
        )
    return "\n          ".join(items)


def main():
    template = Template((TOOLS / "home.html.tmpl").read_text(encoding="utf-8"))
    urls = {code: SITE + route(code) for code in LANGUAGES}
    alternates = "\n  ".join(
        f'<link rel="alternate" hreflang="{code}" href="{url}">'
        for code, url in {**urls, "x-default": urls["en"]}.items()
    )
    for code in LANGUAGES:
        path = TOOLS / "locales" / f"{code}.json"
        strings = json.loads(path.read_text(encoding="utf-8"))
        page = template.substitute(
            {key: escape(value) for key, value in strings.items()},
            code=code, code_upper=code.upper(), canonical=urls[code],
            word_space="" if code in {"ja", "zh"} else " ",
            direction="rtl" if code in {"fa", "ar"} else "ltr",
            alternates=alternates, choices=language_choices(code),
        )
        directory = ROOT / code
        directory.mkdir(exist_ok=True)
        (directory / "index.html").write_text(page, encoding="utf-8")
        if code == "en":
            (ROOT / "index.html").write_text(page, encoding="utf-8")

    entries = "\n".join(f"  <url><loc>{url}</loc></url>" for url in urls.values())
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + entries + "\n</urlset>\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()
