import { ticketRepository } from '../repositories/ticket.repository';
import { activityService }    from './activity.service';
import { notificationService } from './notification.service';
import {
  assertPermission,
  WORKFLOW_PERMISSIONS,
  type AssignTechnicianInput, type MaintenanceTicket,
  type RejectTicketInput, type ResolveTicketInput, type TicketStatus,
} from '../types/maintenance.types';

function assertStatus(ticket: MaintenanceTicket, ...allowed: TicketStatus[]): void {
  if (!allowed.includes(ticket.status)) {
    throw new Error(`Action impossible — statut actuel : ${ticket.status}`);
  }
}

async function transition(
  ticketId:    string,
  newStatus:   TicketStatus,
  patch:       Partial<MaintenanceTicket>,
  performedBy: string,
  action:      string,
  comment?:    string,
  notifyUsers?: string[],
  notifTitle?:  string,
  notifMsg?:    string,
): Promise<void> {
  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) throw new Error('Ticket introuvable');

  const oldStatus = ticket.status;
  await ticketRepository.update(ticketId, { ...patch, status: newStatus });
  await activityService.log({ ticketId, action, performedBy, oldStatus, newStatus, comment });

  if (notifyUsers?.length && notifTitle && notifMsg) {
    await notificationService.broadcast(notifyUsers, {
      type: 'ticket_update', title: notifTitle, message: notifMsg,
      relatedEntityId: ticketId,
    });
  }
}

export class WorkflowService {

  /** DRAFT → PENDING_REVIEW */
  async submit(ticketId: string, performedBy: string, role: string): Promise<void> {
    assertPermission('submit', role);
    const t = await ticketRepository.findById(ticketId);
    if (!t) throw new Error('Ticket introuvable');
    assertStatus(t, 'draft');

    // Transition sans notification inline — on la gère manuellement ci-dessous
    await ticketRepository.update(ticketId, { status: 'pending_review' });
    await activityService.log({
      ticketId, action: 'Ticket soumis pour validation',
      performedBy, oldStatus: 'draft', newStatus: 'pending_review',
    });

    // Notifier TOUS les utilisateurs qui peuvent approuver (responsables + admins)
    await notificationService.broadcastToRoles(
      WORKFLOW_PERMISSIONS.approve,
      {
        type:            'ticket_new',
        title:           '📋 Nouveau ticket à valider',
        message:         `"${t.title}" soumis par ${performedBy} — priorité ${t.priority}`,
        relatedEntityId: ticketId,
      },
      performedBy, // exclure le créateur lui-même
    );
  }

  /** PENDING_REVIEW → APPROVED */
  async approve(ticketId: string, performedBy: string, role: string, comment?: string): Promise<void> {
    assertPermission('approve', role);
    const t = await ticketRepository.findById(ticketId);
    if (!t) throw new Error('Ticket introuvable');
    assertStatus(t, 'pending_review');
    await transition(ticketId, 'approved', {}, performedBy,
      'Ticket approuvé', comment,
      [t.createdBy], 'Ticket approuvé',
      `Votre ticket "${t.title}" a été approuvé.`);
  }

  /** PENDING_REVIEW → REJECTED (motif obligatoire) */
  async reject(ticketId: string, performedBy: string, role: string, input: RejectTicketInput): Promise<void> {
    assertPermission('reject', role);
    const t = await ticketRepository.findById(ticketId);
    if (!t) throw new Error('Ticket introuvable');
    assertStatus(t, 'pending_review');
    await transition(ticketId, 'rejected',
      { rejectionReason: input.rejectionReason }, performedBy,
      'Ticket rejeté', input.rejectionReason,
      [t.createdBy], 'Ticket rejeté',
      `Votre ticket "${t.title}" a été rejeté : ${input.rejectionReason}`);
  }

  /** APPROVED → SCHEDULED */
  async assignTechnician(ticketId: string, performedBy: string, role: string, input: AssignTechnicianInput): Promise<void> {
    assertPermission('assignTechnician', role);
    const t = await ticketRepository.findById(ticketId);
    if (!t) throw new Error('Ticket introuvable');
    assertStatus(t, 'approved');

    const technician = input.assignedTechnicianId ?? input.assignedProviderName ?? '';
    await transition(ticketId, 'scheduled', {
      assignedTechnicianId:    input.assignedTechnicianId,
      assignedProviderName:    input.assignedProviderName,
      estimatedResolutionDate: input.estimatedResolutionDate,
      estimatedCost:           input.estimatedCost,
    }, performedBy,
      `Technicien assigné : ${technician}`, input.comment,
      [input.assignedTechnicianId ?? '', t.createdBy].filter(Boolean),
      'Intervention planifiée',
      `Le ticket "${t.title}" vous a été assigné.`);
  }

