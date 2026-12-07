# Combat Integration Rule

- Cada Pokémon inicial deve receber moveset ofensivo válido resolvido dos dados importados (`resolveSpeciesMoveset`), com fallback seguro para saves vazios.
- Seleção de alvo, alcance, cooldown e dano devem ser processados exclusivamente pela simulação (`computeCombatDamage`), refletidos no HUD de 4 slots sem ataques fictícios.
