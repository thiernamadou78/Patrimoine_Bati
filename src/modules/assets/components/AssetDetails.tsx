import { Link } from 'react-router-dom';
import { MapPin, Calendar, Tag, Building2, Package, TreePine } from 'lucide-react';
import {
  ASSET_TYPE_LABELS, ASSET_CATEGORY_LABELS, ETAT_COLORS, ETAT_LABELS, type Asset,
} from '../types/asset.types';
import { SCHEMA_REGISTRY } from '../schemas/index';
import { AssetCard } from './AssetCard';

function CategoryIcon({ categorie }: { categorie: Asset['categorie'] }) {
  if (categorie === 'IMMOBILIER') return <Building2 size={20} className="text-slate-400" />;
  if (categorie === 'TERRAIN')    return <TreePine   size={20} className="text-slate-400" />;
  return                                 <Package    size={20} className="text-slate-400" />;
}

interface Props {
  asset:    Asset;
  children: Asset[];
}

export function AssetDetails({ asset, children }: Props) {
  const schema = SCHEMA_REGISTRY[asset.type];

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-start gap-4">
          {/* Photo principale ou icône */}
          <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
            {asset.photos[0]
              ? <img src={asset.photos[0]} alt="" className="w-full h-full object-cover" />
              : <CategoryIcon categorie={asset.categorie} />
            }
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-mono text-slate-400">{asset.codeInventaire}</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ETAT_COLORS[asset.etat]}`}>
                {ETAT_LABELS[asset.etat]}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 truncate">{asset.nom}</h1>
            <div className="flex flex-wrap gap-3 mt-2 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <Tag size={13} />
                {ASSET_CATEGORY_LABELS[asset.categorie]} · {ASSET_TYPE_LABELS[asset.type]}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={13} />
                {asset.localisation}
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={13} />
                {new Date(asset.dateAcquisition).toLocaleDateString('fr-FR')}
              </span>
            </div>
          </div>
        </div>

        {asset.description && (
          <p className="mt-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
            {asset.description}
          </p>
        )}
      </div>

      {/* ── Caractéristiques dynamiques ── */}
      {schema.sections.map(section => {
        const entries = section.fields
          .map(f => ({ label: f.label, value: asset.metadata[f.key], unit: f.unit, type: f.type }))
          .filter(e => e.value !== undefined && e.value !== null && e.value !== '');

        if (entries.length === 0) return null;

        return (
          <div key={section.title} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">{section.title}</h2>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3">
              {entries.map(({ label, value, unit, type }) => (
                <div key={label}>
                  <dt className="text-xs text-slate-400">{label}</dt>
                  <dd className="text-sm font-medium text-slate-800 mt-0.5">
                    {type === 'boolean'
                      ? (value ? 'Oui' : 'Non')
                      : `${value}${unit ? ' ' + unit : ''}`
                    }
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}

      {/* ── Photos ── */}
      {asset.photos.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Photos ({asset.photos.length})</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {asset.photos.map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => window.open(src, '_blank')}
                className="aspect-square rounded-lg overflow-hidden border border-slate-200 hover:opacity-90 transition-opacity"
              >
                <img src={src} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Actifs associés (enfants) ── */}
      {children.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            Actifs associés ({children.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {children.map(child => <AssetCard key={child.id} asset={child} />)}
          </div>
        </div>
      )}

      {/* CTA ajouter sous-actif */}
      <div className="flex justify-center">
        <Link
          to={`/assets/new?parentId=${asset.id}`}
          className="text-sm text-emerald-600 hover:text-emerald-700 font-medium underline underline-offset-2"
        >
          + Ajouter un actif dans ce bien
        </Link>
      </div>
    </div>
  );
}
