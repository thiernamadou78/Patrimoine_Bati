import { db } from '../../../db/database';
import type { AppNotification } from '../types/maintenance.types';

export class NotificationRepository {
  async create(notif: AppNotification): Promise<void> {
    await db.notifications.add(notif);
  }

  async findByUser(userId: string): Promise<AppNotification[]> {
    return db.notifications
      .where('userId')
      .equals(userId)
      .reverse()
      .sortBy('createdAt');
  }

  async unreadCount(userId: string): Promise<number> {
    return db.notifications
      .where('userId')
      .equals(userId)
      .and(n => !n.isRead)
      .count();
  }

  async markRead(id: string): Promise<void> {
    await db.notifications.update(id, { isRead: true });
  }

  async markAllRead(userId: string): Promise<void> {
    const unread = await db.notifications
      .where('userId').equals(userId)
      .and(n => !n.isRead)
      .toArray();
    await db.notifications.bulkPut(unread.map(n => ({ ...n, isRead: true })));
  }
}

export const notificationRepository = new NotificationRepository();
