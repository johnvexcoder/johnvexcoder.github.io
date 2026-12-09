"""Optional asset authoring: requires fonttools[woff]; release builds use checked-in files.

Signature Sans ships as two files that share one family in app/globals.css:
- SignatureSans-latin.woff2 (preloaded): Basic Latin, Latin-1, typographic
  punctuation and every character the site's source actually uses.
- SignatureSans-latin-symbols.woff2: the remaining covered codepoints (rare
  punctuation, currency, arrows), fetched only if a page renders one of them.
Only the OpenType features the site relies on are kept; the stylistic sets,
character variants, fractions and superscripts roughly doubled the file.
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
import json

# Latin, extended Latin, common punctuation/currency/arrows, plus actual source characters.
characters = set(range(0x20, 0x250)) | set(range(0x1E00, 0x1F00)) | set(range(0x2000, 0x2070)) | set(range(0x20A0, 0x20D0)) | set(range(0x2190, 0x2200))
used = set()
for folder, pattern in [("content", "*.json"), ("components", "*.tsx"), ("app", "*.tsx")]:
    for file in Path(folder).rglob(pattern):
        used.update(map(ord, file.read_text()))
characters |= used

# Preloaded Sans core: Basic Latin, Latin-1 (accented names typed into the
# contact form), spaces, dashes, quotes, bullet, ellipsis, guillemets, and the
# characters in use.
core = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | set(range(0x2000, 0x200B))
core |= {0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201B, 0x201C, 0x201D, 0x2022, 0x2026, 0x202F, 0x2039, 0x203A, 0x205F}
core |= {c for c in used if c >= 0x20}
SANS_FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "rvrn", "tnum"]


def unicode_range(codepoints):
    """CSS unicode-range for a set of codepoints, e.g. U+20-7E, U+A0."""
    spans, ordered = [], sorted(codepoints)
    start = previous = ordered[0]
    for point in ordered[1:] + [None]:
        if point is not None and point == previous + 1:
            previous = point
            continue
        spans.append(f"U+{start:X}" if start == previous else f"U+{start:X}-{previous:X}")
        if point is not None:
            start = previous = point
    return ", ".join(spans)


def write_subset(original, output, unicodes, features):
    font = TTFont(original, recalcTimestamp=False)
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = features
    options.recalc_timestamp = False
    processor = subset.Subsetter(options=options)
    processor.populate(unicodes=unicodes)
    processor.subset(font)
    font.flavor = "woff2"
    font.save(output)
    return set(TTFont(output).getBestCmap())


report = []
for name in ["SignatureSans", "SignatureMono"]:
    original = Path(f"assets/fonts/{name}.woff2")
    available = characters & set(TTFont(original).getBestCmap())
    if name == "SignatureMono":
        output = Path(f"public/fonts/{name}-latin.woff2")
        mapped = write_subset(original, output, available, ["*"])
        assert available <= mapped
        report.append({"font": name, "originalBytes": original.stat().st_size, "subsetBytes": output.stat().st_size, "glyphs": len(mapped)})
        continue
    files = [("latin", available & core), ("latin-symbols", available - core)]
    entry = {"font": name, "originalBytes": original.stat().st_size, "files": []}
    for suffix, unicodes in files:
        output = Path(f"public/fonts/{name}-{suffix}.woff2")
        mapped = write_subset(original, output, unicodes, SANS_FEATURES)
        assert unicodes == mapped, f"{output}: cmap differs from the requested set"
        entry["files"].append({"file": output.name, "bytes": output.stat().st_size, "codepoints": len(mapped), "unicodeRange": unicode_range(mapped)})
    entry["subsetBytes"] = sum(file["bytes"] for file in entry["files"])
    entry["glyphs"] = sum(file["codepoints"] for file in entry["files"])
    # Every character the site uses must be in the preloaded file.
    assert used & available <= core
    report.append(entry)
Path("docs/seo/FONT-ASSETS.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, indent=2))
