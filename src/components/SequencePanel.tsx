import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Trash2,
} from 'lucide-react';
import {
  BACKGROUND_PRESETS,
  FAMILY_LABELS,
  formatTimeMMSS,
  MAX_VIDEO_SECONDS,
} from '../data/models';
import { calculatePlaylistStats } from '../engine/seo';
import type {
  HookStyle,
  SequenceItem,
  StudioSettings,
} from '../types/studio';
import { PoseThumbnail } from './PoseThumbnail';

interface SequencePanelProps {
  sequences: SequenceItem[];
  activeSequenceIndex: number;
  settings: StudioSettings;
  paused: boolean;
  isRecording: boolean;
  onUpdateSettings: (next: StudioSettings) => void;
  onTogglePause: () => void;
  onNextSequence: () => void;
  onRestartShow: () => void;
  onSelectSequence: (idx: number) => void;
  onSetSequenceCount: (targetCount: number) => void;
  onMoveSequence: (idx: number, dir: -1 | 1) => void;
  onDuplicateSequence: (idx: number) => void;
  onRemoveSequence: (idx: number) => void;
}

const HOOK_OPTIONS: { id: HookStyle; label: string }[] = [
  { id: 'none', label: 'Sem banner superior' },
  { id: 'guess', label: 'Qual personagem vai formar?' },
  { id: 'challenge', label: 'Desafio X/Y + Nome do modelo' },
  { id: 'countdown', label: 'Consegue montar antes de acabar?' },
  { id: 'custom', label: 'Texto personalizado' },
];