  /** SCHEDULED / ON_HOLD → IN_PROGRESS */
  async start(ticketId: string, performedBy: string, role: string): Promise<void> {
    assertPermission('start', role);
    const t = await ticketRepository.findById(ticketId);
    if (!t) throw new Error('Ticket introuvable');
    assertStatus(t, 'scheduled', 'on_hold');
    await transition(ticketId, 'in_progress', {}, performedBy,
      'Intervention démarrée', undefined,
      [t.createdBy], 'Intervention en cours',
      `L'intervention sur "${t.title}" a démarré.`);
  }

  /** IN_PROGRESS → ON_HOLD */
  async hold(ticketId: string, performedBy: string, role: string, comment?: string): Promise<void> {
    assertPermission('hold', role);
    const t = await ticketRepository.findById(ticketId);
    if (!t) throw new Error('Ticket introuvable');
    assertStatus(t, 'in_progress');
    await transition(ticketId, 'on_hold', {}, performedBy,
      'Intervention mise en pause', comment,
      [t.createdBy], 'Intervention suspendue',
      `Le ticket "${t.title}" est en pause.`);
  }

  /** IN_PROGRESS → RESOLVED (rapport obligatoire) */
  async resolve(ticketId: string, performedBy: string, role: string, input: ResolveTicketInput): Promise<void> {
    assertPermission('resolve', role);
    const t = await ticketRepository.findById(ticketId);
    if (!t) throw new Error('Ticket introuvable');
    assertStatus(t, 'in_progress', 'on_hold');

    await ticketRepository.update(ticketId, {
      status: 'resolved',
      resolutionReport: input.resolutionReport,
      actualCost:       input.actualCost,
      partsReplaced:    input.partsReplaced,
    });
    await activityService.log({
      ticketId, action: 'Ticket résolu', performedBy,
      oldStatus: t.status, newStatus: 'resolved',
      comment: input.resolutionReport?.slice(0, 100),
    });

    // Notifier le créateur + tous les approbateurs (responsables / admins)
    const targets = [t.createdBy].filter(Boolean);
    await notificationService.broadcast(targets, {
      type: 'ticket_resolved', title: '✅ Ticket résolu',
      message: `L'intervention sur "${t.title}" est terminée.`,
      relatedEntityId: ticketId,
    });
    await notificationService.broadcastToRoles(
      WORKFLOW_PERMISSIONS.approve,
      {
        type: 'ticket_resolved', title: '✅ Ticket résolu — à clôturer',
        message: `"${t.title}" a été résolu par ${performedBy}. En attente de clôture.`,
        relatedEntityId: ticketId,
      },
      performedBy,
    );
  }

  /** RESOLVED → CLOSED */
  async close(ticketId: string, performedBy: string, role: string, comment?: string): Promise<void> {
    assertPermission('close', role);
    const t = await ticketRepository.findById(ticketId);
    if (!t) throw new Error('Ticket introuvable');
    assertStatus(t, 'resolved');
    await transition(ticketId, 'closed', {}, performedBy,
      'Ticket clôturé', comment,
      [t.createdBy], 'Ticket clôturé',
      `Le ticket "${t.title}" a été clôturé.`);
  }

  /** any → CANCELLED */
  async cancel(ticketId: string, performedBy: string, role: string, comment?: string): Promise<void> {
    assertPermission('cancel', role);
    const t = await ticketRepository.findById(ticketId);
    if (!t) throw new Error('Ticket introuvable');
    if (['closed', 'resolved', 'cancelled'].includes(t.status)) {
      throw new Error('Impossible d\'annuler ce ticket');
    }
    await transition(ticketId, 'cancelled', {}, performedBy,
      'Ticket annulé', comment,
      [t.createdBy], 'Ticket annulé',
      `Le ticket "${t.title}" a été annulé.`);
  }
}

export const workflowService = new WorkflowService();
