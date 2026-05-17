import { db } from '../../../db/database';
import type { MaintenanceTicket, TicketActivity, AppNotification } from '../types/maintenance.types';

const DAY = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

export async function seedMaintenanceIfEmpty(): Promise<void> {
  const count = await db.maintenanceTickets.count();
  if (count > 0) return;

  const assets = await db.assets.limit(6).toArray();
  if (assets.length === 0) return; // assets pas encore seedés

  function getAsset(i: number) {
    return assets[i % assets.length];
  }

  const tickets: MaintenanceTicket[] = [
    {
      id: crypto.randomUUID(), assetId: getAsset(0).id!, assetName: getAsset(0).nom,
      title: 'Climatiseur en panne — Bureau DG', type: 'repair', priority: 'high',
      status: 'in_progress', createdBy: 'agent@patrimoine.gov.gn',
      assignedTo: 'resp@patrimoine.gov.gn', assignedTechnicianId: 'tech@patrimoine.gov.gn',
      estimatedResolutionDate: new Date(Date.now() + 3 * 86_400_000).toISOString().split('T')[0],
      estimatedCost: 500000, description: 'Le climatiseur ne refroidit plus. Panne probable du compresseur.',
      createdAt: DAY(5), updatedAt: DAY(1),
    },
    {
      id: crypto.randomUUID(), assetId: getAsset(1).id!, assetName: getAsset(1).nom,
      title: 'Fuite plomberie — Sanitaires 2ème étage', type: 'repair', priority: 'critical',
      status: 'pending_review', createdBy: 'agent2@patrimoine.gov.gn',
      assignedTo: 'resp@patrimoine.gov.gn',
      description: 'Fuite importante détectée sous les lavabos. Risque de dégâts des eaux.',
      createdAt: DAY(2), updatedAt: DAY(2),
    },
    {
      id: crypto.randomUUID(), assetId: getAsset(2).id!, assetName: getAsset(2).nom,
      title: 'Entretien annuel générateur électrique', type: 'maintenance', priority: 'medium',
      status: 'scheduled', createdBy: 'resp@patrimoine.gov.gn',
      assignedTo: 'resp@patrimoine.gov.gn', assignedTechnicianId: 'tech@patrimoine.gov.gn',
      estimatedResolutionDate: new Date(Date.now() + 7 * 86_400_000).toISOString().split('T')[0],
      estimatedCost: 1200000,
      createdAt: DAY(10), updatedAt: DAY(3),
    },
    {
      id: crypto.randomUUID(), assetId: getAsset(3).id!, assetName: getAsset(3).nom,
      title: 'Rénovation façade bâtiment principal', type: 'renovation', priority: 'low',
      status: 'approved', createdBy: 'agent@patrimoine.gov.gn',
      assignedTo: 'resp@patrimoine.gov.gn',
      description: 'La façade est en mauvais état. Rénovation requise pour conformité.',
      createdAt: DAY(15), updatedAt: DAY(7),
    },
    {
      id: crypto.randomUUID(), assetId: getAsset(4 % assets.length).id!, assetName: getAsset(4 % assets.length).nom,
      title: 'Inspection sécurité incendie', type: 'inspection', priority: 'high',
      status: 'resolved', createdBy: 'agent@patrimoine.gov.gn',
      assignedTo: 'resp@patrimoine.gov.gn', assignedTechnicianId: 'tech@patrimoine.gov.gn',
      resolutionReport: 'Inspection réalisée. Extincteurs vérifiés et rechargés. Issues de secours conformes. RAS.',
      actualCost: 350000,
      createdAt: DAY(30), updatedAt: DAY(2),
    },
    {
      id: crypto.randomUUID(), assetId: getAsset(0).id!, assetName: getAsset(0).nom,
      title: 'Remplacement imprimante réseau — Secrétariat', type: 'repair', priority: 'medium',
      status: 'closed', createdBy: 'agent2@patrimoine.gov.gn',
      assignedTo: 'resp@patrimoine.gov.gn', assignedTechnicianId: 'tech@patrimoine.gov.gn',
      resolutionReport: 'Imprimante remplacée par un modèle HP LaserJet Pro. Réseau configuré.',
      partsReplaced: 'Imprimante HP LaserJet Pro M404',
      actualCost: 1800000, estimatedCost: 2000000,
      createdAt: DAY(45), updatedAt: DAY(10),
    },
  ];

  await db.maintenanceTickets.bulkAdd(tickets);

  // Activités
  const activities: TicketActivity[] = tickets.flatMap(t => {
    const make = (a: TicketActivity): TicketActivity => a;
    const base: TicketActivity[] = [make({ id: crypto.randomUUID(), ticketId: t.id, action: 'Ticket créé', performedBy: t.createdBy, newStatus: 'draft', createdAt: t.createdAt })];
    if (t.status !== 'draft') base.push(make({ id: crypto.randomUUID(), ticketId: t.id, action: 'Ticket soumis pour validation', performedBy: t.createdBy, oldStatus: 'draft', newStatus: 'pending_review', createdAt: t.createdAt }));
    if (['approved','scheduled','in_progress','resolved','closed'].includes(t.status)) base.push(make({ id: crypto.randomUUID(), ticketId: t.id, action: 'Ticket approuvé', performedBy: t.assignedTo!, oldStatus: 'pending_review', newStatus: 'approved', createdAt: DAY(4) }));
    if (['scheduled','in_progress','resolved','closed'].includes(t.status)) base.push(make({ id: crypto.randomUUID(), ticketId: t.id, action: `Technicien assigné : ${t.assignedTechnicianId}`, performedBy: t.assignedTo!, oldStatus: 'approved', newStatus: 'scheduled', createdAt: DAY(3) }));
    if (['resolved','closed'].includes(t.status)) base.push(make({ id: crypto.randomUUID(), ticketId: t.id, action: 'Ticket résolu', performedBy: t.assignedTechnicianId!, oldStatus: 'in_progress', newStatus: 'resolved', comment: t.resolutionReport?.slice(0, 80), createdAt: DAY(2) }));
    return base;
  });

  await db.ticketActivities.bulkAdd(activities);

  // Notifications pour l'utilisateur admin
  const notifs: AppNotification[] = [
    { id: crypto.randomUUID(), userId: 'admin@patrimoine.gov.gn', type: 'ticket_update', title: 'Ticket critique ouvert', message: 'Fuite plomberie — Sanitaires 2ème étage attend votre validation.', isRead: false, relatedEntityId: tickets[1].id, relatedEntityType: 'ticket', createdAt: DAY(2) },
    { id: crypto.randomUUID(), userId: 'admin@patrimoine.gov.gn', type: 'ticket_update', title: 'Intervention planifiée', message: 'Entretien générateur planifié pour la semaine prochaine.', isRead: false, relatedEntityId: tickets[2].id, relatedEntityType: 'ticket', createdAt: DAY(3) },
    { id: crypto.randomUUID(), userId: 'admin@patrimoine.gov.gn', type: 'ticket_update', title: 'Ticket résolu', message: 'L\'inspection sécurité incendie est terminée.', isRead: true, relatedEntityId: tickets[4].id, relatedEntityType: 'ticket', createdAt: DAY(2) },
  ];

  await db.notifications.bulkAdd(notifs);
}
