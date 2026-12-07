import { PokemonInstance } from '../progression/progression.model';
import {
  InventoryState,
  InventoryTransactionResult,
  ItemDefinition,
  PokemonItemUseResult,
} from './inventory.model';

export const ITEM_CATALOG: Readonly<Record<string, ItemDefinition>> = {
  pokeball: { id: 'pokeball', name: 'Poké Ball', category: 'capture', buyPrice: 100 },
  greatball: { id: 'greatball', name: 'Great Ball', category: 'capture', buyPrice: 300 },
  ultraball: { id: 'ultraball', name: 'Ultra Ball', category: 'capture', buyPrice: 600 },
  masterball: { id: 'masterball', name: 'Master Ball', category: 'capture', buyPrice: 5000 },
  potion: { id: 'potion', name: 'Potion', category: 'consumable', healAmount: 20, buyPrice: 120 },
  'super-potion': {
    id: 'super-potion',
    name: 'Super Potion',
    category: 'consumable',
    healAmount: 50,
    buyPrice: 350,
  },
  'oran-berry': {
    id: 'oran-berry',
    name: 'Oran Berry',
    category: 'berry',
    healAmount: 15,
    buyPrice: 80,
  },
  'sitrus-berry': {
    id: 'sitrus-berry',
    name: 'Sitrus Berry',
    category: 'berry',
    healAmount: 35,
    buyPrice: 220,
  },
  'fire-stone': {
    id: 'fire-stone',
    name: 'Fire Stone',
    category: 'evolution_stone',
    buyPrice: 1200,
  },
  'water-stone': {
    id: 'water-stone',
    name: 'Water Stone',
    category: 'evolution_stone',
    buyPrice: 1200,
  },
  'thunder-stone': {
    id: 'thunder-stone',
    name: 'Thunder Stone',
    category: 'evolution_stone',
    buyPrice: 1200,
  },
  'leaf-stone': {
    id: 'leaf-stone',
    name: 'Leaf Stone',
    category: 'evolution_stone',
    buyPrice: 1200,
  },
  'power-band': {
    id: 'power-band',
    name: 'Power Band',
    category: 'held_equipment',
    attackBonus: 8,
    buyPrice: 800,
  },
  'iron-vest': {
    id: 'iron-vest',
    name: 'Iron Vest',
    category: 'held_equipment',
    defenseBonus: 8,
    buyPrice: 800,
  },
  'lucky-charm': {
    id: 'lucky-charm',
    name: 'Lucky Charm',
    category: 'held_equipment',
    xpMultiplier: 1.1,
    buyPrice: 1000,
  },
};

export function getItemDefinition(itemId: string): ItemDefinition | undefined {
  return ITEM_CATALOG[itemId];
}

export function createStarterInventory(): InventoryState {
  return {
    items: {
      pokeball: 5,
      greatball: 2,
      potion: 3,
      'oran-berry': 2,
      'power-band': 1,
    },
  };
}

export function addInventoryItem(
  inventory: InventoryState,
  itemId: string,
  quantity: number,
): InventoryTransactionResult {
  const qty = Math.floor(quantity);
  if (qty <= 0 || !ITEM_CATALOG[itemId]) {
    return { success: false, inventory, reason: 'Invalid item or non-positive quantity.' };
  }
  const current = inventory.items[itemId] ?? 0;
  return {
    success: true,
    inventory: {
      items: {
        ...inventory.items,
        [itemId]: current + qty,
      },
    },
    reason: `Added ${qty}x ${ITEM_CATALOG[itemId].name}.`,
  };
}

export function consumeInventoryItem(
  inventory: InventoryState,
  itemId: string,
  quantity = 1,
): InventoryTransactionResult {
  const qty = Math.floor(quantity);
  const current = inventory.items[itemId] ?? 0;
  if (qty <= 0 || current < qty) {
    return {
      success: false,
      inventory,
      reason: `Insufficient ${itemId} (have ${current}, need ${qty}).`,
    };
  }
  const nextQty = current - qty;
  const nextItems = { ...inventory.items };
  if (nextQty === 0) {
    delete nextItems[itemId];
  } else {
    nextItems[itemId] = nextQty;
  }
  return {
    success: true,
    inventory: { items: nextItems },
    reason: `Consumed ${qty}x ${itemId}.`,
  };
}

export function useHealingItemOnPokemon(
  inventory: InventoryState,
  instance: PokemonInstance,
  itemId: string,
): PokemonItemUseResult {
  const def = ITEM_CATALOG[itemId];
  if (!def || !def.healAmount || def.healAmount <= 0) {
    return {
      success: false,
      inventory,
      updatedInstance: instance,
      reason: 'Item is not a healing consumable.',
    };
  }
  if (instance.hp >= instance.maxHp) {
    return {
      success: false,
      inventory,
      updatedInstance: instance,
      reason: `${instance.name} is already at full HP.`,
    };
  }
  const consumed = consumeInventoryItem(inventory, itemId, 1);
  if (!consumed.success) {
    return {
      success: false,
      inventory,
      updatedInstance: instance,
      reason: consumed.reason,
    };
  }
  const healedHp = Math.min(instance.maxHp, instance.hp + def.healAmount);
  return {
    success: true,
    inventory: consumed.inventory,
    updatedInstance: { ...instance, hp: healedHp },
    reason: `${instance.name} recovered ${healedHp - instance.hp} HP.`,
  };
}

export function equipHeldItemOnPokemon(
  inventory: InventoryState,
  instance: PokemonInstance,
  itemId: string,
): PokemonItemUseResult {
  const def = ITEM_CATALOG[itemId];
  if (!def || def.category !== 'held_equipment') {
    return {
      success: false,
      inventory,
      updatedInstance: instance,
      reason: 'Item is not equippable.',
    };
  }
  if (instance.heldItemId === itemId) {
    return {
      success: false,
      inventory,
      updatedInstance: instance,
      reason: `${def.name} is already equipped.`,
    };
  }
  const consumed = consumeInventoryItem(inventory, itemId, 1);
  if (!consumed.success) {
    return {
      success: false,
      inventory,
      updatedInstance: instance,
      reason: consumed.reason,
    };
  }
  let nextInv = consumed.inventory;
  if (instance.heldItemId) {
    nextInv = addInventoryItem(nextInv, instance.heldItemId, 1).inventory;
  }
  return {
    success: true,
    inventory: nextInv,
    updatedInstance: { ...instance, heldItemId: itemId },
    reason: `Equipped ${def.name} on ${instance.name}.`,
  };
}

export function unequipHeldItemFromPokemon(
  inventory: InventoryState,
  instance: PokemonInstance,
): PokemonItemUseResult {
  if (!instance.heldItemId) {
    return {
      success: false,
      inventory,
      updatedInstance: instance,
      reason: 'No item equipped.',
    };
  }
  const added = addInventoryItem(inventory, instance.heldItemId, 1);
  return {
    success: true,
    inventory: added.inventory,
    updatedInstance: { ...instance, heldItemId: null },
    reason: `Unequipped ${instance.heldItemId}.`,
  };
}
