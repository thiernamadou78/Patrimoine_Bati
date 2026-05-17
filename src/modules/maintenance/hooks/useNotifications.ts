import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../../db/database';
import { notificationRepository } from '../repositories/notification.repository';
import type { AppNotification } from '../types/maintenance.types';

export function useNotifications(userId: string | undefined): AppNotification[] | undefined {
  return useLiveQuery(
    () => (userId ? db.notifications.where('userId').equals(userId).reverse().sortBy('createdAt') : Promise.resolve([] as AppNotification[])),
    [userId],
  );
}

export function useUnreadCount(userId: string | undefined): number {
  return useLiveQuery(
    () => (userId ? db.notifications.where('userId').equals(userId).and(n => !n.isRead).count() : Promise.resolve(0)),
    [userId],
  ) ?? 0;
}

export function markAsRead(id: string) {
  return notificationRepository.markRead(id);
}

export function markAllAsRead(userId: string) {
  return notificationRepository.markAllRead(userId);
}
