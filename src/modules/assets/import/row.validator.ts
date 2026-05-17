import { z } from 'zod';
import { ASSET_TYPE_CATEGORY } from '../types/asset.types';
import type { RawRow, ValidatedRow } from './import.types';

const VALID_CATEGORIES = ['IMMOBILIER', 'TERRAIN', 'MOBILIER'] as const;
const VALID_TYPES      = Object.keys(ASSET_TYPE_CATEGORY);
const VALID_ETATS      = ['bon', 'use', 'degrade', 'hors_service', 'renovation', 'chantier'] as const;
const DATE_RE          = /^\d{4}-\d{2}-\d{2}$/;

const baseSchema = z.object({
  nom:      z.string().min(1, 'Nom requis'),
  categorie: z.string().refine(
    (v: string) => (VALID_CATEGORIES as readonly string[]).includes(v),
    `Catégorie invalide — valeurs : ${VALID_CATEGORIES.join(', ')}`,
  ),
  type: z.string().refine(
    (v: string) => VALID_TYPES.includes(v),
    'Type non reconnu',
  ),
  etat: z.string().optional().refine(
    (v: string | undefined) => !v || (VALID_ETATS as readonly string[]).includes(v),
    'État invalide',
  ),
  dateAcquisition: z.string().optional().refine(
    (v: string | undefined) => !v || DATE_RE.test(v),
    'Date invalide — format attendu : YYYY-MM-DD',
  ),
});

export function validateRows(rows: RawRow[]): ValidatedRow[] {
  return rows.map(row => {
    const errors: string[] = [];

    const result = baseSchema.safeParse({
      nom:             row.nom,
      categorie:       row.categorie,
      type:            row.type,
      etat:            row.etat,
      dateAcquisition: row.dateAcquisition,
    });

    if (!result.success) {
      result.error.issues.forEach(i => errors.push(i.message));
    }

    // Cohérence type ↔ catégorie
    if (row.categorie && row.type && VALID_TYPES.includes(row.type)) {
      const expected = ASSET_TYPE_CATEGORY[row.type as keyof typeof ASSET_TYPE_CATEGORY];
      if (expected && expected !== row.categorie) {
        errors.push(`Le type "${row.type}" appartient à "${expected}", pas à "${row.categorie}"`);
      }
    }

    return { ...row, status: errors.length ? 'invalid' : 'valid', errors };
  });
}
