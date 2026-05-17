import type { FormSchema } from './form.types';

export const terrainViergeSchema: FormSchema = {
  type: 'terrain_vierge',
  sections: [{
    title: 'Informations foncières',
    fields: [
      { key: 'superficie',    label: 'Superficie',     type: 'number', required: true, unit: 'm²', placeholder: '5000' },
      { key: 'titreFoncier',  label: 'Titre foncier',  type: 'text',                               placeholder: 'TF-2023-0001' },
      {
        key: 'zonage', label: 'Zonage', type: 'select',
        options: [
          { value: 'Urbain',      label: 'Urbain' },
          { value: 'Périurbain',  label: 'Périurbain' },
          { value: 'Rural',       label: 'Rural' },
        ],
      },
      { key: 'observations', label: 'Observations', type: 'textarea', placeholder: 'Caractéristiques particulières…' },
    ],
  }],
};

export const terrainAgricoleSchema: FormSchema = {
  type: 'terrain_agricole',
  sections: [{
    title: 'Informations agricoles',
    fields: [
      { key: 'superficie',     label: 'Superficie',       type: 'number', required: true, unit: 'm²', placeholder: '15000' },
      { key: 'titreFoncier',   label: 'Titre foncier',    type: 'text',                               placeholder: 'TF-2023-0451' },
      {
        key: 'zonage', label: 'Type de zone', type: 'select', required: true,
        options: [
          { value: 'Irrigué', label: 'Irrigué' },
          { value: 'Pluvial', label: 'Pluvial' },
          { value: 'Mixte',   label: 'Mixte' },
        ],
      },
      {
        key: 'culture', label: 'Culture pratiquée', type: 'text',
        placeholder: 'Maraîchage, riz…',
        condition: { field: 'zonage', operator: 'neq', value: '' },
      },
      { key: 'nombreParcelles', label: 'Nombre de parcelles', type: 'number', placeholder: '4' },
      { key: 'exploitant',      label: 'Exploitant',          type: 'text',   placeholder: 'Nom de l\'exploitant' },
    ],
  }],
};

export const stadeSchema: FormSchema = {
  type: 'stade',
  sections: [{
    title: 'Informations sportives',
    fields: [
      { key: 'capacite',         label: 'Capacité (spectateurs)', type: 'number', required: true, placeholder: '25000' },
      { key: 'superficie',       label: 'Superficie',             type: 'number', unit: 'm²',     placeholder: '25000' },
      {
        key: 'typeGazon', label: 'Type de gazon', type: 'select',
        options: [
          { value: 'Naturel',     label: 'Naturel' },
          { value: 'Synthétique', label: 'Synthétique' },
          { value: 'Mixte',       label: 'Mixte' },
        ],
      },
      { key: 'nombreTribunes',     label: 'Nombre de tribunes',    type: 'number',  placeholder: '4' },
      { key: 'pisteAthletisme',    label: 'Piste d\'athlétisme',   type: 'boolean', defaultValue: false },
    ],
  }],
};
