import {
  ALL_PIECE_KEYS,
  BACKGROUND_PRESETS,
  CARD_POS,
  computeTargets,
  FACE_COLORS,
  FAMILY_PALETTES,
  HEAD_RADIUS,
  PIECE_KEYS_BODY,
  STAGE_H,
  STAGE_W,
  STICK_LEN,
  STICK_THICK,
} from '../data/models';
import type {
  BackgroundId,
  FaceVariant,
  ModelFamily,
  PieceKey,
  PosePreset,
} from '../types/studio';

export interface RenderItemState {
  x: number;
  y: number;
  a: number;
  s: number;
  o: number;
}

export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
  opacity: number;
}

export interface SceneRenderState {
  backgroundId: BackgroundId;
  pose: PosePreset;
  card: RenderItemState;
  items: Record<PieceKey, RenderItemState>;
  hands: { L: RenderItemState; R: RenderItemState };
  placed: Partial<Record<PieceKey, boolean>>;
  showGhosts: boolean;
  selectedKey: PieceKey | null;
  buildMode: boolean;
  solved: boolean;
  bannerText: string | null;
  confetti: ConfettiParticle[];
  channelName: string;
  hookText: string | null;
  sequenceProgressText: string | null;
  sequenceProgressRatio: number;
}

const bgCache = new Map<BackgroundId, HTMLCanvasElement>();

