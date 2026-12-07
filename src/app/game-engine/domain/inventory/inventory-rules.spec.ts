import { PokemonSpeciesRecord } from '../models/pokemon-catalog.model';
import { createPokemonInstance } from '../progression/progression-rules';
import {
  addInventoryItem,
  consumeInventoryItem,
  createStarterInventory,
  equipHeldItemOnPokemon,
  unequipHeldItemFromPokemon,
  useHealingItemOnPokemon,
} from './inventory-rules';

const PIKACHU_FIXTURE: PokemonSpeciesRecord = {
  dexId: 25,
  speciesId: 25,
  pokemonId: 25,
  defaultFormId: 'pikachu',
  pmdId: '0025',
  slug: 'pikachu',
  name: 'Pikachu',
  localizedNames: { en: 'Pikachu', 'pt-BR': 'Pikachu' },
  types: ['electric'],
  abilities: ['static'],
  selectedMoves: ['tackle'],
  baseStats: {
    hp: 35,
    attack: 55,
    defense: 40,
    specialAttack: 50,
    specialDefense: 50,
    speed: 90,
  },
  heightDecimeters: 4,
  weightHectograms: 60,
  genus: 'Mouse Pokémon',
  forms: [{ formId: 'pikachu', name: 'pikachu', isDefault: true }],
  evolutionChainId: 10,
};

describe('Inventory & Equipment Transactional Rules (ADV-10)', () => {
  it('enforces transactional add/consume without negative quantities', () => {
    let inv = createStarterInventory();
    expect(inv.items['potion']).toBe(3);

    const failConsume = consumeInventoryItem(inv, 'potion', 10);
    expect(failConsume.success).toBe(false);
    expect(failConsume.inventory.items['potion']).toBe(3);

    const okConsume = consumeInventoryItem(inv, 'potion', 3);
    expect(okConsume.success).toBe(true);
    expect(okConsume.inventory.items['potion']).toBeUndefined();

    inv = addInventoryItem(okConsume.inventory, 'iron-vest', 1).inventory;
    expect(inv.items['iron-vest']).toBe(1);
  });

  it('heals Pokémon with berries/potions only when damaged and swaps held equipment transactionally', () => {
    let inv = addInventoryItem(createStarterInventory(), 'iron-vest', 1).inventory;
    let pika = createPokemonInstance(PIKACHU_FIXTURE, 5, 'starter', 1);

    // At full HP -> potion is not consumed
    const fullFail = useHealingItemOnPokemon(inv, pika, 'potion');
    expect(fullFail.success).toBe(false);
    expect(fullFail.inventory.items['potion']).toBe(3);

    // Damaged -> berry heals and caps at maxHp, consuming 1
    pika = { ...pika, hp: 5 };
    const healRes = useHealingItemOnPokemon(inv, pika, 'oran-berry');
    expect(healRes.success).toBe(true);
    expect(healRes.updatedInstance.hp).toBe(pika.maxHp);
    expect(healRes.inventory.items['oran-berry']).toBe(1);
    inv = healRes.inventory;
    pika = healRes.updatedInstance;

    // Equip power-band, then swap to iron-vest (power-band returns to inventory)
    const eq1 = equipHeldItemOnPokemon(inv, pika, 'power-band');
    expect(eq1.success).toBe(true);
    expect(eq1.updatedInstance.heldItemId).toBe('power-band');
    expect(eq1.inventory.items['power-band']).toBeUndefined();

    const eq2 = equipHeldItemOnPokemon(eq1.inventory, eq1.updatedInstance, 'iron-vest');
    expect(eq2.success).toBe(true);
    expect(eq2.updatedInstance.heldItemId).toBe('iron-vest');
    expect(eq2.inventory.items['power-band']).toBe(1);
    expect(eq2.inventory.items['iron-vest']).toBeUndefined();

    const uneq = unequipHeldItemFromPokemon(eq2.inventory, eq2.updatedInstance);
    expect(uneq.success).toBe(true);
    expect(uneq.updatedInstance.heldItemId).toBeNull();
    expect(uneq.inventory.items['iron-vest']).toBe(1);
  });
});
