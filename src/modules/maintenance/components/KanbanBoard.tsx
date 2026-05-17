import { useState } from 'react';
import { KANBAN_COLUMNS, STATUS_LABELS, STATUS_COLORS, type MaintenanceTicket, type TicketStatus } from '../types/maintenance.types';
import { TicketCard } from './TicketCard';
import { workflowService } from '../services/workflow.service';
import { Modal } from '../../../components/ui/Modal';
import { RejectTicketForm, AssignTechnicianForm, ResolveTicketForm } from './forms/TicketForms';
import type { RejectTicketInput, AssignTechnicianInput, ResolveTicketInput } from '../types/maintenance.types';
import { useAuth } from '../../../hooks/useAuth';

// Transitions simples (sans modal)
const SIMPLE_TRANSITIONS: Partial<Record<TicketStatus, TicketStatus[]>> = {
  pending_review: ['approved'],
  scheduled:      ['in_progress'],
  in_progress:    ['on_hold'],
  on_hold:        ['in_progress'],
  resolved:       ['closed'],
};

// Transitions nécessitant un formulaire
const FORM_TRANSITIONS: Partial<Record<TicketStatus, TicketStatus[]>> = {
  pending_review: ['rejected'],
  approved:       ['scheduled'],
  in_progress:    ['resolved'],
};

interface PendingTransition {
  ticketId: string;
  from:     TicketStatus;
  to:       TicketStatus;
}

interface Props {
  tickets:     MaintenanceTicket[];
  currentUser: string;
}

export function KanbanBoard({ tickets, currentUser }: Props) {
  const { getSession } = useAuth();
  const role = getSession()?.role ?? '';

  const [dragId,   setDragId]   = useState<string | null>(null);
  const [pending,  setPending]  = useState<PendingTransition | null>(null);
  const [error,    setError]    = useState('');

  const byStatus = (status: TicketStatus) => tickets.filter(t => t.status === status);

  function onDragStart(e: React.DragEvent, ticketId: string) {
    setDragId(ticketId);
    e.dataTransfer.effectAllowed = 'move';
  }

  function onDragOver(e: React.DragEvent) { e.preventDefault(); }

  async function onDrop(e: React.DragEvent, targetStatus: TicketStatus) {
    e.preventDefault();
    if (!dragId) return;
    setDragId(null);
    setError('');

    const ticket = tickets.find(t => t.id === dragId);
    if (!ticket || ticket.status === targetStatus) return;

    const from = ticket.status;

    // Transition simple
    if (SIMPLE_TRANSITIONS[from]?.includes(targetStatus)) {
      try {
        if (targetStatus === 'approved')    await workflowService.approve(dragId, currentUser, role);
        else if (targetStatus === 'in_progress' && from === 'scheduled') await workflowService.start(dragId, currentUser, role);
        else if (targetStatus === 'in_progress' && from === 'on_hold')   await workflowService.start(dragId, currentUser, role);
        else if (targetStatus === 'on_hold')  await workflowService.hold(dragId, currentUser, role);
        else if (targetStatus === 'closed')   await workflowService.close(dragId, currentUser, role);
      } catch (err) { setError(String(err)); }
      return;
    }

    // Transition nécessitant un formulaire
    if (FORM_TRANSITIONS[from]?.includes(targetStatus)) {
      setPending({ ticketId: dragId, from, to: targetStatus });
      return;
    }

    setError(`Transition ${from} → ${targetStatus} non autorisée`);
  }

  async function handlePendingSubmit(data: RejectTicketInput | AssignTechnicianInput | ResolveTicketInput) {
    if (!pending) return;
    setError('');
    try {
      if (pending.to === 'rejected')  await workflowService.reject(pending.ticketId, currentUser, role, data as RejectTicketInput);
      if (pending.to === 'scheduled') await workflowService.assignTechnician(pending.ticketId, currentUser, role, data as AssignTechnicianInput);
      if (pending.to === 'resolved')  await workflowService.resolve(pending.ticketId, currentUser, role, data as ResolveTicketInput);
      setPending(null);
    } catch (err) { setError(String(err)); }
  }

  return (
    <>
      {error && (
        <div className="mb-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: '60vh' }}>
        {KANBAN_COLUMNS.map(col => {
          const count = byStatus(col).length;
          return (
            <div
              key={col}
              className="flex-shrink-0 w-72"
              onDragOver={onDragOver}
              onDrop={e => onDrop(e, col)}
            >
              {/* En-tête colonne */}
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[col]}`}>
                  {STATUS_LABELS[col]}
                </span>
                <span className="text-xs text-slate-400 font-medium">{count}</span>
              </div>

              {/* Zone de dépôt */}
              <div className="space-y-3 min-h-[200px] rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 p-2">
                {byStatus(col).map(ticket => (
                  <TicketCard
                    key={ticket.id}
                    ticket={ticket}
                    draggable
                    onDragStart={e => onDragStart(e, ticket.id)}
                  />
                ))}
                {count === 0 && (
                  <p className="text-xs text-slate-300 text-center py-6">Déposez ici</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals contextuels */}
      <Modal
        open={pending?.to === 'rejected'}
        onClose={() => setPending(null)}
        title="Rejeter le ticket"
        size="md"
      >
        <RejectTicketForm
          onSubmit={handlePendingSubmit as (d: RejectTicketInput) => Promise<void>}
          onCancel={() => setPending(null)}
        />
      </Modal>

      <Modal
        open={pending?.to === 'scheduled'}
        onClose={() => setPending(null)}
        title="Assigner et planifier"
        size="lg"
      >
        <AssignTechnicianForm
          onSubmit={handlePendingSubmit as (d: AssignTechnicianInput) => Promise<void>}
          onCancel={() => setPending(null)}
        />
      </Modal>

      <Modal
        open={pending?.to === 'resolved'}
        onClose={() => setPending(null)}
        title="Rapport de résolution"
        size="lg"
      >
        <ResolveTicketForm
          onSubmit={handlePendingSubmit as (d: ResolveTicketInput) => Promise<void>}
          onCancel={() => setPending(null)}
        />
      </Modal>
    </>
  );
}
