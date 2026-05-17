import Dexie, { type Table } from 'dexie';
import type {
  Utilisateur, Batiment, Inspection, Anomalie,
  Intervention, Financement, Frequentation,
} from '../types';
import type { Asset } from '../modules/assets/types/asset.types';
import type { MaintenanceTicket, TicketActivity, AppNotification } from '../modules/maintenance/types/maintenance.types';

export class PatrimoineBatiDB extends Dexie {
  batiments!:          Table<Batiment>;
  inspections!:        Table<Inspection>;
  anomalies!:          Table<Anomalie>;
  interventions!:      Table<Intervention>;
  financements!:       Table<Financement>;
  frequentation!:      Table<Frequentation>;
  utilisateurs!:       Table<Utilisateur>;
  assets!:             Table<Asset>;
  maintenanceTickets!: Table<MaintenanceTicket>;
  ticketActivities!:   Table<TicketActivity>;
  notifications!:      Table<AppNotification>;

  constructor() {
    super('PatrimoineBatiDB');
    this.version(1).stores({
      batiments:     '++id, code, type, region, prefecture, commune, etat, score',
      inspections:   '++id, batimentId, date, statut',
      anomalies:     '++id, batimentId, statut, gravite',
      interventions: '++id, batimentId, statut',
      financements:  '++id, batimentId, type, statut',
      frequentation: '++id, batimentId, date',
      utilisateurs:  '++id, email, role, statut',
    });
    this.version(2).stores({
      assets: '++id, categorie, type, etat, parentAssetId, codeInventaire, createdAt',
    });
    this.version(3).stores({
      maintenanceTickets: 'id, assetId, status, priority, createdBy, assignedTo, createdAt',
      ticketActivities:   'id, ticketId, performedBy, createdAt',
      notifications:      'id, userId, isRead, createdAt',
    });
  }
}

export const db = new PatrimoineBatiDB();

