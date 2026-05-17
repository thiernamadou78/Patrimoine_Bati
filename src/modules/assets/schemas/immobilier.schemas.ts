import type { FormSchema } from './form.types';

export const ministereSchema: FormSchema = {
  type: 'ministere',
  sections: [{
    title: 'Caractéristiques',
    fields: [
      { key: 'superficie',      label: 'Superficie',         type: 'number', unit: 'm²',    placeholder: '5000' },
      { key: 'nombreBatiments', label: 'Nombre de bâtiments', type: 'number',                placeholder: '3' },
      { key: 'nombreEmployes',  label: 'Nombre d\'agents',    type: 'number',                placeholder: '450' },
      { key: 'telephone',       label: 'Téléphone',           type: 'text',                  placeholder: '+224 xxx xx xx' },
      { key: 'email',           label: 'Email',               type: 'text',                  placeholder: 'contact@ministere.gov.gn' },
    ],
  }],
};

export const ecoleSchema: FormSchema = {
  type: 'ecole',
  sections: [{
    title: 'Informations scolaires',
    fields: [
      {
        key: 'niveauEnseignement', label: 'Niveau d\'enseignement', type: 'select', required: true,
        options: [
          { value: 'Préscolaire', label: 'Préscolaire' },
          { value: 'Primaire',    label: 'Primaire' },
          { value: 'Secondaire',  label: 'Secondaire' },
          { value: 'Professionnel', label: 'Professionnel' },
        ],
      },
      { key: 'nombreClasses',     label: 'Nombre de classes',      type: 'number', required: true, placeholder: '12' },
      { key: 'nombreEleves',      label: 'Nombre d\'élèves',       type: 'number', required: true, placeholder: '480' },
      { key: 'nombreEnseignants', label: 'Nombre d\'enseignants',  type: 'number',                placeholder: '18' },
      { key: 'langueEnseignement', label: 'Langue d\'enseignement', type: 'text',                 placeholder: 'Français' },
    ],
  }],
};

export const universiteSchema: FormSchema = {
  type: 'universite',
  sections: [{
    title: 'Informations universitaires',
    fields: [
      { key: 'nombreFacultes',   label: 'Nombre de facultés',    type: 'number', placeholder: '6' },
      { key: 'nombreEtudiants',  label: 'Nombre d\'étudiants',   type: 'number', placeholder: '5000' },
      { key: 'nombreEnseignants', label: 'Nombre d\'enseignants', type: 'number', placeholder: '300' },
      {
        key: 'typology', label: 'Type', type: 'select',
        options: [
          { value: 'Publique', label: 'Publique' },
          { value: 'Privée',   label: 'Privée' },
        ],
      },
      { key: 'superficie', label: 'Superficie', type: 'number', unit: 'm²', placeholder: '50000' },
    ],
  }],
};

export const hopitalSchema: FormSchema = {
  type: 'hopital',
  sections: [{
    title: 'Informations médicales',
    fields: [
      { key: 'capaciteLits',    label: 'Capacité (lits)',     type: 'number', required: true, placeholder: '450' },
      { key: 'nombreBatiments', label: 'Nombre de bâtiments', type: 'number',                placeholder: '8' },
      {
        key: 'typology', label: 'Type d\'hôpital', type: 'select',
        options: [
          { value: 'CHU',           label: 'CHU' },
          { value: 'Régional',      label: 'Régional' },
          { value: 'Préfectoral',   label: 'Préfectoral' },
          { value: 'Centre de santé', label: 'Centre de santé' },
        ],
      },
      { key: 'nombreServices', label: 'Nombre de services', type: 'number', placeholder: '15' },
      { key: 'telephone',      label: 'Téléphone urgences', type: 'text',   placeholder: '+224 xxx xx xx' },
    ],
  }],
};

export const prisonSchema: FormSchema = {
  type: 'prison',
  sections: [{
    title: 'Informations pénitentiaires',
    fields: [
      { key: 'capaciteDetention', label: 'Capacité de détention', type: 'number', placeholder: '200' },
      { key: 'nombrePersonnel',   label: 'Nombre de personnel',   type: 'number', placeholder: '80' },
      { key: 'superficie',        label: 'Superficie',            type: 'number', unit: 'm²', placeholder: '5000' },
    ],
  }],
};

export const batimentAdministratifSchema: FormSchema = {
  type: 'batiment_administratif',
  sections: [{
    title: 'Caractéristiques du bâtiment',
    fields: [
      { key: 'nombreBureaux', label: 'Nombre de bureaux', type: 'number', placeholder: '20' },
      { key: 'nombreEtages',  label: 'Nombre d\'étages',  type: 'number', placeholder: '2' },
      { key: 'superficie',    label: 'Superficie',        type: 'number', unit: 'm²', placeholder: '3500' },
      { key: 'proprietaire',  label: 'Propriétaire',      type: 'text',   placeholder: 'Ministère de l\'Administration' },
      { key: 'gestionnaire',  label: 'Gestionnaire',      type: 'text',   placeholder: 'Directeur régional' },
    ],
  }],
};

export const marcheSchema: FormSchema = {
  type: 'marche',
  sections: [{
    title: 'Informations du marché',
    fields: [
      { key: 'superficie',        label: 'Superficie',          type: 'number', unit: 'm²', placeholder: '12000' },
      { key: 'nombreStands',      label: 'Nombre de stands',    type: 'number',             placeholder: '250' },
      { key: 'typeMarchandises',  label: 'Type de marchandises', type: 'text',              placeholder: 'Alimentation, textile…' },
    ],
  }],
};
