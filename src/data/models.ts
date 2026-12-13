import type {
  BackgroundPreset,
  FaceVariant,
  ModelFamily,
  PieceKey,
  PieceTransform,
  PosePreset,
} from '../types/studio';

export const STAGE_W = 1080;
export const STAGE_H = 1920;
export const STICK_LEN = 225;
export const STICK_THICK = 45;
export const HEAD_RADIUS = 114;
export const FIG_POS = { x: 540, y: 1020 };
export const CARD_POS = { x: 540, y: 435 };
export const MAX_VIDEO_SECONDS = 170; // 2 minutos e 50 segundos

export const PIECE_KEYS_BODY: Exclude<PieceKey, 'head'>[] = ['torso', 'green', 'red', 'blue', 'orange'];
export const ALL_PIECE_KEYS: PieceKey[] = ['head', 'torso', 'green', 'red', 'blue', 'orange'];

export const STICK_COLORS: Record<Exclude<PieceKey, 'head'>, string> = {
  torso: '#f5cf2b',
  green: '#5cbf3d',
  red: '#e63b3b',
  blue: '#2aa6dc',
  orange: '#f48a2a',
};

export const FAMILY_PALETTES: Record<ModelFamily, Record<Exclude<PieceKey, 'head'>, string>> = {
  stick: STICK_COLORS,
  robot: {
    torso: '#38bdf8',
    green: '#22c55e',
    red: '#f43f5e',
    blue: '#6366f1',
    orange: '#f59e0b',
  },
  rocket: {
    torso: '#f8fafc',
    green: '#ef4444',
    red: '#ef4444',
    blue: '#f97316',
    orange: '#facc15',
  },
  dino: {
    torso: '#4ade80',
    green: '#22c55e',
    red: '#fb923c',
    blue: '#16a34a',
    orange: '#15803d',
  },
};

export const FACE_COLORS: Record<FaceVariant, string> = {
  shades: '#f0627d',
  heart: '#52b84a',
  surprise: '#3a82dc',
  wink: '#9460c4',
  smile: '#f7b93d',
  sleepy: '#5aa9e6',
  tongue: '#ff7043',
  star: '#eab308',
  laugh: '#ec4899',
  cat: '#fb923c',
  hero: '#ef4444',
  coolBlue: '#0ea5e9',
  pirate: '#e11d48',
  crown: '#f59e0b',
  ninja: '#334155',
  astronaut: '#38bdf8',
  clown: '#fb7185',
  unicorn: '#c084fc',
  alien: '#4ade80',
  ballerina: '#f472b6',
  chef: '#f97316',
  detective: '#84cc16',
  monster: '#8b5cf6',
  party: '#14b8a6',
  roboHappy: '#64748b',
  roboLaser: '#475569',
  roboWink: '#0284c7',
  roboHeart: '#7c3aed',
  rocketRed: '#dc2626',
  rocketGold: '#eab308',
  rocketMint: '#10b981',
  rocketViolet: '#8b5cf6',
  dinoGreen: '#22c55e',
  dinoBlue: '#06b6d4',
  bearAmber: '#d97706',
  catPink: '#f472b6',
};

export const FAMILY_LABELS: Record<ModelFamily, string> = {
  stick: 'Boneco Palito',
  robot: 'Robô Divertido',
  rocket: 'Foguete Espacial',
  dino: 'Dino & Bichinhos',
};

export const STICK_FACES: FaceVariant[] = [
  'shades',
  'heart',
  'surprise',
  'wink',
  'smile',
  'sleepy',
  'tongue',
  'star',
  'laugh',
  'cat',
  'hero',
  'coolBlue',
  'pirate',
  'crown',
  'ninja',
  'astronaut',
  'clown',
  'unicorn',
  'alien',
  'ballerina',
  'chef',
  'detective',
  'monster',
  'party',
];

export const ROBOT_FACES: FaceVariant[] = ['roboHappy', 'roboLaser', 'roboWink', 'roboHeart'];
export const ROCKET_FACES: FaceVariant[] = ['rocketRed', 'rocketGold', 'rocketMint', 'rocketViolet'];
export const DINO_FACES: FaceVariant[] = ['dinoGreen', 'dinoBlue', 'bearAmber', 'catPink'];