// ── Seed : bâtiments + données de démo uniquement (pas d'utilisateurs) ────────
export async function seedIfEmpty() {
  const count = await db.batiments.count();
  if (count > 0) return;

  // ── 20 Bâtiments ─────────────────────────────────────────────────────────
  await db.batiments.bulkAdd([
    { code:'BAT-001', nom:'École primaire de Ratoma',      type:'École',         region:'Conakry',    prefecture:'Conakry',    latitude:9.5912,  longitude:-13.6771, score:28, etat:'État',         statut:'actif',      anneeConstruction:1985, superficie:1200, niveaux:1, description:"École primaire en état critique, nécessitant une réhabilitation urgente.", dateCreation:'2024-01-01', dateMiseAJour:'2024-11-01' },
    { code:'BAT-002', nom:'Hôpital régional de Kindia',    type:'Hôpital',       region:'Kindia',     prefecture:'Kindia',     latitude:10.0569, longitude:-12.8658, score:62, etat:'ONG',          statut:'actif',      anneeConstruction:1972, superficie:8500, niveaux:2, description:"Hôpital régional desservant plus de 600 000 habitants de la région Kindia.", dateCreation:'2024-01-01', dateMiseAJour:'2024-10-15' },
    { code:'BAT-003', nom:'Mairie de Mamou',               type:'Mairie',        region:'Mamou',      prefecture:'Mamou',      latitude:10.3755, longitude:-12.0915, score:84, etat:'Collectivité', statut:'actif',      anneeConstruction:1968, superficie:2800, niveaux:2, description:"Mairie en bon état. Rénovation récente effectuée grâce aux fonds de la collectivité.", dateCreation:'2024-01-01', dateMiseAJour:'2024-09-01' },
    { code:'BAT-004', nom:'Lycée technique de Kankan',     type:'École',         region:'Kankan',     prefecture:'Kankan',     latitude:10.3842, longitude:-9.3046,  score:45, etat:'Bailleur',     statut:'actif',      anneeConstruction:1978, superficie:5600, niveaux:2, description:"Lycée technique formant aux métiers de l'artisanat et de l'industrie.", dateCreation:'2024-01-01', dateMiseAJour:'2024-10-20' },
    { code:'BAT-005', nom:'Centre de santé de Labé',       type:'Hôpital',       region:'Labé',       prefecture:'Labé',       latitude:11.3182, longitude:-12.2833, score:38, etat:'État',         statut:'actif',      anneeConstruction:1981, superficie:3200, niveaux:1, description:"Centre de santé sous-équipé desservant la population du Fouta Djalon.", dateCreation:'2024-01-01', dateMiseAJour:'2024-11-05' },
    { code:'BAT-006', nom:'Marché central de Nzérékoré',  type:'Marché',        region:'Nzérékoré',  prefecture:'Nzérékoré',  latitude:7.7564,  longitude:-8.8175,  score:55, etat:'Mécène privé', statut:'actif',      anneeConstruction:1990, superficie:12000, niveaux:1, description:"Principal marché de la région forestière, plaque tournante du commerce transfrontalier.", dateCreation:'2024-01-01', dateMiseAJour:'2024-09-20' },
    { code:'BAT-007', nom:'Préfecture de Boké',            type:'Administratif', region:'Boké',       prefecture:'Boké',       latitude:10.9408, longitude:-14.2965, score:77, etat:'État',         statut:'actif',      anneeConstruction:1965, superficie:3500, niveaux:2, description:"Siège de la préfecture de Boké, récemment rénové par le gouvernement central.", dateCreation:'2024-01-01', dateMiseAJour:'2024-08-15' },
    { code:'BAT-008', nom:'École primaire de Faranah',     type:'École',         region:'Faranah',    prefecture:'Faranah',    latitude:10.0363, longitude:-10.7405, score:22, etat:'État',         statut:'renovation', anneeConstruction:1975, superficie:900,  niveaux:1, description:"École en très mauvais état. Travaux de réhabilitation en cours depuis 2024.", dateCreation:'2024-01-01', dateMiseAJour:'2024-11-10' },
    { code:'BAT-009', nom:'Gouvernorat de Kindia',         type:'Administratif', region:'Kindia',     prefecture:'Kindia',     latitude:10.0620, longitude:-12.8510, score:80, etat:'État',         statut:'actif',      anneeConstruction:1960, superficie:4200, niveaux:2, description:"Gouvernorat en bon état général, entretien régulier assuré par les services de l'État.", dateCreation:'2024-01-01', dateMiseAJour:'2024-08-01' },
    { code:'BAT-010', nom:'Hôpital préfectoral de Siguiri',type:'Hôpital',       region:'Kankan',     prefecture:'Siguiri',    latitude:11.4167, longitude:-9.1667,  score:41, etat:'ONG',          statut:'actif',      anneeConstruction:1983, superficie:6800, niveaux:2, description:"Hôpital préfectoral de Siguiri, soutenu par des ONG internationales.", dateCreation:'2024-01-01', dateMiseAJour:'2024-10-28' },
    { code:'BAT-011', nom:'Mairie de Conakry',             type:'Mairie',        region:'Conakry',    prefecture:'Conakry',    latitude:9.5379,  longitude:-13.6773, score:66, etat:'Collectivité', statut:'actif',      anneeConstruction:1948, superficie:5500, niveaux:2, description:"Mairie centrale de Conakry, siège des services municipaux de la capitale.", dateCreation:'2024-01-01', dateMiseAJour:'2024-09-25' },
    { code:'BAT-012', nom:'Lycée Donka de Conakry',        type:'École',         region:'Conakry',    prefecture:'Conakry',    latitude:9.5567,  longitude:-13.6483, score:53, etat:'Bailleur',     statut:'actif',      anneeConstruction:1959, superficie:9000, niveaux:3, description:"Lycée historique de Conakry financé par la Banque mondiale.", dateCreation:'2024-01-01', dateMiseAJour:'2024-08-30' },
    { code:'BAT-013', nom:'Centre admin. de Télimélé',     type:'Administratif', region:'Kindia',     prefecture:'Télimélé',   latitude:10.9062, longitude:-13.0334, score:34, etat:'État',         statut:'actif',      anneeConstruction:1957, superficie:2100, niveaux:1, description:"Centre administratif vieillissant, nécessitant des travaux importants.", dateCreation:'2024-01-01', dateMiseAJour:'2024-11-08' },
    { code:'BAT-014', nom:'Marché de Labé',                type:'Marché',        region:'Labé',       prefecture:'Labé',       latitude:11.3100, longitude:-12.2900, score:59, etat:'Collectivité', statut:'actif',      anneeConstruction:1970, superficie:7500, niveaux:1, description:"Marché principal de Labé, point d'échanges pour toute la région du Fouta.", dateCreation:'2024-01-01', dateMiseAJour:'2024-10-05' },
    { code:'BAT-015', nom:'Hôpital Ignace Deen',           type:'Hôpital',       region:'Conakry',    prefecture:'Conakry',    latitude:9.5346,  longitude:-13.6810, score:47, etat:'État',         statut:'actif',      anneeConstruction:1901, superficie:25000, niveaux:2, description:"Principal hôpital de référence nationale, infrastructure vieillissante.", dateCreation:'2024-01-01', dateMiseAJour:'2024-11-01' },
    { code:'BAT-016', nom:'École primaire de Coyah',       type:'École',         region:'Kindia',     prefecture:'Coyah',      latitude:9.7167,  longitude:-13.3833, score:71, etat:'ONG',          statut:'actif',      anneeConstruction:1992, superficie:1800, niveaux:1, description:"École réhabilitée grâce au soutien d'une ONG internationale en 2022.", dateCreation:'2024-01-01', dateMiseAJour:'2024-07-20' },
    { code:'BAT-017', nom:'Préfecture de Pita',            type:'Administratif', region:'Labé',       prefecture:'Pita',       latitude:11.0667, longitude:-12.4000, score:68, etat:'État',         statut:'actif',      anneeConstruction:1963, superficie:2900, niveaux:2, description:"Siège de la préfecture de Pita, dans le cœur du Fouta Djalon.", dateCreation:'2024-01-01', dateMiseAJour:'2024-10-18' },
    { code:'BAT-018', nom:'Marché de Kankan',              type:'Marché',        region:'Kankan',     prefecture:'Kankan',     latitude:10.3900, longitude:-9.2950,  score:42, etat:'Mécène privé', statut:'actif',      anneeConstruction:1968, superficie:9500, niveaux:1, description:"Grand marché de Kankan, financement assuré par des opérateurs privés.", dateCreation:'2024-01-01', dateMiseAJour:'2024-11-03' },
    { code:'BAT-019', nom:'Centre de santé de Forécariah', type:'Hôpital',       region:'Kindia',     prefecture:'Forécariah', latitude:9.4333,  longitude:-13.0833, score:30, etat:'État',         statut:'actif',      anneeConstruction:1978, superficie:2400, niveaux:1, description:"Centre de santé en état dégradé, manque de personnels et de matériel.", dateCreation:'2024-01-01', dateMiseAJour:'2024-11-12' },
    { code:'BAT-020', nom:'Palais du Peuple',              type:'Administratif', region:'Conakry',    prefecture:'Conakry',    latitude:9.5376,  longitude:-13.6773, score:76, etat:'État',         statut:'actif',      anneeConstruction:1967, superficie:15000, niveaux:3, description:"Principal palais des congrès de la République, théâtre des grandes cérémonies nationales.", dateCreation:'2024-01-01', dateMiseAJour:'2024-10-30' },
  ]);

  // ── Inspections (une par bâtiment + quelques programmées) ─────────────────
  await db.inspections.bulkAdd([
    { batimentId:1,  date:'2024-11-05', inspecteur:'Barry Ibrahima',   notes:"État structurel très dégradé. Toiture endommagée, murs fissurés. Intervention urgente.",        scoreGlobal:28, statut:'terminee' },
    { batimentId:2,  date:'2024-10-20', inspecteur:'Camara Moussa',    notes:"Bon état général. Quelques problèmes de plomberie dans l'aile nord.",                           scoreGlobal:62, statut:'terminee' },
    { batimentId:3,  date:'2024-09-15', inspecteur:'Diallo Fatoumata', notes:"Excellent état. Rénovation récente bien réalisée. Entretien régulier.",                          scoreGlobal:84, statut:'terminee' },
    { batimentId:4,  date:'2024-10-08', inspecteur:'Kouyaté Sékou',    notes:"État moyen. Équipements vieillissants, ateliers à moderniser.",                                  scoreGlobal:45, statut:'terminee' },
    { batimentId:5,  date:'2024-11-02', inspecteur:'Barry Ibrahima',   notes:"Infrastructure insuffisante. Manque d'eau courante et électricité instable.",                    scoreGlobal:38, statut:'terminee' },
    { batimentId:6,  date:'2024-09-28', inspecteur:'Camara Moussa',    notes:"État moyen. Toiture partiellement endommagée. Assainissement à améliorer.",                      scoreGlobal:55, statut:'terminee' },
    { batimentId:7,  date:'2024-08-20', inspecteur:'Diallo Fatoumata', notes:"Bon état général. Façade récemment ravallée. Quelques fuites mineures.",                         scoreGlobal:77, statut:'terminee' },
    { batimentId:8,  date:'2024-11-08', inspecteur:'Kouyaté Sékou',    notes:"État critique. Structure portante compromise. Évacuation partielle recommandée.",                scoreGlobal:22, statut:'terminee' },
    { batimentId:9,  date:'2024-08-05', inspecteur:'Barry Ibrahima',   notes:"Très bon état. Entretien régulier, bâtiment bien géré.",                                         scoreGlobal:80, statut:'terminee' },
    { batimentId:10, date:'2024-10-25', inspecteur:'Camara Moussa',    notes:"État moyen. Bloc opératoire à mettre aux normes. Générateur de secours manquant.",               scoreGlobal:41, statut:'terminee' },
    { batimentId:11, date:'2024-09-20', inspecteur:'Diallo Fatoumata', notes:"Bon état. Quelques travaux de peinture nécessaires. Parking insuffisant.",                       scoreGlobal:66, statut:'terminee' },
    { batimentId:12, date:'2024-08-28', inspecteur:'Kouyaté Sékou',    notes:"État moyen. Sanitaires dégradés, équipements pédagogiques insuffisants.",                        scoreGlobal:53, statut:'terminee' },
    { batimentId:13, date:'2024-11-06', inspecteur:'Barry Ibrahima',   notes:"État dégradé. Toiture trouée, murs humides. Urgence de réhabilitation.",                         scoreGlobal:34, statut:'terminee' },
    { batimentId:14, date:'2024-10-02', inspecteur:'Camara Moussa',    notes:"État moyen. Étals en mauvais état, drainage défaillant lors des pluies.",                        scoreGlobal:59, statut:'terminee' },
    { batimentId:15, date:'2024-10-30', inspecteur:'Diallo Fatoumata', notes:"État moyen. Infrastructure vieillissante, réseaux électriques à refaire.",                       scoreGlobal:47, statut:'terminee' },
    { batimentId:16, date:'2024-07-18', inspecteur:'Kouyaté Sékou',    notes:"Bon état. Réhabilitation récente de qualité. Mobilier scolaire neuf.",                           scoreGlobal:71, statut:'terminee' },
    { batimentId:17, date:'2024-10-14', inspecteur:'Barry Ibrahima',   notes:"Bon état relatif. Quelques fissures superficielles, toiture à surveiller.",                      scoreGlobal:68, statut:'terminee' },
    { batimentId:18, date:'2024-11-01', inspecteur:'Camara Moussa',    notes:"État moyen. Infrastructure commerciale dégradée, accès difficile lors des pluies.",              scoreGlobal:42, statut:'terminee' },
    { batimentId:19, date:'2024-11-10', inspecteur:'Diallo Fatoumata', notes:"État critique. Manque de médicaments, toiture fuyante, pas d'eau courante.",                     scoreGlobal:30, statut:'terminee' },
    { batimentId:20, date:'2024-10-28', inspecteur:'Kouyaté Sékou',    notes:"Bon état général. Entretien régulier assuré. Climatisation à moderniser.",                       scoreGlobal:76, statut:'terminee' },
    // Inspections programmées
    { batimentId:1,  date:'2025-01-15', inspecteur:'Barry Ibrahima',   notes:'', scoreGlobal:0, statut:'programmee' },
    { batimentId:5,  date:'2025-01-20', inspecteur:'Camara Moussa',    notes:'', scoreGlobal:0, statut:'programmee' },
    { batimentId:8,  date:'2025-01-10', inspecteur:'Kouyaté Sékou',    notes:'', scoreGlobal:0, statut:'programmee' },
    { batimentId:19, date:'2025-01-25', inspecteur:'Diallo Fatoumata', notes:'', scoreGlobal:0, statut:'programmee' },
  ]);

  // ── Anomalies (bâtiments score < 60) ─────────────────────────────────────
  await db.anomalies.bulkAdd([
    { batimentId:1,  inspectionId:1,  type:'Toiture endommagée',     gravite:'critique', description:'Toiture complètement dégradée, infiltrations massives lors des pluies.',     statut:'ouverte',   dateDetection:'2024-11-05', localisation:'Ensemble du bâtiment' },
    { batimentId:1,  inspectionId:1,  type:'Fissures structurelles',  gravite:'critique', description:"Fissures importantes sur les murs porteurs. Risque d'effondrement partiel.", statut:'ouverte',   dateDetection:'2024-11-05', localisation:'Murs porteurs — Est et Nord' },
    { batimentId:4,  inspectionId:4,  type:'Équipements défaillants', gravite:'moyenne',  description:'Machines-outils des ateliers hors service, pièces de rechange introuvables.',statut:'en_cours',  dateDetection:'2024-10-08', localisation:'Ateliers — Bâtiment B' },
    { batimentId:5,  inspectionId:5,  type:'Défaillance électrique',  gravite:'haute',    description:'Réseau électrique vétuste, coupures fréquentes affectant les soins.',         statut:'ouverte',   dateDetection:'2024-11-02', localisation:'Ensemble du bâtiment' },
    { batimentId:5,  inspectionId:5,  type:"Manque d'eau courante",   gravite:'haute',    description:"Absence d'alimentation en eau depuis 6 mois. Risque sanitaire majeur.",       statut:'ouverte',   dateDetection:'2024-11-02', localisation:'Bloc soins + Sanitaires' },
    { batimentId:8,  inspectionId:8,  type:'Structure compromise',    gravite:'critique', description:'Poutres porteuses endommagées. Évacuation partielle des classes recommandée.',statut:'en_cours',  dateDetection:'2024-11-08', localisation:'Bâtiment principal — Classe 3 et 4' },
    { batimentId:10, inspectionId:10, type:'Bloc opératoire non conforme', gravite:'critique', description:'Bloc opératoire sans ventilation adaptée ni génératrice de secours.',   statut:'ouverte',   dateDetection:'2024-10-25', localisation:'Bloc chirurgie — Rez-de-chaussée' },
    { batimentId:12, inspectionId:12, type:'Sanitaires dégradés',     gravite:'moyenne',  description:'Toilettes hors service dans 3 blocs. Problème hygiénique pour les élèves.',  statut:'ouverte',   dateDetection:'2024-08-28', localisation:'Blocs A, B et C — Sanitaires' },
    { batimentId:13, inspectionId:13, type:'Infiltrations eau',       gravite:'haute',    description:'Toiture percée, murs humides. Dégradation rapide des archives.',             statut:'ouverte',   dateDetection:'2024-11-06', localisation:'Salle archives + Bureau chef' },
    { batimentId:15, inspectionId:15, type:'Réseau électrique vétuste', gravite:'haute',  description:'Courts-circuits fréquents. Risque incendie dans les archives médicales.',    statut:'en_cours',  dateDetection:'2024-10-30', localisation:'Tableau électrique principal' },
    { batimentId:18, inspectionId:18, type:"Drainage défaillant",     gravite:'moyenne',  description:'Inondations récurrentes lors des pluies, marchandises endommagées.',          statut:'ouverte',   dateDetection:'2024-11-01', localisation:'Allées centrales — Section B' },
    { batimentId:19, inspectionId:19, type:'Toiture fuyante',         gravite:'critique', description:'Toiture détruite sur 40% de la surface. Soins impossibles par temps de pluie.', statut:'ouverte', dateDetection:'2024-11-10', localisation:'Salle de soins + Maternité' },
    { batimentId:19, inspectionId:19, type:'Absence eau et électricité', gravite:'critique', description:"Aucune alimentation en eau ni électricité depuis 3 mois. Urgence absolue.", statut:'ouverte', dateDetection:'2024-11-10', localisation:'Ensemble du centre de santé' },
    // Résolue
    { batimentId:6,  inspectionId:6,  type:'Fissures façade',         gravite:'faible',   description:'Micro-fissures superficielles sur la façade principale, réparées.',           statut:'resolue',   dateDetection:'2024-09-28', dateResolution:'2024-10-20', localisation:'Façade principale' },
  ]);

  // ── Interventions ─────────────────────────────────────────────────────────
  await db.interventions.bulkAdd([
    { batimentId:1,  anomalieId:1, type:'Réhabilitation toiture',  description:'Remplacement complet de la toiture de l\'école.',                     dateDebut:'2025-01-20', cout:320000000, devise:'GNF', statut:'planifiee', responsable:'Barry Ibrahima',   entreprise:'Toiture Pro Guinée' },
    { batimentId:8,  anomalieId:6, type:'Consolidation structure',  description:'Renforcement des poutres et murs porteurs compromis.',                dateDebut:'2024-11-20', cout:580000000, devise:'GNF', statut:'en_cours',  responsable:'Kouyaté Sékou',    entreprise:'BTP Guinée SA' },
    { batimentId:5,  anomalieId:4, type:'Installation électrique',  description:'Remplacement du réseau électrique et installation groupe électrogène.', dateDebut:'2025-01-10', cout:210000000, devise:'GNF', statut:'planifiee', responsable:'Camara Moussa',    entreprise:'Électricité Guinée' },
    { batimentId:5,  anomalieId:5, type:"Raccordement eau potable", description:"Raccordement au réseau municipal et installation citerne.",            dateDebut:'2025-02-01', cout:95000000,  devise:'GNF', statut:'planifiee', responsable:'Camara Moussa',    entreprise:'SEEG Guinée' },
    { batimentId:10, anomalieId:7, type:'Mise aux normes bloc op.', description:'Rénovation et mise aux normes du bloc opératoire.',                    dateDebut:'2024-12-01', cout:450000000, devise:'GNF', statut:'planifiee', responsable:'Barry Ibrahima',   entreprise:'TechEquip Conakry' },
    { batimentId:13, anomalieId:9, type:'Réhabilitation toiture',   description:'Réfection complète de la toiture et traitement humidité.',             dateDebut:'2024-11-15', cout:145000000, devise:'GNF', statut:'en_cours',  responsable:'Diallo Fatoumata', entreprise:'Toiture Pro Guinée' },
    { batimentId:15, anomalieId:10,type:'Rénovation électrique',    description:'Remplacement complet du réseau électrique vétuste.',                   dateDebut:'2024-11-01', cout:380000000, devise:'GNF', statut:'en_cours',  responsable:'Kouyaté Sékou',    entreprise:'Électricité Guinée' },
    { batimentId:19, anomalieId:12,type:'Réhabilitation urgente',   description:'Réfection toiture + raccordements eau et électricité.',                dateDebut:'2024-12-10', cout:270000000, devise:'GNF', statut:'planifiee', responsable:'Diallo Fatoumata', entreprise:'BTP Guinée SA' },
    { batimentId:4,  anomalieId:3, type:'Rénovation ateliers',      description:'Remplacement des machines-outils et modernisation des ateliers.',      dateDebut:'2024-10-15', dateFin:'2024-12-15', cout:185000000, devise:'GNF', statut:'en_cours', responsable:'Barry Ibrahima', entreprise:'Equipements Guinée' },
    { batimentId:12, anomalieId:8, type:'Rénovation sanitaires',    description:'Rénovation complète des blocs sanitaires A, B et C.',                  dateDebut:'2024-09-10', dateFin:'2024-09-30', cout:62000000,  devise:'GNF', statut:'terminee', responsable:'Camara Moussa', entreprise:'Plomberie Guinée' },
  ]);

  // ── Financements ──────────────────────────────────────────────────────────
  await db.financements.bulkAdd([
    { batimentId:1,  interventionId:1,  source:'Budget National',    typeSource:'etat',   montant:200000000, devise:'GNF', dateObtention:'2024-12-15', statut:'approuve', notes:'Dotation urgence bâtiments scolaires dégradés' },
    { batimentId:1,  interventionId:1,  source:'UNICEF',             typeSource:'ong',    montant:120000000, devise:'GNF', dateObtention:'2024-12-20', statut:'approuve', notes:'Programme Éducation Pour Tous — Guinée' },
    { batimentId:8,  interventionId:2,  source:'Budget National',    typeSource:'etat',   montant:580000000, devise:'GNF', dateObtention:'2024-11-15', statut:'recu',     notes:'Urgence consolidation structure — décret présidentiel' },
    { batimentId:5,  interventionId:3,  source:'OMS',                typeSource:'ong',    montant:150000000, devise:'GNF', dateObtention:'2025-01-05', statut:'approuve', notes:'Infrastructures sanitaires rurales — Programme Guinée' },
    { batimentId:5,  interventionId:4,  source:'Budget National',    typeSource:'etat',   montant:95000000,  devise:'GNF', dateObtention:'2025-01-08', statut:'approuve', notes:'Raccordement eau potable zones rurales' },
    { batimentId:10, interventionId:5,  source:'BAD',                typeSource:'banque', montant:450000000, devise:'GNF', dateObtention:'2024-11-20', statut:'approuve', notes:'Mise aux normes infrastructures hospitalières — BAD Guinée' },
    { batimentId:13, interventionId:6,  source:'Budget National',    typeSource:'etat',   montant:145000000, devise:'GNF', dateObtention:'2024-11-10', statut:'recu',     notes:'Réhabilitation bâtiments administratifs préfectoraux' },
    { batimentId:15, interventionId:7,  source:'Banque Mondiale',    typeSource:'banque', montant:380000000, devise:'GNF', dateObtention:'2024-10-28', statut:'approuve', notes:'Modernisation infrastructures hôpital Ignace Deen' },
    { batimentId:19, interventionId:8,  source:'État + OMS',         typeSource:'etat',   montant:270000000, devise:'GNF', dateObtention:'2024-12-05', statut:'demande',  notes:'Réhabilitation urgente centre santé Forécariah' },
    { batimentId:4,  interventionId:9,  source:'Banque Mondiale',    typeSource:'banque', montant:185000000, devise:'GNF', dateObtention:'2024-10-01', statut:'recu',     notes:'Modernisation lycées techniques — Projet Éducation Guinée' },
    { batimentId:12, interventionId:10, source:'Investisseur privé', typeSource:'prive',  montant:62000000,  devise:'GNF', dateObtention:'2024-09-05', statut:'recu',     notes:'Partenariat public-privé rénovation sanitaires' },
    { batimentId:2,                     source:'ONG Santé Guinée',   typeSource:'ong',    montant:95000000,  devise:'GNF', dateObtention:'2024-08-01', statut:'recu',     notes:'Dotation équipements médicaux hôpital Kindia' },
  ]);

  // ── Fréquentation (6 mois, bâtiments publics principaux) ─────────────────
  const freqData: Omit<Frequentation, 'id'>[] = [];
  const buildings = [
    { id:3,  base:800  }, { id:6,  base:5000 },
    { id:11, base:1200 }, { id:14, base:4000 },
    { id:20, base:600  }, { id:7,  base:400  },
  ];
  const now = new Date();
  const events = ['Visite ordinaire','Événement culturel','Réunion officielle','Marché hebdomadaire','Audience publique'];

  for (let m = 5; m >= 0; m--) {
    const d = new Date(now);
    d.setDate(1);
    d.setMonth(d.getMonth() - m);
    const dateStr = d.toISOString().split('T')[0];
    for (const { id, base } of buildings) {
      const v = Math.floor(Math.random() * base * 0.4) - Math.floor(base * 0.2);
      freqData.push({
        batimentId: id,
        date: dateStr,
        nombreVisiteurs: Math.max(50, base + v),
        typeEvenement: events[Math.floor(Math.random() * events.length)],
        notes: '',
      });
    }
  }
  await db.frequentation.bulkAdd(freqData);
}

// Les seeds sont déclenchés depuis main.tsx pour éviter les dépendances circulaires
