import { ticketRepository } from '../repositories/ticket.repository';
import { activityService }  from './activity.service';
import { notificationService } from './notification.service';
import type { CreateTicketInput, MaintenanceTicket, TicketFilters } from '../types/maintenance.types';

export class TicketService {
  async create(input: CreateTicketInput & { assetName?: string; createdBy: string }): Promise<string> {
    const now    = new Date().toISOString();
    const ticket: MaintenanceTicket = {
      id:          crypto.randomUUID(),
      assetId:     input.assetId,
      assetName:   input.assetName,
      title:       input.title,
      description: input.description,
      type:        input.type,
      priority:    input.priority,
      status:      'draft',
      createdBy:   input.createdBy,
      attachments: [],
      createdAt:   now,
      updatedAt:   now,
    };

    await ticketRepository.create(ticket);
    await activityService.log({
      ticketId:    ticket.id,
      action:      'Ticket créé',
      performedBy: input.createdBy,
      newStatus:   'draft',
    });
    return ticket.id;
  }

  async findAll(filters?: TicketFilters): Promise<MaintenanceTicket[]> {
    return ticketRepository.findAll(filters);
  }

  async findById(id: string): Promise<MaintenanceTicket | undefined> {
    return ticketRepository.findById(id);
  }

  async update(id: string, patch: Partial<MaintenanceTicket>, performedBy: string): Promise<void> {
    await ticketRepository.update(id, patch);
    await activityService.log({
      ticketId:    id,
      action:      'Ticket modifié',
      performedBy,
    });
  }

  async delete(id: string): Promise<void> {
    await ticketRepository.delete(id);
  }

  async countByStatus() {
    return ticketRepository.countByStatus();
  }

  async addAttachment(ticketId: string, base64: string, performedBy: string): Promise<void> {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) return;
    const attachments = [...(ticket.attachments ?? []), base64];
    await ticketRepository.update(ticketId, { attachments });
    await activityService.log({ ticketId, action: 'Pièce jointe ajoutée', performedBy });
  }
}

export const ticketService = new TicketService();
