import { db } from '../../../db/database';
import type { Asset } from '../types/asset.types';

const NOW = new Date().toISOString();

function base(partial: Omit<Asset, 'createdAt' | 'updatedAt' | 'photos'>): Asset {
  return { ...partial, photos: [], createdAt: NOW, updatedAt: NOW };
}

// Coordonnées de référence pour les assets de la seed
const COORDS: Record<string, { latitude: number; longitude: number }> = {
  'MIN-0001': { latitude: 9.5180,  longitude: -13.6773 },
  'ECO-0001': { latitude: 9.5912,  longitude: -13.6771 },
  'BUR-0001': { latitude: 9.5912,  longitude: -13.6771 },
  'UNI-0001': { latitude: 9.6012,  longitude: -13.6490 },
  'MIN-0002': { latitude: 9.5350,  longitude: -13.6760 },
  'HOP-0001': { latitude: 9.5346,  longitude: -13.6810 },
  'BUR-0002': { latitude: 9.5346,  longitude: -13.6810 },
  'STA-0001': { latitude: 9.5379,  longitude: -13.6773 },
  'TAG-0001': { latitude: 10.0569, longitude: -12.8658 },
  'MAR-0001': { latitude: 7.7564,  longitude: -8.8175  },
  'BAD-0001': { latitude: 10.9408, longitude: -14.2965 },
  'VEH-0001': { latitude: 10.9408, longitude: -14.2965 },
  'PRI-0001': { latitude: 9.5200,  longitude: -13.6820 },
};

// Ajoute les coordonnées aux enregistrements existants qui n'en ont pas
async function patchCoordinates(): Promise<void> {
  const all = await db.assets.toArray();
  for (const asset of all) {
    if (!asset.id) continue;
    const patch = COORDS[asset.codeInventaire];
    if (patch && (asset.latitude == null || asset.longitude == null)) {
      await db.assets.update(asset.id, patch);
    }
  }
}

