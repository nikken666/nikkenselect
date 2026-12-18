// Shot 12: the red end card, in the look of the NIKKEN 4K banners.
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { HEAD, NUM, STACK } from '../fonts';

export const EndCard: React.FC<{ tagline: string; app: string; site: string }> = ({ tagline, app, site }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const u = width / 1920;
  const pop = spring({ frame, fps, config: { damping: 200 } });
  const late = (start: number) => interpolate(frame, [start, start + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 60% 45%, #EE2A2F 0%, #C9161C 45%, #8E0D12 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        color: '#fff',
      }}
    >
      <Img src={staticFile('img/nikken-logo-white.png')} style={{ width: 760 * u, transform: `scale(${0.92 + 0.08 * pop})`, opacity: pop }} />
      <div style={{ fontFamily: STACK(HEAD), fontSize: 72 * u, marginTop: 40 * u, opacity: late(10) }}>{tagline}</div>
      <div style={{ fontFamily: STACK(NUM), fontSize: 36 * u, marginTop: 24 * u, letterSpacing: 1.5 * u, opacity: late(18) }}>{site}</div>
      <div style={{ position: 'absolute', bottom: 64 * u, display: 'flex', alignItems: 'center', gap: 20 * u, opacity: late(26) }}>
        <Img src={staticFile('img/app-icon.png')} style={{ width: 64 * u, height: 64 * u, borderRadius: 14 * u }} />
        <div style={{ fontFamily: STACK(NUM), fontSize: 30 * u }}>{app}</div>
      </div>
    </AbsoluteFill>
  );
};
