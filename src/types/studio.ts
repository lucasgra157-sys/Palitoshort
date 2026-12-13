export type ModelFamily = 'stick' | 'robot' | 'rocket' | 'dino';

export type PieceKey = 'head' | 'torso' | 'green' | 'red' | 'blue' | 'orange';

export type FaceVariant =
  | 'shades'
  | 'heart'
  | 'surprise'
  | 'wink'
  | 'smile'
  | 'sleepy'
  | 'tongue'
  | 'star'
  | 'laugh'
  | 'cat'
  | 'hero'
  | 'coolBlue'
  | 'pirate'
  | 'crown'
  | 'ninja'
  | 'astronaut'
  | 'clown'
  | 'unicorn'
  | 'alien'
  | 'ballerina'
  | 'chef'
  | 'detective'
  | 'monster'
  | 'party'
  | 'roboHappy'
  | 'roboLaser'
  | 'roboWink'
  | 'roboHeart'
  | 'rocketRed'
  | 'rocketGold'
  | 'rocketMint'
  | 'rocketViolet'
  | 'dinoGreen'
  | 'dinoBlue'
  | 'bearAmber'
  | 'catPink';

export interface PosePreset {
  id: string;
  name: string;
  family: ModelFamily;
  face: FaceVariant;
  g: number; // green limb/part angle
  r: number; // red limb/part angle
  b: number; // blue limb/part angle
  o: number; // orange limb/part angle
  isRandom?: boolean;
}

export interface SequenceItem {
  uid: string;
  pose: PosePreset;
  speedOverride?: number;
  label?: string;
}

export type BackgroundId =
  | 'stone'
  | 'wood'
  | 'pastelSky'
  | 'playMat'
  | 'candyPink'
  | 'spaceNight';

export interface BackgroundPreset {
  id: BackgroundId;
  name: string;
  baseColor: string;
  secondaryColor: string;
  accentColor: string;
  cardBorder: string;
  darkText: boolean;
}

export type StudioMode = 'watch' | 'build';

export type HookStyle = 'none' | 'challenge' | 'guess' | 'countdown' | 'custom';

export interface StudioSettings {
  channelName: string;
  backgroundId: BackgroundId;
  speed: number;
  stopMotion: boolean;
  soundEnabled: boolean;
  confettiEnabled: boolean;
  showProgressBadge: boolean;
  hookStyle: HookStyle;
  customHookText: string;
}

export interface SeoTitleOption {
  angle: 'Curiosidade' | 'Desafio' | 'Educativo';
  title: string;
  length: number;
}

export interface SeoChecklistItem {
  id: string;
  label: string;
  detail: string;
  passed: boolean;
}

export interface SeoReport {
  titles: SeoTitleOption[];
  selectedTitleIndex: number;
  hookText: string;
  description: string;
  hashtags: string[];
  tags: string[];
  retentionTips: string[];
  checklist: SeoChecklistItem[];
  estimatedWatchWindow: string;
  targetAgeLabel: string;
}

export interface PieceTransform {
  x: number;
  y: number;
  a: number;
}
