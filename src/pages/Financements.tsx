import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { StatutFinancementBadge } from '../components/ui/Badge';
import { formatDate, formatGNF } from '../lib/score';
import { Banknote } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const SOURCE_COLORS: Record<string, string> = {
  etat: '#10b981', banque: '#3b82f6', ong: '#8b5cf6', prive: '#f59e0b', autre: '#64748b',
};
const SOURCE_LABELS: Record<string, string> = {
  etat: 'État', banque: 'Banque', ong: 'ONG/Int.', prive: 'Privé', autre: 'Autre',
};

export default function Financements() {
  const batiments     = useLiveQuery(() => db.batiments.toArray(), []) ?? [];
  const financements  = useLiveQuery(() => db.financements.orderBy('dateObtention').reverse().toArray(), []) ?? [];
  const interventions = useLiveQuery(() => db.interventions.toArray(), []) ?? [];

  const totalRecu     = financements.filter(f => f.statut === 'recu').reduce((s, f) => s + f.montant, 0);
  const totalApprouve = financements.filter(f => f.statut === 'approuve').reduce((s, f) => s + f.montant, 0);
  const totalDemande  = financements.filter(f => f.statut === 'demande').reduce((s, f) => s + f.montant, 0);
  const totalBudget   = interventions.reduce((s, i) => s + i.cout, 0);

  // Pie chart data: par type de source
  const bySource: Record<string, number> = {};
  financements.forEach(f => {
    bySource[f.typeSource] = (bySource[f.typeSource] ?? 0) + f.montant;
  });
  const pieData = Object.entries(bySource).map(([key, montant]) => ({
    name: SOURCE_LABELS[key] ?? key, montant, key,
  }));

  const batNom = (id: number) => batiments.find(b => b.id === id)?.nom ?? '—';
  const intNom = (id?: number) => id ? (interventions.find(i => i.id === id)?.type ?? '—') : '—';

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Reçus', value: formatGNF(totalRecu), color: 'text-emerald-700', bg: 'bg-emerald-50' },
          { label: 'Approuvés', value: formatGNF(totalApprouve), color: 'text-amber-700', bg: 'bg-amber-50' },
          { label: 'En demande', value: formatGNF(totalDemande), color: 'text-blue-700', bg: 'bg-blue-50' },
          { label: 'Budget total travaux', value: formatGNF(totalBudget), color: 'text-slate-700', bg: 'bg-slate-100' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-xl p-4`}>
            <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
            <p className={`text-sm font-bold ${color} break-all`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pie chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Répartition par source de financement</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} dataKey="montant" nameKey="name" cx="50%" cy="50%" outerRadius={90}
                label={({ name, percent }) => `${name ?? ''} ${(((percent as number | undefined) ?? 0) * 100).toFixed(0)}%`}>
                {pieData.map((entry, i) => <Cell key={i} fill={SOURCE_COLORS[entry.key] ?? '#64748b'} />)}
              </Pie>
              <Tooltip formatter={(v) => formatGNF(Number(v))} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Taux de couverture */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Taux de couverture des interventions</h3>
          <div className="space-y-3">
            {interventions.slice(0, 6).map(inv => {
              const financement = financements.filter(f => f.interventionId === inv.id).reduce((s, f) => s + (f.statut === 'recu' ? f.montant : 0), 0);
              const pct = inv.cout > 0 ? Math.min(100, Math.round((financement / inv.cout) * 100)) : 0;
              return (
                <div key={inv.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-600 truncate max-w-[200px]">{inv.type} — {batNom(inv.batimentId)}</span>
                    <span className="font-semibold text-slate-700 flex-shrink-0 ml-2">{pct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${pct >= 80 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[700px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['Source', 'Bâtiment', 'Intervention', 'Montant', 'Type', 'Date', 'Statut', 'Notes'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {financements.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-12 text-slate-400">
                <Banknote size={32} className="mx-auto mb-2 opacity-40" />
                Aucun financement enregistré
              </td></tr>
            ) : financements.map(f => (
              <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-700">{f.source}</td>
                <td className="px-4 py-3 text-slate-600">{batNom(f.batimentId)}</td>
                <td className="px-4 py-3 text-slate-500 text-xs">{intNom(f.interventionId)}</td>
                <td className="px-4 py-3 font-semibold text-emerald-700 whitespace-nowrap">{formatGNF(f.montant)}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: SOURCE_COLORS[f.typeSource] + '20', color: SOURCE_COLORS[f.typeSource] }}>
                    {SOURCE_LABELS[f.typeSource] ?? f.typeSource}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">{formatDate(f.dateObtention)}</td>
                <td className="px-4 py-3"><StatutFinancementBadge statut={f.statut} /></td>
                <td className="px-4 py-3 text-slate-400 text-xs max-w-xs truncate">{f.notes ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
