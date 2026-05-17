// ── Types bruts sortis du parser Excel ───────────────────────────────────────
export interface RawRow {
  rowIndex:        number;                    // numéro de ligne Excel (1-based, header = 1)
  nom?:            string;
  categorie?:      string;
  type?:           string;
  parentNom?:      string;                    // nom du parent DANS ce fichier
  localisation?:   string;
  etat?:           string;
  dateAcquisition?: string;
  description?:    string;
  metadata:        Record<string, unknown>;   // colonnes extra → metadata dynamique
}

// ── Statut de validation d'une ligne ─────────────────────────────────────────
export type RowStatus = 'valid' | 'invalid';

export interface ValidatedRow extends RawRow {
  status:         RowStatus;
  errors:         string[];
  // après géocodage
  latitude?:      number;
  longitude?:     number;
  // après insertion
  insertedId?:    number;
  insertStatus?:  'success' | 'error';
  insertError?:   string;
}

// ── Résumé final ──────────────────────────────────────────────────────────────
export interface ImportSummary {
  total:    number;
  valid:    number;
  invalid:  number;
  geocoded: number;
  inserted: number;
  failed:   number;
}

// ── Phase courante du wizard ──────────────────────────────────────────────────
export type WizardStep = 'upload' | 'preview' | 'import' | 'result';

export interface ImportProgress {
  phase:   'geocoding' | 'inserting';
  current: number;
  total:   number;
  label:   string;
}
