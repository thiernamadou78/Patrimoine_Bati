import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { StatutInterventionBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { formatDate, formatGNF } from '../lib/score';
import { Plus, Wrench } from 'lucide-react';
import type { StatutIntervention } from '../types';

export default function Interventions() {
  const [filterStatut, setFilterStatut] = useState<StatutIntervention | ''>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    batimentId: '', type: '', description: '', dateDebut: '',
    dateFin: '', cout: '', responsable: '', entreprise: '',
    statut: 'planifiee' as StatutIntervention,
  });

  const batiments = useLiveQuery(() => db.batiments.toArray(), []) ?? [];
  const interventions = useLiveQuery(async () => {
    let all = await db.interventions.toArray();
    if (filterStatut) all = all.filter(i => i.statut === filterStatut);
    return all.sort((a, b) => b.dateDebut.localeCompare(a.dateDebut));
  }, [filterStatut]) ?? [];

  const total = interventions.reduce((s, i) => s + i.cout, 0);

  const handleAdd = async () => {
    if (!form.batimentId || !form.type || !form.dateDebut) return;
    await db.interventions.add({
      batimentId: Number(form.batimentId),
      type: form.type,
      description: form.description,
      dateDebut: form.dateDebut,
      dateFin: form.dateFin || undefined,
      cout: Number(form.cout) || 0,
      devise: 'GNF',
      statut: form.statut,
      responsable: form.responsable,
      entreprise: form.entreprise || undefined,
    });
    setModalOpen(false);
    setForm({ batimentId: '', type: '', description: '', dateDebut: '', dateFin: '', cout: '', responsable: '', entreprise: '', statut: 'planifiee' });
  };

  const batNom = (id: number) => batiments.find(b => b.id === id)?.nom ?? '—';

  return (
    <div className="space-y-5">
      {/* Résumé budgétaire */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total planifié', value: formatGNF(interventions.filter(i=>i.statut==='planifiee').reduce((s,i)=>s+i.cout,0)), color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'En cours', value: formatGNF(interventions.filter(i=>i.statut==='en_cours').reduce((s,i)=>s+i.cout,0)), color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Terminé', value: formatGNF(interventions.filter(i=>i.statut==='terminee').reduce((s,i)=>s+i.cout,0)), color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Budget total', value: formatGNF(interventions.reduce((s,i)=>s+i.cout,0)), color: 'text-slate-700', bg: 'bg-slate-100' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-xl p-4`}>
            <p className={`text-xs font-medium text-slate-500 mb-1`}>{label}</p>
            <p className={`text-sm font-bold ${color} break-all`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Filtres + Ajouter */}
      <div className="flex flex-wrap items-center gap-3">
        <select value={filterStatut} onChange={e => setFilterStatut(e.target.value as StatutIntervention | '')}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
          <option value="">Tous les statuts</option>
          <option value="planifiee">Planifiée</option>
          <option value="en_cours">En cours</option>
          <option value="terminee">Terminée</option>
          <option value="annulee">Annulée</option>
        </select>
        <button onClick={() => setModalOpen(true)}
          className="ml-auto flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} />Ajouter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[750px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['Type / Description', 'Bâtiment', 'Début', 'Fin', 'Coût', 'Statut', 'Responsable'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {interventions.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-slate-400">
                <Wrench size={32} className="mx-auto mb-2 opacity-40" />
                Aucune intervention trouvée
              </td></tr>
            ) : interventions.map(i => (
              <tr key={i.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-700">{i.type}</div>
                  <div className="text-xs text-slate-400 max-w-xs truncate">{i.description}</div>
                  {i.entreprise && <div className="text-xs text-slate-400">{i.entreprise}</div>}
                </td>
                <td className="px-4 py-3 text-slate-600">{batNom(i.batimentId)}</td>
                <td className="px-4 py-3 text-slate-600">{formatDate(i.dateDebut)}</td>
                <td className="px-4 py-3 text-slate-500">{i.dateFin ? formatDate(i.dateFin) : '—'}</td>
                <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">{formatGNF(i.cout)}</td>
                <td className="px-4 py-3"><StatutInterventionBadge statut={i.statut} /></td>
                <td className="px-4 py-3 text-slate-600">{i.responsable}</td>
              </tr>
            ))}
          </tbody>
          {interventions.length > 0 && (
            <tfoot className="bg-slate-50 border-t border-slate-200">
              <tr>
                <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-slate-600">Total affiché</td>
                <td className="px-4 py-3 text-sm font-bold text-emerald-700">{formatGNF(total)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nouvelle intervention" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Bâtiment *</label>
              <select value={form.batimentId} onChange={e => setForm(f => ({ ...f, batimentId: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="">Sélectionner…</option>
                {batiments.map(b => <option key={b.id} value={b.id}>{b.nom}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type *</label>
              <input type="text" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                placeholder="ex. Réhabilitation, Urgence…"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date début *</label>
              <input type="date" value={form.dateDebut} onChange={e => setForm(f => ({ ...f, dateDebut: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date fin (prévue)</label>
              <input type="date" value={form.dateFin} onChange={e => setForm(f => ({ ...f, dateFin: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Coût (GNF)</label>
              <input type="number" value={form.cout} onChange={e => setForm(f => ({ ...f, cout: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Statut</label>
              <select value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value as StatutIntervention }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="planifiee">Planifiée</option>
                <option value="en_cours">En cours</option>
                <option value="terminee">Terminée</option>
                <option value="annulee">Annulée</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Responsable</label>
              <input type="text" value={form.responsable} onChange={e => setForm(f => ({ ...f, responsable: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Entreprise</label>
              <input type="text" value={form.entreprise} onChange={e => setForm(f => ({ ...f, entreprise: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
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