export const PRESET_POSES: PosePreset[] = [
  // Bonecos de Palito (24 personagens e poses exclusivas!)
  { id: 'stick-shades', name: 'Estiloso', family: 'stick', face: 'shades', g: 165, r: -30, b: 180, o: 0 },
  { id: 'stick-heart', name: 'Apaixonado', family: 'stick', face: 'heart', g: 180, r: 168, b: 92, o: 86 },
  { id: 'stick-surprise', name: 'Surpreso', family: 'stick', face: 'surprise', g: 180, r: 35, b: 180, o: 40 },
  { id: 'stick-wink', name: 'Piscadinha', family: 'stick', face: 'wink', g: 225, r: 0, b: 90, o: 50 },
  { id: 'stick-smile', name: 'Alegre', family: 'stick', face: 'smile', g: 150, r: 30, b: 145, o: 35 },
  { id: 'stick-hero', name: 'Super-Herói', family: 'stick', face: 'hero', g: 215, r: -55, b: 120, o: 60 },
  { id: 'stick-star', name: 'Estrela Pop', family: 'stick', face: 'star', g: 225, r: -45, b: 135, o: 45 },
  { id: 'stick-tongue', name: 'Brincalhão', family: 'stick', face: 'tongue', g: 205, r: 15, b: 165, o: 25 },
  { id: 'stick-sleepy', name: 'Sonolento', family: 'stick', face: 'sleepy', g: 245, r: -65, b: 100, o: 80 },
  { id: 'stick-laugh', name: 'Gargalhada', family: 'stick', face: 'laugh', g: 120, r: 60, b: 155, o: 25 },
  { id: 'stick-cat', name: 'Gatinho Palito', family: 'stick', face: 'cat', g: 140, r: 40, b: 110, o: 70 },
  { id: 'stick-coolblue', name: 'Dança Hip-Hop', family: 'stick', face: 'coolBlue', g: 190, r: -40, b: 105, o: 15 },
  { id: 'stick-pirate', name: 'Pirata Ahoy', family: 'stick', face: 'pirate', g: 185, r: -70, b: 130, o: 55 },
  { id: 'stick-crown', name: 'Rei Coroa', family: 'stick', face: 'crown', g: 155, r: -25, b: 105, o: 75 },
  { id: 'stick-ninja', name: 'Chute Ninja', family: 'stick', face: 'ninja', g: 200, r: -15, b: 170, o: 85 },
  { id: 'stick-astronaut', name: 'Astronauta', family: 'stick', face: 'astronaut', g: 205, r: -25, b: 140, o: 15 },
  { id: 'stick-clown', name: 'Palhaço Equilibrista', family: 'stick', face: 'clown', g: 175, r: 5, b: 185, o: -5 },
  { id: 'stick-unicorn', name: 'Unicórnio Mágico', family: 'stick', face: 'unicorn', g: 230, r: 30, b: 150, o: 50 },
  { id: 'stick-alien', name: 'Alienígena Fofo', family: 'stick', face: 'alien', g: 240, r: -60, b: 95, o: 85 },
  { id: 'stick-ballerina', name: 'Bailarina', family: 'stick', face: 'ballerina', g: 215, r: -35, b: 90, o: 10 },
  { id: 'stick-chef', name: 'Chef Cozinheiro', family: 'stick', face: 'chef', g: 135, r: -40, b: 100, o: 80 },
  { id: 'stick-detective', name: 'Detetive Lupa', family: 'stick', face: 'detective', g: 115, r: -20, b: 115, o: 65 },
  { id: 'stick-monster', name: 'Monstrinho Buu', family: 'stick', face: 'monster', g: 195, r: -15, b: 130, o: 50 },
  { id: 'stick-party', name: 'Festa Aniversário', family: 'stick', face: 'party', g: 230, r: -50, b: 125, o: 55 },

  // Robôs Divertidos (4 modelos)
  { id: 'robot-happy', name: 'Robô Saudação', family: 'robot', face: 'roboHappy', g: 210, r: -25, b: 95, o: 85 },
  { id: 'robot-laser', name: 'Robô Turbo', family: 'robot', face: 'roboLaser', g: 180, r: 0, b: 120, o: 60 },
  { id: 'robot-wink', name: 'Robô Dança', family: 'robot', face: 'roboWink', g: 145, r: -50, b: 140, o: 40 },
  { id: 'robot-heart', name: 'Robô Amigo', family: 'robot', face: 'roboHeart', g: 160, r: 20, b: 105, o: 75 },

  // Foguetes Espaciais (4 modelos)
  { id: 'rocket-classic', name: 'Foguete Clássico', family: 'rocket', face: 'rocketRed', g: 135, r: 45, b: 105, o: 75 },
  { id: 'rocket-gold', name: 'Foguete Ouro', family: 'rocket', face: 'rocketGold', g: 145, r: 35, b: 95, o: 85 },
  { id: 'rocket-mint', name: 'Nave Menta', family: 'rocket', face: 'rocketMint', g: 125, r: 55, b: 110, o: 70 },
  { id: 'rocket-violet', name: 'Turbo Violeta', family: 'rocket', face: 'rocketViolet', g: 150, r: 30, b: 100, o: 80 },

  // Dinossauros & Bichinhos (4 modelos)
  { id: 'dino-green', name: 'Dino Feliz', family: 'dino', face: 'dinoGreen', g: 195, r: 15, b: 105, o: 75 },
  { id: 'dino-blue', name: 'Dino Azul', family: 'dino', face: 'dinoBlue', g: 175, r: -15, b: 115, o: 65 },
  { id: 'dino-bear', name: 'Ursinho Mel', family: 'dino', face: 'bearAmber', g: 205, r: -25, b: 100, o: 80 },
  { id: 'dino-cat', name: 'Gatinho Rosa', family: 'dino', face: 'catPink', g: 165, r: 25, b: 110, o: 70 },
];

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'stone',
    name: 'Mesa Pedra',
    baseColor: '#a4a4a6',
    secondaryColor: '#8d8d91',
    accentColor: '#35a6d8',
    cardBorder: '#35a6d8',
    darkText: false,
  },
  {
    id: 'wood',
    name: 'Madeira Kids',
    baseColor: '#e8cba8',
    secondaryColor: '#d7b287',
    accentColor: '#d97706',
    cardBorder: '#f59e0b',
    darkText: true,
  },
  {
    id: 'pastelSky',
    name: 'Céu Pastel',
    baseColor: '#bae6fd',
    secondaryColor: '#e0f2fe',
    accentColor: '#0284c7',
    cardBorder: '#0ea5e9',
    darkText: true,
  },
  {
    id: 'playMat',
    name: 'Tapete Verde',
    baseColor: '#bbf7d0',
    secondaryColor: '#86efac',
    accentColor: '#16a34a',
    cardBorder: '#22c55e',
    darkText: true,
  },
  {
    id: 'candyPink',
    name: 'Rosa Candy',
    baseColor: '#fbcfe8',
    secondaryColor: '#f9a8d4',
    accentColor: '#db2777',
    cardBorder: '#ec4899',
    darkText: true,
  },
  {
    id: 'spaceNight',
    name: 'Espaço Sideral',
    baseColor: '#1e1b4b',
    secondaryColor: '#312e81',
    accentColor: '#38bdf8',
    cardBorder: '#60a5fa',
    darkText: false,
  },
];

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const r5 = (a: number, b: number) => Math.round(rnd(a, b) / 5) * 5;

