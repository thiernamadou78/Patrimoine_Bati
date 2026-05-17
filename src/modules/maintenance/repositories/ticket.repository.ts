import { db } from '../../../db/database';
import type { MaintenanceTicket, TicketFilters, TicketStatus } from '../types/maintenance.types';

export interface ITicketRepository {
  findById(id: string): Promise<MaintenanceTicket | undefined>;
  findAll(filters?: TicketFilters): Promise<MaintenanceTicket[]>;
  create(ticket: MaintenanceTicket): Promise<string>;
  update(id: string, patch: Partial<MaintenanceTicket>): Promise<void>;
  delete(id: string): Promise<void>;
  countByStatus(): Promise<Record<string, number>>;
}

export class DexieTicketRepository implements ITicketRepository {
  async findById(id: string) {
    return db.maintenanceTickets.get(id);
  }

  async findAll(filters?: TicketFilters): Promise<MaintenanceTicket[]> {
    let all = await db.maintenanceTickets.orderBy('createdAt').reverse().toArray();

    if (filters?.status)   all = all.filter(t => t.status   === filters.status);
    if (filters?.priority) all = all.filter(t => t.priority === filters.priority);
    if (filters?.type)     all = all.filter(t => t.type     === filters.type);
    if (filters?.assetId)  all = all.filter(t => t.assetId  === filters.assetId);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      all = all.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.assetName ?? '').toLowerCase().includes(q) ||
        (t.description ?? '').toLowerCase().includes(q),
      );
    }
    return all;
  }

  async create(ticket: MaintenanceTicket): Promise<string> {
    await db.maintenanceTickets.add(ticket);
    return ticket.id;
  }

  async update(id: string, patch: Partial<MaintenanceTicket>): Promise<void> {
    await db.maintenanceTickets.update(id, {
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  }

  async delete(id: string): Promise<void> {
    await db.maintenanceTickets.delete(id);
  }

  async countByStatus(): Promise<Record<TicketStatus, number>> {
    const all = await db.maintenanceTickets.toArray();
    const counts = {} as Record<TicketStatus, number>;
    for (const t of all) {
      counts[t.status] = (counts[t.status] ?? 0) + 1;
    }
    return counts;
  }
}

export const ticketRepository = new DexieTicketRepository();
