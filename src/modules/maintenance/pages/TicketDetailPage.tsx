import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Wrench, AlertTriangle } from 'lucide-react';
import { useTicket, useTicketActivities } from '../hooks/useTickets';
import { TicketTimeline } from '../components/TicketTimeline';
import { Modal } from '../../../components/ui/Modal';
import { RejectTicketForm, AssignTechnicianForm, ResolveTicketForm } from '../components/forms/TicketForms';
import { workflowService } from '../services/workflow.service';
import { ticketService }   from '../services/ticket.service';
import { useAuth } from '../../../hooks/useAuth';
import {
  STATUS_LABELS, STATUS_COLORS, PRIORITY_COLORS, PRIORITY_LABELS, TYPE_LABELS,
  canPerformAction,
  type RejectTicketInput, type AssignTechnicianInput, type ResolveTicketInput,
} from '../types/maintenance.types';

type ModalType = 'reject' | 'assign' | 'resolve' | null;

export default function TicketDetailPage() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { getSession } = useAuth();
  const session    = getSession();
  const user       = session?.email ?? '';
  const role       = session?.role  ?? '';

  const ticket     = useTicket(id);
  const activities = useTicketActivities(id) ?? [];
  const [modal,    setModal]  = useState<ModalType>(null);
  const [error,    setError]  = useState('');

  async function action(fn: () => Promise<void>) {
    setError('');
    try { await fn(); setModal(null); }
    catch (e) { setError(String(e)); }
  }

  if (ticket === undefined) {
    return <div className="text-center py-20"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>;
  }
  if (!ticket) {
    return <div className="text-center py-20"><p className="text-slate-600">Ticket introuvable</p><Link to="/maintenance" className="text-sm text-emerald-600 mt-2 block">← Retour</Link></div>;
  }

  const s = ticket.status;

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Barre du haut */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Link to="/maintenance" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors">
          <ChevronLeft size={16} /> Maintenance
        </Link>
        <div className="flex flex-wrap gap-2">
          {s === 'draft'          && canPerformAction('submit',           role) && <ActionBtn label="Soumettre"        color="blue"    onClick={() => action(() => workflowService.submit(id!, user, role))} />}
          {s === 'pending_review' && canPerformAction('approve',          role) && <ActionBtn label="Approuver"        color="emerald" onClick={() => action(() => workflowService.approve(id!, user, role))} />}
          {s === 'pending_review' && canPerformAction('reject',           role) && <ActionBtn label="Rejeter"          color="red"     onClick={() => setModal('reject')} />}
          {s === 'approved'       && canPerformAction('assignTechnician', role) && <ActionBtn label="Assigner"         color="blue"    onClick={() => setModal('assign')} />}
          {s === 'scheduled'      && canPerformAction('start',            role) && <ActionBtn label="Démarrer"         color="orange"  onClick={() => action(() => workflowService.start(id!, user, role))} />}
          {s === 'in_progress'    && canPerformAction('hold',             role) && <ActionBtn label="Mettre en pause"  color="amber"   onClick={() => action(() => workflowService.hold(id!, user, role))} />}
          {s === 'in_progress'    && canPerformAction('resolve',          role) && <ActionBtn label="Marquer résolu"   color="emerald" onClick={() => setModal('resolve')} />}
          {s === 'on_hold'        && canPerformAction('start',            role) && <ActionBtn label="Reprendre"        color="blue"    onClick={() => action(() => workflowService.start(id!, user, role))} />}
          {s === 'resolved'       && canPerformAction('close',            role) && <ActionBtn label="Clôturer"         color="slate"   onClick={() => action(() => workflowService.close(id!, user, role))} />}
          {!['closed','cancelled','resolved'].includes(s) && canPerformAction('cancel', role) && (
            <ActionBtn label="Annuler" color="red" onClick={() => action(() => workflowService.cancel(id!, user, role))} />
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <AlertTriangle size={14} /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Détail principal */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[ticket.status]}`}>{STATUS_LABELS[ticket.status]}</span>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${PRIORITY_COLORS[ticket.priority]}`}>{PRIORITY_LABELS[ticket.priority]}</span>
              <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">{TYPE_LABELS[ticket.type]}</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">{ticket.title}</h1>
            {ticket.assetName && (
              <p className="text-sm text-slate-500 flex items-center gap-1.5 mb-4">
                <Wrench size={13} /> {ticket.assetName}
              </p>
            )}
            {ticket.description && <p className="text-sm text-slate-600 leading-relaxed">{ticket.description}</p>}
          </div>

          {/* Infos complémentaires */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Détails</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <InfoRow label="Créé par"       value={ticket.createdBy} />
              <InfoRow label="Assigné à"      value={ticket.assignedTo} />
              <InfoRow label="Technicien"     value={ticket.assignedTechnicianId ?? ticket.assignedProviderName} />
              <InfoRow label="Date estimée"   value={ticket.estimatedResolutionDate} />
              <InfoRow label="Coût estimé"    value={ticket.estimatedCost != null ? `${ticket.estimatedCost.toLocaleString('fr-FR')} GNF` : undefined} />
              <InfoRow label="Coût réel"      value={ticket.actualCost  != null ? `${ticket.actualCost.toLocaleString('fr-FR')} GNF` : undefined} />
              <InfoRow label="Pièces rempl."  value={ticket.partsReplaced} />
              <InfoRow label="Créé le"        value={new Date(ticket.createdAt).toLocaleDateString('fr-FR')} />
            </dl>
            {ticket.rejectionReason && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <p className="text-xs font-semibold text-red-700">Motif de rejet</p>
                <p className="text-xs text-red-600 mt-1">{ticket.rejectionReason}</p>
              </div>
            )}
            {ticket.resolutionReport && (
              <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                <p className="text-xs font-semibold text-emerald-700">Rapport de résolution</p>
                <p className="text-xs text-emerald-700 mt-1 whitespace-pre-wrap">{ticket.resolutionReport}</p>
              </div>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Historique</h2>
          <TicketTimeline activities={activities} />
        </div>
      </div>

      {/* Modals */}
      <Modal open={modal === 'reject'}  onClose={() => setModal(null)} title="Rejeter le ticket" size="md">
        <RejectTicketForm onSubmit={d => action(() => workflowService.reject(id!, user, role, d as RejectTicketInput))} onCancel={() => setModal(null)} />
      </Modal>
      <Modal open={modal === 'assign'}  onClose={() => setModal(null)} title="Assigner et planifier" size="lg">
        <AssignTechnicianForm onSubmit={d => action(() => workflowService.assignTechnician(id!, user, role, d as AssignTechnicianInput))} onCancel={() => setModal(null)} />
      </Modal>
      <Modal open={modal === 'resolve'} onClose={() => setModal(null)} title="Rapport de résolution" size="lg">
        <ResolveTicketForm onSubmit={d => action(() => workflowService.resolve(id!, user, role, d as ResolveTicketInput))} onCancel={() => setModal(null)} />
      </Modal>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <>
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-700 font-medium">{value}</dd>
    </>
  );
}

function ActionBtn({ label, color, onClick }: { label: string; color: string; onClick: () => void }) {
  const MAP: Record<string, string> = {
    emerald: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    blue:    'bg-blue-600 hover:bg-blue-700 text-white',
    orange:  'bg-orange-500 hover:bg-orange-600 text-white',
    amber:   'bg-amber-500 hover:bg-amber-600 text-white',
    red:     'bg-red-600 hover:bg-red-700 text-white',
    slate:   'bg-slate-600 hover:bg-slate-700 text-white',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${MAP[color] ?? MAP.slate}`}
    >
      {label}
    </button>
  );
}
