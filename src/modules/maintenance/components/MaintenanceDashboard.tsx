import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle, Clock, CheckCircle2, Wrench } from 'lucide-react';
import { useTicketCounts, useRecentActivities } from '../hooks/useTickets';
import { STATUS_LABELS, KANBAN_COLUMNS } from '../types/maintenance.types';

const STATUS_BAR_COLORS: Record<string, string> = {
  pending_review: '#a855f7',
  approved:       '#3b82f6',
  scheduled:      '#f59e0b',
  in_progress:    '#f97316',
  resolved:       '#10b981',
  closed:         '#94a3b8',
};

export function MaintenanceDashboard() {
  const rawCounts  = useTicketCounts();
  const counts     = (rawCounts ?? {}) as Partial<Record<string, number>>;
  const activities = useRecentActivities(10) ?? [];

  const open       = (counts['pending_review'] ?? 0) + (counts['approved'] ?? 0) + (counts['scheduled'] ?? 0) + (counts['in_progress'] ?? 0);
  const critical   = 0;
  const resolved   = counts['resolved'] ?? 0;
  const inProgress = counts['in_progress'] ?? 0;

  const chartData = KANBAN_COLUMNS.map(s => ({
    name:   STATUS_LABELS[s],
    value:  counts[s] ?? 0,
    status: s,
  }));

  const kpis = [
    { label: 'Tickets ouverts',  value: open,       icon: <Clock       size={20} />, color: 'text-purple-600 bg-purple-50' },
    { label: 'En cours',         value: inProgress,  icon: <Wrench      size={20} />, color: 'text-orange-600 bg-orange-50' },
    { label: 'Résolus',          value: resolved,    icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Critiques',        value: critical,    icon: <AlertTriangle size={20} />, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpis.map(k => (
          <div key={k.label} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center gap-3">
            <div className={`p-2 rounded-lg ${k.color}`}>{k.icon}</div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{k.value}</p>
              <p className="text-xs text-slate-500">{k.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Graphique par statut */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Tickets par statut</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} barSize={24}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} width={24} allowDecimals={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
                formatter={(v) => [v ?? 0, 'tickets']}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map(d => (
                  <Cell key={d.status} fill={STATUS_BAR_COLORS[d.status] ?? '#cbd5e1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activités récentes */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Activités récentes</h3>
          {activities.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">Aucune activité</p>
          ) : (
            <ul className="space-y-3">
              {activities.map(a => (
                <li key={a.id} className="flex items-start gap-2 text-xs">
                  <span className="shrink-0 mt-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1" />
                  <div>
                    <p className="text-slate-700 font-medium">{a.action}</p>
                    <p className="text-slate-400">{a.performedBy} · {new Date(a.createdAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
