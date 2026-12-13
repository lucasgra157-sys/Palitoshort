import React from 'react';
import { Eye, RotateCcw, RotateCw, Shuffle, Sparkles } from 'lucide-react';

interface BuildPanelProps {
  canRotate: boolean;
  hintActive: boolean;
  solved: boolean;
  buildCount: number;
  onRotate: (deg: number) => void;
  onToggleHint: () => void;
  onShuffle: () => void;
  onNewChallenge: () => void;
}

export const BuildPanel: React.FC<BuildPanelProps> = ({
  canRotate,
  hintActive,
  solved,
  buildCount,
  onRotate,
  onToggleHint,
  onShuffle,
  onNewChallenge,
}) => {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-base font-bold text-zinc-900">Montagem Interativa</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Arraste o rosto e as peças no palco 1080×1920 até encaixarem na pose do cartão.
          Gire com a alça circular, roda do mouse ou teclas Q e E.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={!canRotate}
          onClick={() => onRotate(-15)}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Girar -15°</span>
        </button>
        <button
          type="button"
          disabled={!canRotate}
          onClick={() => onRotate(15)}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 whitespace-nowrap"
        >
          <RotateCw className="h-4 w-4" />
          <span>Girar +15°</span>
        </button>

        <button
          type="button"
          onClick={onToggleHint}
          className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold whitespace-nowrap ${
            hintActive
              ? 'border-blue-600 bg-blue-50 text-blue-800'
              : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50'
          }`}
        >
          <Eye className="h-4 w-4" />
          <span>{hintActive ? 'Ocultar Dica' : 'Mostrar Dica'}</span>
        </button>

        <button
          type="button"
          onClick={onShuffle}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 whitespace-nowrap"
        >
          <Shuffle className="h-4 w-4" />
          <span>Embaralhar</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onNewChallenge}
        className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition-colors whitespace-nowrap ${
          solved ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'
        }`}
      >
        <Sparkles className="h-4 w-4" />
        <span>Novo Desafio Aleatório</span>
      </button>

      <div className="flex items-center justify-between border-t border-zinc-200 pt-4 text-sm">
        <span className="text-zinc-600">Modelos montados manualmente</span>
        <span className="font-mono-tabular font-bold text-zinc-900">{buildCount}</span>
      </div>
    </div>
  );
};
