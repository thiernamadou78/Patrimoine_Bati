import type { FormSchema } from './form.types';

export const bureauSchema: FormSchema = {
  type: 'bureau',
  sections: [{
    title: 'Caractéristiques',
    fields: [
      { key: 'superficie',    label: 'Superficie',       type: 'number', unit: 'm²', placeholder: '25' },
      { key: 'nombrePostes',  label: 'Nombre de postes', type: 'number',             placeholder: '4' },
      { key: 'etage',         label: 'Étage',            type: 'number',             placeholder: '0' },
      { key: 'aile',          label: 'Aile / Bloc',      type: 'text',               placeholder: 'Aile A' },
    ],
  }],
};

export const chaiseSchema: FormSchema = {
  type: 'chaise',
  sections: [{
    title: 'Caractéristiques',
    fields: [
      { key: 'marque',   label: 'Marque',    type: 'text',   placeholder: 'Ex. : Comfort' },
      {
        key: 'matiere', label: 'Matière', type: 'select',
        options: [
          { value: 'Bois',      label: 'Bois' },
          { value: 'Métal',     label: 'Métal' },
          { value: 'Plastique', label: 'Plastique' },
          { value: 'Tissu',     label: 'Tissu' },
        ],
      },
      { key: 'couleur',   label: 'Couleur',   type: 'text',   placeholder: 'Noir' },
      { key: 'quantite',  label: 'Quantité',  type: 'number', required: true, placeholder: '1' },
    ],
  }],
};

export const imprimanteSchema: FormSchema = {
  type: 'imprimante',
  sections: [{
    title: 'Caractéristiques techniques',
    fields: [
      { key: 'marque',      label: 'Marque',   type: 'text', required: true, placeholder: 'HP' },
      { key: 'modele',      label: 'Modèle',   type: 'text', required: true, placeholder: 'LaserJet Pro M404' },
      { key: 'numeroSerie', label: 'N° série', type: 'text',                 placeholder: 'VNC3P71456' },
      {
        key: 'typeImpression', label: 'Type d\'impression', type: 'select', required: true,
        options: [
          { value: 'Laser',        label: 'Laser' },
          { value: "Jet d'encre",  label: "Jet d'encre" },
          { value: 'Matricielle',  label: 'Matricielle' },
        ],
      },
      { key: 'impressionCouleur', label: 'Impression couleur', type: 'boolean', defaultValue: false },
      {
        key: 'formatMax', label: 'Format max', type: 'select',
        options: [
          { value: 'A4', label: 'A4' },
          { value: 'A3', label: 'A3' },
          { value: 'A2', label: 'A2' },
        ],
      },
    ],
  }],
};

export const climatiseurSchema: FormSchema = {
  type: 'climatiseur',
  sections: [{
    title: 'Caractéristiques techniques',
    fields: [
      { key: 'marque',      label: 'Marque',    type: 'text',   required: true, placeholder: 'Hisense' },
      { key: 'modele',      label: 'Modèle',    type: 'text',                   placeholder: 'AS-12HR4SBATG' },
      { key: 'numeroSerie', label: 'N° série',  type: 'text',                   placeholder: 'HIS-2023-0042' },
      { key: 'puissance',   label: 'Puissance', type: 'number', unit: 'BTU',    placeholder: '12000' },
      {
        key: 'typeInstallation', label: 'Type d\'installation', type: 'select',
        options: [
          { value: 'Mural',   label: 'Mural' },
          { value: 'Cassette', label: 'Cassette' },
          { value: 'Tour',    label: 'Tour' },
          { value: 'Central', label: 'Centralisé' },
        ],
      },
    ],
  }],
};

export const tableSchema: FormSchema = {
  type: 'table',
  sections: [{
    title: 'Caractéristiques',
    fields: [
      {
        key: 'matiere', label: 'Matière', type: 'select',
        options: [
          { value: 'Bois',   label: 'Bois' },
          { value: 'Métal',  label: 'Métal' },
          { value: 'Verre',  label: 'Verre' },
          { value: 'Mixte',  label: 'Mixte' },
        ],
      },
      { key: 'longueur', label: 'Longueur', type: 'number', unit: 'cm', placeholder: '180' },
      { key: 'largeur',  label: 'Largeur',  type: 'number', unit: 'cm', placeholder: '90' },
      { key: 'quantite', label: 'Quantité', type: 'number', required: true, placeholder: '1' },
    ],
  }],
};

export const vehiculeSchema: FormSchema = {
  type: 'vehicule',
  sections: [{
    title: 'Informations véhicule',
    fields: [
      { key: 'marque',          label: 'Marque',          type: 'text',   required: true, placeholder: 'Toyota' },
      { key: 'modele',          label: 'Modèle',          type: 'text',   required: true, placeholder: 'Land Cruiser' },
      { key: 'immatriculation', label: 'Immatriculation', type: 'text',   required: true, placeholder: 'GN-2023-0145' },
      { key: 'annee',           label: 'Année',           type: 'number', required: true, placeholder: '2020' },
      { key: 'couleur',         label: 'Couleur',         type: 'text',                   placeholder: 'Blanc' },
      { key: 'kilometrage',     label: 'Kilométrage',     type: 'number', unit: 'km',     placeholder: '45000' },
      {
        key: 'typeVehicule', label: 'Type', type: 'select',
        options: [
          { value: 'Berline',  label: 'Berline' },
          { value: '4x4',      label: '4×4' },
          { value: 'Camion',   label: 'Camion' },
          { value: 'Minibus',  label: 'Minibus' },
          { value: 'Moto',     label: 'Moto' },
        ],
      },
    ],
  }],
};
