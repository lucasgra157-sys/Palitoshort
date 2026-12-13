import {
  ALL_PIECE_KEYS,
  CARD_POS,
  computeTargets,
  createRandomPose,
  FAMILY_PALETTES,
  FIG_POS,
  HEAD_RADIUS,
  PRESET_POSES,
  STAGE_H,
  STAGE_W,
  STICK_LEN,
} from '../data/models';
import type {
  HookStyle,
  PieceKey,
  PieceTransform,
  PosePreset,
  SequenceItem,
  StudioMode,
  StudioSettings,
} from '../types/studio';
import { studioAudio } from './audio';
import type { ConfettiParticle, RenderItemState, SceneRenderState } from './renderer';

const D = Math.PI / 180;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const easeIO = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const easeO = (p: number) => 1 - Math.pow(1 - p, 3);
const angDiff180 = (a: number, b: number) => {
  const d = (((a - b) % 180) + 180) % 180;
  return Math.min(d, 180 - d);
};
const nearestAngle = (cur: number, t: number) => t + 180 * Math.round((cur - t) / 180);

interface Tween {
  t: number;
  dur: number;
  fn: (p: number) => void;
  ease: (p: number) => number;
  res: () => void;
  rej: (reason?: unknown) => void;
}

export function resolveHookText(
  style: HookStyle,
  custom: string,
  seqIndex: number,
  totalSeq: number,
  poseName: string
): string | null {
  switch (style) {
    case 'none':
      return null;
    case 'challenge':
      return `DESAFIO ${seqIndex + 1}/${totalSeq}: MONTE O ${poseName.toUpperCase()}!`;
    case 'guess':
      return 'QUAL PERSONAGEM VAI FORMAR?';
    case 'countdown':
      return 'CONSEGUE MONTAR ANTES DE ACABAR?';
    case 'custom':
      return custom.trim() ? custom.trim() : null;
  }
}

export class StudioController {
  public mode: StudioMode = 'watch';
  public paused = false;
  public settings: StudioSettings;
  public curPose: PosePreset = PRESET_POSES[0];
  public targets: Record<PieceKey, PieceTransform> = computeTargets(PRESET_POSES[0], FIG_POS.x, FIG_POS.y);

  public card: RenderItemState = { x: CARD_POS.x, y: CARD_POS.y, a: 0, s: 1, o: 1 };
  public items: Record<PieceKey, RenderItemState> = {
    head: { x: 0, y: -900, a: 0, s: 1, o: 0 },
    torso: { x: 0, y: -900, a: 0, s: 1, o: 0 },
    green: { x: 0, y: -900, a: 0, s: 1, o: 0 },
    red: { x: 0, y: -900, a: 0, s: 1, o: 0 },
    blue: { x: 0, y: -900, a: 0, s: 1, o: 0 },
    orange: { x: 0, y: -900, a: 0, s: 1, o: 0 },
  };
  public hands: { L: RenderItemState; R: RenderItemState } = {
    L: { x: 0, y: 2250, a: 22, s: 1, o: 0 },
    R: { x: 0, y: 2250, a: -22, s: 1, o: 0 },
  };

  public placed: Partial<Record<PieceKey, boolean>> = {};
  public selectedKey: PieceKey | null = null;
  public hint = false;
  public solved = false;
  public buildCount = 0;
  public bannerText: string | null = null;
  public confetti: ConfettiParticle[] = [];

  public sequenceIndex = 0;
  public totalSequences = 1;
  public isRecordingRun = false;

  private tweens: Tween[] = [];
  private runToken = 0;
  private dragState: { type: 'move' | 'rot'; key: PieceKey; dx: number; dy: number } | null = null;

  private onSequenceChange?: (idx: number) => void;
  private onBuildStateChange?: () => void;
  private onRecordingSequenceComplete?: () => void;

  constructor(
    initialSettings: StudioSettings,
    callbacks?: {
      onSequenceChange?: (idx: number) => void;
      onBuildStateChange?: () => void;
      onRecordingSequenceComplete?: () => void;
    }
  ) {
    this.settings = initialSettings;
    this.onSequenceChange = callbacks?.onSequenceChange;
    this.onBuildStateChange = callbacks?.onBuildStateChange;
    this.onRecordingSequenceComplete = callbacks?.onRecordingSequenceComplete;
    this.hideHands();
  }