function getBackgroundCanvas(id: BackgroundId): HTMLCanvasElement {
  const cached = bgCache.get(id);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  const ctx = canvas.getContext('2d')!;
  const preset = BACKGROUND_PRESETS.find((b) => b.id === id) ?? BACKGROUND_PRESETS[0];

  ctx.fillStyle = preset.baseColor;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Subtle domain-authentic textures per background
  if (id === 'stone') {
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * STAGE_W;
      const y = Math.random() * STAGE_H;
      const r = 1 + Math.random() * 4;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'wood') {
    const plankW = 180;
    for (let x = 0; x < STAGE_W; x += plankW) {
      ctx.fillStyle = (x / plankW) % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(130,82,36,0.07)';
      ctx.fillRect(x, 0, plankW, STAGE_H);
      ctx.strokeStyle = 'rgba(120,74,30,0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, STAGE_H);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(140,86,38,0.07)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 65; i++) {
      const x = Math.random() * STAGE_W;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 12, STAGE_H * 0.3, x - 12, STAGE_H * 0.7, x, STAGE_H);
      ctx.stroke();
    }
  } else if (id === 'pastelSky') {
    const grad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
    grad.addColorStop(0, '#7dd3fc');
    grad.addColorStop(0.55, '#bae6fd');
    grad.addColorStop(1, '#f0f9ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    // Soft clouds
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    const clouds = [
      [180, 260, 90],
      [880, 340, 110],
      [210, 1520, 120],
      [870, 1680, 100],
    ];
    clouds.forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.7, cy + 16, r * 0.72, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.7, cy + 18, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (id === 'playMat') {
    ctx.fillStyle = '#c8f5d6';
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    ctx.strokeStyle = 'rgba(22, 163, 74, 0.14)';
    ctx.lineWidth = 3;
    for (let x = 0; x <= STAGE_W; x += 135) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, STAGE_H);
      ctx.stroke();
    }
    for (let y = 0; y <= STAGE_H; y += 135) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(STAGE_W, y);
      ctx.stroke();
    }
  } else if (id === 'candyPink') {
    const grad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
    grad.addColorStop(0, '#fbcfe8');
    grad.addColorStop(1, '#fdf2f8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    for (let y = 60; y < STAGE_H; y += 120) {
      for (let x = 60; x < STAGE_W; x += 120) {
        ctx.beginPath();
        ctx.arc(x + ((y / 120) % 2) * 45, y, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (id === 'spaceNight') {
    const grad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e1b4b');
    grad.addColorStop(1, '#312e81');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    for (let i = 0; i < 160; i++) {
      const x = Math.random() * STAGE_W;
      const y = Math.random() * STAGE_H;
      const r = 1.2 + Math.random() * 3.2;
      ctx.fillStyle = i % 7 === 0 ? '#fde047' : 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle vignette
  const vig = ctx.createRadialGradient(
    STAGE_W * 0.5,
    STAGE_H * 0.45,
    STAGE_W * 0.3,
    STAGE_W * 0.5,
    STAGE_H * 0.45,
    STAGE_H * 0.72
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  bgCache.set(id, canvas);
  return canvas;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, fill: string) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.7, cy - s * 0.1, cx - s * 0.8, cy - s * 1.3, cx, cy - s * 0.4);
  ctx.bezierCurveTo(cx + s * 0.8, cy - s * 1.3, cx + s * 1.7, cy - s * 0.1, cx, cy + s * 0.9);
  ctx.fill();
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number,
  fill: string
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBodyPiece(
  ctx: CanvasRenderingContext2D,
  family: ModelFamily,
  key: Exclude<PieceKey, 'head'>,
  color: string
) {
  const halfLen = STICK_LEN / 2;
  const halfThick = STICK_THICK / 2;

  if (family === 'rocket') {
    if (key === 'torso') {
      // Rocket fuselage (drawn horizontally because torso target angle is 90deg)
      roundRectPath(ctx, -125, -62, 250, 124, 34);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Racing stripe
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-122, -16, 244, 32);

      // Porthole window
      ctx.beginPath();
      ctx.arc(-10, 0, 36, 0, Math.PI * 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#334155';
      ctx.stroke();
      // Window reflection
      ctx.beginPath();
      ctx.arc(-20, -10, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fill();
      return;
    }

    if (key === 'green' || key === 'red') {
      // Rocket wings
      ctx.beginPath();
      ctx.moveTo(-halfLen, -18);
      ctx.lineTo(halfLen - 16, -24);
      ctx.quadraticCurveTo(halfLen + 10, 0, halfLen - 20, 26);
      ctx.lineTo(-halfLen, 18);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 3;
      ctx.stroke();
      return;
    }

    if (key === 'blue' || key === 'orange') {
      // Rocket thruster flame
      ctx.beginPath();
      ctx.moveTo(-halfLen + 12, -20);
      ctx.quadraticCurveTo(0, -34, halfLen + 18, 0);
      ctx.quadraticCurveTo(0, 34, -halfLen + 12, 20);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-halfLen + 20, -10);
      ctx.quadraticCurveTo(0, -18, halfLen - 25, 0);
      ctx.quadraticCurveTo(0, 18, -halfLen + 20, 10);
      ctx.closePath();
      ctx.fillStyle = '#fef08a';
      ctx.fill();
      return;
    }
  }

  if (family === 'robot') {
    if (key === 'torso') {
      roundRectPath(ctx, -halfLen, -52, STICK_LEN, 104, 22);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.28)';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Chest screen + buttons
      roundRectPath(ctx, -60, -30, 120, 60, 12);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      const dots = ['#ef4444', '#facc15', '#22c55e'];
      dots.forEach((d, i) => {
        ctx.beginPath();
        ctx.arc(-32 + i * 32, 0, 10, 0, Math.PI * 2);
        ctx.fillStyle = d;
        ctx.fill();
      });
      return;
    }
    // Mechanical jointed stick with bolt rings
    roundRectPath(ctx, -halfLen, -halfThick, STICK_LEN, STICK_THICK, 14);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.28)';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Joint bolts
    [-halfLen + 22, 0, halfLen - 22].forEach((bx) => {
      ctx.beginPath();
      ctx.arc(bx, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    return;
  }

  if (family === 'dino') {
    if (key === 'torso') {
      roundRectPath(ctx, -halfLen, -48, STICK_LEN, 96, 44);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Belly spots
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (key === 'green') {
      // Tapered cute tail
      ctx.beginPath();
      ctx.moveTo(-halfLen, -22);
      ctx.quadraticCurveTo(0, -18, halfLen + 6, 0);
      ctx.quadraticCurveTo(0, 22, -halfLen, 22);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 3;
      ctx.stroke();
      return;
    }
  }

  // Default classic rounded popsicle stick
  roundRectPath(ctx, -halfLen, -halfThick, STICK_LEN, STICK_THICK, halfThick);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 3;
  ctx.stroke();

  roundRectPath(ctx, -halfLen + 16, -halfThick + 7, STICK_LEN - 32, 10, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.fill();
}

function drawFacePiece(ctx: CanvasRenderingContext2D, family: ModelFamily, face: FaceVariant) {
  const INK = '#2b2230';
  const fill = FACE_COLORS[face] ?? '#f7b93d';

  if (family === 'rocket') {
    // Nose cone pointing upward
    ctx.beginPath();
    ctx.moveTo(0, -128);
    ctx.quadraticCurveTo(96, -24, 92, 68);
    ctx.lineTo(-92, 68);
    ctx.quadraticCurveTo(-96, -24, 0, -128);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.stroke();
    // Cute eyes on nose cone
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-28, 12, 15, 0, Math.PI * 2);
    ctx.arc(28, 12, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-26, 12, 7, 0, Math.PI * 2);
    ctx.arc(26, 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 32, 16, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    return;
  }

  if (family === 'robot') {
    // Antenna
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, -HEAD_RADIUS + 4);
    ctx.lineTo(0, -HEAD_RADIUS - 36);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -HEAD_RADIUS - 42, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Robot rounded square head
    roundRectPath(ctx, -HEAD_RADIUS, -HEAD_RADIUS * 0.9, HEAD_RADIUS * 2, HEAD_RADIUS * 1.8, 42);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Visor screen
    roundRectPath(ctx, -78, -42, 156, 62, 20);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    if (face === 'roboHeart') {
      drawHeart(ctx, -34, -10, 14, '#f43f5e');
      drawHeart(ctx, 34, -10, 14, '#f43f5e');
    } else if (face === 'roboWink') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-34, -8, 16, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(34, -12, 13, 0, Math.PI * 2);
      ctx.fill();
    } else if (face === 'roboLaser') {
      ctx.fillStyle = '#facc15';
      roundRectPath(ctx, -58, -22, 46, 20, 8);
      ctx.fill();
      roundRectPath(ctx, 12, -22, 46, 20, 8);
      ctx.fill();
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-34, -12, 14, 0, Math.PI * 2);
      ctx.arc(34, -12, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Robot smile grille
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-42, 44);
    ctx.quadraticCurveTo(0, 68, 42, 44);
    ctx.stroke();
    return;
  }

  if (family === 'dino') {
    // Ears / horns
    if (face === 'bearAmber' || face === 'catPink') {
      const isCat = face === 'catPink';
      [-68, 68].forEach((ex, idx) => {
        ctx.save();
        ctx.fillStyle = fill;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 7;
        ctx.beginPath();
        if (isCat) {
          const dir = idx === 0 ? -1 : 1;
          ctx.moveTo(ex - dir * 18, -56);
          ctx.lineTo(ex + dir * 12, -132);
          ctx.lineTo(ex + dir * 40, -68);
          ctx.closePath();
        } else {
          ctx.arc(ex, -84, 34, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    } else {
      // Cute dino crest spikes
      [-36, 0, 36].forEach((sx, i) => {
        ctx.beginPath();
        ctx.moveTo(sx - 20, -HEAD_RADIUS + 16);
        ctx.lineTo(sx, -HEAD_RADIUS - (i === 1 ? 36 : 24));
        ctx.lineTo(sx + 20, -HEAD_RADIUS + 16);
        ctx.closePath();
        ctx.fillStyle = '#facc15';
        ctx.fill();
      });
    }
  }

  // Pre-head accessories for stick characters (ears, horns, hats)
  if (family === 'stick') {
    if (face === 'cat' || face === 'unicorn') {
      [-64, 64].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        ctx.save();
        ctx.fillStyle = fill;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(ex - dir * 16, -64);
        ctx.lineTo(ex + dir * 14, -134);
        ctx.lineTo(ex + dir * 38, -72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }
    if (face === 'unicorn') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-22, -96);
      ctx.lineTo(0, -168);
      ctx.lineTo(22, -96);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
    }
    if (face === 'monster') {
      [-52, 52].forEach((hx, idx) => {
        const dir = idx === 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(hx - dir * 14, -92);
        ctx.quadraticCurveTo(hx + dir * 24, -148, hx + dir * 28, -94);
        ctx.closePath();
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.stroke();
      });
    }
    if (face === 'alien') {
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, -HEAD_RADIUS + 4);
      ctx.lineTo(0, -HEAD_RADIUS - 38);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -HEAD_RADIUS - 44, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    if (face === 'crown') {
      ctx.beginPath();
      ctx.moveTo(-58, -88);
      ctx.lineTo(-64, -146);
      ctx.lineTo(-24, -118);
      ctx.lineTo(0, -158);
      ctx.lineTo(24, -118);
      ctx.lineTo(64, -146);
      ctx.lineTo(58, -88);
      ctx.closePath();
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    if (face === 'chef') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-34, -114, 34, 0, Math.PI * 2);
      ctx.arc(0, -124, 40, 0, Math.PI * 2);
      ctx.arc(34, -114, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, -56, -104, 112, 26, 8);
      ctx.fill();
      ctx.stroke();
    }
    if (face === 'party') {
      ctx.beginPath();
      ctx.moveTo(-46, -92);
      ctx.lineTo(0, -168);
      ctx.lineTo(46, -92);
      ctx.closePath();
      ctx.fillStyle = '#f43f5e';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -170, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
    }
    if (face === 'astronaut') {
      // Outer bubble helmet glow
      ctx.beginPath();
      ctx.arc(0, 0, HEAD_RADIUS + 18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.stroke();
    }
  }

  // Standard circle head (used by stick + dino base)
  ctx.beginPath();
  ctx.arc(0, 0, HEAD_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7.5;
  ctx.stroke();

  // Subtle crayon highlight ring
  ctx.beginPath();
  ctx.arc(-24, -28, HEAD_RADIUS * 0.55, Math.PI * 1.1, Math.PI * 1.65);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Facial expressions
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (face === 'shades' || face === 'coolBlue') {
    ctx.fillStyle = '#17121c';
    roundRectPath(ctx, -78, -45, 66, 44, 16);
    ctx.fill();
    roundRectPath(ctx, 12, -45, 66, 44, 16);
    ctx.fill();
    ctx.fillRect(-15, -39, 30, 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-66, -34);
    ctx.lineTo(-48, -37);
    ctx.moveTo(24, -34);
    ctx.lineTo(42, -37);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-36, 30);
    ctx.quadraticCurveTo(0, 66, 36, 30);
    ctx.stroke();
  } else if (face === 'heart') {
    drawHeart(ctx, -37, -15, 20, '#e8284a');
    drawHeart(ctx, 37, -15, 20, '#e8284a');
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(-45, -25, 4.5, 0, Math.PI * 2);
    ctx.arc(30, -25, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(7, 30);
    ctx.bezierCurveTo(-5, 30, -5, 40, 5, 40);
    ctx.bezierCurveTo(-5, 40, -5, 51, 7, 51);
    ctx.stroke();
  } else if (face === 'surprise') {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    [-36, 36].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -21, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex, -20, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
    });
    roundRectPath(ctx, -15, 21, 30, 36, 9);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.stroke();
  } else if (face === 'wink') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-54, -12);
    ctx.quadraticCurveTo(-37, -33, -21, -12);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(36, -15, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-33, 27);
    ctx.quadraticCurveTo(0, 60, 33, 27);
    ctx.stroke();
  } else if (face === 'star') {
    drawStar(ctx, -36, -18, 5, 24, 11, '#fff7ed');
    drawStar(ctx, 36, -18, 5, 24, 11, '#fff7ed');
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-36, -17, 6, 0, Math.PI * 2);
    ctx.arc(36, -17, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-38, 26);
    ctx.quadraticCurveTo(0, 62, 38, 26);
    ctx.stroke();
  } else if (face === 'tongue') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-36, -14, 9, 0, Math.PI * 2);
    ctx.arc(36, -14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-34, 24);
    ctx.quadraticCurveTo(0, 52, 34, 24);
    ctx.stroke();
    // Cute tongue
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(0, 42, 16, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (face === 'hero') {
    // Superhero mask
    ctx.fillStyle = '#1e293b';
    roundRectPath(ctx, -84, -44, 168, 46, 22);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-34, -20, 18, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(34, -20, 18, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-32, 28);
    ctx.quadraticCurveTo(0, 58, 32, 28);
    ctx.stroke();
  } else if (face === 'sleepy') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(-36, -14, 16, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(36, -14, 16, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 34, 14, 0, Math.PI * 2);
    ctx.stroke();
  } else if (face === 'laugh') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-52, -16);
    ctx.lineTo(-26, -24);
    ctx.lineTo(-48, -34);
    ctx.moveTo(52, -16);
    ctx.lineTo(26, -24);
    ctx.lineTo(48, -34);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 20, 36, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (face === 'pirate') {
    // Pirate bandana stripe
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 0, HEAD_RADIUS - 2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.closePath();
    ctx.fill();
    // Eye patch + strap
    ctx.strokeStyle = '#17121c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-98, -46);
    ctx.lineTo(98, -8);
    ctx.stroke();
    ctx.fillStyle = '#17121c';
    ctx.beginPath();
    ctx.ellipse(-36, -20, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Good eye
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(38, -14, 10, 0, Math.PI * 2);
    ctx.fill();
    // Smirk
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-32, 32);
    ctx.quadraticCurveTo(8, 60, 42, 22);
    ctx.stroke();
  } else if (face === 'ninja') {
    // Headband
    ctx.fillStyle = '#ef4444';
    roundRectPath(ctx, -106, -68, 212, 30, 10);
    ctx.fill();
    // Determined eyes
    ctx.fillStyle = '#ffffff';
    roundRectPath(ctx, -78, -32, 156, 44, 22);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-34, -10, 11, 0, Math.PI * 2);
    ctx.arc(34, -10, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-54, -26);
    ctx.lineTo(-16, -16);
    ctx.moveTo(54, -26);
    ctx.lineTo(16, -16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-24, 38);
    ctx.quadraticCurveTo(0, 52, 24, 38);
    ctx.stroke();
  } else if (face === 'astronaut') {
    // Reflective blue visor
    roundRectPath(ctx, -82, -56, 164, 92, 42);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 6;
    ctx.stroke();
    // Visor shine
    ctx.strokeStyle = 'rgba(125,211,252,0.7)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-56, -34);
    ctx.quadraticCurveTo(-24, -44, 10, -34);
    ctx.stroke();
    // Cute eyes inside visor
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.arc(-32, -8, 10, 0, Math.PI * 2);
    ctx.arc(32, -8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 8, 18, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (face === 'clown') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-36, -24, 9.5, 0, Math.PI * 2);
    ctx.arc(36, -24, 9.5, 0, Math.PI * 2);
    ctx.fill();
    // Big red nose
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 4, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(-7, -3, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-46, 36);
    ctx.quadraticCurveTo(0, 74, 46, 36);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.stroke();
  } else if (face === 'alien') {
    // 3 cute alien eyes
    [-46, 0, 46].forEach((ex, i) => {
      const ey = i === 1 ? -34 : -14;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex, ey, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-30, 32);
    ctx.quadraticCurveTo(0, 58, 30, 32);
    ctx.stroke();
  } else if (face === 'unicorn' || face === 'ballerina') {
    if (face === 'ballerina') {
      // Pink bow on top
      drawHeart(ctx, -18, -96, 15, '#ec4899');
      drawHeart(ctx, 18, -96, 15, '#ec4899');
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(0, -96, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    // Kawaii sparkling eyes
    [-36, 36].forEach((ex) => {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex, -14, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 4, -19, 5.5, 0, Math.PI * 2);
      ctx.arc(ex + 5, -9, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-28, 26);
    ctx.quadraticCurveTo(0, 54, 28, 26);
    ctx.stroke();
  } else if (face === 'chef') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-36, -18, 9, 0, Math.PI * 2);
    ctx.arc(36, -18, 9, 0, Math.PI * 2);
    ctx.fill();
    // Cute mustache
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(-20, 18, 24, 11, -0.2, 0, Math.PI * 2);
    ctx.ellipse(20, 18, 24, 11, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-28, 38);
    ctx.quadraticCurveTo(0, 56, 28, 38);
    ctx.stroke();
  } else if (face === 'detective') {
    // Round glasses
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 7;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    [-38, 38].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -14, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex + 4, -14, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
    });
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(10, -14);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-24, 34);
    ctx.quadraticCurveTo(4, 48, 30, 30);
    ctx.stroke();
  } else if (face === 'monster') {
    ctx.fillStyle = '#ffffff';
    [-36, 36].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -18, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex, -18, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
    });
    // Smile + cute tooth
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-42, 24);
    ctx.quadraticCurveTo(0, 62, 42, 24);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-18, 34);
    ctx.lineTo(-8, 52);
    ctx.lineTo(2, 38);
    ctx.closePath();
    ctx.fill();
  } else {
    // smile, crown, party, dinoGreen, dinoBlue, bearAmber, catPink, cat
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-36, -12, 9.5, 0, Math.PI * 2);
    ctx.arc(36, -12, 9.5, 0, Math.PI * 2);
    ctx.fill();

    if (face === 'bearAmber' || face === 'catPink' || face === 'cat') {
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(0, 10, 13, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      if (face === 'cat') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-58, 4);
        ctx.lineTo(-86, -2);
        ctx.moveTo(-58, 16);
        ctx.lineTo(-86, 22);
        ctx.moveTo(58, 4);
        ctx.lineTo(86, -2);
        ctx.moveTo(58, 16);
        ctx.lineTo(86, 22);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-51, -36);
      ctx.quadraticCurveTo(-36, -45, -21, -36);
      ctx.moveTo(21, -36);
      ctx.quadraticCurveTo(36, -45, 51, -36);
      ctx.stroke();
    }

    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-39, 24);
    ctx.quadraticCurveTo(0, 66, 39, 24);
    ctx.stroke();
  }

  // Cheeks
  ctx.fillStyle = 'rgba(255, 138, 160, 0.45)';
  ctx.beginPath();
  ctx.arc(-68, 20, 13, 0, Math.PI * 2);
  ctx.arc(68, 20, 13, 0, Math.PI * 2);
  ctx.fill();
}