const STICK_POSE_ARCHETYPES: { g: number; r: number; b: number; o: number }[] = [
  { g: 225, r: -45, b: 135, o: 45 }, // Estrela X
  { g: 185, r: -65, b: 165, o: 25 }, // Chute Ninja
  { g: 175, r: 5, b: 185, o: -5 }, // Espacate
  { g: 240, r: -60, b: 100, o: 80 }, // Braços ao alto
  { g: 135, r: -35, b: 90, o: 10 }, // Equilíbrio Bailarina
  { g: 205, r: -25, b: 155, o: 65 }, // Pulo feliz
  { g: 155, r: 40, b: 120, o: 60 }, // Abraço
  { g: 215, r: 15, b: 105, o: 15 }, // Passo hip-hop
];

export function createRandomPose(family?: ModelFamily): PosePreset {
  const chosenFamily = family ?? pick<ModelFamily>(['stick', 'stick', 'stick', 'robot', 'rocket', 'dino']);
  const id = `rand-${chosenFamily}-${Math.random().toString(36).slice(2, 7)}`;

  if (chosenFamily === 'robot') {
    return {
      id,
      name: 'Robô Surpresa',
      family: 'robot',
      face: pick(ROBOT_FACES),
      g: r5(135, 225),
      r: r5(-55, 45),
      b: r5(90, 150),
      o: r5(30, 90),
      isRandom: true,
    };
  }
  if (chosenFamily === 'rocket') {
    return {
      id,
      name: 'Foguete Surpresa',
      family: 'rocket',
      face: pick(ROCKET_FACES),
      g: r5(125, 155),
      r: r5(25, 55),
      b: r5(92, 115),
      o: r5(65, 88),
      isRandom: true,
    };
  }
  if (chosenFamily === 'dino') {
    return {
      id,
      name: 'Bichinho Surpresa',
      family: 'dino',
      face: pick(DINO_FACES),
      g: r5(160, 215),
      r: r5(-30, 35),
      b: r5(95, 130),
      o: r5(50, 85),
      isRandom: true,
    };
  }
  const arch = pick(STICK_POSE_ARCHETYPES);
  const jitter = () => Math.round(rnd(-10, 10) / 5) * 5;
  return {
    id,
    name: 'Boneco Surpresa',
    family: 'stick',
    face: pick(STICK_FACES),
    g: arch.g + jitter(),
    r: arch.r + jitter(),
    b: arch.b + jitter(),
    o: arch.o + jitter(),
    isRandom: true,
  };
}