  public updateSettings(next: StudioSettings) {
    this.settings = next;
    studioAudio.setEnabled(next.soundEnabled);
  }

  private hideHands() {
    this.hands.L = { x: 0, y: 2250, a: 22, s: 1, o: 0 };
    this.hands.R = { x: 0, y: 2250, a: -22, s: 1, o: 0 };
  }

  private cancelAll() {
    const old = this.tweens;
    this.tweens = [];
    old.forEach((w) => w.rej('cancel'));
  }

  private anim(dur: number, fn: (p: number) => void, ease = easeIO): Promise<void> {
    return new Promise((res, rej) => {
      this.tweens.push({ t: 0, dur: Math.max(1, dur), fn, ease, res, rej });
    });
  }

  private wait(ms: number) {
    return this.anim(ms, () => {});
  }

  private tw(it: RenderItemState, props: Partial<RenderItemState>, dur: number, ease = easeIO) {
    const start: Partial<RenderItemState> = {};
    (Object.keys(props) as (keyof RenderItemState)[]).forEach((k) => {
      start[k] = it[k];
    });
    return this.anim(
      dur,
      (p) => {
        (Object.keys(props) as (keyof RenderItemState)[]).forEach((k) => {
          const sVal = start[k] ?? 0;
          const targetVal = props[k] ?? 0;
          if (k === 'a') {
            it.a = sVal + ((((targetVal - sVal) % 360) + 540) % 360 - 180) * p;
          } else {
            it[k] = sVal + (targetVal - sVal) * p;
          }
        });
      },
      ease
    );
  }

  public tick(dtMs: number, speedOverride?: number) {
    // Update confetti physics independently
    if (this.confetti.length > 0) {
      const dtSec = dtMs / 1000;
      this.confetti = this.confetti.filter((p) => {
        p.vy += 2250 * dtSec;
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
        p.rot += p.vr * dtSec;
        p.opacity = Math.max(0, p.opacity - dtSec * 0.42);
        return p.opacity > 0.02 && p.y < STAGE_H + 100;
      });
    }

    if (this.paused) return;
    const speed = this.mode === 'watch' ? speedOverride ?? this.settings.speed : 1;
    const current = this.tweens;
    this.tweens = [];
    const keep: Tween[] = [];

    for (const w of current) {
      w.t += dtMs * speed;
      let p = Math.min(1, w.t / w.dur);
      if (this.settings.stopMotion && p < 1) {
        const steps = Math.max(2, Math.round(w.dur / 90));
        p = Math.floor(p * steps) / steps;
      }
      w.fn(w.ease(p));
      if (w.t >= w.dur) {
        w.res();
      } else {
        keep.push(w);
      }
    }
    this.tweens = keep.concat(this.tweens);
  }

  public setPose(pose: PosePreset) {
    this.curPose = pose;
    this.targets = computeTargets(pose, FIG_POS.x, FIG_POS.y, 1);
  }

  private scatter(): Record<PieceKey, PieceTransform> {
    const out = {} as Record<PieceKey, PieceTransform>;
    const pts: { x: number; y: number }[] = [];
    for (const key of ALL_PIECE_KEYS) {
      let best: { x: number; y: number } | null = null;
      for (let i = 0; i < 80; i++) {
        const x = rnd(165, 915);
        const y = rnd(1335, 1810);
        const ok =
          pts.every((q) => Math.hypot(q.x - x, q.y - y) > 200) &&
          ALL_PIECE_KEYS.every((j) => Math.hypot(this.targets[j].x - x, this.targets[j].y - y) > 105);
        if (ok) {
          best = { x, y };
          break;
        }
        best = best ?? { x, y };
      }
      pts.push(best!);
      out[key] = { x: best!.x, y: best!.y, a: rnd(0, 360) };
    }
    return out;
  }

  private spawnConfetti(count = 75) {
    if (!this.settings.confettiEnabled) return;
    const palette = Object.values(FAMILY_PALETTES[this.curPose.family]);
    for (let i = 0; i < count; i++) {
      this.confetti.push({
        x: STAGE_W / 2,
        y: 810,
        vx: rnd(-760, 760),
        vy: rnd(-1350, -300),
        rot: rnd(0, 360),
        vr: rnd(-500, 500),
        w: rnd(12, 24),
        h: rnd(8, 15),
        color: pick(palette),
        opacity: 1,
      });
    }
  }

