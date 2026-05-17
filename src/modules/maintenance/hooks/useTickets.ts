import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../../db/database';
import type { MaintenanceTicket, TicketActivity, TicketFilters, TicketStatus } from '../types/maintenance.types';

export function useTicketsList(filters?: TicketFilters): MaintenanceTicket[] | undefined {
  return useLiveQuery(async () => {
    let all = await db.maintenanceTickets.orderBy('createdAt').reverse().toArray();

    if (filters?.status)   all = all.filter(t => t.status   === filters.status);
    if (filters?.priority) all = all.filter(t => t.priority === filters.priority);
    if (filters?.type)     all = all.filter(t => t.type     === filters.type);
    if (filters?.assetId)  all = all.filter(t => t.assetId  === filters.assetId);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      all = all.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.assetName ?? '').toLowerCase().includes(q),
      );
    }
    return all;
  }, [filters?.status, filters?.priority, filters?.type, filters?.assetId, filters?.search]);
}

export function useTicket(id: string | undefined): MaintenanceTicket | undefined {
  return useLiveQuery(() => (id ? db.maintenanceTickets.get(id) : undefined), [id]);
}

export function useTicketActivities(ticketId: string | undefined): TicketActivity[] | undefined {
  return useLiveQuery(
    () => (ticketId
      ? db.ticketActivities.where('ticketId').equals(ticketId).sortBy('createdAt')
      : Promise.resolve([] as TicketActivity[])),
    [ticketId],
  );
}

export function useTicketCounts(): Record<TicketStatus, number> | undefined {
  return useLiveQuery(async () => {
    const all    = await db.maintenanceTickets.toArray();
    const counts = {} as Record<TicketStatus, number>;
    for (const t of all) {
      counts[t.status] = (counts[t.status] ?? 0) + 1;
    }
    return counts;
  }, []);
}

export function useRecentActivities(limit = 15): TicketActivity[] | undefined {
  return useLiveQuery(
    () => db.ticketActivities.orderBy('createdAt').reverse().limit(limit).toArray(),
    [],
  );
}
