import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { formatDate } from '../lib/score';
import { Eye } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend,
} from 'recharts';

export default function Frequentation() {
  const [selectedBat, setSelectedBat] = useState<number | ''>('');

  const batiments = useLiveQuery(() => db.batiments.toArray(), []) ?? [];
  const allFreq   = useLiveQuery(() => db.frequentation.orderBy('date').toArray(), []) ?? [];

  const filteredFreq = selectedBat
    ? allFreq.filter(f => f.batimentId === selectedBat)
    : allFreq;

  // Monthly aggregated data for chart
  const monthlyMap: Record<string, number> = {};
  filteredFreq.forEach(f => {
    const month = f.date.slice(0, 7);
    monthlyMap[month] = (monthlyMap[month] ?? 0) + f.nombreVisiteurs;
  });
  const chartData = Object.entries(monthlyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, total]) => ({
      month: new Date(month + '-01').toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
      total,
    }));

  // Per-building monthly data for multi-series chart (top 4 buildings)
  const topBatiments = [...batiments].slice(0, 4);
  const multiData: Record<string, Record<string, number>> = {};
  allFreq.forEach(f => {
    const month = f.date.slice(0, 7);
    if (!multiData[month]) multiData[month] = {};
    const nom = batiments.find(b => b.id === f.batimentId)?.nom ?? '?';
    multiData[month][nom] = (multiData[month][nom] ?? 0) + f.nombreVisiteurs;
  });
  const multiChartData = Object.entries(multiData)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, vals]) => ({
      month: new Date(month + '-01').toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
      ...vals,
    }));

  const totalVisiteurs = filteredFreq.reduce((s, f) => s + f.nombreVisiteurs, 0);
  const moyenneMois = chartData.length ? Math.round(totalVisiteurs / chartData.length) : 0;
  const maxMois = Math.max(...Object.values(monthlyMap), 0);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

  return (
    <div className="space-y-5">
      {/* Sélecteur + KPIs */}
      <div className="flex flex-wrap items-center gap-4">
        <select value={selectedBat} onChange={e => setSelectedBat(e.target.value ? Number(e.target.value) : '')}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
          <option value="">Tous les bâtiments</option>
          {batiments.map(b => <option key={b.id} value={b.id}>{b.nom}</option>)}
        </select>
        <div className="flex gap-4">
          {[
            { label: 'Total visiteurs', value: totalVisiteurs.toLocaleString('fr-FR') },
            { label: 'Moy./mois', value: moyenneMois.toLocaleString('fr-FR') },
            { label: 'Pic mensuel', value: maxMois.toLocaleString('fr-FR') },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white rounded-lg border border-slate-200 px-4 py-2 text-center">
              <p className="text-xs text-slate-400">{label}</p>
              <p className="text-lg font-bold text-slate-800">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Graphique évolution */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Évolution mensuelle — {selectedBat ? batiments.find(b => b.id === selectedBat)?.nom : 'Tous les bâtiments'}
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData} margin={{ left: 0 }}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => Number(v).toLocaleString('fr-FR')} />
            <Area type="monotone" dataKey="total" name="Visiteurs" stroke="#10b981" fill="url(#colorTotal)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Multi-bâtiments (si tous sélectionnés) */}
      {!selectedBat && topBatiments.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Comparaison entre bâtiments (top 4)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={multiChartData} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v) => Number(v).toLocaleString('fr-FR')} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              {topBatiments.map((b, i) => (
                <Bar key={b.id} dataKey={b.nom} fill={COLORS[i % COLORS.length]} radius={[2,2,0,0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Table des dernières entrées */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['Date', 'Bâtiment', 'Visiteurs', 'Type d\'événement', 'Notes'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredFreq.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-slate-400">
                <Eye size={32} className="mx-auto mb-2 opacity-40" />
                Aucune donnée de fréquentation
              </td></tr>
            ) : [...filteredFreq].reverse().slice(0, 20).map(f => (
              <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-slate-600">{formatDate(f.date)}</td>
                <td className="px-4 py-3 font-medium text-slate-700">{batiments.find(b => b.id === f.batimentId)?.nom ?? '—'}</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">{f.nombreVisiteurs.toLocaleString('fr-FR')}</td>
                <td className="px-4 py-3 text-slate-600">{f.typeEvenement}</td>
                <td className="px-4 py-3 text-slate-400 text-xs">{f.notes || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
