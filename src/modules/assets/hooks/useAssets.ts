import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../../db/database';
import type { Asset, AssetFilters } from '../types/asset.types';

// ── Liste avec filtres ────────────────────────────────────────────────────────
export function useAssetsList(filters?: AssetFilters): Asset[] | undefined {
  return useLiveQuery(async () => {
    const all = await db.assets.toArray();
    return all.filter(a => {
      if (filters?.categorie && a.categorie !== filters.categorie)    return false;
      if (filters?.type      && a.type      !== filters.type)         return false;
      if (filters?.etat      && a.etat      !== filters.etat)         return false;
      if (filters?.parentAssetId === null && a.parentAssetId != null) return false;
      if (typeof filters?.parentAssetId === 'number' && a.parentAssetId !== filters.parentAssetId) return false;
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        return (
          a.nom.toLowerCase().includes(q) ||
          a.codeInventaire.toLowerCase().includes(q) ||
          a.localisation.toLowerCase().includes(q) ||
          (a.description ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filters?.categorie, filters?.type, filters?.etat, filters?.search, filters?.parentAssetId]);
}

// ── Un seul asset ─────────────────────────────────────────────────────────────
export function useAsset(id: number | undefined): Asset | undefined {
  return useLiveQuery(() => (id ? db.assets.get(id) : undefined), [id]);
}

// ── Enfants directs ───────────────────────────────────────────────────────────
export function useAssetChildren(parentId: number | undefined): Asset[] | undefined {
  return useLiveQuery(
    () => (parentId != null ? db.assets.where('parentAssetId').equals(parentId).toArray() : Promise.resolve([] as Asset[])),
    [parentId],
  );
}

// ── Racines (assets sans parent) ──────────────────────────────────────────────
export function useAssetRoots(): Asset[] | undefined {
  return useLiveQuery(async () => {
    const all = await db.assets.toArray();
    return all.filter(a => a.parentAssetId == null);
  }, []);
}

// ── Fil d'ariane (racine → asset courant) ────────────────────────────────────
export function useAssetBreadcrumb(id: number | undefined): Asset[] | undefined {
  return useLiveQuery(async () => {
    if (!id) return [];
    const path: Asset[] = [];
    let current = await db.assets.get(id);
    while (current) {
      path.unshift(current);
      if (current.parentAssetId) {
        current = await db.assets.get(current.parentAssetId);
      } else {
        break;
      }
    }
    return path;
  }, [id]);
}

// ── Stats par catégorie / état ────────────────────────────────────────────────
export function useAssetStats() {
  return useLiveQuery(async () => {
    const all = await db.assets.toArray();
    const byCategory  = { IMMOBILIER: 0, TERRAIN: 0, MOBILIER: 0 } as Record<string, number>;
    const byEtat      = { bon: 0, use: 0, degrade: 0, hors_service: 0 } as Record<string, number>;
    for (const a of all) {
      byCategory[a.categorie] = (byCategory[a.categorie] ?? 0) + 1;
      byEtat[a.etat]          = (byEtat[a.etat] ?? 0) + 1;
    }
    return { total: all.length, byCategory, byEtat };
  }, []);
}
