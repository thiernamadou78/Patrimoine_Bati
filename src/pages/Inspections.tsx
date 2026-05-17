import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { StatutInspectionBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { formatDate, scoreHexColor } from '../lib/score';
import { Plus, ClipboardList } from 'lucide-react';
import type { StatutInspection } from '../types';

export default function Inspections() {
  const [filterStatut, setFilterStatut] = useState<StatutInspection | ''>('');
  const [filterBatId, setFilterBatId] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ batimentId: '', date: '', inspecteur: '', notes: '', scoreGlobal: '', statut: 'programmee' as StatutInspection });

  const batiments  = useLiveQuery(() => db.batiments.toArray(), []) ?? [];
  const inspections = useLiveQuery(async () => {
    let all = await db.inspections.toArray();
    if (filterStatut) all = all.filter(i => i.statut === filterStatut);
    if (filterBatId) all = all.filter(i => i.batimentId === Number(filterBatId));
    return all.sort((a, b) => b.date.localeCompare(a.date));
  }, [filterStatut, filterBatId]) ?? [];

  const handleAdd = async () => {
    if (!form.batimentId || !form.date || !form.inspecteur) return;
    await db.inspections.add({
      batimentId: Number(form.batimentId),
      date: form.date,
      inspecteur: form.inspecteur,
      notes: form.notes,
      scoreGlobal: Number(form.scoreGlobal) || 0,
      statut: form.statut,
    });
    setModalOpen(false);
    setForm({ batimentId: '', date: '', inspecteur: '', notes: '', scoreGlobal: '', statut: 'programmee' });
  };

  const batNom = (id: number) => batiments.find(b => b.id === id)?.nom ?? '—';

  return (
    <div className="space-y-5">
      {/* Filtres + Ajouter */}
      <div className="flex flex-wrap items-center gap-3">
        <select value={filterStatut} onChange={e => setFilterStatut(e.target.value as StatutInspection | '')}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
          <option value="">Tous les statuts</option>
          <option value="programmee">Programmée</option>
          <option value="en_cours">En cours</option>
          <option value="terminee">Terminée</option>
        </select>
        <select value={filterBatId} onChange={e => setFilterBatId(e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
          <option value="">Tous les bâtiments</option>
          {batiments.map(b => <option key={b.id} value={b.id}>{b.nom}</option>)}
        </select>
        <button onClick={() => setModalOpen(true)}
          className="ml-auto flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} />Ajouter
        </button>
      </div>

      <p className="text-sm text-slate-500"><span className="font-semibold text-slate-700">{inspections.length}</span> inspection(s)</p>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['Date', 'Bâtiment', 'Inspecteur', 'Score', 'Statut', 'Notes'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inspections.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">
                <ClipboardList size={32} className="mx-auto mb-2 opacity-40" />
                Aucune inspection trouvée
              </td></tr>
            ) : inspections.map(i => (
              <tr key={i.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-700">{formatDate(i.date)}</td>
                <td className="px-4 py-3 text-slate-600">{batNom(i.batimentId)}</td>
                <td className="px-4 py-3 text-slate-600">{i.inspecteur}</td>
                <td className="px-4 py-3">
                  {i.scoreGlobal > 0 ? (
                    <span className="font-bold text-sm" style={{ color: scoreHexColor(i.scoreGlobal) }}>{i.scoreGlobal}/100</span>
                  ) : <span className="text-slate-300">—</span>}
                </td>
                <td className="px-4 py-3"><StatutInspectionBadge statut={i.statut} /></td>
                <td className="px-4 py-3 text-slate-500 max-w-xs truncate">{i.notes || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nouvelle inspection">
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
              <label className="block text-sm font-medium text-slate-700 mb-1">Date *</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Statut</label>
              <select value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value as StatutInspection }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="programmee">Programmée</option>
                <option value="en_cours">En cours</option>
                <option value="terminee">Terminée</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Inspecteur *</label>
            <input type="text" value={form.inspecteur} onChange={e => setForm(f => ({ ...f, inspecteur: e.target.value }))}
              placeholder="Nom de l'inspecteur"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Score global (0-100)</label>
            <input type="number" min="0" max="100" value={form.scoreGlobal}
              onChange={e => setForm(f => ({ ...f, scoreGlobal: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
            <textarea rows={3} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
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
