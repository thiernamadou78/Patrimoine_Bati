import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Package, Plus, Upload } from 'lucide-react';
import { useAssetsList } from '../hooks/useAssets';
import { AssetCard } from '../components/AssetCard';
import { ASSET_CATEGORY_LABELS, ASSET_TYPE_LABELS, ETAT_LABELS } from '../types/asset.types';
import type { AssetCategory, AssetFilters, AssetType, EtatAsset } from '../types/asset.types';
import { CATEGORIES_WITH_TYPES } from '../schemas/index';

const PAGE_SIZE = 12;

export default function AssetsPage() {
  const [search,      setSearch]      = useState('');
  const [categorie,   setCategorie]   = useState<AssetCategory | ''>('');
  const [type,        setType]        = useState<AssetType | ''>('');
  const [etat,        setEtat]        = useState<EtatAsset | ''>('');
  const [showFilters, setShowFilters] = useState(false);
  const [page,        setPage]        = useState(1);

  const filters: AssetFilters = {
    search:    search    || undefined,
    categorie: categorie || undefined,
    type:      type      || undefined,
    etat:      etat      || undefined,
  };

  const allAssets  = useAssetsList(filters) ?? [];
  const total      = allAssets.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const assets     = allAssets.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const typeOptions = categorie ? CATEGORIES_WITH_TYPES[categorie] : [];

  function handleCategorieChange(val: AssetCategory | '') {
    setCategorie(val);
    setType('');
    setPage(1);
  }

  return (
    <div className="space-y-5">

      {/* ── Barre de recherche ── */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, code, localisation…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters(f => !f)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${
            showFilters ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal size={15} />
          Filtres
        </button>
        <Link
          to="/assets/import"
          className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
        >
          <Upload size={15} />
          Import Excel
        </Link>
        <Link
          to="/assets/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors whitespace-nowrap"
        >
          <Plus size={15} />
          Nouvel actif
        </Link>
      </div>

      {/* ── Panneau filtres ── */}
      {showFilters && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Catégorie</label>
            <select
              aria-label="Catégorie"
              value={categorie}
              onChange={e => handleCategorieChange(e.target.value as AssetCategory | '')}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="">Toutes</option>
              {(Object.keys(ASSET_CATEGORY_LABELS) as AssetCategory[]).map(c => (
                <option key={c} value={c}>{ASSET_CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Type</label>
            <select
              aria-label="Type"
              value={type}
              onChange={e => { setType(e.target.value as AssetType | ''); setPage(1); }}
              disabled={!categorie}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white disabled:opacity-40"
            >
              <option value="">Tous</option>
              {typeOptions.map(t => (
                <option key={t} value={t}>{ASSET_TYPE_LABELS[t]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">État</label>
            <select
              aria-label="État"
              value={etat}
              onChange={e => { setEtat(e.target.value as EtatAsset | ''); setPage(1); }}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="">Tous</option>
              {(Object.keys(ETAT_LABELS) as EtatAsset[]).map(e => (
                <option key={e} value={e}>{ETAT_LABELS[e]}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* ── Compteur ── */}
      <p className="text-sm text-slate-500">
        <span className="font-semibold text-slate-700">{total}</span> actif(s) trouvé(s)
      </p>

      {/* ── Grille ── */}
      {assets.length === 0 ? (
        <div className="text-center py-16">
          <Package size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">Aucun actif trouvé</p>
          <Link to="/assets/new" className="mt-3 inline-block text-sm text-emerald-600 hover:underline">
            Ajouter le premier actif
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {assets.map(a => <AssetCard key={a.id} asset={a} />)}
        </div>
      )}

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors"
          >
            ← Précédent
          </button>
          <span className="text-sm text-slate-500">Page {page} / {totalPages}</span>
          <button
            type="button"
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors"
          >
            Suivant →
          </button>
        </div>
      )}
    </div>
  );
}
