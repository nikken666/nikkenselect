// Every video this project renders. Size is 1920×1080; render with --scale=2 for 4K.
import { Composition } from 'remotion';
import { Hero } from './Hero';
import { FPS, TOTAL_FRAMES } from './shots';

export const Root: React.FC = () => (
  <>
    <Composition id="Hero" component={Hero} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{ lang: 'zh' as const }} />
    <Composition id="Hero-en" component={Hero} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{ lang: 'en' as const }} />
    <Composition id="Hero-ms" component={Hero} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{ lang: 'ms' as const }} />
  </>
);
