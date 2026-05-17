import { z } from 'zod';

// ── Permissions par action ─────────────────────────────────────────────────────
// Quels rôles peuvent effectuer quelle action dans le workflow
export type WorkflowAction =
  | 'submit' | 'approve' | 'reject' | 'assignTechnician'
  | 'start' | 'hold' | 'resolve' | 'close' | 'cancel';

const MANAGERS  = ['Responsable patrimoine', 'Responsable école', 'Responsable hôpital', 'Maire', 'Préfet', 'Gouverneur régional', 'Ministre'];
const SUPERIORS = ['Admin', 'Super Admin'];

export const WORKFLOW_PERMISSIONS: Record<WorkflowAction, string[]> = {
  submit:           ['Agent terrain', 'Technicien', ...MANAGERS, ...SUPERIORS],
  approve:          [...MANAGERS, ...SUPERIORS],
  reject:           [...MANAGERS, ...SUPERIORS],
  assignTechnician: [...MANAGERS, ...SUPERIORS],
  start:            ['Technicien', ...MANAGERS, ...SUPERIORS],
  hold:             ['Technicien', ...MANAGERS, ...SUPERIORS],
  resolve:          ['Technicien', ...MANAGERS, ...SUPERIORS],
  close:            [...MANAGERS, ...SUPERIORS],
  cancel:           [...MANAGERS, ...SUPERIORS],
};

export function canPerformAction(action: WorkflowAction, role: string): boolean {
  return WORKFLOW_PERMISSIONS[action].includes(role);
}

export function assertPermission(action: WorkflowAction, role: string): void {
  if (!canPerformAction(action, role)) {
    const actionLabels: Record<WorkflowAction, string> = {
      submit:           'soumettre un ticket',
      approve:          'approuver un ticket',
      reject:           'rejeter un ticket',
      assignTechnician: 'assigner un technicien',
      start:            'démarrer une intervention',
      hold:             'mettre en pause',
      resolve:          'marquer comme résolu',
      close:            'clôturer un ticket',
      cancel:           'annuler un ticket',
    };
    throw new Error(
      `Accès refusé — Le rôle "${role}" ne peut pas ${actionLabels[action]}. ` +
      `Contactez un responsable ou un administrateur.`
    );
  }
}

// ── Enums ─────────────────────────────────────────────────────────────────────
export type TicketStatus =
  | 'draft' | 'pending_review' | 'approved' | 'rejected'
  | 'scheduled' | 'in_progress' | 'on_hold' | 'resolved' | 'closed' | 'cancelled';

export type TicketType     = 'repair' | 'maintenance' | 'renovation' | 'inspection';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

// ── Labels & couleurs ─────────────────────────────────────────────────────────
export const STATUS_LABELS: Record<TicketStatus, string> = {
  draft:          'Brouillon',
  pending_review: 'En attente',
  approved:       'Approuvé',
  rejected:       'Rejeté',
  scheduled:      'Planifié',
  in_progress:    'En cours',
  on_hold:        'En pause',
  resolved:       'Résolu',
  closed:         'Clôturé',
  cancelled:      'Annulé',
};

export const STATUS_COLORS: Record<TicketStatus, string> = {
  draft:          'bg-slate-100 text-slate-600',
  pending_review: 'bg-purple-100 text-purple-700',
  approved:       'bg-blue-100 text-blue-700',
  rejected:       'bg-red-100 text-red-700',
  scheduled:      'bg-amber-100 text-amber-700',
  in_progress:    'bg-orange-100 text-orange-700',
  on_hold:        'bg-gray-100 text-gray-600',
  resolved:       'bg-emerald-100 text-emerald-700',
  closed:         'bg-slate-200 text-slate-500',
  cancelled:      'bg-red-200 text-red-800',
};

export const TYPE_LABELS: Record<TicketType, string> = {
  repair:      'Réparation',
  maintenance: 'Maintenance',
  renovation:  'Rénovation',
  inspection:  'Inspection',
};

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  low:      'Faible',
  medium:   'Moyenne',
  high:     'Haute',
  critical: 'Critique',
};

