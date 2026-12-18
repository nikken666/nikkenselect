// The 60-second hero film: the shots in order, the voice-over subtitle, music and VO when their files exist.
import { AbsoluteFill, Audio, Sequence, getStaticFiles, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import './fonts';
import { COPY, Lang, SITE } from './copy';
import { NUM, STACK } from './fonts';
import { AiShot } from './scenes/AiShot';
import { EndCard } from './scenes/EndCard';
import { Details, Lineup } from './scenes/Studio';
import { SHOTS, frames } from './shots';

export type HeroProps = { lang: Lang };

/** AI shots that show the cup of water: the demonstration must be marked as illustration, not as a real test. */
const DEMO_SHOTS = [3, 5, 11];
const has = (name: string) => getStaticFiles().some((f) => f.name === name);

const Subtitle: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  const u = width / 1920;
  const opacity = interpolate(frame, [0, 10, durationInFrames - 10, durationInFrames], [0, 1, 1, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 96 * u, opacity }}>
      <div style={{ fontFamily: STACK(NUM), fontSize: 56 * u, color: '#fff', textShadow: `0 ${2 * u}px ${16 * u}px rgba(0,0,0,.6)` }}>{text}</div>
    </AbsoluteFill>
  );
};

export const Hero: React.FC<HeroProps> = ({ lang }) => {
  const copy = COPY[lang];
  let at = 0;
  const starts = SHOTS.map((s) => {
    const from = at;
    at += frames(s.seconds);
    return from;
  });
  const lineShot = SHOTS.findIndex((s) => s.n === 11);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {SHOTS.map((shot, i) => (
        <Sequence key={shot.n} from={starts.at(i)} durationInFrames={frames(shot.seconds)} name={`Shot ${shot.n}`}>
          {shot.kind === 'ai' ? (
            <AiShot shot={shot} disclaimer={DEMO_SHOTS.includes(shot.n) ? copy.disclaimer : undefined} />
          ) : shot.n === 9 ? (
            <Lineup />
          ) : shot.n === 10 ? (
            <Details supers={copy.supers} />
          ) : (
            <EndCard tagline={copy.tagline} app={copy.app} site={SITE} />
          )}
        </Sequence>
      ))}
      <Sequence from={(starts.at(lineShot) ?? 0) + 45} durationInFrames={frames(SHOTS[lineShot].seconds) - 45} name="VO subtitle">
        <Subtitle text={copy.line} />
      </Sequence>
      {has('audio/music.mp3') ? <Audio src={staticFile('audio/music.mp3')} /> : null}
      {has(`audio/vo-${lang}.mp3`) ? (
        <Sequence from={(starts.at(lineShot) ?? 0) + 45} name="VO">
          <Audio src={staticFile(`audio/vo-${lang}.mp3`)} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
