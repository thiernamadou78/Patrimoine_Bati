import { assetRepository, type IAssetRepository } from '../repositories/asset.repository';
import type { Asset, AssetFilters, AssetType, CreateAssetDTO, PaginatedResult, UpdateAssetDTO } from '../types/asset.types';

export class AssetService {
  private repo: IAssetRepository;
  constructor(repo: IAssetRepository) { this.repo = repo; }

  async createAsset(data: CreateAssetDTO): Promise<number> {
    const now  = new Date().toISOString();
    const code = await this.repo.generateCode(data.type);
    return this.repo.create({
      ...data,
      codeInventaire: code,
      createdAt:      now,
      updatedAt:      now,
    });
  }

  async updateAsset(id: number, data: UpdateAssetDTO): Promise<void> {
    return this.repo.update(id, data);
  }

  async deleteAsset(id: number): Promise<void> {
    return this.repo.delete(id);
  }

  async findById(id: number): Promise<Asset | undefined> {
    return this.repo.findById(id);
  }

  async findAll(filters?: AssetFilters): Promise<Asset[]> {
    return this.repo.findAll(filters);
  }

  async paginate(page: number, size: number, filters?: AssetFilters): Promise<PaginatedResult<Asset>> {
    return this.repo.paginate(page, size, filters);
  }

  async getChildren(parentId: number): Promise<Asset[]> {
    return this.repo.findChildren(parentId);
  }

  async getRoots(): Promise<Asset[]> {
    return this.repo.findRoots();
  }

  // Retourne la chaîne d'ancêtres [racine, ..., parent, asset] (pour breadcrumb)
  async getPath(assetId: number): Promise<Asset[]> {
    const path: Asset[] = [];
    let current = await this.repo.findById(assetId);
    while (current) {
      path.unshift(current);
      if (current.parentAssetId) {
        current = await this.repo.findById(current.parentAssetId);
      } else {
        break;
      }
    }
    return path;
  }

  async generateCode(type: AssetType): Promise<string> {
    return this.repo.generateCode(type);
  }
}

// Singleton — remplacer assetRepository par new ApiAssetRepository() pour migrer vers un backend
export const assetService = new AssetService(assetRepository);
