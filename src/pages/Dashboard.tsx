import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { KpiCard } from '../components/ui/KpiCard';
import { Building2, AlertTriangle, ClipboardList, Banknote } from 'lucide-react';
import { formatGNF, scoreColor, scoreBgColor } from '../lib/score';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';

const ETAT_COLORS: Record<string, string> = {
  'État':         '#10b981',
  'ONG':          '#3b82f6',
  'Collectivité': '#8b5cf6',
  'Bailleur':     '#f59e0b',
  'Mécène privé': '#64748b',
};

const GRAVITE_COLORS: Record<string, string> = {
  critique: '#ef4444', haute: '#f97316', moyenne: '#f59e0b', faible: '#3b82f6',
};

export default function Dashboard() {
  const batiments     = useLiveQuery(() => db.batiments.toArray(),     []) ?? [];
  const anomalies     = useLiveQuery(() => db.anomalies.toArray(),     []) ?? [];
  const inspections   = useLiveQuery(() => db.inspections.toArray(),   []) ?? [];
  const interventions = useLiveQuery(() => db.interventions.toArray(), []) ?? [];

  // ── KPIs ─────────────────────────────────────────────────────────────────
  const scoreMoyen = batiments.length
    ? Math.round(batiments.reduce((s, b) => s + b.score, 0) / batiments.length)
    : 0;
  const anomaliesOuvertes = anomalies.filter(a => a.statut === 'ouverte' || a.statut === 'en_cours').length;
  const budgetTotal       = interventions.reduce((s, i) => s + i.cout, 0);

  // ── Bâtiments par région ──────────────────────────────────────────────────
  const regionMap: Record<string, number> = {};
  batiments.forEach(b => { regionMap[b.region] = (regionMap[b.region] ?? 0) + 1; });
  const regionData = Object.entries(regionMap).map(([name, count]) => ({ name, count }));

  // ── Répartition par source (etat) ─────────────────────────────────────────
  const etatMap: Record<string, number> = {};
  batiments.forEach(b => { etatMap[b.etat] = (etatMap[b.etat] ?? 0) + 1; });
  const etatData = Object.entries(etatMap).map(([key, value]) => ({ name: key, value, key }));

  // ── Anomalies par gravité ─────────────────────────────────────────────────
  const graviteData = ['critique','haute','moyenne','faible'].map(g => ({
    name: g.charAt(0).toUpperCase() + g.slice(1),
    count: anomalies.filter(a => a.gravite === g).length,
    fill: GRAVITE_COLORS[g],
  }));

  // ── Distribution des scores ───────────────────────────────────────────────
  const scoreRanges = [
    { name: '80-100', count: batiments.filter(b => b.score >= 80).length,                           fill: '#10b981' },
    { name: '60-79',  count: batiments.filter(b => b.score >= 60 && b.score < 80).length,           fill: '#3b82f6' },
    { name: '40-59',  count: batiments.filter(b => b.score >= 40 && b.score < 60).length,           fill: '#f59e0b' },
    { name: '0-39',   count: batiments.filter(b => b.score < 40).length,                            fill: '#ef4444' },
  ];

  // ── Dernières inspections terminées ───────────────────────────────────────
  const recentInspections = [...inspections]
    .filter(i => i.statut === 'terminee')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard title="Total bâtiments"     value={batiments.length}
          subtitle={`${batiments.filter(b => b.statut === 'actif').length} actifs`}
          icon={<Building2 size={22} className="text-emerald-600" />} iconBg="bg-emerald-50" />
        <KpiCard title="Score moyen d'état"  value={`${scoreMoyen}/100`}
          subtitle={`${batiments.filter(b => b.score < 40).length} bâtiment(s) critique(s)`}
          icon={<ClipboardList size={22} className="text-blue-600" />} iconBg="bg-blue-50" />
        <KpiCard title="Anomalies ouvertes"  value={anomaliesOuvertes}
          subtitle={`${anomalies.filter(a => a.gravite === 'critique' && a.statut !== 'resolue').length} critique(s)`}
          icon={<AlertTriangle size={22} className="text-amber-600" />} iconBg="bg-amber-50" />
        <KpiCard title="Budget interventions" value={formatGNF(budgetTotal)}
          subtitle={`${interventions.filter(i => i.statut === 'en_cours').length} en cours`}
          icon={<Banknote size={22} className="text-purple-600" />} iconBg="bg-purple-50" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Bâtiments par région</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={regionData} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" name="Bâtiments" radius={[4,4,0,0]}>
                {regionData.map((_, i) => (
                  <Cell key={i} fill={['#10b981','#3b82f6','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#84cc16','#f97316'][i % 8]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Répartition par source de gestion</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={etatData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                outerRadius={80} label={({ name, value }) => `${name} (${value})`}>
                {etatData.map((entry, i) => (
                  <Cell key={i} fill={ETAT_COLORS[entry.key] ?? '#64748b'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Anomalies par gravité</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={graviteData} layout="vertical" margin={{ left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={60} />
              <Tooltip />
              <Bar dataKey="count" name="Anomalies" radius={[0,4,4,0]}>
                {graviteData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Distribution des scores d'état</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={scoreRanges} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`${v} bâtiment(s)`, 'Nombre']} />
              <Bar dataKey="count" radius={[4,4,0,0]}>
                {scoreRanges.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bâtiments critiques + Dernières inspections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Bâtiments nécessitant attention</h3>
          <div className="space-y-2">
            {[...batiments].sort((a, b) => a.score - b.score).slice(0, 6).map(b => (
              <div key={b.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{b.nom}</p>
                  <p className="text-xs text-slate-400">{b.code} · {b.region}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="w-16 bg-slate-100 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${scoreBgColor(b.score)}`} style={{ width: `${b.score}%` }} />
                  </div>
                  <span className={`text-xs font-bold w-8 text-right ${scoreColor(b.score)}`}>{b.score}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Dernières inspections</h3>
          <div className="space-y-2">
            {recentInspections.map(insp => {
              const bat = batiments.find(b => b.id === insp.batimentId);
              return (
                <div key={insp.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{bat?.nom ?? '—'}</p>
                    <p className="text-xs text-slate-400">{insp.inspecteur} · {new Date(insp.date).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <span className={`text-sm font-bold flex-shrink-0 ${scoreColor(insp.scoreGlobal)}`}>
                    {insp.scoreGlobal}/100
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
