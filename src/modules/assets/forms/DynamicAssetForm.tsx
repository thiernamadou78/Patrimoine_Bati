import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { MapPin, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { ASSET_CATEGORY_LABELS, ASSET_TYPE_LABELS, ETAT_LABELS, type AssetCategory, type AssetType, type CreateAssetDTO, type EtatAsset } from '../types/asset.types';
import { CATEGORIES_WITH_TYPES, SCHEMA_REGISTRY, type FieldSchema } from '../schemas/index';
import { useAssetsList } from '../hooks/useAssets';
import { renderField } from './fields/index';
import type { FieldCondition } from '../schemas/form.types';
import { geocodeLocalisation } from '../services/geocoding.service';

// ── Zod : schéma de base (champs communs à tous les types) ───────────────────
const baseSchema = z.object({
  nom:             z.string().min(1, 'Le nom est requis'),
  localisation:    z.string().min(1, 'La localisation est requise'),
  dateAcquisition: z.string().min(1, 'La date est requise'),
  etat:            z.enum(['bon', 'use', 'degrade', 'hors_service'] as const),
});

// ── Zod : schéma metadata construit dynamiquement depuis les FieldSchemas ─────
function buildMetadataSchema(activeFields: FieldSchema[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of activeFields) {
    if (f.type === 'photo' || f.type === 'boolean') continue;
    let s: z.ZodTypeAny = f.type === 'number' ? z.coerce.number() : z.string();
    if (!f.required) {
      s = z.union([s, z.literal(''), z.undefined()]);
    }
    shape[f.key] = s;
  }
  return z.object(shape).passthrough();
}

// ── Évaluation des conditions d'affichage ─────────────────────────────────────
function isVisible(cond: FieldCondition | undefined, metadata: Record<string, unknown>): boolean {
  if (!cond) return true;
  const v = metadata[cond.field];
  return cond.operator === 'eq' ? v === cond.value : v !== cond.value;
}

// ── État initial du formulaire ────────────────────────────────────────────────
const INIT_BASE = {
  nom:             '',
  categorie:       'IMMOBILIER' as AssetCategory,
  type:            'ministere'  as AssetType,
  localisation:    '',
  latitude:        '' as string | number,
  longitude:       '' as string | number,
  etat:            'bon'        as EtatAsset,
  dateAcquisition: new Date().toISOString().split('T')[0],
  description:     '',
  parentAssetId:   undefined as number | undefined,
};

// ── Props ────────────────────────────────────────────────────────────────────
interface Props {
  initialValues?: Partial<CreateAssetDTO>;
  onSubmit:       (data: CreateAssetDTO) => Promise<void>;
  onCancel:       () => void;
  parentAssetId?: number;
}

// ── Composant ────────────────────────────────────────────────────────────────
export function DynamicAssetForm({ initialValues, onSubmit, onCancel, parentAssetId }: Props) {
  const [base,      setBase]      = useState({ ...INIT_BASE, ...initialValues, parentAssetId: parentAssetId ?? initialValues?.parentAssetId });
  const [metadata,  setMetadata]  = useState<Record<string, unknown>>(initialValues?.metadata ?? {});
  const [photos,    setPhotos]    = useState<string[]>(initialValues?.photos ?? []);
  const [errors,    setErrors]    = useState<Record<string, string>>({});
  const [saving,    setSaving]    = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'success' | 'notfound' | 'error'>('idle');
  const [geoLabel,  setGeoLabel]  = useState('');

  const allAssets = useAssetsList() ?? [];

  // Géocodage automatique avec debounce 700 ms après la saisie de la localisation
  useEffect(() => {
    if (base.categorie === 'MOBILIER' || !base.localisation.trim()) return;
    const timer = setTimeout(async () => {
      setGeocoding(true);
      setGeoStatus('idle');
      setGeoLabel('');
      try {
        const result = await geocodeLocalisation(base.localisation);
        if (!result) {
          setGeoStatus('notfound');
        } else {
          setBase(b => ({ ...b, latitude: result.lat, longitude: result.lng }));
          setGeoStatus('success');
          setGeoLabel(result.displayName);
        }
      } catch {
        setGeoStatus('error');
      } finally {
        setGeocoding(false);
      }
    }, 700);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base.localisation, base.categorie]);

  // Ignore le premier render (mode édition : on garde les métadonnées existantes)
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    setMetadata({});
    setErrors(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(k => { if (k !== 'nom' && k !== 'localisation' && k !== 'dateAcquisition' && k !== 'etat') delete next[k]; });
      return next;
    });
  }, [base.type]);

  // Quand la catégorie change, on sélectionne le premier type de cette catégorie
  function handleCategorieChange(cat: AssetCategory) {
    const firstType = CATEGORIES_WITH_TYPES[cat][0];
    setBase(b => ({ ...b, categorie: cat, type: firstType }));
  }

  const activeSchema  = SCHEMA_REGISTRY[base.type];
  const allFields     = activeSchema.sections.flatMap(s => s.fields);
  const visibleFields = allFields.filter(f => isVisible(f.condition, metadata));

  // ── Validation + soumission ─────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    // Validation champs de base
    const baseResult = baseSchema.safeParse(base);
    if (!baseResult.success) {
      baseResult.error.issues.forEach(issue => {
        const key = issue.path[0] as string;
        newErrors[key] = issue.message;
      });
    }

    // Validation metadata (seulement les champs visibles)
    const metaSchema = buildMetadataSchema(visibleFields);
    const metaResult = metaSchema.safeParse(metadata);
    if (!metaResult.success) {
      metaResult.error.issues.forEach(issue => {
        const key = issue.path[0] as string;
        // Message lisible depuis le label du FieldSchema
        const field = visibleFields.find(f => f.key === key);
        newErrors[key] = field ? `${field.label} est requis` : issue.message;
      });
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        nom:             base.nom,
        categorie:       base.categorie,
        type:            base.type,
        localisation:    base.localisation,
        latitude:        base.latitude !== '' ? Number(base.latitude) : undefined,
        longitude:       base.longitude !== '' ? Number(base.longitude) : undefined,
        etat:            base.etat,
        dateAcquisition: base.dateAcquisition,
        description:     base.description || undefined,
        parentAssetId:   base.parentAssetId,
        photos,
        metadata,
      });
    } finally {
      setSaving(false);
    }
  }

  // ── Helpers de rendu ────────────────────────────────────────────────────────
  const sel = (
    label: string,
    key: keyof typeof base,
    options: { value: string; label: string }[],
    onChange?: (v: string) => void,
  ) => (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label} *</label>
      <select
        value={base[key] as string}
        onChange={e => onChange ? onChange(e.target.value) : setBase(b => ({ ...b, [key]: e.target.value }))}
        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {errors[key] && <p className="mt-1 text-xs text-red-500">{errors[key]}</p>}
    </div>
  );

  const txt = (label: string, key: keyof typeof base, opts?: { required?: boolean; placeholder?: string; type?: string }) => (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label}{opts?.required && ' *'}</label>
      <input
        type={opts?.type ?? 'text'}
        value={(base[key] as string) ?? ''}
        placeholder={opts?.placeholder}
        onChange={e => setBase(b => ({ ...b, [key]: e.target.value }))}
        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      {errors[key] && <p className="mt-1 text-xs text-red-500">{errors[key]}</p>}
    </div>
  );

  // Options pour les selects
  const categorieOptions = (Object.keys(ASSET_CATEGORY_LABELS) as AssetCategory[]).map(c => ({
    value: c, label: ASSET_CATEGORY_LABELS[c],
  }));
  const typeOptions = CATEGORIES_WITH_TYPES[base.categorie].map(t => ({
    value: t, label: ASSET_TYPE_LABELS[t],
  }));
  const etatOptions = (Object.keys(ETAT_LABELS) as EtatAsset[]).map(e => ({
    value: e, label: ETAT_LABELS[e],
  }));
  const parentOptions = allAssets.filter(a => a.id !== (initialValues as Asset | undefined)?.id);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* ── Section : Informations générales ── */}
      <div className="bg-slate-50 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-700">Informations générales</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Nom pleine largeur */}
          <div className="sm:col-span-2">
            {txt('Nom du bien', 'nom', { required: true, placeholder: 'Ex. : Ministère de l\'Éducation' })}
          </div>

          {/* Catégorie → Type (cascading) */}
          {sel('Catégorie', 'categorie', categorieOptions, v => handleCategorieChange(v as AssetCategory))}
          {sel('Type', 'type', typeOptions)}

          {/* Localisation — géocodage automatique après 700 ms */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Localisation *</label>
            <div className="relative">
              <input
                type="text"
                value={base.localisation}
                placeholder="Ex. : Conakry, Kaloum"
                onChange={e => { setBase(b => ({ ...b, localisation: e.target.value })); setGeoStatus('idle'); }}
                className="w-full px-3 py-2 pr-8 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {/* Indicateur de statut géocodage */}
              {base.categorie !== 'MOBILIER' && (
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  {geocoding                        && <Loader2      size={14} className="animate-spin text-slate-400" />}
                  {!geocoding && geoStatus === 'success'  && <CheckCircle2 size={14} className="text-emerald-500" />}
                  {!geocoding && geoStatus === 'notfound' && <AlertCircle  size={14} className="text-amber-500" />}
                  {!geocoding && geoStatus === 'error'    && <AlertCircle  size={14} className="text-red-400" />}
                  {!geocoding && geoStatus === 'idle'     && <MapPin       size={14} className="text-slate-300" />}
                </span>
              )}
            </div>
            {errors.localisation && <p className="mt-1 text-xs text-red-500">{errors.localisation}</p>}

            {/* Feedback texte sous le champ */}
            {geoStatus === 'success' && (
              <p className="mt-1 text-xs text-emerald-600 line-clamp-1">{geoLabel}</p>
            )}
            {geoStatus === 'notfound' && (
              <p className="mt-1 text-xs text-amber-600">Adresse introuvable — vérifiez l'orthographe</p>
            )}
            {geoStatus === 'error' && (
              <p className="mt-1 text-xs text-red-500">Erreur réseau, réessayez dans un instant</p>
            )}
          </div>

          {/* État */}
          {sel('État', 'etat', etatOptions)}

          {/* Date acquisition */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Date d'acquisition *</label>
            <input
              type="date"
              value={base.dateAcquisition}
              onChange={e => setBase(b => ({ ...b, dateAcquisition: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {errors.dateAcquisition && <p className="mt-1 text-xs text-red-500">{errors.dateAcquisition}</p>}
          </div>

          {/* Coordonnées GPS — remplies automatiquement par le géocodage */}
          {base.categorie !== 'MOBILIER' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Latitude <span className="text-slate-400 font-normal">(automatique)</span>
                </label>
                <input
                  type="number"
                  step="any"
                  value={base.latitude as string}
                  disabled
                  placeholder="Rempli via la localisation"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-400 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Longitude <span className="text-slate-400 font-normal">(automatique)</span>
                </label>
                <input
                  type="number"
                  step="any"
                  value={base.longitude as string}
                  disabled
                  placeholder="Rempli via la localisation"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-400 cursor-not-allowed"
                />
              </div>
            </>
          )}

          {/* Bien parent */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Bien parent (optionnel)</label>
            <select
              value={base.parentAssetId ?? ''}
              onChange={e => setBase(b => ({ ...b, parentAssetId: e.target.value ? Number(e.target.value) : undefined }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="">— Aucun parent —</option>
              {parentOptions.map(a => (
                <option key={a.id} value={a.id}>{a.codeInventaire} — {a.nom}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
            <textarea
              rows={2}
              value={base.description}
              placeholder="Description générale du bien…"
              onChange={e => setBase(b => ({ ...b, description: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            />
          </div>
        </div>
      </div>

      {/* ── Sections dynamiques (selon le type sélectionné) ── */}
      {activeSchema.sections.map(section => {
        const sectionVisibleFields = section.fields.filter(f => isVisible(f.condition, metadata));
        if (sectionVisibleFields.length === 0) return null;
        return (
          <div key={section.title} className="bg-slate-50 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-700">{section.title}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sectionVisibleFields.map(field => (
                <div key={field.key} className={field.type === 'textarea' || field.type === 'boolean' ? 'sm:col-span-2' : ''}>
                  {renderField(
                    field,
                    metadata[field.key],
                    v => setMetadata(m => ({ ...m, [field.key]: v })),
                    errors[field.key],
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* ── Section Photos ── */}
      <div className="bg-slate-50 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Photos</h3>
        {renderField(
          { key: 'photos', label: 'Photos', type: 'photo' },
          photos,
          v => setPhotos(v as string[]),
        )}
      </div>

      {/* ── Actions ── */}
      <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-60 transition-colors"
        >
          {saving ? 'Enregistrement…' : 'Enregistrer le bien'}
        </button>
      </div>
    </form>
  );
}

// Type helper pour le filtre du parent
interface Asset { id?: number }
