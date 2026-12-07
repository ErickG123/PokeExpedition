export type GuildNpcRole = 'reception' | 'healer' | 'trainer' | 'guide';

export type GuildNpcActionId = 'heal' | 'expedition' | 'collection' | 'controls';

export interface GuildNpcDefinition {
  readonly id: string;
  readonly dexId: number;
  readonly role: GuildNpcRole;
  readonly name: string;
  readonly titlePt: string;
  readonly titleEn: string;
  readonly dialogPt: string;
  readonly dialogEn: string;
  readonly actionLabelPt: string;
  readonly actionLabelEn: string;
  readonly actionId: GuildNpcActionId;
  readonly worldX: number;
  readonly worldZ: number;
}

export interface GuildNpcInteractionCandidate {
  readonly npc: GuildNpcDefinition;
  readonly distance: number;
}
