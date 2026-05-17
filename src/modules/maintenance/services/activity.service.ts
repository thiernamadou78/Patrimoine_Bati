import { activityRepository } from '../repositories/activity.repository';
import type { TicketActivity, TicketStatus } from '../types/maintenance.types';

export class ActivityService {
  async log(params: {
    ticketId:    string;
    action:      string;
    performedBy: string;
    oldStatus?:  TicketStatus;
    newStatus?:  TicketStatus;
    comment?:    string;
  }): Promise<void> {
    const activity: TicketActivity = {
      id:          crypto.randomUUID(),
      ticketId:    params.ticketId,
      action:      params.action,
      performedBy: params.performedBy,
      oldStatus:   params.oldStatus,
      newStatus:   params.newStatus,
      comment:     params.comment,
      createdAt:   new Date().toISOString(),
    };
    await activityRepository.create(activity);
  }
}

export const activityService = new ActivityService();
