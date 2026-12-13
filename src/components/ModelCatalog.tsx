import React, { useState } from 'react';
import { Plus, Shuffle } from 'lucide-react';
import {
  createRandomPose,
  FAMILY_LABELS,
  PRESET_POSES,
} from '../data/models';
import type { ModelFamily, PosePreset } from '../types/studio';
import { PoseThumbnail } from './PoseThumbnail';

interface ModelCatalogProps {
  activePoseId: string;
  canAddMore: boolean;
  onPreviewPose: (pose: PosePreset) => void;
  onAddPoseToSequence: (pose: PosePreset) => void;
}

const FAMILY_FILTERS: { id: 'all' | ModelFamily; label: string }[] = [
  { id: 'all', label: `Todos (${PRESET_POSES.length})` },
  { id: 'stick', label: 'Palitos (24)' },
  { id: 'robot', label: 'Robôs' },
  { id: 'rocket', label: 'Foguetes' },
  { id: 'dino', label: 'Dinos & Bichos' },
];

export const ModelCatalog: React.FC<ModelCatalogProps> = ({
  activePoseId,
  canAddMore,
  onPreviewPose,
  onAddPoseToSequence,
}) => {
  const [filter, setFilter] = useState<'all' | ModelFamily>('all');

  const visiblePoses =
    filter === 'all' ? PRESET_POSES : PRESET_POSES.filter((p) => p.family === filter);

  const handleRandom = () => {
    const fam = filter === 'all' ? undefined : filter;
    const pose = createRandomPose(fam);
    onPreviewPose(pose);
  };

  const handleAddRandom = () => {
    const fam = filter === 'all' ? undefined : filter;
    const pose = createRandomPose(fam);
    onAddPoseToSequence(pose);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-zinc-900">Catálogo de Modelos</h2>
          <span className="text-xs text-zinc-500 tabular-nums">
            {visiblePoses.length} modelos prontos
          </span>
        </div>
        <p className="text-sm text-zinc-600">
          Clique no cartão para visualizar no palco ou adicione à fila de gravação.
        </p>
      </div>

      <div className="flex flex-wrap gap-1 rounded-lg bg-zinc-100 p-1">
        {FAMILY_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter === f.id
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {visiblePoses.map((pose) => {
          const isSelected = pose.id === activePoseId;
          return (
            <div
              key={pose.id}
              className={`flex flex-col rounded-xl border bg-white p-2.5 transition-colors ${
                isSelected ? 'border-blue-600 ring-1 ring-blue-600' : 'border-zinc-200 hover:border-zinc-300'
              }`}
            >
              <button
                type="button"
                onClick={() => onPreviewPose(pose)}
                className="group flex flex-col items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-blue-600 rounded-lg"
              >
                <PoseThumbnail pose={pose} className="w-full aspect-[3/4]" />
                <div className="w-full px-0.5">
                  <div className="truncate text-xs font-bold text-zinc-900">{pose.name}</div>
                  <div className="truncate text-[11px] text-zinc-500">
                    {FAMILY_LABELS[pose.family]}
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={!canAddMore}
                onClick={() => onAddPoseToSequence(pose)}
                className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 disabled:opacity-40 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Na Sequência</span>
              </button>
            </div>
          );
        })}

        <div className="flex flex-col justify-between rounded-xl border border-dashed border-zinc-300 bg-zinc-50/70 p-2.5">
          <button
            type="button"
            onClick={handleRandom}
            className="flex flex-1 flex-col items-center justify-center gap-2 py-4 text-center hover:text-blue-700"
          >
            <Shuffle className="h-7 w-7 text-blue-600" />
            <div>
              <div className="text-xs font-bold text-zinc-900">Aleatório</div>
              <div className="text-[11px] text-zinc-500">Gera pose surpresa</div>
            </div>
          </button>
          <button
            type="button"
            disabled={!canAddMore}
            onClick={handleAddRandom}
            className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 disabled:opacity-40 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Surpresa na Fila</span>
          </button>
        </div>
      </div>
    </div>
  );
};
