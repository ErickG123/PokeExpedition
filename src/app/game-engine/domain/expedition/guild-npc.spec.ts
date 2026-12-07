import { describe, expect, it } from 'vitest';
import { GUILD_NPCS, findNearestInteractableNpc } from './guild-npc-catalog';

describe('Guild NPC Catalog & Proximity Interaction (EXP-11 / EXP-12)', () => {
  it('resolves the closest NPC within interaction range and returns null out of range', () => {
    const nearHealer = findNearestInteractableNpc(-3.2, -1.8, GUILD_NPCS, 2.8);
    expect(nearHealer?.npc.id).toBe('npc-eevee-healer');
    expect(nearHealer?.distance).toBeLessThan(1.0);

    const outOfRange = findNearestInteractableNpc(20, 20, GUILD_NPCS, 2.8);
    expect(outOfRange).toBeNull();
  });
});