export const PRIORITY_COLORS: Record<TicketPriority, string> = {
  low:      'bg-slate-100 text-slate-600',
  medium:   'bg-blue-100 text-blue-700',
  high:     'bg-amber-100 text-amber-700',
  critical: 'bg-red-100 text-red-700',
};

// Colonnes visibles dans le kanban (dans l'ordre)
export const KANBAN_COLUMNS: TicketStatus[] = [
  'pending_review', 'approved', 'scheduled', 'in_progress', 'resolved', 'closed',
];

// Transitions autorisées : status courant → statuts accessibles
export const ALLOWED_TRANSITIONS: Partial<Record<TicketStatus, TicketStatus[]>> = {
  draft:          ['pending_review', 'cancelled'],
  pending_review: ['approved', 'rejected'],
  approved:       ['scheduled', 'cancelled'],
  scheduled:      ['in_progress', 'cancelled'],
  in_progress:    ['on_hold', 'resolved', 'cancelled'],
  on_hold:        ['in_progress', 'cancelled'],
  resolved:       ['closed'],
};

// ── Modèles ───────────────────────────────────────────────────────────────────
export interface MaintenanceTicket {
  id:                       string;
  assetId:                  number;
  assetName?:               string;     // dénormalisé pour affichage rapide
  title:                    string;
  description?:             string;
  type:                     TicketType;
  priority:                 TicketPriority;
  status:                   TicketStatus;
  createdBy:                string;     // email utilisateur
  assignedTo?:              string;     // email responsable
  assignedTechnicianId?:    string;     // email technicien
  assignedProviderName?:    string;     // nom prestataire externe
  rejectionReason?:         string;
  estimatedResolutionDate?: string;
  estimatedCost?:           number;
  actualCost?:              number;
  resolutionReport?:        string;
  partsReplaced?:           string;
  attachments?:             string[];   // base64
  createdAt:                string;
  updatedAt:                string;
}

export interface TicketActivity {
  id:          string;
  ticketId:    string;
  action:      string;
  performedBy: string;
  oldStatus?:  string;
  newStatus?:  string;
  comment?:    string;
  createdAt:   string;
}

export interface AppNotification {
  id:                  string;
  userId:              string;
  type:                string;
  title:               string;
  message:             string;
  isRead:              boolean;
  relatedEntityId?:    string;
  relatedEntityType?:  string;
  createdAt:           string;
}

export interface TicketFilters {
  search?:   string;
  status?:   TicketStatus;
  priority?: TicketPriority;
  type?:     TicketType;
  assetId?:  number;
}

// ── Zod schemas ───────────────────────────────────────────────────────────────
export const createTicketSchema = z.object({
  assetId:     z.number({ required_error: 'Asset requis' }),
  title:       z.string().min(5, 'Titre trop court (min. 5 caractères)'),
  description: z.string().optional(),
  type:        z.enum(['repair', 'maintenance', 'renovation', 'inspection'] as const),
  priority:    z.enum(['low', 'medium', 'high', 'critical'] as const),
});

export const rejectTicketSchema = z.object({
  rejectionReason: z.string().min(10, 'Motif de rejet requis (min. 10 caractères)'),
});

export const assignTechnicianSchema = z.object({
  assignedTechnicianId:    z.string().min(1, 'Technicien requis').optional(),
  assignedProviderName:    z.string().optional(),
  estimatedResolutionDate: z.string().min(1, 'Date estimée requise'),
  estimatedCost:           z.coerce.number().min(0).optional(),
  comment:                 z.string().optional(),
}).refine(d => d.assignedTechnicianId || d.assignedProviderName, {
  message: 'Indiquez un technicien ou un prestataire',
  path: ['assignedTechnicianId'],
});

export const resolveTicketSchema = z.object({
  resolutionReport: z.string().min(20, 'Rapport requis (min. 20 caractères)'),
  actualCost:       z.coerce.number().min(0).optional(),
  partsReplaced:    z.string().optional(),
});

export type CreateTicketInput      = z.infer<typeof createTicketSchema>;
export type RejectTicketInput      = z.infer<typeof rejectTicketSchema>;
export type AssignTechnicianInput  = z.infer<typeof assignTechnicianSchema>;
export type ResolveTicketInput     = z.infer<typeof resolveTicketSchema>;