  private pinSign(it: RenderItemState, side: 'L' | 'R') {
    const sc = (s: number) => {
      const x = it.x + Math.cos(it.a * D) * s * STICK_LEN * 0.52;
      const y = it.y + Math.sin(it.a * D) * s * STICK_LEN * 0.52;
      return y + (side === 'L' ? -x : x) * 0.5;
    };
    return sc(1) >= sc(-1) ? 1 : -1;
  }

  private async placeStick(key: Exclude<PieceKey, 'head'>, side: 'L' | 'R') {
    const it = this.items[key];
    const h = this.hands[side];
    const t = this.targets[key];
    const sign = this.pinSign(it, side);
    const pin = (x: number, y: number, a: number) => ({
      x: x + Math.cos(a * D) * sign * STICK_LEN * 0.52,
      y: y + Math.sin(a * D) * sign * STICK_LEN * 0.52,
    });
    const p0 = pin(it.x, it.y, it.a);
    if (h.o === 0) {
      h.x = p0.x + (side === 'L' ? -240 : 240);
      h.y = 2250;
      h.o = 1;
    }
    await this.tw(h, { x: p0.x, y: p0.y }, 500, easeO);
    studioAudio.tick();
    const s0 = { x: it.x, y: it.y, a: it.a };
    const aT = nearestAngle(it.a, t.a);
    await this.anim(900, (p) => {
      it.x = lerp(s0.x, t.x, p);
      it.y = lerp(s0.y, t.y, p);
      it.a = lerp(s0.a, aT, p);
      const q = pin(it.x, it.y, it.a);
      h.x = q.x;
      h.y = q.y;
    });
    studioAudio.tock();
    await this.tw(it, { s: 1.06 }, 70);
    await this.tw(it, { s: 1 }, 110);
    await this.tw(h, { x: h.x + (side === 'L' ? -60 : 60), y: h.y + 105 }, 220);
  }

  private async placeHead() {
    const it = this.items.head;
    const t = this.targets.head;
    const off = {
      L: { x: -HEAD_RADIUS - 66, y: 60 },
      R: { x: HEAD_RADIUS + 66, y: 60 },
    };
    (['L', 'R'] as const).forEach((s) => {
      const h = this.hands[s];
      if (h.o === 0) {
        h.x = it.x + off[s].x + (s === 'L' ? -240 : 240);
        h.y = 2250;
        h.o = 1;
      }
    });
    await Promise.all(
      (['L', 'R'] as const).map((s) =>
        this.tw(this.hands[s], { x: it.x + off[s].x, y: it.y + off[s].y }, 550, easeO)
      )
    );
    studioAudio.tick();
    const s0 = { x: it.x, y: it.y };
    const a0 = it.a;
    await this.anim(950, (p) => {
      it.x = lerp(s0.x, t.x, p);
      it.y = lerp(s0.y, t.y, p);
      it.a = lerp(a0, 0, p);
      this.hands.L.x = it.x + off.L.x;
      this.hands.L.y = it.y + off.L.y;
      this.hands.R.x = it.x + off.R.x;
      this.hands.R.y = it.y + off.R.y;
    });
    studioAudio.tock();
    await this.tw(it, { s: 1.06 }, 70);
    await this.tw(it, { s: 1 }, 110);
    await Promise.all(
      (['L', 'R'] as const).map((s) =>
        this.tw(
          this.hands[s],
          { x: this.hands[s].x + (s === 'L' ? -90 : 90), y: this.hands[s].y + 120 },
          260
        )
      )
    );
  }

  private async exitHands() {
    await Promise.all(
      (['L', 'R'] as const).map(async (s) => {
        const h = this.hands[s];
        if (h.o === 0) return;
        await this.tw(h, { x: h.x + (s === 'L' ? -165 : 165), y: 2250 }, 450, (t) => t * t);
        h.o = 0;
      })
    );
  }

