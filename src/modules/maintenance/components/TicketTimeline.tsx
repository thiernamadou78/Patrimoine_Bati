import { CheckCircle2, XCircle, Clock, User, Wrench, FileText, AlertTriangle, PlayCircle } from 'lucide-react';
import type { TicketActivity } from '../types/maintenance.types';

const ACTION_ICONS: Record<string, React.ReactNode> = {
  'Ticket créé':                <FileText   size={14} />,
  'Ticket soumis pour validation': <Clock    size={14} />,
  'Ticket approuvé':            <CheckCircle2 size={14} className="text-emerald-500" />,
  'Ticket rejeté':              <XCircle    size={14} className="text-red-500" />,
  'Technicien assigné':         <User       size={14} className="text-blue-500" />,
  'Intervention démarrée':      <PlayCircle size={14} className="text-orange-500" />,
  'Ticket résolu':              <CheckCircle2 size={14} className="text-emerald-600" />,
  'Ticket clôturé':             <CheckCircle2 size={14} className="text-slate-500" />,
  'Ticket annulé':              <XCircle    size={14} className="text-red-600" />,
  'Intervention mise en pause': <AlertTriangle size={14} className="text-amber-500" />,
};

function getIcon(action: string): React.ReactNode {
  for (const [key, icon] of Object.entries(ACTION_ICONS)) {
    if (action.startsWith(key)) return icon;
  }
  return <Wrench size={14} className="text-slate-400" />;
}

export function TicketTimeline({ activities }: { activities: TicketActivity[] }) {
  if (!activities.length) {
    return <p className="text-sm text-slate-400 text-center py-4">Aucune activité enregistrée</p>;
  }

  return (
    <ol className="relative border-l border-slate-200 ml-3 space-y-6">
      {[...activities].reverse().map(a => (
        <li key={a.id} className="ml-6">
          <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm">
            {getIcon(a.action)}
          </span>
          <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-semibold text-slate-700">{a.action}</p>
              <time className="text-xs text-slate-400">
                {new Date(a.createdAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
              </time>
            </div>
            <p className="text-xs text-slate-500">{a.performedBy}</p>
            {a.oldStatus && a.newStatus && (
              <p className="text-xs text-slate-400 mt-1">
                {a.oldStatus} → {a.newStatus}
              </p>
            )}
            {a.comment && (
              <p className="text-xs text-slate-600 mt-2 bg-white rounded border border-slate-200 px-2 py-1.5 italic">
                « {a.comment} »
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
