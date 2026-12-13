import React, { useState } from 'react';
import { Check, Copy, Download, Wand2 } from 'lucide-react';
import type { SeoReport } from '../types/studio';

interface SeoPanelProps {
  report: SeoReport;
  selectedTitleIndex: number;
  onSelectTitleIndex: (idx: number) => void;
  onAutoOptimize: () => void;
  onApplyHookText: (hook: string) => void;
}

export const SeoPanel: React.FC<SeoPanelProps> = ({
  report,
  selectedTitleIndex,
  onSelectTitleIndex,
  onAutoOptimize,
  onApplyHookText,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeTitle = report.titles[selectedTitleIndex] ?? report.titles[0];

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadSeoPack = () => {
    const content = [
      `TÍTULO RECOMENDADO (${activeTitle.angle}):`,
      activeTitle.title,
      '',
      'GANCHO VISUAL (0–3 SEGUNDOS):',
      report.hookText,
      '',
      'DESCRIÇÃO OTIMIZADA:',
      report.description,
      '',
      'HASHTAGS:',
      report.hashtags.join(' '),
      '',
      'TAGS DO YOUTUBE STUDIO:',
      report.tags.join(', '),
      '',
      'PÚBLICO E FORMATO:',
      `${report.targetAgeLabel} · ${report.estimatedWatchWindow}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'seo-shorts-kids.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const passedCount = report.checklist.filter((c) => c.passed).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-zinc-900">
              SEO &amp; Alcance Infantil Automático
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {report.targetAgeLabel} · {report.estimatedWatchWindow}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-bold text-blue-700">
            {passedCount}/{report.checklist.length} ativos
          </span>
        </div>

        <button
          type="button"
          onClick={onAutoOptimize}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 whitespace-nowrap"
        >
          <Wand2 className="h-4 w-4" />
          <span>Otimizar Alcance e Retenção Automaticamente</span>
        </button>
      </div>

      {/* Checklist */}
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-bold text-zinc-900">Diagnóstico de Engajamento Kids</h3>
        <div className="flex flex-col divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
          {report.checklist.map((item) => (
            <div key={item.id} className="flex items-start gap-2.5 px-3.5 py-2.5">
              <span
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  item.passed
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
                aria-hidden="true"
              >
                {item.passed ? '✓' : '!'}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-zinc-900">{item.label}</div>
                <div className="text-[11px] text-zinc-500">{item.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Title Variations */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-900">Títulos Otimizados (YouTube Shorts / Reels)</h3>
          <button
            type="button"
            onClick={() => copyText('title', activeTitle.title)}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            {copiedKey === 'title' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === 'title' ? 'Copiado' : 'Copiar título'}</span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {report.titles.map((opt, idx) => (
            <button
              key={opt.angle}
              type="button"
              onClick={() => onSelectTitleIndex(idx)}
              className={`flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors ${
                idx === selectedTitleIndex
                  ? 'border-blue-600 bg-blue-50/60'
                  : 'border-zinc-200 bg-white hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span className="font-semibold text-zinc-700">{opt.angle}</span>
                <span className="font-mono-tabular">{opt.length} caracteres</span>
              </div>
              <div className="text-xs font-bold text-zinc-900">{opt.title}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Hook 0-3s */}
      <section className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-zinc-900">Gancho sugerido (0–3s na tela)</span>
          <button
            type="button"
            onClick={() => onApplyHookText(report.hookText)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            Aplicar no vídeo
          </button>
        </div>
        <p className="text-xs text-zinc-700">{report.hookText}</p>
      </section>

      {/* Description */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-900">Descrição &amp; Hashtags</h3>
          <button
            type="button"
            onClick={() =>
              copyText('desc', `${report.description}\n\n${report.hashtags.join(' ')}`)
            }
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            {copiedKey === 'desc' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === 'desc' ? 'Copiado' : 'Copiar descrição'}</span>
          </button>
        </div>
        <textarea
          readOnly
          rows={6}
          value={`${report.description}\n\n${report.hashtags.join(' ')}`}
          className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs leading-relaxed text-zinc-700 focus:outline-none"
        />
      </section>

      {/* Tags */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-900">Palavras-chave (Tags)</h3>
          <button
            type="button"
            onClick={() => copyText('tags', report.tags.join(', '))}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            {copiedKey === 'tags' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === 'tags' ? 'Copiado' : 'Copiar tags'}</span>
          </button>
        </div>
        <p className="rounded-xl border border-zinc-200 bg-white p-3 text-xs leading-relaxed text-zinc-600">
          {report.tags.join(' · ')}
        </p>
      </section>

      <button
        type="button"
        onClick={handleDownloadSeoPack}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-bold text-zinc-900 hover:bg-zinc-50 whitespace-nowrap"
      >
        <Download className="h-4 w-4" />
        <span>Baixar Kit SEO Completo (.txt)</span>
      </button>
    </div>
  );
};
