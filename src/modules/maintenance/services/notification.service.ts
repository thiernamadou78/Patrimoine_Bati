import { db } from '../../../db/database';
import { notificationRepository } from '../repositories/notification.repository';

type SendParams = {
  userId:             string;
  type:               string;
  title:              string;
  message:            string;
  relatedEntityId?:   string;
  relatedEntityType?: string;
};

export class NotificationService {

  async send(params: SendParams): Promise<void> {
    if (!params.userId) return;
    await notificationRepository.create({
      id:                crypto.randomUUID(),
      userId:            params.userId,
      type:              params.type,
      title:             params.title,
      message:           params.message,
      isRead:            false,
      relatedEntityId:   params.relatedEntityId,
      relatedEntityType: params.relatedEntityType ?? 'ticket',
      createdAt:         new Date().toISOString(),
    });
  }

  // Notifie une liste d'emails en parallèle (dédupliqués)
  async broadcast(userEmails: string[], params: Omit<SendParams, 'userId'>): Promise<void> {
    const unique = [...new Set(userEmails.filter(Boolean))];
    await Promise.all(unique.map(uid => this.send({ ...params, userId: uid })));
  }

  // Notifie tous les utilisateurs dont le rôle figure dans `roles`,
  // en excluant l'émetteur (excludeEmail)
  async broadcastToRoles(
    roles:        string[],
    params:       Omit<SendParams, 'userId'>,
    excludeEmail?: string,
  ): Promise<void> {
    const users = await db.utilisateurs
      .filter(u => roles.includes(u.role) && u.email !== excludeEmail)
      .toArray();

    await Promise.all(
      users.map(u => this.send({ ...params, userId: u.email })),
    );
  }
}

export const notificationService = new NotificationService();