export async function seedAssetsIfEmpty(): Promise<void> {
  const count = await db.assets.count();
  if (count > 0) {
    // Patch silencieux : ajoute les coords manquantes sur les données existantes
    await patchCoordinates();
    return;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Arbre 1 : Ministère de l'Éducation
  //   └── École primaire de Conakry
  //         └── Bureau du directeur
  //               ├── Imprimante HP LaserJet
  //               └── Climatiseur Hisense
  //         └── Table salle des maîtres
  //   └── Université Sonfonia
  // ─────────────────────────────────────────────────────────────────────────
  const minEdId = await db.assets.add(base({
    codeInventaire:  'MIN-0001',
    nom:             'Ministère de l\'Éducation',
    categorie:       'IMMOBILIER',
    type:            'ministere',
    localisation:    'Conakry, Kaloum',
    latitude:        9.5180,
    longitude:       -13.6773,
    dateAcquisition: '1958-10-02',
    etat:            'bon',
    description:     'Ministère en charge de l\'éducation nationale de la République de Guinée.',
    metadata: { superficie: 8500, nombreBatiments: 5, nombreEmployes: 450, telephone: '+224 622 000 001' },
  }));

  const ecoId = await db.assets.add(base({
    codeInventaire:  'ECO-0001',
    nom:             'École primaire de Conakry',
    categorie:       'IMMOBILIER',
    type:            'ecole',
    localisation:    'Conakry, Ratoma',
    latitude:        9.5912,
    longitude:       -13.6771,
    dateAcquisition: '1985-09-01',
    etat:            'use',
    parentAssetId:   minEdId,
    description:     'École primaire de 12 classes desservant le quartier de Ratoma.',
    metadata: { niveauEnseignement: 'Primaire', nombreClasses: 12, nombreEleves: 480, nombreEnseignants: 18, langueEnseignement: 'Français' },
  }));

  const burId = await db.assets.add(base({
    codeInventaire:  'BUR-0001',
    nom:             'Bureau du directeur',
    categorie:       'MOBILIER',
    type:            'bureau',
    localisation:    'École primaire de Conakry — RDC',
    dateAcquisition: '2010-01-15',
    etat:            'bon',
    parentAssetId:   ecoId,
    metadata: { superficie: 25, nombrePostes: 1, etage: 0, aile: 'Bloc A' },
  }));

  await db.assets.add(base({
    codeInventaire:  'IMP-0001',
    nom:             'Imprimante HP LaserJet Pro M404',
    categorie:       'MOBILIER',
    type:            'imprimante',
    localisation:    'Bureau du directeur',
    dateAcquisition: '2021-03-10',
    etat:            'bon',
    parentAssetId:   burId,
    metadata: { marque: 'HP', modele: 'LaserJet Pro M404', numeroSerie: 'VNC3P71456', typeImpression: 'Laser', impressionCouleur: false, formatMax: 'A4' },
  }));

  await db.assets.add(base({
    codeInventaire:  'CLI-0001',
    nom:             'Climatiseur Hisense 12 000 BTU',
    categorie:       'MOBILIER',
    type:            'climatiseur',
    localisation:    'Bureau du directeur',
    dateAcquisition: '2020-06-15',
    etat:            'bon',
    parentAssetId:   burId,
    metadata: { marque: 'Hisense', modele: 'AS-12HR4SBATG', puissance: 12000, typeInstallation: 'Mural' },
  }));

  await db.assets.add(base({
    codeInventaire:  'TAB-0001',
    nom:             'Table de réunion — salle des maîtres',
    categorie:       'MOBILIER',
    type:            'table',
    localisation:    'École primaire de Conakry — Salle des maîtres',
    dateAcquisition: '2015-09-01',
    etat:            'use',
    parentAssetId:   ecoId,
    metadata: { matiere: 'Bois', longueur: 240, largeur: 100, quantite: 1 },
  }));

  await db.assets.add(base({
    codeInventaire:  'UNI-0001',
    nom:             'Université Sonfonia',
    categorie:       'IMMOBILIER',
    type:            'universite',
    localisation:    'Conakry, Ratoma — Sonfonia',
    latitude:        9.6012,
    longitude:       -13.6490,
    dateAcquisition: '1962-01-01',
    etat:            'use',
    parentAssetId:   minEdId,
    description:     'Principale université publique de Guinée.',
    metadata: { nombreFacultes: 8, nombreEtudiants: 15000, nombreEnseignants: 620, typology: 'Publique', superficie: 120000 },
  }));

  // ─────────────────────────────────────────────────────────────────────────
  // Arbre 2 : Ministère de la Santé
  //   └── Hôpital Ignace Deen
  //         └── Bureau chef de service
  //               └── Chaise visiteur
  // ─────────────────────────────────────────────────────────────────────────
  const minSanId = await db.assets.add(base({
    codeInventaire:  'MIN-0002',
    nom:             'Ministère de la Santé',
    categorie:       'IMMOBILIER',
    type:            'ministere',
    localisation:    'Conakry, Kaloum',
    latitude:        9.5350,
    longitude:       -13.6760,
    dateAcquisition: '1958-10-02',
    etat:            'bon',
    metadata: { superficie: 6200, nombreBatiments: 3, nombreEmployes: 280 },
  }));

  const hopId = await db.assets.add(base({
    codeInventaire:  'HOP-0001',
    nom:             'Hôpital Ignace Deen',
    categorie:       'IMMOBILIER',
    type:            'hopital',
    localisation:    'Conakry, Kaloum',
    latitude:        9.5346,
    longitude:       -13.6810,
    dateAcquisition: '1901-01-01',
    etat:            'degrade',
    parentAssetId:   minSanId,
    description:     'Principal hôpital de référence nationale. Infrastructure vieillissante.',
    metadata: { capaciteLits: 450, nombreBatiments: 8, typology: 'CHU', nombreServices: 15, telephone: '+224 622 000 002' },
  }));

  const bur2Id = await db.assets.add(base({
    codeInventaire:  'BUR-0002',
    nom:             'Bureau chef de service — Urgences',
    categorie:       'MOBILIER',
    type:            'bureau',
    localisation:    'Hôpital Ignace Deen — Bâtiment A',
    dateAcquisition: '2018-04-01',
    etat:            'use',
    parentAssetId:   hopId,
    metadata: { superficie: 18, nombrePostes: 1, etage: 1, aile: 'Urgences' },
  }));

  await db.assets.add(base({
    codeInventaire:  'CHA-0001',
    nom:             'Chaise visiteur — lot de 4',
    categorie:       'MOBILIER',
    type:            'chaise',
    localisation:    'Bureau chef de service — Urgences',
    dateAcquisition: '2018-04-01',
    etat:            'use',
    parentAssetId:   bur2Id,
    metadata: { matiere: 'Métal', couleur: 'Bleu', quantite: 4 },
  }));

  // ─────────────────────────────────────────────────────────────────────────
  // Actifs racines isolés
  // ─────────────────────────────────────────────────────────────────────────
  await db.assets.add(base({
    codeInventaire:  'STA-0001',
    nom:             'Stade du 28 Septembre',
    categorie:       'TERRAIN',
    type:            'stade',
    localisation:    'Conakry, Kaloum',
    latitude:        9.5379,
    longitude:       -13.6773,
    dateAcquisition: '1967-09-28',
    etat:            'use',
    description:     'Principal stade national de la République de Guinée. Capacité 25 000 spectateurs.',
    metadata: { capacite: 25000, superficie: 45000, typeGazon: 'Naturel', nombreTribunes: 4, pisteAthletisme: true },
  }));

  await db.assets.add(base({
    codeInventaire:  'TAG-0001',
    nom:             'Terrain agricole de Kindia',
    categorie:       'TERRAIN',
    type:            'terrain_agricole',
    localisation:    'Kindia, Préfecture de Kindia',
    latitude:        10.0569,
    longitude:       -12.8658,
    dateAcquisition: '2023-03-15',
    etat:            'bon',
    metadata: { superficie: 15000, titreFoncier: 'TF-2023-0451', zonage: 'Irrigué', culture: 'Maraîchage', nombreParcelles: 6, exploitant: 'Coopérative Kindia Vert' },
  }));

  await db.assets.add(base({
    codeInventaire:  'MAR-0001',
    nom:             'Marché central de Nzérékoré',
    categorie:       'IMMOBILIER',
    type:            'marche',
    localisation:    'Nzérékoré, Centre-ville',
    latitude:        7.7564,
    longitude:       -8.8175,
    dateAcquisition: '1990-01-01',
    etat:            'use',
    description:     'Principal marché de la région forestière, plaque tournante du commerce transfrontalier.',
    metadata: { superficie: 12000, nombreStands: 350, typeMarchandises: 'Alimentation, textile, quincaillerie' },
  }));

  const badId = await db.assets.add(base({
    codeInventaire:  'BAD-0001',
    nom:             'Préfecture de Boké',
    categorie:       'IMMOBILIER',
    type:            'batiment_administratif',
    localisation:    'Boké, Centre administratif',
    latitude:        10.9408,
    longitude:       -14.2965,
    dateAcquisition: '1965-01-01',
    etat:            'bon',
    description:     'Siège de la préfecture de Boké, récemment rénové.',
    metadata: { nombreBureaux: 22, nombreEtages: 2, superficie: 3500, proprietaire: 'État guinéen', gestionnaire: 'Préfet de Boké' },
  }));

  await db.assets.add(base({
    codeInventaire:  'VEH-0001',
    nom:             'Toyota Land Cruiser GN-2023-0145',
    categorie:       'MOBILIER',
    type:            'vehicule',
    localisation:    'Préfecture de Boké',
    dateAcquisition: '2023-02-10',
    etat:            'bon',
    parentAssetId:   badId,
    metadata: { marque: 'Toyota', modele: 'Land Cruiser 200', immatriculation: 'GN-2023-0145', annee: 2023, couleur: 'Blanc', kilometrage: 45000, typeVehicule: '4x4' },
  }));

  await db.assets.add(base({
    codeInventaire:  'PRI-0001',
    nom:             'Prison civile de Conakry',
    categorie:       'IMMOBILIER',
    type:            'prison',
    localisation:    'Conakry, Kaloum',
    latitude:        9.5200,
    longitude:       -13.6820,
    dateAcquisition: '1905-01-01',
    etat:            'degrade',
    description:     'Établissement pénitentiaire vieillissant, capacité dépassée.',
    metadata: { capaciteDetention: 200, nombrePersonnel: 85, superficie: 8000 },
  }));
}
