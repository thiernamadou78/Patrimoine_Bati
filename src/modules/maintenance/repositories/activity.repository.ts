import { db } from '../../../db/database';
import type { TicketActivity } from '../types/maintenance.types';

export class ActivityRepository {
  async create(activity: TicketActivity): Promise<void> {
    await db.ticketActivities.add(activity);
  }

  async findByTicket(ticketId: string): Promise<TicketActivity[]> {
    return db.ticketActivities
      .where('ticketId')
      .equals(ticketId)
      .sortBy('createdAt');
  }

  async findRecent(limit = 20): Promise<TicketActivity[]> {
    const all = await db.ticketActivities.orderBy('createdAt').reverse().limit(limit).toArray();
    return all;
  }
}

export const activityRepository = new ActivityRepository();
