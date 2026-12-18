// The 60-second hero film, shot by shot. One source of truth for the edit, the placeholders and the AI prompts.
// kind 'ai'     → footage made with an AI video tool, dropped in as public/clips/shot-NN.mp4 (placeholder until then)
// kind 'studio' → product shots built here from the real 4K product photos
// kind 'end'    → the red end card
export const FPS = 30;

export type Shot = {
  n: number;
  seconds: number;
  kind: 'ai' | 'studio' | 'end';
  zh: string; // what we see, for the team
  prompt?: string; // for the AI video tool (English works best in Kling, Veo, Sora, Runway)
};

const LOOK =
  'Cinematic commercial, shot on ARRI Alexa, 35mm anamorphic, natural light, shallow depth of field, ' +
  'Malaysia, realistic, no text, no logos, no brand names, 16:9.';

export const SHOTS: Shot[] = [
  {
    n: 1, seconds: 3, kind: 'ai',
    zh: '清晨，一杯装满的水放进车内杯架，水面平静的特写。',
    prompt: `Extreme close-up of a hand placing a clear glass filled to the brim with water into a car cupholder, early morning sunlight through the windscreen, the water surface perfectly still and reflecting the light. ${LOOK}`,
  },
  {
    n: 2, seconds: 4, kind: 'ai',
    zh: '车开出组屋停车场，驶上坑洼的乡间路。车外跟拍。',
    prompt: `Tracking shot from a camera car: a silver compact hatchback drives out of a Malaysian terrace-house car park onto a narrow potholed kampung road lined with palm trees, morning haze. ${LOOK}`,
  },
  {
    n: 3, seconds: 4, kind: 'ai',
    zh: '车内：车身过坑，水面只轻轻晃一下。',
    prompt: `Interior close-up of a full glass of water in a car cupholder while the car drives over a pothole; the cabin shakes slightly but the water only ripples gently and does not spill. Dashboard softly out of focus. ${LOOK}`,
  },
  {
    n: 4, seconds: 5, kind: 'ai',
    zh: '山路连续弯道，无人机俯拍车子贴弯。',
    prompt: `Aerial drone shot following a silver compact hatchback through tight winding mountain road bends in Malaysian highland rainforest, smooth and stable cornering, late morning light, mist in the valleys. ${LOOK}`,
  },
  {
    n: 5, seconds: 4, kind: 'ai',
    zh: '过减速坑。杯中水面特写：涟漪平复。',
    prompt: `Macro shot of the surface of a full glass of water in a car cupholder as the car rolls over a speed bump; a small ripple spreads and settles back to perfectly still. Slow motion, 120fps look. ${LOOK}`,
  },
  {
    n: 6, seconds: 4, kind: 'ai',
    zh: '车行：师傅把旧避震器放上工作台，旁边是红色盒子。',
    prompt: `A Malaysian mechanic in his 40s in a clean independent car workshop places a worn old shock absorber on a steel workbench next to a plain bright red product box, car on a lift behind him, warm practical light. ${LOOK}`,
  },
  {
    n: 7, seconds: 6, kind: 'ai',
    zh: '师傅装上红色避震器、锁紧螺丝，扭力扳手「咔」一声。',
    prompt: `Close-up of a mechanic's hands fitting a new glossy red shock absorber strut into a car's front suspension, then tightening the top nut with a torque wrench until it clicks, car on a lift, workshop light. ${LOOK}`,
  },
  {
    n: 8, seconds: 5, kind: 'ai',
    zh: '门市店老板从架上拿下红色盒子递给师傅，两人点头。',
    prompt: `Inside a Malaysian auto parts shop with tall shelves of boxed parts, the shop owner in his 50s takes a bright red product box from a shelf and hands it across the counter to a mechanic; they share a short nod. ${LOOK}`,
  },
  { n: 9, seconds: 7, kind: 'studio', zh: '棚拍：避震器、下摆臂、驱动轴、平衡杆依次出现。' },
  { n: 10, seconds: 6, kind: 'studio', zh: '零件细节特写，配字幕。' },
  {
    n: 11, seconds: 7, kind: 'ai',
    zh: '夕阳，车开过跨海大桥，杯中水依然满。',
    prompt: `Golden-hour wide shot of a silver compact hatchback crossing a long cable-stayed sea bridge in Malaysia, calm sea, warm sunset; then a cut-in feel: the full glass of water in the cupholder still brimming. ${LOOK}`,
  },
  { n: 12, seconds: 5, kind: 'end', zh: '红色结尾板：NIKKEN 标志、口号、网站、App。' },
];

export const clipName = (n: number) => `clips/shot-${String(n).padStart(2, '0')}.mp4`;
export const frames = (s: number) => Math.round(s * FPS);
export const TOTAL_FRAMES = SHOTS.reduce((t, s) => t + frames(s.seconds), 0);
