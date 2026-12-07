import {
  PokemonCatalogBundle,
  PokemonCatalogValidationReport,
  PokemonTargetManifest,
} from '../models/pokemon-catalog.model';

/**
 * Pure validator comparing an imported local PokéAPI catalog bundle against
 * the target manifest without any network or filesystem assumptions.
 */
export function validatePokemonCatalogAgainstManifest(
  catalog: PokemonCatalogBundle,
  manifest: PokemonTargetManifest,
): PokemonCatalogValidationReport {
  const issues: string[] = [];
  const catalogIds = new Set(catalog.species.map((s) => s.dexId));
  const manifestIds = new Set(manifest.species.map((s) => s.dexId));

  const missingFromCatalog = manifest.species
    .filter((m) => !catalogIds.has(m.dexId))
    .map((m) => m.dexId);
  const extraInCatalog = catalog.species
    .filter((c) => !manifestIds.has(c.dexId))
    .map((c) => c.dexId);

  for (const id of missingFromCatalog) {
    issues.push(`Manifest dexId ${id} missing from local catalog.`);
  }

  let fallbackTranslationCount = 0;
  for (const sp of catalog.species) {
    if (sp.ptBrFallbackToEn) {
      fallbackTranslationCount++;
    }
    if (!sp.speciesId || !sp.pokemonId || !sp.defaultFormId) {
      issues.push(
        `Species ${sp.slug} (#${sp.dexId}) missing explicit speciesId/pokemonId/defaultFormId.`,
      );
    }
    if (sp.types.length === 0 || sp.selectedMoves.length === 0) {
      issues.push(`Species ${sp.slug} (#${sp.dexId}) has empty types or selectedMoves.`);
    }
  }

  return {
    valid: issues.length === 0 && missingFromCatalog.length === 0,
    missingFromCatalog,
    extraInCatalog,
    fallbackTranslationCount,
    issues,
  };
}
