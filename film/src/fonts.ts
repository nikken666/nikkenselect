// Brand fonts, loaded once before the first frame renders.
import { continueRender, delayRender, staticFile } from 'remotion';

export const HEAD = 'NikkenHead'; // Barlow Condensed ExtraBold Italic: the NIKKEN banner look
export const NUM = 'NikkenNum'; // Barlow Condensed SemiBold
export const ZH = 'NikkenZh'; // Noto Sans SC (GB2312 subset)
export const STACK = (first: string) => `${first}, ${ZH}, sans-serif`;

const files: [string, string][] = [
  [HEAD, 'fonts/BarlowCondensed-ExtraBoldItalic.ttf'],
  [NUM, 'fonts/BarlowCondensed-SemiBold.ttf'],
  [ZH, 'fonts/NotoSansSC-Regular-gb2312.ttf'],
];

const handle = delayRender('Loading fonts');
Promise.all(
  files.map(([family, file]) => {
    const face = new FontFace(family, `url('${staticFile(file)}') format('truetype')`);
    return face.load().then((f) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(f));
  }),
)
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error(err);
    continueRender(handle);
  });
