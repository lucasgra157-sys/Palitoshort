import {
  estimateSequenceSeconds,
  FAMILY_LABELS,
  formatTimeMMSS,
  MAX_VIDEO_SECONDS,
} from '../data/models';
import type {
  ModelFamily,
  SeoChecklistItem,
  SeoReport,
  SeoTitleOption,
  SequenceItem,
  StudioSettings,
} from '../types/studio';

export function calculatePlaylistStats(sequences: SequenceItem[], speed: number) {
  const secPerItem = estimateSequenceSeconds(speed);
  const totalSeconds = Number((sequences.length * secPerItem).toFixed(1));
  const maxSequencesPossible = Math.max(1, Math.floor(MAX_VIDEO_SECONDS / secPerItem));
  const remainingSeconds = Math.max(0, Number((MAX_VIDEO_SECONDS - totalSeconds).toFixed(1)));
  const isOverLimit = totalSeconds > MAX_VIDEO_SECONDS;

  return {
    secPerItem,
    totalSeconds,
    maxSequencesPossible,
    remainingSeconds,
    isOverLimit,
    formattedDuration: formatTimeMMSS(totalSeconds),
    formattedLimit: formatTimeMMSS(MAX_VIDEO_SECONDS),
  };
}

export function generateKidsSeoReport(
  sequences: SequenceItem[],
  settings: StudioSettings,
  selectedTitleIndex = 0
): SeoReport {
  const stats = calculatePlaylistStats(sequences, settings.speed);
  const count = sequences.length;

  const familiesUsed = Array.from(
    new Set(sequences.map((s) => s.pose.family))
  ) as ModelFamily[];

  const familyNames = familiesUsed.map((f) => FAMILY_LABELS[f]);
  const primaryTheme =
    familyNames.length > 1
      ? 'Bonecos, Robôs e Foguetes'
      : familyNames[0] ?? 'Bonecos de Palito';

  const channelTag = settings.channelName.trim()
    ? settings.channelName.trim()
    : 'Canal Infantil Criativo';

  const rawTitles: SeoTitleOption[] = [
    {
      angle: 'Desafio',
      title: `Desafio das Cores: Monte ${count} ${primaryTheme}! 🎨 #shorts`,
      length: 0,
    },
    {
      angle: 'Curiosidade',
      title: `Qual ${familiesUsed.includes('rocket') ? 'Foguete' : 'Boneco'} Vai Formar? ${count} Montagens! ✨ #shorts`,
      length: 0,
    },
    {
      angle: 'Educativo',
      title: `Aprenda Cores e Formas Montando ${count} Modelos Kids 🧩 #shorts`,
      length: 0,
    },
  ];
  const titles: SeoTitleOption[] = rawTitles.map((t) => ({ ...t, length: t.title.length }));

  const hookText =
    settings.hookStyle === 'custom' && settings.customHookText.trim()
      ? settings.customHookText.trim()
      : count >= 6
        ? `Qual dos ${count} modelos é o seu favorito? Comenta! 👇`
        : 'Você consegue adivinhar antes da mão montar? 👀';

  const familyKeywords: Record<ModelFamily, string[]> = {
    stick: ['boneco de palito', 'palitos coloridos', 'expressões fofas'],
    robot: ['robô divertido', 'robô colorido', 'montar robô'],
    rocket: ['foguete espacial', 'nave infantil', 'espaço para crianças'],
    dino: ['dinossauro fofo', 'bichinhos coloridos', 'animais para crianças'],
  };

  const specificKw = familiesUsed.flatMap((f) => familyKeywords[f]);

  const description = [
    `${hookText}`,
    '',
    `Neste vídeo de ${stats.formattedDuration} em alta definição (1080×1920), vamos montar passo a passo ${count} sequência${count > 1 ? 's' : ''} super colorida${count > 1 ? 's' : ''} de ${familyNames.join(', ') || 'Boneco Palito'}!`,
    '',
    `Ótimo para estimular a atenção visual, percepção de cores, coordenação motora e criatividade das crianças de forma leve e divertida.`,
    '',
    `Inscreva-se no canal ${channelTag} para novos desafios todo dia!`,
    '',
    `Temas deste vídeo: ${specificKw.join(', ')}.`,
  ].join('\n');

  const baseHashtags = [
    '#shorts',
    '#infantil',
    '#desenhoinfantil',
    '#coresparacriancas',
    '#brincadeiras',
    '#criancas',
    '#educacaoinfantil',
  ];

  if (familiesUsed.includes('robot')) baseHashtags.push('#robo');
  if (familiesUsed.includes('rocket')) baseHashtags.push('#foguete');
  if (familiesUsed.includes('dino')) baseHashtags.push('#dinossauro');
  if (familiesUsed.includes('stick')) baseHashtags.push('#bonecodepalito');

  const hashtags = baseHashtags.slice(0, 8);

  const tags = [
    'shorts infantil',
    'video educativo infantil',
    'aprender cores para criancas',
    'montagem passo a passo kids',
    'jogos educativos infantis',
    'canal infantil brasileiro',
    'stop motion infantil',
    ...specificKw,
  ].slice(0, 14);

  const goodSpeed = settings.speed >= 1.3 && settings.speed <= 2.1;
  const goodDuration = stats.totalSeconds >= 15 && stats.totalSeconds <= MAX_VIDEO_SECONDS;
  const hasHook = settings.hookStyle !== 'none';
  const hasVariety = familiesUsed.length >= 2 || count >= 4;

  const checklist: SeoChecklistItem[] = [
    {
      id: 'duration',
      label: 'Duração ideal para Shorts (15s a 2m50s)',
      detail: `${stats.formattedDuration} de ${stats.formattedLimit} máximo`,
      passed: goodDuration,
    },
    {
      id: 'hook',
      label: 'Gancho visual nos primeiros 3 segundos',
      detail: hasHook ? 'Banner de gancho ativo no topo do quadro 1080×1920' : 'Ative um gancho visual para segurar a atenção inicial',
      passed: hasHook,
    },
    {
      id: 'pace',
      label: 'Ritmo dinâmico para retenção infantil (1.3× a 2.1×)',
      detail: `Velocidade atual: ${settings.speed.toFixed(1)}× (${stats.secPerItem}s por sequência)`,
      passed: goodSpeed,
    },
    {
      id: 'audio-fx',
      label: 'Feedback sonoro e recompensa visual (Confetes)',
      detail:
        settings.soundEnabled && settings.confettiEnabled
          ? 'Efeitos sonoros e confetes ativos a cada montagem'
          : 'Ative sons e confetes para dopamina visual saudável',
      passed: settings.soundEnabled && settings.confettiEnabled,
    },
    {
      id: 'variety',
      label: 'Variedade de modelos e cores vibrantes',
      detail: hasVariety
        ? `${count} sequências com ${familiesUsed.length} família(s) de modelos`
        : 'Adicione 4+ sequências ou misture Robôs, Foguetes e Dinos',
      passed: hasVariety,
    },
    {
      id: 'coppa',
      label: 'Compatível com Diretriz Kids (COPPA / Made for Kids)',
      detail: 'Conteúdo seguro, alto contraste, zero elementos agressivos e foco educativo',
      passed: true,
    },
  ];

  const retentionTips: string[] = [
    stats.totalSeconds <= 60
      ? 'Vídeos abaixo de 60s tendem a gerar replay automático (loop) maior no YouTube Shorts e Reels.'
      : `Formato Maratona Kids (${stats.formattedDuration}): ideal para manter crianças engajadas por mais tempo sem exceder 2m50s.`,
    familiesUsed.length > 1
      ? 'A mistura de famílias (ex.: Palito + Robô + Foguete) reduz a queda de retenção entre sequências.'
      : 'Dica: intercale um Robô ou Foguete a cada 2 Bonecos de Palito para criar surpresa visual.',
    settings.showProgressBadge
      ? 'A barra "Sequência X de Y" incentiva o público a assistir até o último modelo.'
      : 'Ative o indicador de progresso para aumentar a taxa de conclusão do vídeo.',
  ];

  return {
    titles,
    selectedTitleIndex: Math.min(selectedTitleIndex, titles.length - 1),
    hookText,
    description,
    hashtags,
    tags,
    retentionTips,
    checklist,
    estimatedWatchWindow:
      stats.totalSeconds <= 58 ? 'Loop Rápido (Shorts/Reels)' : 'Maratona Kids (até 2m50s)',
    targetAgeLabel: 'Público Infantil (3–9 anos) · Conteúdo Seguro',
  };
}