  private async playRound(pose: PosePreset) {
    this.bannerText = null;
    await Promise.all([
      this.tw(this.card, { o: 0 }, 250),
      ...ALL_PIECE_KEYS.map((k) => this.tw(this.items[k], { o: 0 }, 250)),
      this.exitHands(),
    ]);

    const resolvedPose = pose.isRandom ? createRandomPose(pose.family) : pose;
    this.setPose(resolvedPose);

    this.card = { x: CARD_POS.x, y: CARD_POS.y, a: 0, s: 0.92, o: 0 };
    studioAudio.pop();
    await this.tw(this.card, { s: 1, o: 1 }, 380, easeO);

    const pos = this.scatter();
    ALL_PIECE_KEYS.forEach((k) => {
      this.items[k] = { x: pos[k].x, y: pos[k].y, a: pos[k].a, s: 0.5, o: 0 };
    });

    await Promise.all(
      ALL_PIECE_KEYS.map((k, i) =>
        this.wait(i * 90).then(() => {
          studioAudio.tick();
          return this.tw(this.items[k], { s: 1, o: 1 }, 200, easeO);
        })
      )
    );

    await this.wait(350);
    await this.placeHead();
    await this.placeStick('torso', 'L');
    await Promise.all([this.placeStick('green', 'L'), this.placeStick('red', 'R')]);
    await Promise.all([this.placeStick('blue', 'L'), this.placeStick('orange', 'R')]);
    await this.exitHands();

    studioAudio.cheer();
    this.spawnConfetti(48);
    await this.anim(700, (p) => {
      const s = 1 + 0.055 * Math.sin(Math.PI * p);
      ALL_PIECE_KEYS.forEach((k) => {
        this.items[k].s = s;
      });
    });
    await this.wait(850);
  }

  public async playSequenceQueue(
    sequences: SequenceItem[],
    startIdx = 0,
    options?: { recordOnce?: boolean }
  ) {
    const token = ++this.runToken;
    this.mode = 'watch';
    this.paused = false;
    this.selectedKey = null;
    this.bannerText = null;
    this.confetti = [];
    this.isRecordingRun = Boolean(options?.recordOnce);
    this.totalSequences = Math.max(1, sequences.length);
    this.cancelAll();

    if (sequences.length === 0) return;

    let idx = startIdx % sequences.length;
    try {
      while (token === this.runToken) {
        this.sequenceIndex = idx;
        this.onSequenceChange?.(idx);
        const item = sequences[idx];
        await this.playRound(item.pose);

        if (token !== this.runToken) break;
        if (options?.recordOnce && idx >= sequences.length - 1) {
          this.isRecordingRun = false;
          this.onRecordingSequenceComplete?.();
          break;
        }
        idx = (idx + 1) % sequences.length;
      }
    } catch (err) {
      if (err !== 'cancel') {
        console.error(err);
      }
    }
  }

  public startBuildMode(pose: PosePreset) {
    this.runToken++;
    this.cancelAll();
    this.mode = 'build';
    this.paused = false;
    this.isRecordingRun = false;
    this.solved = false;
    this.placed = {};
    this.selectedKey = null;
    this.bannerText = null;
    this.confetti = [];
    this.hideHands();

    const resolved = pose.isRandom ? createRandomPose(pose.family) : pose;
    this.setPose(resolved);
    this.card = { x: CARD_POS.x, y: CARD_POS.y, a: 0, s: 1, o: 1 };
    this.shuffleBuildItems(true);
    this.onBuildStateChange?.();
  }

  public shuffleBuildItems(fresh = false) {
    const pos = this.scatter();
    this.placed = {};
    this.solved = false;
    this.bannerText = null;
    this.selectedKey = null;

    ALL_PIECE_KEYS.forEach((k, i) => {
      const it = this.items[k];
      if (fresh) {
        this.items[k] = { x: pos[k].x, y: pos[k].y, a: pos[k].a, s: 0.6, o: 0 };
        this.wait(i * 60)
          .then(() => this.tw(this.items[k], { s: 1, o: 1 }, 220, easeO))
          .catch(() => {});
      } else {
        it.o = 1;
        this.tw(it, { x: pos[k].x, y: pos[k].y, a: pos[k].a }, 380).catch(() => {});
      }
    });
    this.onBuildStateChange?.();
  }

  public rotateSelected(deltaDeg: number) {
    if (this.mode !== 'build' || !this.selectedKey || this.selectedKey === 'head' || this.solved) {
      return;
    }
    const it = this.items[this.selectedKey];
    it.a = ((it.a + deltaDeg) % 360 + 360) % 360;
    this.placed[this.selectedKey] = false;
    this.trySnap(this.selectedKey, true);
    this.onBuildStateChange?.();
  }