export function pickNonRepeatingPoses(count: number, excludeIds: string[] = []): PosePreset[] {
  const shuffled = [...PRESET_POSES].filter((p) => !excludeIds.includes(p.id));
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const result: PosePreset[] = [];
  let cursor = 0;
  while (result.length < count) {
    if (cursor < shuffled.length) {
      result.push(shuffled[cursor++]);
    } else {
      result.push(createRandomPose());
    }
  }
  return result;
}

export function computeTargets(
  pose: PosePreset,
  ox = 0,
  oy = 0,
  scale = 1
): Record<PieceKey, PieceTransform> {
  const D = Math.PI / 180;
  const top = HEAD_RADIUS * 0.78;
  const sh = top + 21;
  const hip = top + STICK_LEN - 21;
  const half = STICK_LEN / 2 - 6;

  const limb = (x0: number, y0: number, deg: number): PieceTransform => ({
    x: x0 + Math.cos(deg * D) * half,
    y: y0 + Math.sin(deg * D) * half,
    a: deg,
  });

  let raw: Record<PieceKey, PieceTransform>;

  if (pose.family === 'rocket') {
    raw = {
      head: { x: 0, y: -15, a: 0 },
      torso: { x: 0, y: 185, a: 90 },
      green: limb(-54, 235, pose.g),
      red: limb(54, 235, pose.r),
      blue: limb(-40, 315, pose.b),
      orange: limb(40, 315, pose.o),
    };
  } else if (pose.family === 'dino') {
    raw = {
      head: { x: 0, y: 0, a: 0 },
      torso: { x: 0, y: top + STICK_LEN / 2, a: 90 },
      green: limb(-45, hip - 10, pose.g),
      red: limb(40, sh + 18, pose.r),
      blue: limb(-32, hip, pose.b),
      orange: limb(32, hip, pose.o),
    };
  } else {
    raw = {
      head: { x: 0, y: 0, a: 0 },
      torso: { x: 0, y: top + STICK_LEN / 2, a: 90 },
      green: limb(0, sh, pose.g),
      red: limb(0, sh, pose.r),
      blue: limb(0, hip, pose.b),
      orange: limb(0, hip, pose.o),
    };
  }

  const out = {} as Record<PieceKey, PieceTransform>;
  for (const key of ALL_PIECE_KEYS) {
    out[key] = {
      x: ox + raw[key].x * scale,
      y: oy + raw[key].y * scale,
      a: raw[key].a,
    };
  }
  return out;
}

export function estimateSequenceSeconds(speed: number): number {
  const baseSeconds = 10.1;
  return Number((baseSeconds / Math.max(0.5, speed)).toFixed(1));
}

export function formatTimeMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
