#!/usr/bin/env python3
"""Convert the bundled woff2 fonts in fonts/ to plain TrueType (.ttf) in fonts/pdf/.

jsPDF can only embed TrueType fonts, not woff2, so the PDF exporter loads these
files at export time. Run this again whenever you add or change a font in fonts/.

    pip install fonttools brotli
    python3 scripts/build-pdf-fonts.py
"""
import glob
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "fonts")
DST = os.path.join(SRC, "pdf")


def convert(src_path, dst_path):
    font = TTFont(src_path)
    if "glyf" not in font:
        print(f"skip (not TrueType outlines): {os.path.basename(src_path)}", file=sys.stderr)
        return False
    opts = subset.Options()
    opts.layout_features = []      # jsPDF does no shaping, so GSUB/GPOS are dead weight
    opts.hinting = False           # PDF viewers don't need TrueType hinting
    opts.notdef_outline = True
    opts.name_IDs = [1, 2, 3, 4, 6]
    opts.drop_tables += ["DSIG", "GDEF", "GSUB", "GPOS", "STAT", "fvar", "gvar", "avar", "HVAR", "MVAR"]
    opts.glyph_names = False
    opts.legacy_kern = False
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=font.getBestCmap().keys())
    sub.subset(font)
    font.flavor = None
    font.save(dst_path)
    return True


def main():
    os.makedirs(DST, exist_ok=True)
    total = 0
    count = 0
    for src in sorted(glob.glob(os.path.join(SRC, "*.woff2"))):
        dst = os.path.join(DST, os.path.basename(src)[:-len(".woff2")] + ".ttf")
        if convert(src, dst):
            total += os.path.getsize(dst)
            count += 1
    print(f"wrote {count} fonts to fonts/pdf/ ({total / 1e6:.2f} MB)")


if __name__ == "__main__":
    main()
