import { CURRENT_SAVE_SCHEMA_VERSION, MAX_SAVE_EXPORT_BYTES } from './save-game.model';
import { parseAndValidateSaveImport, stampSavePayload } from './save-serializer';

describe('Save Serializer, Checksum, Migrations & Import Validation', () => {
  const sampleDraft = {
    slotId: 'slot-1',
    label: 'Expedition 1',
    savedAtIso: '2026-12-07T12:00:00.000Z',
    revisionToken: 1,
    playtimeSeconds: 120,
    world: {
      seed: 2026,
      biomeId: 'forest',
      generationVersion: '1.0.0',
      worldHash: '6b48e527',
      dynamicChanges: ['chest-opened'],
    },
    collection: {
      maxCapacity: 24,
      roster: [],
      activePartyIds: [],
      pokedex: {},
      nextInstanceSeq: 1,
    },
    journalEntries: [{ tick: 10, event: 'started', timestampIso: '2026-12-07T12:00:00.000Z' }],
  };

  it('round-trips valid save payload and detects checksum corruption', () => {
    const stamped = stampSavePayload(sampleDraft);
    expect(stamped.schemaVersion).toBe(CURRENT_SAVE_SCHEMA_VERSION);

    const ok = parseAndValidateSaveImport(JSON.stringify(stamped), []);
    expect(ok.valid).toBe(true);
    expect(ok.checksumValid).toBe(true);
    expect(ok.conflictWithExistingSlot).toBe(false);

    // Corrupt label without updating checksum
    const corrupted = { ...stamped, label: 'Tampered' };
    const bad = parseAndValidateSaveImport(JSON.stringify(corrupted), ['slot-1']);
    expect(bad.valid).toBe(false);
    expect(bad.checksumValid).toBe(false);
    expect(bad.conflictWithExistingSlot).toBe(true);
  });

  it('migrates v1 save payloads to v2 and rejects oversized imports', () => {
    const v1Raw = {
      schemaVersion: 1,
      slotId: 'slot-legacy',
      world: sampleDraft.world,
      collection: sampleDraft.collection,
    };

    const migrated = parseAndValidateSaveImport(JSON.stringify(v1Raw), ['slot-legacy']);
    expect(migrated.valid).toBe(true);
    expect(migrated.migratedFromVersion).toBe(1);
    expect(migrated.payload?.schemaVersion).toBe(CURRENT_SAVE_SCHEMA_VERSION);
    expect(migrated.conflictWithExistingSlot).toBe(true);

    const oversized = ' '.repeat(MAX_SAVE_EXPORT_BYTES + 10);
    const rejected = parseAndValidateSaveImport(oversized, []);
    expect(rejected.valid).toBe(false);
    expect(rejected.errors[0]).toContain('maximum size');
  });
});