export const SequencePanel: React.FC<SequencePanelProps> = ({
  sequences,
  activeSequenceIndex,
  settings,
  paused,
  isRecording,
  onUpdateSettings,
  onTogglePause,
  onNextSequence,
  onRestartShow,
  onSelectSequence,
  onSetSequenceCount,
  onMoveSequence,
  onDuplicateSequence,
  onRemoveSequence,
}) => {
  const stats = calculatePlaylistStats(sequences, settings.speed);
  const [desiredCount, setDesiredCount] = useState<number>(sequences.length);
  const pctUsed = Math.min(100, (stats.totalSeconds / MAX_VIDEO_SECONDS) * 100);

  const handleApplyX = (count: number) => {
    const clamped = Math.max(1, Math.min(stats.maxSequencesPossible, count));
    setDesiredCount(clamped);
    onSetSequenceCount(clamped);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Duration & X Sequences Budget */}
      <section className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-zinc-900">Sequências do Vídeo</h2>
            <p className="text-xs text-zinc-500">
              Limite máximo de 2 minutos e 50 segundos (170s)
            </p>
          </div>
          <div className="text-right font-mono-tabular">
            <span
              className={`text-sm font-bold ${
                stats.isOverLimit ? 'text-red-600' : 'text-zinc-900'
              }`}
            >
              {stats.formattedDuration}
            </span>
            <span className="text-xs text-zinc-500"> / {stats.formattedLimit}</span>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
          <div
            className={`h-full transition-all duration-200 ${
              stats.isOverLimit ? 'bg-red-600' : 'bg-blue-600'
            }`}
            style={{ width: `${pctUsed}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
          <span className="tabular-nums">
            {sequences.length} sequência{sequences.length !== 1 ? 's' : ''} ativa
            {sequences.length !== 1 ? 's' : ''} · ~{stats.secPerItem}s cada
          </span>
          <span className="tabular-nums text-zinc-500">
            Máx possível nesta velocidade: {stats.maxSequencesPossible}
          </span>
        </div>

        {/* X Sequences Generator */}
        <div className="mt-1 flex flex-col gap-2 border-t border-zinc-100 pt-3">
          <label className="text-xs font-semibold text-zinc-700">
            Definir X sequências (1 até {stats.maxSequencesPossible} para caber em 2m50s)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={stats.maxSequencesPossible}
              value={Math.min(desiredCount, stats.maxSequencesPossible)}
              disabled={isRecording}
              onChange={(e) => setDesiredCount(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-sm font-semibold text-zinc-900 font-mono-tabular focus:border-blue-600 focus:outline-none"
            />
            <button
              type="button"
              disabled={isRecording}
              onClick={() => handleApplyX(desiredCount)}
              className="flex-1 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
            >
              Gerar {Math.min(desiredCount, stats.maxSequencesPossible)} Sequências
            </button>
            <button
              type="button"
              disabled={isRecording}
              onClick={() => handleApplyX(stats.maxSequencesPossible)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 whitespace-nowrap"
            >
              Completar 2m50s
            </button>
          </div>
        </div>
      </section>

      {/* Playback Transport */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePause}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 whitespace-nowrap"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{paused ? 'Continuar' : 'Pausar'}</span>
        </button>
        <button
          type="button"
          disabled={isRecording}
          onClick={onNextSequence}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 disabled:opacity-40 whitespace-nowrap"
        >
          <SkipForward className="h-3.5 w-3.5" />
          <span>Próxima</span>
        </button>
        <button
          type="button"
          disabled={isRecording}
          onClick={onRestartShow}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 disabled:opacity-40 whitespace-nowrap"
          title="Reiniciar do início"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Início</span>
        </button>
      </div>

      {/* Sequence Timeline List */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-900">Roteiro da Gravação</h3>
          <span className="text-xs text-zinc-500">
            Livre: {formatTimeMMSS(stats.remainingSeconds)}
          </span>
        </div>

        <div className="flex max-h-64 flex-col gap-1.5 overflow-y-auto pr-1">
          {sequences.map((seq, idx) => {
            const isCurrent = idx === activeSequenceIndex;
            return (
              <div
                key={seq.uid}
                className={`flex items-center gap-2.5 rounded-xl border p-2 transition-colors ${
                  isCurrent
                    ? 'border-blue-600 bg-blue-50/60'
                    : 'border-zinc-200 bg-white hover:border-zinc-300'
                }`}
              >
                <span className="w-6 text-center text-xs font-bold text-zinc-500 font-mono-tabular">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => onSelectSequence(idx)}
                  className="flex flex-1 items-center gap-2.5 text-left min-w-0"
                >
                  <PoseThumbnail pose={seq.pose} className="h-11 w-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-zinc-900">
                      {seq.pose.name}
                    </div>
                    <div className="truncate text-[11px] text-zinc-500">
                      {FAMILY_LABELS[seq.pose.family]} · ~{stats.secPerItem}s
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={isRecording || idx === 0}
                    onClick={() => onMoveSequence(idx, -1)}
                    aria-label="Mover para cima"
                    className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isRecording || idx === sequences.length - 1}
                    onClick={() => onMoveSequence(idx, 1)}
                    aria-label="Mover para baixo"
                    className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={
                      isRecording || sequences.length >= stats.maxSequencesPossible
                    }
                    onClick={() => onDuplicateSequence(idx)}
                    aria-label="Duplicar sequência"
                    className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isRecording || sequences.length <= 1}
                    onClick={() => onRemoveSequence(idx)}
                    aria-label="Remover sequência"
                    className="rounded-md p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {sequences.length < stats.maxSequencesPossible && (
          <button
            type="button"
            disabled={isRecording}
            onClick={() => onSetSequenceCount(sequences.length + 1)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-white py-2 text-xs font-semibold text-zinc-700 hover:border-blue-400 hover:text-blue-700 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Adicionar +1 sequência aleatória</span>
          </button>
        )}
      </section>

      {/* Studio Visual & Audio Controls */}
      <section className="flex flex-col gap-4 border-t border-zinc-200 pt-5">
        <h3 className="text-sm font-bold text-zinc-900">Configurações do Vídeo 1080×1920</h3>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="channelName" className="text-xs font-semibold text-zinc-700">
            Marca d&apos;água do canal
          </label>
          <input
            id="channelName"
            type="text"
            maxLength={30}
            value={settings.channelName}
            onChange={(e) =>
              onUpdateSettings({ ...settings, channelName: e.target.value })
            }
            placeholder="Ex.: Mundo Kids Criativo"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-700">
            <span>Velocidade da montagem</span>
            <span className="font-mono-tabular text-zinc-900">
              {settings.speed.toFixed(1)}×
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={3.0}
            step={0.1}
            disabled={isRecording}
            value={settings.speed}
            onChange={(e) =>
              onUpdateSettings({ ...settings, speed: Number(e.target.value) })
            }
            className="w-full accent-blue-600"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-zinc-700">Cenário da mesa</span>
          <div className="grid grid-cols-3 gap-1.5">
            {BACKGROUND_PRESETS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, backgroundId: bg.id })}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                  settings.backgroundId === bg.id
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: bg.baseColor }}
                />
                <span className="truncate">{bg.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="hookStyle" className="text-xs font-semibold text-zinc-700">
            Gancho visual no topo (0–3s retenção)
          </label>
          <select
            id="hookStyle"
            value={settings.hookStyle}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                hookStyle: e.target.value as HookStyle,
              })
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
          >
            {HOOK_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          {settings.hookStyle === 'custom' && (
            <input
              type="text"
              maxLength={46}
              value={settings.customHookText}
              onChange={(e) =>
                onUpdateSettings({ ...settings, customHookText: e.target.value })
              }
              placeholder="Ex.: QUAL COR VOCÊ MAIS GOSTA?"
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs font-medium text-zinc-700">
          <label className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.stopMotion}
              onChange={(e) =>
                onUpdateSettings({ ...settings, stopMotion: e.target.checked })
              }
              className="accent-blue-600"
            />
            <span>Stop-motion (12 fps)</span>
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) =>
                onUpdateSettings({ ...settings, soundEnabled: e.target.checked })
              }
              className="accent-blue-600"
            />
            <span>Efeitos sonoros</span>
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.confettiEnabled}
              onChange={(e) =>
                onUpdateSettings({ ...settings, confettiEnabled: e.target.checked })
              }
              className="accent-blue-600"
            />
            <span>Confetes finais</span>
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showProgressBadge}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  showProgressBadge: e.target.checked,
                })
              }
              className="accent-blue-600"
            />
            <span>Barra Sequência X/Y</span>
          </label>
        </div>
      </section>
    </div>
  );
};
