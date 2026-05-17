import { db } from '../../../db/database';
import { ASSET_TYPE_CODE_PREFIX } from '../types/asset.types';
import type { Asset, AssetCategory, AssetType, EtatAsset } from '../types/asset.types';
import type { ValidatedRow, ImportProgress } from './import.types';

async function nextCode(type: string): Promise<string> {
  const prefix  = ASSET_TYPE_CODE_PREFIX[type as AssetType] ?? type.slice(0, 3).toUpperCase();
  const all     = await db.assets.where('type').equals(type).toArray();
  const maxNum  = all.reduce((max, a) => {
    const m = a.codeInventaire?.match(/(\d+)$/);
    return m ? Math.max(max, parseInt(m[1], 10)) : max;
  }, 0);
  return `${prefix}-${String(maxNum + 1).padStart(4, '0')}`;
}

/**
 * Insère les lignes niveau par niveau pour respecter la hiérarchie.
 * nameToId : construit au fil de l'insertion pour résoudre les parentAssetId.
 */
export async function insertBatch(
  levels:     ValidatedRow[][],
  onProgress: (p: ImportProgress) => void,
): Promise<ValidatedRow[]> {
  const now      = new Date().toISOString();
  const nameToId = new Map<string, number>();
  const flat     = levels.flat();
  const total    = flat.length;
  let   current  = 0;

  const result: ValidatedRow[] = [];

  for (const level of levels) {
    for (const row of level) {
      current++;
      onProgress({ phase: 'inserting', current, total, label: row.nom ?? '' });

      try {
        const parentId = row.parentNom ? nameToId.get(row.parentNom) : undefined;
        const code     = await nextCode(row.type!);

        const asset: Omit<Asset, 'id'> = {
          nom:             row.nom!,
          categorie:       row.categorie as AssetCategory,
          type:            row.type      as AssetType,
          codeInventaire:  code,
          localisation:    row.localisation ?? '',
          latitude:        row.latitude,
          longitude:       row.longitude,
          etat:            (row.etat ?? 'bon') as EtatAsset,
          dateAcquisition: row.dateAcquisition ?? now.split('T')[0],
          description:     row.description,
          parentAssetId:   parentId,
          metadata:        row.metadata,
          photos:          [],
          createdAt:       now,
          updatedAt:       now,
        };

        const id = await db.assets.add(asset as Asset);
        if (row.nom) nameToId.set(row.nom, id);
        result.push({ ...row, insertedId: id, insertStatus: 'success' });
      } catch (err) {
        result.push({ ...row, insertStatus: 'error', insertError: String(err) });
      }
    }
  }

  return result;
}
