import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, LayoutGrid, List, BarChart3, Search, SlidersHorizontal } from 'lucide-react';
import { useTicketsList } from '../hooks/useTickets';
import { TicketCard } from '../components/TicketCard';
import { KanbanBoard } from '../components/KanbanBoard';
import { MaintenanceDashboard } from '../components/MaintenanceDashboard';
import { useAuth } from '../../../hooks/useAuth';
import {
  STATUS_LABELS, TYPE_LABELS, PRIORITY_LABELS,
  type TicketFilters, type TicketPriority, type TicketStatus, type TicketType,
} from '../types/maintenance.types';

type ViewMode = 'list' | 'kanban' | 'dashboard';

export default function MaintenancePage() {
  const { getSession } = useAuth();
  const session = getSession();

  const [view,        setView]        = useState<ViewMode>('list');
  const [showFilters, setShowFilters] = useState(false);
  const [filters,     setFilters]     = useState<TicketFilters>({});

  const tickets    = useTicketsList(filters) ?? [];
  // Tous les tickets sans filtre pour le kanban — appelé ici (niveau composant) pour respecter les Rules of Hooks
  const allTickets = useTicketsList() ?? [];

  const statuses:   TicketStatus[]  = ['draft','pending_review','approved','rejected','scheduled','in_progress','on_hold','resolved','closed','cancelled'];
  const priorities: TicketPriority[] = ['low','medium','high','critical'];
  const types:      TicketType[]    = ['repair','maintenance','renovation','inspection'];

  const sel = 'px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-slate-700';

  return (
    <div className="space-y-5">
      {/* Barre du haut */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[160px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher un ticket…"
            value={filters.search ?? ''}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value || undefined }))}
            className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowFilters(f => !f)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${showFilters ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}
        >
          <SlidersHorizontal size={15} />
          Filtres
        </button>

        {/* Vues */}
        <div className="flex border border-slate-300 rounded-lg overflow-hidden">
          {([['list','list'], ['kanban','kanban'], ['dashboard','dashboard']] as const).map(([v]) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`px-3 py-2.5 transition-colors ${view === v ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
              title={v}
            >
              {v === 'list'      && <List      size={15} />}
              {v === 'kanban'    && <LayoutGrid size={15} />}
              {v === 'dashboard' && <BarChart3  size={15} />}
            </button>
          ))}
        </div>

        <Link
          to="/maintenance/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors whitespace-nowrap"
        >
          <Plus size={15} />
          Nouveau ticket
        </Link>
      </div>

      {/* Filtres */}
      {showFilters && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Statut</label>
            <select aria-label="Statut" value={filters.status ?? ''} onChange={e => setFilters(f => ({ ...f, status: (e.target.value as TicketStatus) || undefined }))} className={sel}>
              <option value="">Tous</option>
              {statuses.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Priorité</label>
            <select aria-label="Priorité" value={filters.priority ?? ''} onChange={e => setFilters(f => ({ ...f, priority: (e.target.value as TicketPriority) || undefined }))} className={sel}>
              <option value="">Toutes</option>
              {priorities.map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Type</label>
            <select aria-label="Type" value={filters.type ?? ''} onChange={e => setFilters(f => ({ ...f, type: (e.target.value as TicketType) || undefined }))} className={sel}>
              <option value="">Tous</option>
              {types.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* Compteur */}
      {view === 'list' && (
        <p className="text-sm text-slate-500">
          <span className="font-semibold text-slate-700">{tickets.length}</span> ticket(s)
        </p>
      )}

      {/* Contenu selon la vue */}
      {view === 'dashboard' && <MaintenanceDashboard />}

      {view === 'list' && (
        tickets.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-500">Aucun ticket trouvé</p>
            <Link to="/maintenance/new" className="mt-3 inline-block text-sm text-emerald-600 hover:underline">
              Créer le premier ticket
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {tickets.map(t => <TicketCard key={t.id} ticket={t} />)}
          </div>
        )
      )}

      {view === 'kanban' && (
        <KanbanBoard tickets={allTickets} currentUser={session?.email ?? ''} />
      )}
    </div>
  );
}
