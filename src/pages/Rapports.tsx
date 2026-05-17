import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { formatGNF, scoreColor, scoreLabel } from '../lib/score';
import { ScoreBar } from '../components/ui/ScoreBar';
import { StatutBatimentBadge } from '../components/ui/Badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Printer } from 'lucide-react';

export default function Rapports() {
  const batiments     = useLiveQuery(() => db.batiments.toArray(),     []) ?? [];
  const anomalies     = useLiveQuery(() => db.anomalies.toArray(),     []) ?? [];
  const interventions = useLiveQuery(() => db.interventions.toArray(), []) ?? [];
  const financements  = useLiveQuery(() => db.financements.toArray(),  []) ?? [];
  const inspections   = useLiveQuery(() => db.inspections.toArray(),   []) ?? [];

  const scoreMoyen = batiments.length
    ? Math.round(batiments.reduce((s, b) => s + b.score, 0) / batiments.length)
    : 0;

  const batimentsAttention = [...batiments]
    .filter(b => b.score < 50)
    .sort((a, b) => a.score - b.score);

  const scoreRanges = [
    { name: '80-100 Excellent', count: batiments.filter(b => b.score >= 80).length,                  fill: '#10b981' },
    { name: '60-79 Bon',        count: batiments.filter(b => b.score >= 60 && b.score < 80).length,  fill: '#3b82f6' },
    { name: '40-59 Moyen',      count: batiments.filter(b => b.score >= 40 && b.score < 60).length,  fill: '#f59e0b' },
    { name: '0-39 Critique',    count: batiments.filter(b => b.score < 40).length,                   fill: '#ef4444' },
  ];

  const budgetEngage    = interventions.reduce((s, i) => s + i.cout, 0);
  const financementRecu = financements.filter(f => f.statut === 'recu').reduce((s, f) => s + f.montant, 0);
  const deficit         = Math.max(0, budgetEngage - financementRecu);

  return (
    <div className="space-y-6">

      {/* En-tête */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Rapport — Patrimoine Bâti National</h2>
            <p className="text-slate-500 text-sm mt-1">
              Généré le {new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Printer size={16} />Imprimer
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
          {[
            { label: 'Bâtiments recensés',    value: batiments.length },
            { label: "Score moyen d'état",    value: `${scoreMoyen}/100` },
            { label: 'Inspections réalisées', value: inspections.filter(i => i.statut === 'terminee').length },
            { label: 'Anomalies ouvertes',    value: anomalies.filter(a => a.statut === 'ouverte' || a.statut === 'en_cours').length },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Distribution scores */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Distribution des scores d'état</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={scoreRanges} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`${v} bâtiment(s)`, '']} />
              <Bar dataKey="count" radius={[4,4,0,0]}>
                {scoreRanges.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Situation financière */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Situation financière des interventions</h3>
          <div className="space-y-4">
            {[
              { label: 'Budget total des interventions', value: formatGNF(budgetEngage),    color: 'text-slate-700' },
              { label: 'Financements reçus',             value: formatGNF(financementRecu), color: 'text-emerald-700' },
              { label: 'Déficit de financement',         value: formatGNF(deficit),         color: 'text-red-600' },
              { label: 'Interventions terminées',
                value: `${interventions.filter(i => i.statut === 'terminee').length} / ${interventions.length}`,
                color: 'text-slate-700' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                <span className="text-sm text-slate-600">{label}</span>
                <span className={`text-sm font-bold ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bâtiments nécessitant intervention */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Bâtiments nécessitant une intervention prioritaire
          <span className="ml-2 text-xs font-normal text-slate-400">(score &lt; 50)</span>
        </h3>
        {batimentsAttention.length === 0 ? (
          <p className="text-slate-400 text-sm">Aucun bâtiment avec un score critique. ✓</p>
        ) : (
          <div className="space-y-3">
            {batimentsAttention.map(b => (
              <div key={b.id} className="border border-slate-200 rounded-lg p-4">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="text-xs font-mono text-slate-400">{b.code}</span>
                      <h4 className="font-semibold text-slate-800">{b.nom}</h4>
                      <StatutBatimentBadge statut={b.statut} />
                    </div>
                    <p className="text-xs text-slate-500">{b.type} · {b.region} · {b.etat}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-2xl font-bold ${scoreColor(b.score)}`}>{b.score}</span>
                    <p className="text-xs text-slate-400">/ 100 · {scoreLabel(b.score)}</p>
                  </div>
                </div>
                <ScoreBar score={b.score} size="sm" />
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                  <span>Anomalies ouvertes : {anomalies.filter(a => a.batimentId === b.id && (a.statut === 'ouverte' || a.statut === 'en_cours')).length}</span>
                  <span>Interventions : {interventions.filter(i => i.batimentId === b.id).length}</span>
                  <span>Budget : {formatGNF(interventions.filter(i => i.batimentId === b.id).reduce((s, i) => s + i.cout, 0))}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Anomalies critiques */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Anomalies critiques non résolues</h3>
        <div className="space-y-2">
          {anomalies
            .filter(a => a.gravite === 'critique' && a.statut !== 'resolue')
            .map(a => (
              <div key={a.id} className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-800">{a.type}</p>
                  <p className="text-xs text-slate-500">
                    {batiments.find(b => b.id === a.batimentId)?.nom ?? '—'} · {a.localisation}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{a.description}</p>
                </div>
              </div>
            ))
          }
          {anomalies.filter(a => a.gravite === 'critique' && a.statut !== 'resolue').length === 0 && (
            <p className="text-slate-400 text-sm">Aucune anomalie critique ouverte. ✓</p>
          )}
        </div>
      </div>
    </div>
  );
}
