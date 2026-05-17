import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  className?: string;
}

export function Badge({ children, className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}

// ── Statut bâtiment ───────────────────────────────────────────────────────────
const statutBatiment: Record<string, string> = {
  actif:      'bg-emerald-100 text-emerald-800',
  ferme:      'bg-slate-100 text-slate-700',
  renovation: 'bg-amber-100 text-amber-800',
  demolition: 'bg-red-100 text-red-800',
};
const statutBatimentLabel: Record<string, string> = {
  actif: 'Actif', ferme: 'Fermé', renovation: 'Rénovation', demolition: 'Démolition',
};
export function StatutBatimentBadge({ statut }: { statut: string }) {
  return <Badge className={statutBatiment[statut] ?? 'bg-slate-100 text-slate-700'}>{statutBatimentLabel[statut] ?? statut}</Badge>;
}

// ── Gravité anomalie ──────────────────────────────────────────────────────────
const gravite: Record<string, string> = {
  faible:   'bg-blue-100 text-blue-800',
  moyenne:  'bg-amber-100 text-amber-800',
  haute:    'bg-orange-100 text-orange-800',
  critique: 'bg-red-100 text-red-800',
};
const graviteLabel: Record<string, string> = {
  faible: 'Faible', moyenne: 'Moyenne', haute: 'Haute', critique: 'Critique',
};
export function GraviteBadge({ gravite: g }: { gravite: string }) {
  return <Badge className={gravite[g] ?? 'bg-slate-100 text-slate-700'}>{graviteLabel[g] ?? g}</Badge>;
}

// ── Statut anomalie ───────────────────────────────────────────────────────────
const statutAnomalie: Record<string, string> = {
  ouverte:  'bg-red-100 text-red-800',
  en_cours: 'bg-amber-100 text-amber-800',
  resolue:  'bg-emerald-100 text-emerald-800',
  ignoree:  'bg-slate-100 text-slate-700',
};
const statutAnomalieLabel: Record<string, string> = {
  ouverte: 'Ouverte', en_cours: 'En cours', resolue: 'Résolue', ignoree: 'Ignorée',
};
export function StatutAnomalieBadge({ statut }: { statut: string }) {
  return <Badge className={statutAnomalie[statut] ?? 'bg-slate-100 text-slate-700'}>{statutAnomalieLabel[statut] ?? statut}</Badge>;
}

// ── Statut intervention ───────────────────────────────────────────────────────
const statutIntervention: Record<string, string> = {
  planifiee: 'bg-blue-100 text-blue-800',
  en_cours:  'bg-amber-100 text-amber-800',
  terminee:  'bg-emerald-100 text-emerald-800',
  annulee:   'bg-slate-100 text-slate-700',
};
const statutInterventionLabel: Record<string, string> = {
  planifiee: 'Planifiée', en_cours: 'En cours', terminee: 'Terminée', annulee: 'Annulée',
};
export function StatutInterventionBadge({ statut }: { statut: string }) {
  return <Badge className={statutIntervention[statut] ?? 'bg-slate-100 text-slate-700'}>{statutInterventionLabel[statut] ?? statut}</Badge>;
}

// ── Statut financement ────────────────────────────────────────────────────────
const statutFinancement: Record<string, string> = {
  demande: 'bg-blue-100 text-blue-800',
  approuve:'bg-amber-100 text-amber-800',
  recu:    'bg-emerald-100 text-emerald-800',
  refuse:  'bg-red-100 text-red-800',
};
const statutFinancementLabel: Record<string, string> = {
  demande: 'Demandé', approuve: 'Approuvé', recu: 'Reçu', refuse: 'Refusé',
};
export function StatutFinancementBadge({ statut }: { statut: string }) {
  return <Badge className={statutFinancement[statut] ?? 'bg-slate-100 text-slate-700'}>{statutFinancementLabel[statut] ?? statut}</Badge>;
}

// ── Rôle utilisateur ──────────────────────────────────────────────────────────
const roleColors: Record<string, string> = {
  'Super Admin':           'bg-purple-100 text-purple-800',
  'Admin':                 'bg-violet-100 text-violet-800',
  'Ministre':              'bg-rose-100 text-rose-800',
  'Gouverneur régional':   'bg-pink-100 text-pink-800',
  'Préfet':                'bg-orange-100 text-orange-800',
  'Maire':                 'bg-yellow-100 text-yellow-800',
  'Responsable patrimoine':'bg-blue-100 text-blue-800',
  'Responsable école':     'bg-cyan-100 text-cyan-800',
  'Responsable hôpital':   'bg-teal-100 text-teal-800',
  'Agent terrain':         'bg-amber-100 text-amber-800',
  'Technicien':            'bg-lime-100 text-lime-800',
  'Lecteur':               'bg-slate-100 text-slate-700',
};
export function RoleBadge({ role }: { role: string }) {
  return <Badge className={roleColors[role] ?? 'bg-slate-100 text-slate-700'}>{role}</Badge>;
}

// ── Statut inspection ─────────────────────────────────────────────────────────
const statutInspection: Record<string, string> = {
  programmee: 'bg-blue-100 text-blue-800',
  en_cours:   'bg-amber-100 text-amber-800',
  terminee:   'bg-emerald-100 text-emerald-800',
};
const statutInspectionLabel: Record<string, string> = {
  programmee: 'Programmée', en_cours: 'En cours', terminee: 'Terminée',
};
export function StatutInspectionBadge({ statut }: { statut: string }) {
  return <Badge className={statutInspection[statut] ?? 'bg-slate-100 text-slate-700'}>{statutInspectionLabel[statut] ?? statut}</Badge>;
}
