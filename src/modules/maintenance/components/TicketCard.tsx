import { Link } from 'react-router-dom';
import { Clock, Wrench, Building2 } from 'lucide-react';
import {
  STATUS_LABELS, STATUS_COLORS, PRIORITY_COLORS, PRIORITY_LABELS, TYPE_LABELS,
  type MaintenanceTicket,
} from '../types/maintenance.types';

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const h    = Math.floor(diff / 3_600_000);
  if (h < 1)  return 'à l\'instant';
  if (h < 24) return `il y a ${h}h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `il y a ${d}j`;
  return new Date(iso).toLocaleDateString('fr-FR');
}

interface Props {
  ticket:     MaintenanceTicket;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
}

export function TicketCard({ ticket, draggable, onDragStart }: Props) {
  return (
    <Link
      to={`/maintenance/${ticket.id}`}
      draggable={draggable}
      onDragStart={onDragStart}
      className="block bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all p-4 cursor-pointer group"
    >
      {/* Priorité + Type */}
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_COLORS[ticket.priority]}`}>
          {PRIORITY_LABELS[ticket.priority]}
        </span>
        <span className="text-[10px] text-slate-400">{TYPE_LABELS[ticket.type]}</span>
      </div>

      {/* Titre */}
      <h3 className="text-sm font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors line-clamp-2 mb-2">
        {ticket.title}
      </h3>

      {/* Asset */}
      {ticket.assetName && (
        <div className="flex items-center gap-1 text-xs text-slate-500 mb-3">
          <Building2 size={11} className="shrink-0" />
          <span className="truncate">{ticket.assetName}</span>
        </div>
      )}

      {/* Bas de carte */}
      <div className="flex items-center justify-between">
        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[ticket.status]}`}>
          {STATUS_LABELS[ticket.status]}
        </span>
        <div className="flex items-center gap-1 text-[10px] text-slate-400">
          <Clock size={10} />
          {formatRelative(ticket.createdAt)}
        </div>
      </div>

      {/* Technicien */}
      {ticket.assignedTechnicianId && (
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1 text-[10px] text-slate-400">
          <Wrench size={10} />
          <span className="truncate">{ticket.assignedTechnicianId}</span>
        </div>
      )}
    </Link>
  );
}
