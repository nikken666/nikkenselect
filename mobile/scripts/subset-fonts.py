# Subsets the brand fonts for the app so they add very little to the download size.
# usage: python3 scripts/subset-fonts.py <folder with the @expo-google-fonts packages>
import re, sys, pathlib
from fontTools import subset

src = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'fonts'
out.mkdir(parents=True, exist_ok=True)
jp_text = (pathlib.Path(__file__).resolve().parent.parent / 'src' / 'lib' / 'jp.ts').read_text(encoding='utf-8')
jp_chars = ''.join(sorted({c for c in jp_text if ord(c) > 0x2E7F}))
latin = ''.join(chr(c) for c in range(0x20, 0x7F)) + '·–—‘’“”…→←✓×'

jobs = [
    ('barlow-condensed/800ExtraBold_Italic/BarlowCondensed_800ExtraBold_Italic.ttf', 'BarlowCondensed-ExtraBoldItalic.ttf', latin),
    ('barlow-condensed/700Bold_Italic/BarlowCondensed_700Bold_Italic.ttf', 'BarlowCondensed-BoldItalic.ttf', latin),
    ('barlow-condensed/600SemiBold/BarlowCondensed_600SemiBold.ttf', 'BarlowCondensed-SemiBold.ttf', latin),
    ('zen-kaku-gothic-new/500Medium/ZenKakuGothicNew_500Medium.ttf', 'ZenKakuGothicNew-Medium.ttf', jp_chars + latin),
    ('zen-kaku-gothic-new/700Bold/ZenKakuGothicNew_700Bold.ttf', 'ZenKakuGothicNew-Bold.ttf', jp_chars + latin),
    ('shippori-mincho/800ExtraBold/ShipporiMincho_800ExtraBold.ttf', 'ShipporiMincho-ExtraBold.ttf', jp_chars),
]
for rel, name, chars in jobs:
    opts = subset.Options(); opts.layout_features = ['*']; opts.name_IDs = ['*']; opts.notdef_outline = True
    font = subset.load_font(str(src / '@expo-google-fonts' / rel), opts)
    sub = subset.Subsetter(opts); sub.populate(text=chars); sub.subset(font)
    subset.save_font(font, str(out / name), opts)
    print(name, (out / name).stat().st_size // 1024, 'KB')
missing = [c for c in jp_chars if c not in ''.join(chars for _, _, chars in jobs)]
print('Japanese characters:', len(jp_chars))
