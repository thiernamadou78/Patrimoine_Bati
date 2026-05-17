import { db } from '../../../db/database';
import {
  ASSET_TYPE_CODE_PREFIX,
  type Asset,
  type AssetFilters,
  type AssetType,
  type PaginatedResult,
} from '../types/asset.types';

// ── Interface (point de migration backend) ────────────────────────────────────
export interface IAssetRepository {
  findById(id: number): Promise<Asset | undefined>;
  findAll(filters?: AssetFilters): Promise<Asset[]>;
  findChildren(parentId: number): Promise<Asset[]>;
  findRoots(): Promise<Asset[]>;
  create(data: Omit<Asset, 'id'>): Promise<number>;
  update(id: number, data: Partial<Asset>): Promise<void>;
  delete(id: number): Promise<void>;
  paginate(page: number, size: number, filters?: AssetFilters): Promise<PaginatedResult<Asset>>;
  generateCode(type: AssetType): Promise<string>;
}

// ── Implémentation Dexie ──────────────────────────────────────────────────────
export class DexieAssetRepository implements IAssetRepository {

  async findById(id: number): Promise<Asset | undefined> {
    return db.assets.get(id);
  }

  async findAll(filters?: AssetFilters): Promise<Asset[]> {
    // Filtre JS-side (pattern identique à useBatiments)
    const all = await db.assets.toArray();
    return all.filter(a => {
      if (filters?.categorie && a.categorie !== filters.categorie)      return false;
      if (filters?.type      && a.type      !== filters.type)           return false;
      if (filters?.etat      && a.etat      !== filters.etat)           return false;
      if (filters?.parentAssetId === null && a.parentAssetId != null)   return false;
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
  }

  async findChildren(parentId: number): Promise<Asset[]> {
    return db.assets.where('parentAssetId').equals(parentId).toArray();
  }

  async findRoots(): Promise<Asset[]> {
    const all = await db.assets.toArray();
    return all.filter(a => a.parentAssetId == null);
  }

  async create(data: Omit<Asset, 'id'>): Promise<number> {
    return db.assets.add(data as Asset);
  }

  async update(id: number, data: Partial<Asset>): Promise<void> {
    await db.assets.update(id, { ...data, updatedAt: new Date().toISOString() });
  }

  async delete(id: number): Promise<void> {
    // Collecte récursive de tous les descendants
    const collectIds = async (parentId: number): Promise<number[]> => {
      const children = await this.findChildren(parentId);
      const descendantIds = await Promise.all(children.map(c => collectIds(c.id!)));
      return [parentId, ...children.map(c => c.id!), ...descendantIds.flat()];
    };
    const allIds = await collectIds(id);
    await db.assets.bulkDelete(allIds);
  }

  async paginate(page: number, size: number, filters?: AssetFilters): Promise<PaginatedResult<Asset>> {
    const all   = await this.findAll(filters);
    const total = all.length;
    const start = (page - 1) * size;
    return {
      items:      all.slice(start, start + size),
      total,
      page,
      pageSize:   size,
      totalPages: Math.ceil(total / size),
    };
  }

  async generateCode(type: AssetType): Promise<string> {
    const prefix  = ASSET_TYPE_CODE_PREFIX[type];
    const existing = await db.assets.where('type').equals(type).toArray();
    const maxNum  = existing.reduce((max, a) => {
      const num = parseInt(a.codeInventaire.slice(4), 10);
      return isNaN(num) ? max : Math.max(max, num);
    }, 0);
    return `${prefix}-${String(maxNum + 1).padStart(4, '0')}`;
  }
}

export const assetRepository = new DexieAssetRepository();
