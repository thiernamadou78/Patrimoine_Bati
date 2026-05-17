import { utils, writeFileXLSX } from 'xlsx';
import { ASSET_TYPE_LABELS, ETAT_LABELS } from '../types/asset.types';

const HEADERS = ['nom', 'categorie', 'type', 'parentNom', 'localisation', 'etat', 'dateAcquisition', 'description'];

const EXAMPLES = [
  ['Ministère de la Justice',       'IMMOBILIER', 'ministere',             '',                        'Conakry, Kaloum', 'bon',      '2000-01-01', 'Siège du ministère'],
  ['Bâtiment A',                    'IMMOBILIER', 'batiment_administratif','Ministère de la Justice', 'Conakry, Kaloum', 'bon',      '2005-06-15', 'Bloc principal'],
  ['Bureau du Directeur Général',   'MOBILIER',   'bureau',               'Bâtiment A',              '',                'bon',      '2010-03-01', 'DG'],
  ['Imprimante HP LaserJet Pro',    'MOBILIER',   'imprimante',           'Bureau du Directeur Général','',             'bon',      '2022-01-15', ''],
  ['Climatiseur LG 12 000 BTU',     'MOBILIER',   'climatiseur',          'Bureau du Directeur Général','',             'bon',      '2022-01-15', ''],
  ['Stade du 28 Septembre',         'TERRAIN',    'stade',                '',                        'Conakry, Kaloum', 'use',      '1967-09-28', 'Stade national'],
  ['Terrain agricole de Kindia',    'TERRAIN',    'terrain_agricole',     '',                        'Kindia',          'bon',      '2020-03-10', ''],
];

const GUIDE = [
  ['Champ',           'Requis', 'Format / Valeurs acceptées'],
  ['nom',             'Oui',    'Nom du bien (texte libre)'],
  ['categorie',       'Oui',    'IMMOBILIER | TERRAIN | MOBILIER'],
  ['type',            'Oui',    Object.entries(ASSET_TYPE_LABELS).map(([k, v]) => `${k} → ${v}`).join(' | ')],
  ['parentNom',       'Non',    'Nom EXACT du parent dans ce même fichier (hiérarchie)'],
  ['localisation',    'Non',    'Adresse (géocodée automatiquement pour les non-mobiliers)'],
  ['etat',            'Non',    Object.entries(ETAT_LABELS).map(([k, v]) => `${k} → ${v}`).join(' | ')],
  ['dateAcquisition', 'Non',    'Format YYYY-MM-DD   ex. : 2024-01-15'],
  ['description',     'Non',    'Texte libre'],
  ['',                '',       ''],
  ['ℹ️ Colonnes supplémentaires', '', 'Toute colonne non listée ci-dessus sera stockée dans les métadonnées dynamiques du bien.'],
];

export function downloadImportTemplate(): void {
  const wsData = utils.aoa_to_sheet([HEADERS, ...EXAMPLES]);
  wsData['!cols'] = HEADERS.map((_, i) => ({ wch: i === 0 ? 35 : i === 7 ? 30 : 22 }));

  const wsGuide = utils.aoa_to_sheet(GUIDE);
  wsGuide['!cols'] = [{ wch: 20 }, { wch: 8 }, { wch: 100 }];

  const wb = utils.book_new();
  utils.book_append_sheet(wb, wsData,  'Biens à importer');
  utils.book_append_sheet(wb, wsGuide, 'Guide des colonnes');

  writeFileXLSX(wb, 'modele_import_biens.xlsx');
}
