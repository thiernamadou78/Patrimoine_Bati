// ── Catégories ────────────────────────────────────────────────────────────────
export type AssetCategory = 'IMMOBILIER' | 'TERRAIN' | 'MOBILIER';

export const ASSET_CATEGORY_LABELS: Record<AssetCategory, string> = {
  IMMOBILIER: 'Immobilier',
  TERRAIN:    'Terrain',
  MOBILIER:   'Mobilier',
};

// ── Types de biens ────────────────────────────────────────────────────────────
export type AssetType =
  // IMMOBILIER
  | 'ministere' | 'ecole' | 'universite' | 'hopital' | 'prison'
  | 'batiment_administratif' | 'marche'
  // TERRAIN
  | 'terrain_vierge' | 'terrain_agricole' | 'stade'
  // MOBILIER
  | 'bureau' | 'chaise' | 'imprimante' | 'climatiseur' | 'table' | 'vehicule';

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  ministere:              'Ministère',
  ecole:                  'École',
  universite:             'Université',
  hopital:                'Hôpital',
  prison:                 'Prison',
  batiment_administratif: 'Bâtiment administratif',
  marche:                 'Marché',
  terrain_vierge:         'Terrain vierge',
  terrain_agricole:       'Terrain agricole',
  stade:                  'Stade',
  bureau:                 'Bureau',
  chaise:                 'Chaise',
  imprimante:             'Imprimante',
  climatiseur:            'Climatiseur',
  table:                  'Table',
  vehicule:               'Véhicule',
};

export const ASSET_TYPE_CATEGORY: Record<AssetType, AssetCategory> = {
  ministere:              'IMMOBILIER',
  ecole:                  'IMMOBILIER',
  universite:             'IMMOBILIER',
  hopital:                'IMMOBILIER',
  prison:                 'IMMOBILIER',
  batiment_administratif: 'IMMOBILIER',
  marche:                 'IMMOBILIER',
  terrain_vierge:         'TERRAIN',
  terrain_agricole:       'TERRAIN',
  stade:                  'TERRAIN',
  bureau:                 'MOBILIER',
  chaise:                 'MOBILIER',
  imprimante:             'MOBILIER',
  climatiseur:            'MOBILIER',
  table:                  'MOBILIER',
  vehicule:               'MOBILIER',
};

// Préfixes pour la génération automatique du code inventaire
export const ASSET_TYPE_CODE_PREFIX: Record<AssetType, string> = {
  ministere:              'MIN',
  ecole:                  'ECO',
  universite:             'UNI',
  hopital:                'HOP',
  prison:                 'PRI',
  batiment_administratif: 'BAD',
  marche:                 'MAR',
  terrain_vierge:         'TVG',
  terrain_agricole:       'TAG',
  stade:                  'STA',
  bureau:                 'BUR',
  chaise:                 'CHA',
  imprimante:             'IMP',
  climatiseur:            'CLI',
  table:                  'TAB',
  vehicule:               'VEH',
};

// ── État ──────────────────────────────────────────────────────────────────────
export type EtatAsset = 'bon' | 'use' | 'degrade' | 'hors_service' | 'renovation' | 'chantier';

export const ETAT_LABELS: Record<EtatAsset, string> = {
  bon:          'Bon état',
  use:          'Usagé',
  degrade:      'Dégradé',
  hors_service: 'Hors service',
  renovation:   'Rénovation',
  chantier:     'Chantier',
};

export const ETAT_COLORS: Record<EtatAsset, string> = {
  bon:          'bg-emerald-100 text-emerald-700',
  use:          'bg-blue-100 text-blue-700',
  degrade:      'bg-amber-100 text-amber-700',
  hors_service: 'bg-red-100 text-red-700',
  renovation:   'bg-purple-100 text-purple-700',
  chantier:     'bg-orange-100 text-orange-700',
};

// ── Modèle Asset ──────────────────────────────────────────────────────────────
export interface Asset {
  id?:             number;
  nom:             string;
  categorie:       AssetCategory;
  type:            AssetType;
  codeInventaire:  string;              // MIN-0001, ECO-0002…
  localisation:    string;
  latitude?:       number;             // pour géolocalisation sur carte
  longitude?:      number;
  description?:    string;
  dateAcquisition: string;             // ISO date YYYY-MM-DD
  etat:            EtatAsset;
  photos:          string[];           // base64 data URLs
  parentAssetId?:  number;            // relation hiérarchique
  metadata:        Record<string, unknown>;  // champs dynamiques par type
  createdAt:       string;
  updatedAt:       string;
}

// ── DTOs ──────────────────────────────────────────────────────────────────────
export type CreateAssetDTO = Omit<Asset, 'id' | 'codeInventaire' | 'createdAt' | 'updatedAt'>;
export type UpdateAssetDTO = Partial<Omit<Asset, 'id' | 'createdAt'>>;

// ── Filtres ───────────────────────────────────────────────────────────────────
export interface AssetFilters {
  search?:       string;
  categorie?:    AssetCategory;
  type?:         AssetType;
  etat?:         EtatAsset;
  parentAssetId?: number | null;  // null = racines seulement
}

// ── Pagination ────────────────────────────────────────────────────────────────
export interface PaginatedResult<T> {
  items:      T[];
  total:      number;
  page:       number;
  pageSize:   number;
  totalPages: number;
}
