import { TranslationDictionary } from '../../models/app-settings.model';

export const PT_BR_TRANSLATIONS: TranslationDictionary = {
  app: {
    title: 'PokéExpedition',
    subtitle: 'Simulação e expedições procedurais offline-first',
    skipToContent: 'Pular para o conteúdo principal',
    phaseBadge: 'Fase 00 — Fundação',
  },
  nav: {
    menu: 'Menu',
    play: 'Jogar',
    lab: 'Laboratório',
    settings: 'Configurações',
    backToMenu: 'Voltar ao menu',
  },
  status: {
    loading: 'Carregando módulos...',
    errorPrefix: 'Erro ao carregar:',
    retry: 'Tentar novamente',
    unavailableTitle: 'Recurso ainda em construção',
  },
  menu: {
    heading: 'Base da Guilda',
    description:
      'Shell mínimo da Fase 00. Navegue pelas áreas disponíveis e acompanhe o que já está funcional.',
    playCardTitle: 'Jogar',
    playCardDesc: 'Expedição ativa e exploração de biomas (previsto para as fases 13–18).',
    labCardTitle: 'Laboratório',
    labCardDesc:
      'Inspeção procedural de texturas, assets, biomas e sprites (previsto para as fases 05–12).',
    settingsCardTitle: 'Configurações',
    settingsCardDesc: 'Alterne idioma (PT-BR / EN) e tema visual da aplicação.',
    openAction: 'Abrir',
    statusAvailable: 'Funcional',
    statusPreview: 'Indisponível nesta fase',
  },
  play: {
    heading: 'Expedição (Jogar)',
    notice:
      'O mundo 3D ortográfico, movimentação e combate ainda não estão implementados na Fase 00.',
    roadmapHint:
      'Esta tela será habilitada gradualmente entre a Fase 03 (Renderer) e a Fase 18 (Vertical Slice).',
  },
  lab: {
    heading: 'Laboratório Procedural',
    notice:
      'Os geradores de texturas, vegetação, biomas e importadores de catálogo ainda não estão implementados na Fase 00.',
    roadmapHint: 'Os módulos de laboratório serão adicionados a partir da Fase 05 (Texture Lab).',
  },
  settings: {
    heading: 'Configurações',
    languageLabel: 'Idioma da interface',
    languagePtBr: 'Português (Brasil)',
    languageEn: 'English',
    themeLabel: 'Tema visual',
    themeDark: 'Escuro',
    themeLight: 'Claro',
    savedNote: 'Preferências aplicadas imediatamente nesta sessão.',
  },
};