function drawFigureOnCard(ctx: CanvasRenderingContext2D, pose: PosePreset, scale: number) {
  const targets = computeTargets(pose, 0, 0, scale);
  const palette = FAMILY_PALETTES[pose.family];

  for (const key of PIECE_KEYS_BODY) {
    const t = targets[key];
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate((t.a * Math.PI) / 180);
    ctx.scale(scale, scale);
    drawBodyPiece(ctx, pose.family, key, palette[key]);
    ctx.restore();
  }
  const headT = targets.head;
  ctx.save();
  ctx.translate(headT.x, headT.y);
  ctx.scale(scale, scale);
  drawFacePiece(ctx, pose.family, pose.face);
  ctx.restore();
}

function drawHand(ctx: CanvasRenderingContext2D, mirror: boolean) {
  ctx.save();
  ctx.scale(mirror ? -1.42 : 1.42, 1.42);

  const SK = '#f1c3a5';
  const SKL = '#d49a7b';

  ctx.shadowColor = 'rgba(0,0,0,0.32)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 20;

  const fingers: [number[][], number][] = [
    [[[38, -14], [46, -88]], 20],
    [[[19, -16], [25, -114]], 22],
    [[[0, -16], [0, -126]], 23],
    [[[-19, -14], [-25, -112]], 22],
    [[[-40, 34], [-66, 8], [-82, -30]], 22],
  ];

  // Finger outlines
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  fingers.forEach(([pts, w]) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = SKL;
    ctx.lineWidth = w + 5;
    ctx.stroke();

    ctx.strokeStyle = SK;
    ctx.lineWidth = w;
    ctx.stroke();
  });

  // Palm & forearm
  ctx.beginPath();
  ctx.moveTo(-38, 900);
  ctx.lineTo(-38, 70);
  ctx.bezierCurveTo(-54, 44, -58, 4, -52, -28);
  ctx.lineTo(52, -28);
  ctx.bezierCurveTo(58, 4, 54, 44, 38, 70);
  ctx.lineTo(38, 900);
  ctx.closePath();

  const grad = ctx.createLinearGradient(-52, 0, 52, 0);
  grad.addColorStop(0, '#e5b092');
  grad.addColorStop(0.5, '#f4cdb2');
  grad.addColorStop(1, '#e5b092');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = SKL;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Nails
  ctx.fillStyle = '#fbdcc8';
  const nails: [number, number, number, number][] = [
    [46, -90, 6, 5],
    [25, -116, 7, 5.5],
    [0, -128, 7, 5.5],
    [-25, -114, 7, 5.5],
    [-82, -32, 6, 5],
  ];
  nails.forEach(([nx, ny, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(nx, ny, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

export function renderStageFrame(ctx: CanvasRenderingContext2D, state: SceneRenderState) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);

  // 1. Background
  const bgCanvas = getBackgroundCanvas(state.backgroundId);
  ctx.drawImage(bgCanvas, 0, 0);

  const bgPreset =
    BACKGROUND_PRESETS.find((b) => b.id === state.backgroundId) ?? BACKGROUND_PRESETS[0];

  // 2. Ghosts (in Build mode when Hint is active)
  if (state.showGhosts) {
    const targets = computeTargets(state.pose, 540, 1020, 1);
    const palette = FAMILY_PALETTES[state.pose.family];
    for (const key of ALL_PIECE_KEYS) {
      if (state.placed[key]) continue;
      const t = targets[key];
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate((t.a * Math.PI) / 180);
      ctx.setLineDash([13, 10]);
      if (key === 'head') {
        ctx.beginPath();
        ctx.arc(0, 0, HEAD_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4.5;
        ctx.stroke();
      } else {
        roundRectPath(ctx, -STICK_LEN / 2, -STICK_THICK / 2, STICK_LEN, STICK_THICK, STICK_THICK / 2);
        ctx.fillStyle = palette[key] + '38';
        ctx.fill();
        ctx.strokeStyle = palette[key];
        ctx.lineWidth = 4.5;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 3. Reference Card (Cartão)
  if (state.card.o > 0.005) {
    ctx.save();
    ctx.globalAlpha = state.card.o;
    ctx.translate(state.card.x, state.card.y);
    ctx.rotate((state.card.a * Math.PI) / 180);
    ctx.scale(state.card.s, state.card.s);

    ctx.shadowColor = 'rgba(0,0,0,0.34)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 9;

    roundRectPath(ctx, -225, -300, 450, 600, 27);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = bgPreset.cardBorder;
    ctx.lineWidth = 8;
    ctx.stroke();

    // Mini figure inside card
    ctx.save();
    ctx.translate(0, -135);
    drawFigureOnCard(ctx, state.pose, 0.62);
    ctx.restore();

    // Card label & heart at bottom of card
    ctx.fillStyle = '#334155';
    ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.pose.name, 0, 232);

    drawHeart(ctx, 0, 256, 13, '#e8284a');
    ctx.restore();
  }

  // 4. Pieces (Torso -> Limbs -> Head)
  const palette = FAMILY_PALETTES[state.pose.family];
  const drawOrder: PieceKey[] = ['torso', 'green', 'red', 'blue', 'orange', 'head'];

  // Keep selected item on top in Build mode
  const ordered = state.selectedKey
    ? [...drawOrder.filter((k) => k !== state.selectedKey), state.selectedKey]
    : drawOrder;

  for (const key of ordered) {
    const it = state.items[key];
    if (it.o <= 0.005) continue;

    ctx.save();
    ctx.globalAlpha = it.o;
    ctx.translate(it.x, it.y);
    ctx.rotate((it.a * Math.PI) / 180);
    ctx.scale(it.s, it.s);

    ctx.shadowColor = 'rgba(0,0,0,0.36)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 9;

    if (key === 'head') {
      drawFacePiece(ctx, state.pose.family, state.pose.face);
    } else {
      drawBodyPiece(ctx, state.pose.family, key, palette[key]);
    }
    ctx.restore();
  }

  // 5. Selection ring & rotate handle (Build Mode)
  if (state.buildMode && state.selectedKey && !state.solved) {
    const it = state.items[state.selectedKey];
    ctx.save();
    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    if (state.selectedKey === 'head') {
      ctx.beginPath();
      ctx.arc(it.x, it.y, HEAD_RADIUS + 15, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate((it.a * Math.PI) / 180);
      roundRectPath(ctx, -STICK_LEN / 2 - 14, -STICK_THICK / 2 - 14, STICK_LEN + 28, STICK_THICK + 28, 36);
      ctx.stroke();
      ctx.restore();

      // Rotate handle
      const rad = (it.a * Math.PI) / 180;
      const hx = it.x + Math.cos(rad) * (STICK_LEN / 2 + 60);
      const hy = it.y + Math.sin(rad) * (STICK_LEN / 2 + 60);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(hx, hy, 33, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 6;
      ctx.stroke();

      // Rotate arrow icon
      ctx.beginPath();
      ctx.arc(hx, hy, 13, -Math.PI * 0.7, Math.PI * 0.55);
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Animated Hands
  (['L', 'R'] as const).forEach((side) => {
    const h = state.hands[side];
    if (h.o <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = h.o;
    ctx.translate(h.x, h.y);
    ctx.rotate((h.a * Math.PI) / 180);
    drawHand(ctx, side === 'L');
    ctx.restore();
  });

  // 7. Hook / Sequence Progress / Channel Name Overlays (Safe zones for YouTube Shorts)
  if (state.hookText) {
    ctx.save();
    ctx.font = '800 38px "Plus Jakarta Sans", system-ui, sans-serif';
    const textW = Math.min(920, ctx.measureText(state.hookText).width + 76);
    const bx = STAGE_W / 2 - textW / 2;
    const by = 42;
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    roundRectPath(ctx, bx, by, textW, 74, 37);
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#18181b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.hookText, STAGE_W / 2, by + 38, 860);
    ctx.restore();
  }

  if (state.channelName.trim()) {
    const label = state.channelName.trim();
    ctx.save();
    const fontSize = Math.max(30, Math.min(46, Math.round(760 / Math.max(8, label.length * 0.62))));
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const metrics = ctx.measureText(label);
    const pillW = metrics.width + 64;
    const pillH = fontSize + 28;
    const yPos = state.hookText ? 132 : 52;
    roundRectPath(ctx, STAGE_W / 2 - pillW / 2, yPos, pillW, pillH, pillH / 2);
    ctx.fillStyle = 'rgba(23, 18, 28, 0.72)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, STAGE_W / 2, yPos + pillH / 2 + 1);
    ctx.restore();
  }

  if (state.sequenceProgressText) {
    ctx.save();
    const barW = 360;
    const barH = 12;
    const bx = STAGE_W / 2 - barW / 2;
    const by = STAGE_H - 96;
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 8;
    ctx.fillText(state.sequenceProgressText, STAGE_W / 2, by - 18);

    ctx.shadowColor = 'transparent';
    roundRectPath(ctx, bx, by, barW, barH, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fill();
    roundRectPath(ctx, bx, by, Math.max(12, barW * state.sequenceProgressRatio), barH, 6);
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.restore();
  }

  // 8. Confetti
  for (const p of state.confetti) {
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }

  // 9. Celebration Banner
  if (state.bannerText) {
    ctx.save();
    ctx.translate(STAGE_W / 2, 822);
    ctx.shadowColor = 'rgba(0,0,0,0.34)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    roundRectPath(ctx, -375, -69, 750, 138, 69);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#2b2622';
    ctx.font = '800 58px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.bannerText, 0, 2);
    ctx.restore();
  }
}

export function getCardPos() {
  return CARD_POS;
}
