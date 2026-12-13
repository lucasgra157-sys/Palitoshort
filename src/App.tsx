import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Film, Square, Video, X } from 'lucide-react';
import { BuildPanel } from './components/BuildPanel';
import { ModelCatalog } from './components/ModelCatalog';
import { SeoPanel } from './components/SeoPanel';
import { SequencePanel } from './components/SequencePanel';
import { StageCanvas } from './components/StageCanvas';
import {
  createRandomPose,
  formatTimeMMSS,
  MAX_VIDEO_SECONDS,
  pickNonRepeatingPoses,
  PRESET_POSES,
} from './data/models';
import { studioAudio } from './engine/audio';
import { StudioController } from './engine/controller';
import { calculatePlaylistStats, generateKidsSeoReport } from './engine/seo';
import type {
  PosePreset,
  SequenceItem,
  StudioSettings,
} from './types/studio';

type WorkspaceTab = 'sequences' | 'models' | 'build' | 'seo';

const DEFAULT_SETTINGS: StudioSettings = {
  channelName: '',
  backgroundId: 'stone',
  speed: 1.6,
  stopMotion: false,
  soundEnabled: true,
  confettiEnabled: true,
  showProgressBadge: true,
  hookStyle: 'guess',
  customHookText: '',
};

const INITIAL_SEQUENCES: SequenceItem[] = [
  { uid: 'seq-1', pose: PRESET_POSES[0] }, // Estiloso
  { uid: 'seq-2', pose: PRESET_POSES[14] }, // Chute Ninja
  { uid: 'seq-3', pose: PRESET_POSES[17] }, // Unicórnio Mágico
  { uid: 'seq-4', pose: PRESET_POSES[15] }, // Astronauta
  { uid: 'seq-5', pose: PRESET_POSES[19] }, // Bailarina
];

function loadSavedChannel(): string {
  try {
    return localStorage.getItem('palito-canal') ?? '';
  } catch {
    return '';
  }
}

interface RecordedVideo {
  url: string;
  mimeType: string;
  ext: string;
  sizeMB: string;
  durationSec: number;
  sequenceCount: number;
}

