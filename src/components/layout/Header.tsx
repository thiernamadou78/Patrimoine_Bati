import { useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { NotificationBell } from '../../modules/maintenance/components/NotificationBell';

const routeTitles: Record<string, string> = {
  '/dashboard':    'Tableau de bord',
  '/batiments':    'Bâtiments',
  '/carte':        'Carte interactive',
  '/inspections':  'Inspections',
  '/anomalies':    'Anomalies',
  '/interventions':'Interventions',
  '/financements': 'Financements',
  '/frequentation':'Fréquentation',
  '/utilisateurs': 'Utilisateurs',
  '/rapports':     'Rapports',
  '/assets':       'Inventaire',
  '/maintenance':  'Maintenance',
};

export function Header() {
  const { getSession } = useAuth();
  const session = getSession();
  const { pathname } = useLocation();

  const title = pathname.startsWith('/batiments/')  ? 'Détail du bâtiment'
              : pathname.startsWith('/assets/')      ? 'Inventaire'
              : pathname.startsWith('/maintenance/') ? 'Ticket de maintenance'
              : (routeTitles[pathname] ?? 'Patrimoine Bâti Guinée');

  const openAnomalies = useLiveQuery(
    () => db.anomalies.where('statut').anyOf(['ouverte', 'en_cours']).count(),
    [],
  ) ?? 0;

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
      <h1 className="text-lg font-semibold text-slate-800">{title}</h1>

      <div className="flex items-center gap-3">
        {/* Badge anomalies */}
        {openAnomalies > 0 && (
          <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1 text-xs font-medium">
            <AlertTriangle size={12} />
            {openAnomalies} anomalie{openAnomalies > 1 ? 's' : ''}
          </div>
        )}

        {/* Cloche notifications maintenance */}
        {session && <NotificationBell userId={session.email} />}

        {/* Avatar utilisateur */}
        {session && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-semibold select-none">
              {session.prenom?.[0]}{session.nom?.[0]}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-slate-700">{session.prenom} {session.nom}</p>
              <p className="text-xs text-slate-400">{session.role}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