  private trySnap(key: PieceKey, quiet = false) {
    const it = this.items[key];
    const t = this.targets[key];
    const ok =
      Math.hypot(it.x - t.x, it.y - t.y) < 69 &&
      (key === 'head' || angDiff180(it.a, t.a) < 16);
    if (!ok) return;

    this.placed[key] = true;
    this.tw(it, { x: t.x, y: t.y, a: key === 'head' ? 0 : nearestAngle(it.a, t.a) }, 140, easeO).catch(
      () => {}
    );
    if (!quiet) studioAudio.tock();
    if (ALL_PIECE_KEYS.every((j) => this.placed[j])) {
      this.solved = true;
      this.selectedKey = null;
      this.buildCount++;
      this.bannerText = 'Boneco completo!';
      studioAudio.win();
      this.spawnConfetti(90);
    }
    this.onBuildStateChange?.();
  }

  public handlePointerDown(x: number, y: number): boolean {
    if (this.mode !== 'build' || this.solved) return false;

    // Check rotation handle first
    if (this.selectedKey && this.selectedKey !== 'head') {
      const selIt = this.items[this.selectedKey];
      const rad = selIt.a * D;
      const hx = selIt.x + Math.cos(rad) * (STICK_LEN / 2 + 60);
      const hy = selIt.y + Math.sin(rad) * (STICK_LEN / 2 + 60);
      if (Math.hypot(x - hx, y - hy) <= 46) {
        this.dragState = { type: 'rot', key: this.selectedKey, dx: 0, dy: 0 };
        return true;
      }
    }

    // Hit test items from top to bottom
    const order: PieceKey[] = ['head', 'orange', 'blue', 'red', 'green', 'torso'];
    const ordered = this.selectedKey
      ? [this.selectedKey, ...order.filter((k) => k !== this.selectedKey)]
      : order;

    for (const key of ordered) {
      const it = this.items[key];
      if (it.o <= 0.1) continue;
      if (key === 'head') {
        if (Math.hypot(x - it.x, y - it.y) <= HEAD_RADIUS + 18) {
          this.selectedKey = key;
          this.placed[key] = false;
          this.dragState = { type: 'move', key, dx: x - it.x, dy: y - it.y };
          studioAudio.tick();
          this.onBuildStateChange?.();
          return true;
        }
      } else {
        const dx = x - it.x;
        const dy = y - it.y;
        const rad = -it.a * D;
        const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
        const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
        if (Math.abs(lx) <= STICK_LEN / 2 + 24 && Math.abs(ly) <= 48) {
          this.selectedKey = key;
          this.placed[key] = false;
          this.dragState = { type: 'move', key, dx: x - it.x, dy: y - it.y };
          studioAudio.tick();
          this.onBuildStateChange?.();
          return true;
        }
      }
    }

    this.selectedKey = null;
    this.onBuildStateChange?.();
    return false;
  }

  public handlePointerMove(x: number, y: number) {
    if (!this.dragState) return;
    const it = this.items[this.dragState.key];
    if (this.dragState.type === 'move') {
      it.x = Math.max(45, Math.min(STAGE_W - 45, x - this.dragState.dx));
      it.y = Math.max(45, Math.min(STAGE_H - 45, y - this.dragState.dy));
    } else {
      it.a = Math.round(Math.atan2(y - it.y, x - it.x) / D / 5) * 5;
    }
  }

  public handlePointerUp() {
    if (!this.dragState) return;
    const key = this.dragState.key;
    this.dragState = null;
    this.trySnap(key);
  }

  public getRenderState(): SceneRenderState {
    const showProgress = this.mode === 'watch' && this.settings.showProgressBadge;
    return {
      backgroundId: this.settings.backgroundId,
      pose: this.curPose,
      card: this.card,
      items: this.items,
      hands: this.hands,
      placed: this.placed,
      showGhosts: this.mode === 'build' && this.hint && !this.solved,
      selectedKey: this.selectedKey,
      buildMode: this.mode === 'build',
      solved: this.solved,
      bannerText: this.bannerText,
      confetti: this.confetti,
      channelName: this.settings.channelName,
      hookText:
        this.mode === 'watch'
          ? resolveHookText(
              this.settings.hookStyle,
              this.settings.customHookText,
              this.sequenceIndex,
              this.totalSequences,
              this.curPose.name
            )
          : null,
      sequenceProgressText: showProgress
        ? `Sequência ${this.sequenceIndex + 1} de ${this.totalSequences}`
        : null,
      sequenceProgressRatio: showProgress
        ? (this.sequenceIndex + 1) / Math.max(1, this.totalSequences)
        : 0,
    };
  }
}
