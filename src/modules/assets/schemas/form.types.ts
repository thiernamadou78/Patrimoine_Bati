import type { AssetType } from '../types/asset.types';

// ── Types de champs ───────────────────────────────────────────────────────────
export type FieldType =
  | 'text' | 'number' | 'select' | 'date'
  | 'textarea' | 'boolean' | 'photo';

// ── Condition d'affichage ─────────────────────────────────────────────────────
export interface FieldCondition {
  field:    string;
  operator: 'eq' | 'neq';
  value:    unknown;
}

// ── Schéma d'un champ ─────────────────────────────────────────────────────────
export interface FieldSchema {
  key:          string;
  label:        string;
  type:         FieldType;
  required?:    boolean;
  placeholder?: string;
  unit?:        string;           // affiché après l'input (ex. m², km, BTU)
  options?:     { value: string; label: string }[];
  condition?:   FieldCondition;   // champ affiché seulement si condition vraie
  defaultValue?: unknown;
}

// ── Section du formulaire ─────────────────────────────────────────────────────
export interface FormSection {
  title:  string;
  fields: FieldSchema[];
}

// ── Schéma complet d'un type de bien ─────────────────────────────────────────
export interface FormSchema {
  type:     AssetType;
  sections: FormSection[];         // sections vides = aucun champ spécifique
}
