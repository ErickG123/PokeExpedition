import {
  CollectionState,
  GuildBaseState,
  IdleSystemState,
  SaveJournalEntry,
} from '../../game-engine/domain';

export interface GameplaySessionState {
  readonly initialized: boolean;
  readonly slotId: string;
  readonly revisionToken: number;
  readonly starterDexId: number;
  readonly partyHpPercent: number;
  readonly pokeballs: number;
  readonly activeBiome: string;
  readonly activeSeed: number;
  readonly activeWorldHash: string;
  readonly guild: GuildBaseState;
  readonly idle: IdleSystemState;
  readonly collection: CollectionState;
  readonly journalEntries: readonly SaveJournalEntry[];
}