export function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('sequences');
  const [settings, setSettings] = useState<StudioSettings>(() => ({
    ...DEFAULT_SETTINGS,
    channelName: loadSavedChannel(),
  }));
  const [sequences, setSequences] = useState<SequenceItem[]>(INITIAL_SEQUENCES);
  const [activeSeqIndex, setActiveSeqIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Build state mirror for UI reactivity
  const [, setBuildTick] = useState(0);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedVideo, setRecordedVideo] = useState<RecordedVideo | null>(null);
  const [recordError, setRecordError] = useState<string | null>(null);

  // SEO state
  const [selectedTitleIndex, setSelectedTitleIndex] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordStartTimeRef = useRef<number>(0);
  const recordTimerRef = useRef<number | null>(null);
  const stopRecordingRef = useRef<() => void>(() => {});

  const controller = useMemo(
    () =>
      new StudioController(settings, {
        onSequenceChange: (idx) => setActiveSeqIndex(idx),
        onBuildStateChange: () => setBuildTick((v) => v + 1),
        onRecordingSequenceComplete: () => {
          stopRecordingRef.current();
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Sync settings to controller & localStorage
  useEffect(() => {
    controller.updateSettings(settings);
    try {
      localStorage.setItem('palito-canal', settings.channelName);
    } catch {
      // ignore
    }
  }, [controller, settings]);

  // Start initial show on mount
  useEffect(() => {
    void controller.playSequenceQueue(sequences, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopRecording = useCallback(() => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    const mr = mediaRecorderRef.current;
    if (mr && mr.state !== 'inactive') {
      mr.stop();
    }
    setIsRecording(false);
  }, []);

  useEffect(() => {
    stopRecordingRef.current = stopRecording;
  }, [stopRecording]);

  const startRecording = useCallback(() => {
    setRecordError(null);
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') {
      setRecordError('Seu navegador não suporta gravação direta de vídeo via MediaRecorder.');
      return;
    }

    // Revoke previous recording blob
    if (recordedVideo) {
      URL.revokeObjectURL(recordedVideo.url);
      setRecordedVideo(null);
    }

    // Ensure Watch mode
    if (controller.mode !== 'watch') {
      setActiveTab('sequences');
    }

    try {
      const fps = settings.stopMotion ? 12 : 30;
      const videoStream = canvas.captureStream(fps);
      const audioStream = studioAudio.getRecordingAudioStream();
      const tracks = [
        ...videoStream.getVideoTracks(),
        ...(audioStream ? audioStream.getAudioTracks() : []),
      ];
      const combinedStream = new MediaStream(tracks);

      const candidates = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const mimeType = candidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';

      const recorder = new MediaRecorder(
        combinedStream,
        mimeType
          ? { mimeType, videoBitsPerSecond: 6_500_000 }
          : { videoBitsPerSecond: 6_500_000 }
      );

      recordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const elapsed = Math.min(
          MAX_VIDEO_SECONDS,
          Math.max(1, Math.round((performance.now() - recordStartTimeRef.current) / 1000))
        );
        const blob = new Blob(recordedChunksRef.current, {
          type: mimeType || 'video/webm',
        });
        const url = URL.createObjectURL(blob);
        setRecordedVideo({
          url,
          mimeType: mimeType || 'video/webm',
          ext,
          sizeMB: (blob.size / (1024 * 1024)).toFixed(1),
          durationSec: elapsed,
          sequenceCount: sequences.length,
        });
        // Resume normal preview loop
        void controller.playSequenceQueue(sequences, 0);
      };

      mediaRecorderRef.current = recorder;
      recordStartTimeRef.current = performance.now();
      setRecordingSeconds(0);
      setIsRecording(true);
      setPaused(false);

      recorder.start(500);
      void controller.playSequenceQueue(sequences, 0, { recordOnce: true });

      recordTimerRef.current = window.setInterval(() => {
        const sec = (performance.now() - recordStartTimeRef.current) / 1000;
        setRecordingSeconds(sec);
        if (sec >= MAX_VIDEO_SECONDS) {
          stopRecording();
        }
      }, 200);
    } catch (err) {
      console.error(err);
      setRecordError('Não foi possível iniciar a gravação 1080×1920 neste navegador.');
      setIsRecording(false);
    }
  }, [controller, recordedVideo, sequences, settings.stopMotion, stopRecording]);

  const handleTabSwitch = (tab: WorkspaceTab) => {
    if (isRecording) return;
    setActiveTab(tab);
    if (tab === 'build') {
      controller.startBuildMode(controller.curPose);
    } else if (controller.mode === 'build') {
      void controller.playSequenceQueue(sequences, activeSeqIndex);
    }
  };

  // Sequence Management
  const stats = calculatePlaylistStats(sequences, settings.speed);

  const handleSetSequenceCount = (targetCount: number) => {
    const clamped = Math.max(1, Math.min(stats.maxSequencesPossible, targetCount));
    let next: SequenceItem[];
    if (clamped < sequences.length) {
      next = sequences.slice(0, clamped);
    } else {
      next = [...sequences];
      const needed = clamped - next.length;
      const existingIds = next.map((s) => s.pose.id);
      const freshPoses = pickNonRepeatingPoses(needed, existingIds);
      freshPoses.forEach((pose, idx) => {
        next.push({
          uid: `seq-${Date.now()}-${next.length + idx}-${Math.random().toString(36).slice(2, 6)}`,
          pose,
        });
      });
    }
    setSequences(next);
    const nextIdx = Math.min(activeSeqIndex, next.length - 1);
    setActiveSeqIndex(nextIdx);
    if (controller.mode === 'watch') {
      void controller.playSequenceQueue(next, nextIdx);
    }
  };

  const handleAddPoseToSequence = (pose: PosePreset) => {
    if (sequences.length >= stats.maxSequencesPossible) return;
    const next = [
      ...sequences,
      {
        uid: `seq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        pose,
      },
    ];
    setSequences(next);
  };

  const handlePreviewPose = (pose: PosePreset) => {
    if (isRecording) return;
    if (activeTab === 'build' || controller.mode === 'build') {
      controller.startBuildMode(pose);
    } else {
      const tempQueue: SequenceItem[] = [
        { uid: `preview-${pose.id}`, pose },
        ...sequences.filter((s) => s.pose.id !== pose.id),
      ];
      void controller.playSequenceQueue(tempQueue, 0);
    }
  };

  const handleMoveSequence = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sequences.length) return;
    const next = [...sequences];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSequences(next);
  };

  const handleDuplicateSequence = (idx: number) => {
    if (sequences.length >= stats.maxSequencesPossible) return;
    const copy: SequenceItem = {
      uid: `seq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pose: sequences[idx].pose,
    };
    const next = [...sequences];
    next.splice(idx + 1, 0, copy);
    setSequences(next);
  };

  const handleRemoveSequence = (idx: number) => {
    if (sequences.length <= 1) return;
    const next = sequences.filter((_, i) => i !== idx);
    setSequences(next);
    const nextIdx = Math.min(activeSeqIndex, next.length - 1);
    setActiveSeqIndex(nextIdx);
    if (controller.mode === 'watch') {
      void controller.playSequenceQueue(next, nextIdx);
    }
  };

  const handleSelectSequence = (idx: number) => {
    if (isRecording) return;
    setActiveSeqIndex(idx);
    setPaused(false);
    void controller.playSequenceQueue(sequences, idx);
  };

  const handleTogglePause = () => {
    const next = !paused;
    controller.paused = next;
    setPaused(next);
  };

  const handleNextSequence = () => {
    if (isRecording) return;
    const nextIdx = (activeSeqIndex + 1) % sequences.length;
    setActiveSeqIndex(nextIdx);
    setPaused(false);
    void controller.playSequenceQueue(sequences, nextIdx);
  };

  const handleRestartShow = () => {
    if (isRecording) return;
    setActiveSeqIndex(0);
    setPaused(false);
    void controller.playSequenceQueue(sequences, 0);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (controller.mode === 'build') {
        if (k === 'q') controller.rotateSelected(-15);
        if (k === 'e') controller.rotateSelected(15);
        if (k === 'n') controller.startBuildMode(createRandomPose());
      } else {
        if (k === ' ') {
          e.preventDefault();
          handleTogglePause();
        }
        if (k === 'n' && !isRecording) {
          handleNextSequence();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // SEO auto-generation & auto-optimization
  const seoReport = useMemo(
    () => generateKidsSeoReport(sequences, settings, selectedTitleIndex),
    [sequences, settings, selectedTitleIndex]
  );

  const handleAutoOptimizeSeo = () => {
    const optimizedSettings: StudioSettings = {
      ...settings,
      speed: settings.speed < 1.4 || settings.speed > 2.0 ? 1.6 : settings.speed,
      soundEnabled: true,
      confettiEnabled: true,
      showProgressBadge: true,
      hookStyle: settings.hookStyle === 'none' ? 'guess' : settings.hookStyle,
    };
    setSettings(optimizedSettings);

    // Ensure at least 4 varied sequences if currently very short
    if (sequences.length < 4) {
      const target = Math.min(6, calculatePlaylistStats(sequences, optimizedSettings.speed).maxSequencesPossible);
      handleSetSequenceCount(target);
    }
  };

  const handleApplyHookText = (hook: string) => {
    setSettings((prev) => ({
      ...prev,
      hookStyle: 'custom',
      customHookText: hook.slice(0, 46),
    }));
  };

  return (
    <div className="min-h-screen bg-[#F6F6F7] text-[#18181B]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single-line Brand Wordmark */}
          <span className="text-base font-extrabold tracking-tight text-zinc-900 whitespace-nowrap shrink-0">
            Fábrica Kids Studio
          </span>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            aria-label="Áreas do estúdio"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            <button
              type="button"
              onClick={() => handleTabSwitch('sequences')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                activeTab === 'sequences'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Sequências
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('models')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                activeTab === 'models'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Modelos
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('build')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                activeTab === 'build'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Montar
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('seo')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                activeTab === 'seo'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              SEO Kids
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="flex items-center shrink-0">
            {isRecording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 whitespace-nowrap shrink-0"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Parar Gravação</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                <Video className="h-4 w-4" />
                <span>Gravar 1080×1920</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="flex md:hidden border-t border-zinc-100 px-4 py-1.5 justify-around text-xs font-semibold">
          {(
            [
              ['sequences', 'Sequências'],
              ['models', 'Modelos'],
              ['build', 'Montar'],
              ['seo', 'SEO Kids'],
            ] as [WorkspaceTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleTabSwitch(id)}
              className={`px-2 py-1.5 whitespace-nowrap ${
                activeTab === id ? 'text-blue-600 font-bold' : 'text-zinc-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6">
        {recordError && (
          <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <span>{recordError}</span>
            <button
              type="button"
              onClick={() => setRecordError(null)}
              className="rounded p-1 hover:bg-red-100"
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {recordedVideo && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4">
            <div className="flex items-center gap-3">
              <Film className="h-5 w-5 text-emerald-700 shrink-0" />
              <div>
                <div className="text-sm font-bold text-emerald-950">
                  Vídeo 1080×1920 pronto para publicar
                </div>
                <div className="text-xs text-emerald-800 font-mono-tabular">
                  {formatTimeMMSS(recordedVideo.durationSec)} · {recordedVideo.sequenceCount}{' '}
                  sequências · {recordedVideo.sizeMB} MB ({recordedVideo.ext.toUpperCase()})
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href={recordedVideo.url}
                download={`shorts-kids-1080x1920.${recordedVideo.ext}`}
                className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                <span>Baixar Vídeo</span>
              </a>
              <button
                type="button"
                onClick={() => setActiveTab('seo')}
                className="rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 whitespace-nowrap"
              >
                Copiar SEO Kids
              </button>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(recordedVideo.url);
                  setRecordedVideo(null);
                }}
                aria-label="Dispensar"
                className="rounded-lg p-1.5 text-emerald-800 hover:bg-emerald-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main 2-Column Studio Workspace */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
          {/* Left Anchor: Native 1080x1920 Video Stage */}
          <div className="lg:sticky lg:top-20 flex flex-col items-center">
            <StageCanvas
              controller={controller}
              canvasRef={canvasRef}
              mode={controller.mode}
              stopMotion={settings.stopMotion}
              isRecording={isRecording}
              recordingSeconds={recordingSeconds}
              maxSeconds={MAX_VIDEO_SECONDS}
            />
          </div>

          {/* Right Workspace Panel */}
          <section className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 sm:p-6">
            {activeTab === 'sequences' && (
              <SequencePanel
                sequences={sequences}
                activeSequenceIndex={activeSeqIndex}
                settings={settings}
                paused={paused}
                isRecording={isRecording}
                onUpdateSettings={setSettings}
                onTogglePause={handleTogglePause}
                onNextSequence={handleNextSequence}
                onRestartShow={handleRestartShow}
                onSelectSequence={handleSelectSequence}
                onSetSequenceCount={handleSetSequenceCount}
                onMoveSequence={handleMoveSequence}
                onDuplicateSequence={handleDuplicateSequence}
                onRemoveSequence={handleRemoveSequence}
              />
            )}

            {activeTab === 'models' && (
              <ModelCatalog
                activePoseId={controller.curPose.id}
                canAddMore={!isRecording && sequences.length < stats.maxSequencesPossible}
                onPreviewPose={handlePreviewPose}
                onAddPoseToSequence={handleAddPoseToSequence}
              />
            )}

            {activeTab === 'build' && (
              <BuildPanel
                canRotate={
                  Boolean(controller.selectedKey) &&
                  controller.selectedKey !== 'head' &&
                  !controller.solved
                }
                hintActive={controller.hint}
                solved={controller.solved}
                buildCount={controller.buildCount}
                onRotate={(deg) => controller.rotateSelected(deg)}
                onToggleHint={() => {
                  controller.hint = !controller.hint;
                  setBuildTick((v) => v + 1);
                }}
                onShuffle={() => controller.shuffleBuildItems(false)}
                onNewChallenge={() => controller.startBuildMode(createRandomPose())}
              />
            )}

            {activeTab === 'seo' && (
              <SeoPanel
                report={seoReport}
                selectedTitleIndex={selectedTitleIndex}
                onSelectTitleIndex={setSelectedTitleIndex}
                onAutoOptimize={handleAutoOptimizeSeo}
                onApplyHookText={handleApplyHookText}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
