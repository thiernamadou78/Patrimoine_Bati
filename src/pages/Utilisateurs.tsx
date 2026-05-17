import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { RoleBadge } from '../components/ui/Badge';
import { Users2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import type { UserStatut } from '../types';

const ADMIN_ROLES = ['Super Admin', 'Admin'];

function formatDate(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

export default function Utilisateurs() {
  const { getSession } = useAuth();
  const session = getSession();

  const users = useLiveQuery(
    () => db.utilisateurs.orderBy('createdAt').reverse().toArray(),
    []
  ) ?? [];

  if (!session || !ADMIN_ROLES.includes(session.role)) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <ShieldAlert size={48} className="text-amber-400 mb-4" />
        <h2 className="text-lg font-semibold text-slate-700 mb-2">Accès restreint</h2>
        <p className="text-slate-500 text-sm">Seuls les administrateurs peuvent gérer les utilisateurs.</p>
      </div>
    );
  }

  const toggleStatut = async (id: number, current: UserStatut) => {
    await db.utilisateurs.update(id, { statut: current === 'Actif' ? 'Inactif' : 'Actif' });
  };

  return (
    <div className="space-y-5">
      {/* Résumé */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total inscrits',  value: users.length,                                           color: 'text-slate-700',  bg: 'bg-slate-100'  },
          { label: 'Actifs',          value: users.filter(u => u.statut === 'Actif').length,         color: 'text-emerald-700', bg: 'bg-emerald-50' },
          { label: 'Administrateurs', value: users.filter(u => ADMIN_ROLES.includes(u.role)).length, color: 'text-purple-700', bg: 'bg-purple-50'  },
          { label: 'Techniciens',     value: users.filter(u => u.role === 'Technicien').length,      color: 'text-amber-700',  bg: 'bg-amber-50'   },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-xl p-4 text-center`}>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[750px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['Utilisateur', 'Email', 'Rôle', 'Région', 'Préfecture / Commune', 'Inscription', 'Statut', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-slate-400">
                  <Users2 size={32} className="mx-auto mb-2 opacity-40" />
                  Aucun utilisateur enregistré
                </td>
              </tr>
            ) : users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 select-none">
                      {u.prenom?.[0]}{u.nom?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-700 truncate">{u.prenom} {u.nom}</p>
                      {u.telephone && <p className="text-xs text-slate-400">{u.telephone}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600 text-xs">{u.email}</td>
                <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                <td className="px-4 py-3 text-slate-600 text-xs">{u.region || '—'}</td>
                <td className="px-4 py-3 text-slate-500 text-xs">
                  {[u.prefecture, u.commune].filter(Boolean).join(' / ') || '—'}
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    u.statut === 'Actif' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${u.statut === 'Actif' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    {u.statut}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {u.id !== session.id && (
                    <button
                      type="button"
                      onClick={() => toggleStatut(u.id!, u.statut)}
                      className={`text-xs px-3 py-1 rounded-lg border transition-colors ${
                        u.statut === 'Actif'
                          ? 'border-red-200 text-red-600 hover:bg-red-50'
                          : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                      }`}
                    >
                      {u.statut === 'Actif' ? 'Désactiver' : 'Activer'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
