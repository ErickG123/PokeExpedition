import { GuildNpcDefinition, GuildNpcInteractionCandidate } from './guild-npc.model';

/**
 * Curated Guild Plaza NPCs using real imported PMD SpriteCollab species (Bulbasaur, Squirtle, Pikachu, Eevee).
 */
export const GUILD_NPCS: readonly GuildNpcDefinition[] = [
  {
    id: 'npc-eevee-healer',
    dexId: 133,
    role: 'healer',
    name: 'Eevee',
    titlePt: 'Enfermeira da Praça',
    titleEn: 'Plaza Healer',
    dialogPt:
      'Bem-vindo à Guilda! Posso restaurar 100% do HP da sua equipe antes da próxima expedição.',
    dialogEn:
      'Welcome to the Guild! I can restore your party to 100% HP before your next expedition.',
    actionLabelPt: 'Curar Equipe (100%)',
    actionLabelEn: 'Heal Party (100%)',
    actionId: 'heal',
    worldX: -3.5,
    worldZ: -2.0,
  },
  {
    id: 'npc-pikachu-dispatch',
    dexId: 25,
    role: 'reception',
    name: 'Pikachu',
    titlePt: 'Coordenador de Expedições',
    titleEn: 'Expedition Coordinator',
    dialogPt:
      'Os portais estão calibrados! Escolha um bioma desbloqueado e parta quando estiver pronto.',
    dialogEn:
      'The portals are calibrated! Pick an unlocked biome and head out whenever you are ready.',
    actionLabelPt: 'Iniciar Expedição',
    actionLabelEn: 'Start Expedition',
    actionId: 'expedition',
    worldX: 3.5,
    worldZ: -2.0,
  },
  {
    id: 'npc-bulbasaur-guide',
    dexId: 1,
    role: 'guide',
    name: 'Bulbasaur',
    titlePt: 'Arquivista da Pokédex',
    titleEn: 'Pokédex Archivist',
    dialogPt: 'Todas as espécies registradas e sua equipe ativa ficam disponíveis na Coleção.',
    dialogEn: 'All registered species and your active party are available in the Collection.',
    actionLabelPt: 'Abrir Coleção',
    actionLabelEn: 'Open Collection',
    actionId: 'collection',
    worldX: -3.5,
    worldZ: 2.5,
  },
  {
    id: 'npc-squirtle-trainer',
    dexId: 7,
    role: 'trainer',
    name: 'Squirtle',
    titlePt: 'Instrutor de Campo',
    titleEn: 'Field Instructor',
    dialogPt:
      'Use WASD, clique no chão ou o joystick virtual para explorar. Pressione E perto de um aliado para interagir!',
    dialogEn:
      'Use WASD, click-to-move, or the virtual joystick to explore. Press E near an ally to interact!',
    actionLabelPt: 'Entendido',
    actionLabelEn: 'Got it',
    actionId: 'controls',
    worldX: 3.5,
    worldZ: 2.5,
  },
];

export function findNearestInteractableNpc(
  playerX: number,
  playerZ: number,
  npcs: readonly GuildNpcDefinition[] = GUILD_NPCS,
  maxRange = 2.8,
): GuildNpcInteractionCandidate | null {
  let best: GuildNpcInteractionCandidate | null = null;
  for (const npc of npcs) {
    const dist = Math.hypot(npc.worldX - playerX, npc.worldZ - playerZ);
    if (dist <= maxRange && (!best || dist < best.distance)) {
      best = { npc, distance: dist };
    }
  }
  return best;
}
