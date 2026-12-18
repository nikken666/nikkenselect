// An AI-made shot: the clip from public/clips when it exists, otherwise a placeholder that shows what goes here.
import { AbsoluteFill, OffthreadVideo, getStaticFiles, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { STACK, HEAD, NUM } from '../fonts';
import { Shot, clipName } from '../shots';

export const hasClip = (n: number) => getStaticFiles().some((f) => f.name === clipName(n));

export const AiShot: React.FC<{ shot: Shot; disclaimer?: string }> = ({ shot, disclaimer }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  const u = width / 1920; // sizes below are for 1920 wide and scale with the frame

  if (hasClip(shot.n)) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#000' }}>
        <OffthreadVideo src={staticFile(clipName(shot.n))} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        {disclaimer ? (
          <div style={{ position: 'absolute', right: 40 * u, bottom: 32 * u, fontFamily: STACK(NUM), fontSize: 20 * u, color: 'rgba(255,255,255,.7)' }}>
            {disclaimer}
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#15171A', justifyContent: 'center', padding: `0 ${160 * u}px`, color: '#fff' }}>
      <div style={{ fontFamily: STACK(HEAD), fontSize: 120 * u, color: '#CE3339', lineHeight: 1 }}>
        SHOT {String(shot.n).padStart(2, '0')}
      </div>
      <div style={{ fontFamily: STACK(NUM), fontSize: 30 * u, color: '#9EA1A6', marginTop: 16 * u, letterSpacing: 2 * u }}>
        AI 镜头 · 待生成 · {shot.seconds} 秒 · public/{clipName(shot.n)}
      </div>
      <div style={{ fontFamily: STACK(NUM), fontSize: 52 * u, marginTop: 48 * u, lineHeight: 1.4, maxWidth: 1400 * u }}>{shot.zh}</div>
      <div style={{ position: 'absolute', left: 160 * u, right: 160 * u, bottom: 120 * u, height: 4 * u, backgroundColor: '#2A2D31' }}>
        <div style={{ width: `${progress * 100}%`, height: '100%', backgroundColor: '#CE3339' }} />
      </div>
    </AbsoluteFill>
  );
};
