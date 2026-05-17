// ── Rôles ─────────────────────────────────────────────────────────────────────
export type UserRole =
  | 'Super Admin' | 'Admin' | 'Ministre' | 'Gouverneur régional'
  | 'Préfet' | 'Maire' | 'Responsable patrimoine' | 'Responsable école'
  | 'Responsable hôpital' | 'Agent terrain' | 'Technicien' | 'Lecteur';

export const USER_ROLES: UserRole[] = [
  'Super Admin', 'Admin', 'Ministre', 'Gouverneur régional', 'Préfet', 'Maire',
  'Responsable patrimoine', 'Responsable école', 'Responsable hôpital',
  'Agent terrain', 'Technicien', 'Lecteur',
];

export type UserStatut = 'Actif' | 'Inactif';

export type Region =
  | 'National' | 'Conakry' | 'Kindia' | 'Labé'
  | 'Mamou' | 'Kankan' | 'Nzérékoré' | 'Boké' | 'Faranah';

export const REGIONS: Region[] = [
  'National', 'Conakry', 'Kindia', 'Labé',
  'Mamou', 'Kankan', 'Nzérékoré', 'Boké', 'Faranah',
];

// ── Session (sessionStorage) ──────────────────────────────────────────────────
export interface UtilisateurSession {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  role: UserRole;
  region: string;
}

// ── Utilisateur ───────────────────────────────────────────────────────────────
export interface Utilisateur {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  role: UserRole;
  telephone?: string;
  region: string;
  prefecture?: string;
  commune?: string;
  statut: UserStatut;
  createdAt: string;
}

// ── Bâtiment ──────────────────────────────────────────────────────────────────
export type BatimentType = 'École' | 'Hôpital' | 'Mairie' | 'Marché' | 'Administratif';
export type EtatFinancement = 'État' | 'ONG' | 'Collectivité' | 'Bailleur' | 'Mécène privé';
export type BatimentStatut = 'actif' | 'ferme' | 'renovation' | 'demolition';

export interface Batiment {
  id?: number;
  code: string;            // BAT-001, BAT-002…
  nom: string;
  type: string;
  region: string;
  prefecture?: string;
  commune?: string;
  latitude: number;
  longitude: number;
  score: number;           // 0-100
  etat: string;            // État, ONG, Collectivité, Bailleur, Mécène privé
  statut: BatimentStatut;  // actif | ferme | renovation | demolition
  adresse?: string;
  description?: string;
  anneeConstruction?: number;
  superficie?: number;
  niveaux?: number;
  proprietaire?: string;
  gestionnaire?: string;
  dateCreation: string;
  dateMiseAJour: string;
}

// ── Inspection ────────────────────────────────────────────────────────────────
export type StatutInspection = 'programmee' | 'en_cours' | 'terminee';

export interface Inspection {
  id?: number;
  batimentId: number;
  date: string;
  inspecteur: string;
  notes: string;
  scoreGlobal: number;
  statut: StatutInspection;
}

// ── Anomalie ──────────────────────────────────────────────────────────────────
export type GraviteAnomalie = 'faible' | 'moyenne' | 'haute' | 'critique';
export type StatutAnomalie = 'ouverte' | 'en_cours' | 'resolue' | 'ignoree';

export interface Anomalie {
  id?: number;
  batimentId: number;
  inspectionId?: number;
  type: string;
  gravite: GraviteAnomalie;
  description: string;
  statut: StatutAnomalie;
  dateDetection: string;
  dateResolution?: string;
  localisation: string;
}

// ── Intervention ──────────────────────────────────────────────────────────────
export type StatutIntervention = 'planifiee' | 'en_cours' | 'terminee' | 'annulee';

export interface Intervention {
  id?: number;
  batimentId: number;
  anomalieId?: number;
  type: string;
  description: string;
  dateDebut: string;
  dateFin?: string;
  cout: number;
  devise: string;
  statut: StatutIntervention;
  responsable: string;
  entreprise?: string;
}

// ── Financement ───────────────────────────────────────────────────────────────
export type StatutFinancement = 'demande' | 'approuve' | 'recu' | 'refuse';
export type TypeSource = 'etat' | 'banque' | 'ong' | 'prive' | 'autre';

export interface Financement {
  id?: number;
  batimentId: number;
  interventionId?: number;
  source: string;
  typeSource: TypeSource;
  montant: number;
  devise: string;
  dateObtention: string;
  statut: StatutFinancement;
  notes?: string;
}

// ── Fréquentation ─────────────────────────────────────────────────────────────
export interface Frequentation {
  id?: number;
  batimentId: number;
  date: string;
  nombreVisiteurs: number;
  typeEvenement: string;
  notes?: string;
}
