// Shots 9 and 10, built from the real 4K product photos: a slow push-in on each product, then three close-ups.
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { HEAD, STACK } from '../fonts';

const PRODUCTS = ['img/shock-absorber.jpg', 'img/control-arm.jpg', 'img/drive-shaft.jpg', 'img/stabilizer-link.jpg'];

/** A still that pushes in from `from` to `to` scale, keeping the point (cx, cy) (0–1 of the photo) in the centre. */
const Push: React.FC<{ src: string; from: number; to: number; cx: number; cy: number; fade?: number }> = ({ src, from, to, cx, cy, fade = 8 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [from, to]);
  const half = 0.5 / from; // keep the crop inside the photo
  const x = Math.min(Math.max(cx, half), 1 - half), y = Math.min(Math.max(cy, half), 1 - half);
  const opacity = interpolate(frame, [0, fade, durationInFrames - fade, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#000', opacity }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale}) translate(${(0.5 - x) * 100}%, ${(0.5 - y) * 100}%)` }} />
    </AbsoluteFill>
  );
};

/** Shot 9: the four products, one after another. The photos already carry the product name. */
export const Lineup: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const each = Math.floor(durationInFrames / PRODUCTS.length);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {PRODUCTS.map((src, i) => (
        <Sequence key={src} from={i * each} durationInFrames={i === PRODUCTS.length - 1 ? durationInFrames - i * each : each}>
          <Push src={src} from={1} to={1.06} cx={0.5} cy={0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** Shot 10: three close-ups (strut top, arm bushing, CV boot) with one super each. Points chosen to keep the
 *  photos' own headline text out of the crop. */
const DETAILS = [
  { src: 'img/shock-absorber.jpg', cx: 0.69, cy: 0.3 },
  { src: 'img/control-arm.jpg', cx: 0.4, cy: 0.86 },
  { src: 'img/drive-shaft.jpg', cx: 0.66, cy: 0.27 },
];

export const Details: React.FC<{ supers: [string, string, string] }> = ({ supers }) => {
  const { durationInFrames, width } = useVideoConfig();
  const u = width / 1920;
  const each = Math.floor(durationInFrames / DETAILS.length);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {DETAILS.map((d, i) => (
        <Sequence key={d.src} from={i * each} durationInFrames={i === DETAILS.length - 1 ? durationInFrames - i * each : each}>
          <Push src={d.src} from={2.8} to={3} cx={d.cx} cy={d.cy} fade={6} />
          <AbsoluteFill style={{ justifyContent: 'flex-end', padding: `0 ${120 * u}px ${110 * u}px` }}>
            <div style={{ fontFamily: STACK(HEAD), fontSize: 96 * u, color: '#fff', textShadow: `0 ${4 * u}px ${24 * u}px rgba(0,0,0,.5)` }}>
              {supers.at(i)}
            </div>
          </AbsoluteFill>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
