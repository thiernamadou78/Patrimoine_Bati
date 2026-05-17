import type { AssetCategory, AssetType } from '../types/asset.types';
import type { FormSchema } from './form.types';

import {
  ministereSchema, ecoleSchema, universiteSchema, hopitalSchema,
  prisonSchema, batimentAdministratifSchema, marcheSchema,
} from './immobilier.schemas';
import { terrainViergeSchema, terrainAgricoleSchema, stadeSchema } from './terrains.schemas';
import { bureauSchema, chaiseSchema, imprimanteSchema, climatiseurSchema, tableSchema, vehiculeSchema } from './mobiliers.schemas';

// ── Registre central : AssetType → FormSchema ────────────────────────────────
export const SCHEMA_REGISTRY: Record<AssetType, FormSchema> = {
  // IMMOBILIER
  ministere:              ministereSchema,
  ecole:                  ecoleSchema,
  universite:             universiteSchema,
  hopital:                hopitalSchema,
  prison:                 prisonSchema,
  batiment_administratif: batimentAdministratifSchema,
  marche:                 marcheSchema,
  // TERRAIN
  terrain_vierge:         terrainViergeSchema,
  terrain_agricole:       terrainAgricoleSchema,
  stade:                  stadeSchema,
  // MOBILIER
  bureau:                 bureauSchema,
  chaise:                 chaiseSchema,
  imprimante:             imprimanteSchema,
  climatiseur:            climatiseurSchema,
  table:                  tableSchema,
  vehicule:               vehiculeSchema,
};

// ── Types disponibles par catégorie ──────────────────────────────────────────
export const CATEGORIES_WITH_TYPES: Record<AssetCategory, AssetType[]> = {
  IMMOBILIER: ['ministere', 'ecole', 'universite', 'hopital', 'prison', 'batiment_administratif', 'marche'],
  TERRAIN:    ['terrain_vierge', 'terrain_agricole', 'stade'],
  MOBILIER:   ['bureau', 'chaise', 'imprimante', 'climatiseur', 'table', 'vehicule'],
};

// Re-exports pratiques pour éviter des imports profonds dans les consommateurs
export type { FormSchema, FormSection, FieldSchema, FieldCondition, FieldType } from './form.types';
