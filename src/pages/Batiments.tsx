import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, MapPin, Building2, Plus } from 'lucide-react';
import { useBatiments, useRegions, useTypes } from '../hooks/useBatiments';
import { ScoreBar } from '../components/ui/ScoreBar';
import { StatutBatimentBadge } from '../components/ui/Badge';
import { AjouterBatimentModal } from '../components/batiments/AjouterBatimentModal';
import type { BatimentStatut } from '../types';

const ETAT_OPTIONS = ['État', 'ONG', 'Collectivité', 'Bailleur', 'Mécène privé'];

export default function Batiments() {
  const [search,      setSearch]      = useState('');
  const [region,      setRegion]      = useState('');
  const [statut,      setStatut]      = useState<BatimentStatut | ''>('');
  const [type,        setType]        = useState('');
  const [etat,        setEtat]        = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showAjouter, setShowAjouter] = useState(false);

  const batiments = useBatiments({
    search: search  || undefined,
    region: region  || undefined,
    statut: (statut || undefined) as BatimentStatut | undefined,
    type:   type    || undefined,
    etat:   etat    || undefined,
  }) ?? [];

  const regions = useRegions() ?? [];
  const types   = useTypes()   ?? [];

  return (
    <div className="space-y-5">
      {/* Barre de recherche */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, code, région…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters(f => !f)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${showFilters ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}
        >
          <SlidersHorizontal size={15} />
          Filtres
        </button>
        <button
          type="button"
          onClick={() => setShowAjouter(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors whitespace-nowrap"
        >
          <Plus size={15} />
          Ajouter
        </button>
      </div>

      {/* Filtres */}
      {showFilters && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label htmlFor="f-region" className="block text-xs font-medium text-slate-600 mb-1">Région</label>
            <select id="f-region" value={region} onChange={e => setRegion(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
              <option value="">Toutes</option>
              {regions.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-type" className="block text-xs font-medium text-slate-600 mb-1">Type</label>
            <select id="f-type" value={type} onChange={e => setType(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
              <option value="">Tous</option>
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-etat" className="block text-xs font-medium text-slate-600 mb-1">Source</label>
            <select id="f-etat" value={etat} onChange={e => setEtat(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
              <option value="">Toutes</option>
              {ETAT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-statut" className="block text-xs font-medium text-slate-600 mb-1">Statut</label>
            <select id="f-statut" value={statut} onChange={e => setStatut(e.target.value as BatimentStatut | '')}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
              <option value="">Tous</option>
              <option value="actif">Actif</option>
              <option value="ferme">Fermé</option>
              <option value="renovation">Rénovation</option>
              <option value="demolition">Démolition</option>
            </select>
          </div>
        </div>
      )}

      <p className="text-sm text-slate-500">
        <span className="font-semibold text-slate-700">{batiments.length}</span> bâtiment(s) trouvé(s)
      </p>

      {/* Grille */}
      {batiments.length === 0 ? (
        <div className="text-center py-16">
          <Building2 size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">Aucun bâtiment trouvé</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {batiments.map(bat => (
            <Link
              key={bat.id}
              to={`/batiments/${bat.id}`}
              className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all p-5 block group"
            >
              <div className="flex items-start justify-between mb-1">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors truncate">
                    {bat.nom}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{bat.code} · {bat.type}</p>
                </div>
                <StatutBatimentBadge statut={bat.statut} />
              </div>

              <div className="flex items-center gap-1 text-xs text-slate-500 mb-4 mt-2">
                <MapPin size={11} />
                <span className="truncate">{bat.region}{bat.prefecture ? ` / ${bat.prefecture}` : ''}</span>
              </div>

              <ScoreBar score={bat.score} size="sm" />

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span>{bat.etat}</span>
                {bat.superficie && <span>{bat.superficie.toLocaleString('fr-FR')} m²</span>}
                {bat.anneeConstruction && <span>{bat.anneeConstruction}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}

      <AjouterBatimentModal open={showAjouter} onClose={() => setShowAjouter(false)} />
    </div>
  );
}
