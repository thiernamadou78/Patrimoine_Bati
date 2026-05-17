import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { GraviteBadge, StatutAnomalieBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { formatDate } from '../lib/score';
import { Plus, AlertTriangle } from 'lucide-react';
import type { GraviteAnomalie, StatutAnomalie } from '../types';

export default function Anomalies() {
  const [filterGravite, setFilterGravite] = useState<GraviteAnomalie | ''>('');
  const [filterStatut, setFilterStatut] = useState<StatutAnomalie | ''>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    batimentId: '', type: '', gravite: 'moyenne' as GraviteAnomalie,
    description: '', statut: 'ouverte' as StatutAnomalie, localisation: '',
  });

  const batiments = useLiveQuery(() => db.batiments.toArray(), []) ?? [];
  const anomalies = useLiveQuery(async () => {
    let all = await db.anomalies.toArray();
    if (filterGravite) all = all.filter(a => a.gravite === filterGravite);
    if (filterStatut) all = all.filter(a => a.statut === filterStatut);
    return all.sort((a, b) => {
      const order = { critique: 0, haute: 1, moyenne: 2, faible: 3 };
      return (order[a.gravite] ?? 9) - (order[b.gravite] ?? 9);
    });
  }, [filterGravite, filterStatut]) ?? [];

  const allAnomalies = useLiveQuery(() => db.anomalies.toArray(), []) ?? [];

  const handleAdd = async () => {
    if (!form.batimentId || !form.type || !form.description) return;
    await db.anomalies.add({
      batimentId: Number(form.batimentId),
      type: form.type,
      gravite: form.gravite,
      description: form.description,
      statut: form.statut,
      localisation: form.localisation,
      dateDetection: new Date().toISOString().split('T')[0],
    });
    setModalOpen(false);
    setForm({ batimentId: '', type: '', gravite: 'moyenne', description: '', statut: 'ouverte', localisation: '' });
  };

  const updateStatut = async (id: number, statut: StatutAnomalie) => {
    await db.anomalies.update(id, {
      statut,
      ...(statut === 'resolue' ? { dateResolution: new Date().toISOString().split('T')[0] } : {}),
    });
  };

  const batNom = (id: number) => batiments.find(b => b.id === id)?.nom ?? '—';

  return (
    <div className="space-y-5">
      {/* KPIs rapides */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Critiques', count: allAnomalies.filter(a => a.gravite === 'critique' && a.statut !== 'resolue').length, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Hautes',    count: allAnomalies.filter(a => a.gravite === 'haute'    && a.statut !== 'resolue').length, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Moyennes',  count: allAnomalies.filter(a => a.gravite === 'moyenne'  && a.statut !== 'resolue').length, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Résolues',  count: allAnomalies.filter(a => a.statut === 'resolue').length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map(({ label, count, color, bg }) => (
          <div key={label} className={`${bg} rounded-xl p-4 text-center`}>
            <p className={`text-2xl font-bold ${color}`}>{count}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Filtres + Ajouter */}
      <div className="flex flex-wrap items-center gap-3">
        <select value={filterGravite} onChange={e => setFilterGravite(e.target.value as GraviteAnomalie | '')}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
          <option value="">Toutes gravités</option>
          <option value="critique">Critique</option>
          <option value="haute">Haute</option>
          <option value="moyenne">Moyenne</option>
          <option value="faible">Faible</option>
        </select>
        <select value={filterStatut} onChange={e => setFilterStatut(e.target.value as StatutAnomalie | '')}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
          <option value="">Tous les statuts</option>
          <option value="ouverte">Ouverte</option>
          <option value="en_cours">En cours</option>
          <option value="resolue">Résolue</option>
          <option value="ignoree">Ignorée</option>
        </select>
        <button onClick={() => setModalOpen(true)}
          className="ml-auto flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} />Signaler
        </button>
      </div>

      <p className="text-sm text-slate-500"><span className="font-semibold text-slate-700">{anomalies.length}</span> anomalie(s)</p>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[700px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['Type', 'Bâtiment', 'Localisation', 'Gravité', 'Statut', 'Détecté le', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {anomalies.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-slate-400">
                <AlertTriangle size={32} className="mx-auto mb-2 opacity-40" />
                Aucune anomalie trouvée
              </td></tr>
            ) : anomalies.map(a => (
              <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-700">
                  <div>{a.type}</div>
                  <div className="text-xs text-slate-400 truncate max-w-xs">{a.description}</div>
                </td>
                <td className="px-4 py-3 text-slate-600">{batNom(a.batimentId)}</td>
                <td className="px-4 py-3 text-slate-500 text-xs">{a.localisation}</td>
                <td className="px-4 py-3"><GraviteBadge gravite={a.gravite} /></td>
                <td className="px-4 py-3"><StatutAnomalieBadge statut={a.statut} /></td>
                <td className="px-4 py-3 text-slate-500">{formatDate(a.dateDetection)}</td>
                <td className="px-4 py-3">
                  {a.statut !== 'resolue' && (
                    <select value={a.statut} onChange={e => updateStatut(a.id!, e.target.value as StatutAnomalie)}
                      className="text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white">
                      <option value="ouverte">Ouverte</option>
                      <option value="en_cours">En cours</option>
                      <option value="resolue">Résolue</option>
                      <option value="ignoree">Ignorée</option>
                    </select>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Signaler une anomalie">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Bâtiment *</label>
            <select value={form.batimentId} onChange={e => setForm(f => ({ ...f, batimentId: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
              <option value="">Sélectionner…</option>
              {batiments.map(b => <option key={b.id} value={b.id}>{b.nom}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type *</label>
              <input type="text" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                placeholder="ex. Fissures, Infiltration…"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Gravité</label>
              <select value={form.gravite} onChange={e => setForm(f => ({ ...f, gravite: e.target.value as GraviteAnomalie }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="faible">Faible</option>
                <option value="moyenne">Moyenne</option>
                <option value="haute">Haute</option>
                <option value="critique">Critique</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Localisation</label>
            <input type="text" value={form.localisation} onChange={e => setForm(f => ({ ...f, localisation: e.target.value }))}
              placeholder="ex. Aile Est — Niveau 2"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description *</label>
            <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">Annuler</button>
            <button onClick={handleAdd}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">Enregistrer</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
