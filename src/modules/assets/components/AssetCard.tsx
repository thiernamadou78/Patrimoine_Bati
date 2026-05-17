import { Link } from 'react-router-dom';
import { Building2, Package, TreePine, MapPin, Calendar } from 'lucide-react';
import { ASSET_TYPE_LABELS, ASSET_CATEGORY_LABELS, ETAT_COLORS, ETAT_LABELS, type Asset } from '../types/asset.types';

function CategoryIcon({ categorie }: { categorie: Asset['categorie'] }) {
  if (categorie === 'IMMOBILIER') return <Building2 size={28} className="text-slate-300" />;
  if (categorie === 'TERRAIN')    return <TreePine   size={28} className="text-slate-300" />;
  return                                 <Package    size={28} className="text-slate-300" />;
}

export function AssetCard({ asset }: { asset: Asset }) {
  const thumb = asset.photos[0];

  return (
    <Link
      to={`/assets/${asset.id}`}
      className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all p-5 block group"
    >
      <div className="flex items-start gap-3 mb-3">
        {/* Miniature ou icône */}
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
          {thumb
            ? <img src={thumb} alt="" className="w-full h-full object-cover" />
            : <CategoryIcon categorie={asset.categorie} />
          }
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-slate-400 font-mono">{asset.codeInventaire}</p>
              <h3 className="font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors truncate text-sm leading-tight mt-0.5">
                {asset.nom}
              </h3>
            </div>
            <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${ETAT_COLORS[asset.etat]}`}>
              {ETAT_LABELS[asset.etat]}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-1.5 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-medium">
            {ASSET_CATEGORY_LABELS[asset.categorie]}
          </span>
          <span className="text-slate-300">·</span>
          <span>{ASSET_TYPE_LABELS[asset.type]}</span>
        </div>
        <div className="flex items-center gap-1">
          <MapPin size={11} className="shrink-0" />
          <span className="truncate">{asset.localisation}</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar size={11} className="shrink-0" />
          <span>{new Date(asset.dateAcquisition).toLocaleDateString('fr-FR')}</span>
        </div>
      </div>
    </Link>
  );
}
