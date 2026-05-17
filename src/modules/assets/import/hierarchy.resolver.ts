import type { ValidatedRow } from './import.types';

/**
 * Regroupe les lignes valides en niveaux d'insertion hiérarchiques.
 * Niveau 0 = racines (sans parent ou parent inconnu du fichier)
 * Niveau N = enfants dont le parent est au niveau N-1
 *
 * Ex. : Ministère → Bâtiment → Bureau → Imprimante
 *       level[0]    level[1]   level[2]  level[3]
 */
export function groupByLevel(rows: ValidatedRow[]): ValidatedRow[][] {
  const valid    = rows.filter(r => r.status === 'valid');
  const nameSet  = new Set(valid.map(r => r.nom ?? '').filter(Boolean));
  const assigned = new Set<string>();
  const levels:  ValidatedRow[][] = [];

  // Niveau 0 : pas de parent, ou parent absent du fichier
  const l0 = valid.filter(r => !r.parentNom || !nameSet.has(r.parentNom));
  levels.push(l0);
  l0.forEach(r => { if (r.nom) assigned.add(r.nom); });

  let remaining = valid.filter(r => r.nom && !assigned.has(r.nom));
  let guard = 0;

  while (remaining.length > 0 && guard < 15) {
    const next = remaining.filter(r => r.parentNom && assigned.has(r.parentNom));
    if (next.length === 0) {
      // Références non résolues → traiter comme racines
      levels[0].push(...remaining);
      break;
    }
    levels.push(next);
    next.forEach(r => { if (r.nom) assigned.add(r.nom); });
    remaining = remaining.filter(r => r.nom && !assigned.has(r.nom));
    guard++;
  }

  return levels;
}
