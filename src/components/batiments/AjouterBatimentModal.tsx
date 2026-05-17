import { useState, useRef } from 'react';
import { PlusCircle, Upload, Download, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { read, utils, writeFileXLSX } from 'xlsx';
import { Modal } from '../ui/Modal';
import { db } from '../../db/database';
import type { Batiment, BatimentStatut } from '../../types';

const TYPES = ['École', 'Hôpital', 'Mairie', 'Marché', 'Administratif'];
const ETATS = ['État', 'ONG', 'Collectivité', 'Bailleur', 'Mécène privé'];
const STATUTS: { value: BatimentStatut; label: string }[] = [
  { value: 'actif',      label: 'Actif' },
  { value: 'ferme',      label: 'Fermé' },
  { value: 'renovation', label: 'Rénovation' },
  { value: 'demolition', label: 'Démolition' },
];
const REGIONS = ['National', 'Conakry', 'Kindia', 'Labé', 'Mamou', 'Kankan', 'Nzérékoré', 'Boké', 'Faranah'];

const EXCEL_HEADERS = [
  'nom', 'type', 'region', 'prefecture', 'commune',
  'latitude', 'longitude', 'score', 'etat', 'statut',
  'adresse', 'description', 'anneeConstruction', 'superficie',
  'niveaux', 'proprietaire', 'gestionnaire',
];

async function nextCode(): Promise<string> {
  const all = await db.batiments.toArray();
  const max = Math.max(0, ...all.map(b => {
    const m = b.code.match(/BAT-(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  }));
  return `BAT-${String(max + 1).padStart(3, '0')}`;
}

function codeFromOffset(base: number, offset: number) {
  return `BAT-${String(base + offset + 1).padStart(3, '0')}`;
}

const emptyForm = {
  nom: '',
  type: 'École',
  region: 'Conakry',
  prefecture: '',
  commune: '',
  latitude: '',
  longitude: '',
  score: '50',
  etat: 'État',
  statut: 'actif' as BatimentStatut,
  adresse: '',
  description: '',
  anneeConstruction: '',
  superficie: '',
  niveaux: '',
  proprietaire: '',
  gestionnaire: '',
};

type Tab = 'single' | 'import';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function AjouterBatimentModal({ open, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('single');

  // ── Single form state ──────────────────────────────────────────────────────
  const [form, setForm]     = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  // ── Import state ───────────────────────────────────────────────────────────
  const [rows,        setRows]        = useState<Partial<Batiment>[]>([]);
  const [importError, setImportError] = useState('');
  const [importing,   setImporting]   = useState(false);
  const [importDone,  setImportDone]  = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function reset() {
    setForm(emptyForm);
    setError('');
    setRows([]);
    setImportError('');
    setImportDone(false);
    setSaving(false);
    setImporting(false);
  }

  function handleClose() {
    reset();
    onClose();
  }

  // ── Single submit ──────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nom.trim())               { setError('Le nom est requis');             return; }
    if (!form.latitude || !form.longitude) { setError('Les coordonnées sont requises'); return; }

    setSaving(true);
    setError('');
    try {
      const code = await nextCode();
      const now  = new Date().toISOString().split('T')[0];
      await db.batiments.add({
        code,
        nom:               form.nom.trim(),
        type:              form.type,
        region:            form.region,
        prefecture:        form.prefecture    || undefined,
        commune:           form.commune       || undefined,
        latitude:          parseFloat(form.latitude),
        longitude:         parseFloat(form.longitude),
        score:             parseInt(form.score, 10) || 50,
        etat:              form.etat,
        statut:            form.statut,
        adresse:           form.adresse       || undefined,
        description:       form.description   || undefined,
        anneeConstruction: form.anneeConstruction ? parseInt(form.anneeConstruction, 10) : undefined,
        superficie:        form.superficie    ? parseFloat(form.superficie) : undefined,
        niveaux:           form.niveaux       ? parseInt(form.niveaux, 10) : undefined,
        proprietaire:      form.proprietaire  || undefined,
        gestionnaire:      form.gestionnaire  || undefined,
        dateCreation:      now,
        dateMiseAJour:     now,
      });
      handleClose();
    } catch {
      setError('Erreur lors de la sauvegarde. Réessayez.');
    } finally {
      setSaving(false);
    }
  }

  // ── Template download ──────────────────────────────────────────────────────
  function downloadTemplate() {
    const example = [
      'École primaire de Conakry', 'École', 'Conakry', 'Conakry', 'Ratoma',
      9.5912, -13.6771, 75, 'État', 'actif',
      'Av. de la République', 'Description du bâtiment', 1985, 1200, 1, 'Ministère', 'Directeur',
    ];
    const ws = utils.aoa_to_sheet([EXCEL_HEADERS, example]);
    ws['!cols'] = EXCEL_HEADERS.map(h => ({ wch: Math.max(h.length, 18) }));
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Bâtiments');
    writeFileXLSX(wb, 'modele_batiments.xlsx');
  }

  // ── File parse ─────────────────────────────────────────────────────────────
  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportDone(false);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb   = read(ev.target?.result, { type: 'array' });
        const ws   = wb.Sheets[wb.SheetNames[0]];
        const json = utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });

        if (json.length === 0) { setImportError('Le fichier ne contient aucune ligne.'); return; }

        const parsed: Partial<Batiment>[] = json.map(row => ({
          nom:               String(row['nom']  || '').trim(),
          type:              String(row['type'] || 'École'),
          region:            String(row['region'] || '').trim(),
          prefecture:        row['prefecture']  ? String(row['prefecture'])  : undefined,
          commune:           row['commune']     ? String(row['commune'])     : undefined,
          latitude:          parseFloat(String(row['latitude']))  || 0,
          longitude:         parseFloat(String(row['longitude'])) || 0,
          score:             parseInt(String(row['score']), 10)   || 50,
          etat:              String(row['etat']   || 'État'),
          statut:            (row['statut'] as BatimentStatut)    || 'actif',
          adresse:           row['adresse']           ? String(row['adresse'])           : undefined,
          description:       row['description']       ? String(row['description'])       : undefined,
          anneeConstruction: row['anneeConstruction'] ? parseInt(String(row['anneeConstruction']), 10) : undefined,
          superficie:        row['superficie']        ? parseFloat(String(row['superficie']))          : undefined,
          niveaux:           row['niveaux']           ? parseInt(String(row['niveaux']), 10)           : undefined,
          proprietaire:      row['proprietaire']      ? String(row['proprietaire'])      : undefined,
          gestionnaire:      row['gestionnaire']      ? String(row['gestionnaire'])      : undefined,
        }));

        const valid   = parsed.filter(r => r.nom && r.region);
        const skipped = parsed.length - valid.length;
        if (skipped > 0) setImportError(`${skipped} ligne(s) ignorée(s) : nom ou région manquant(s).`);
        if (valid.length === 0) { setImportError('Aucune ligne valide trouvée (nom + région requis).'); return; }
        setRows(valid);
      } catch {
        setImportError('Impossible de lire le fichier. Vérifiez le format (.xlsx / .xls).');
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file || !fileRef.current) return;
    const dt = new DataTransfer();
    dt.items.add(file);
    fileRef.current.files = dt.files;
    fileRef.current.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // ── Bulk import ────────────────────────────────────────────────────────────
  async function handleImport() {
    if (rows.length === 0) return;
    setImporting(true);
    try {
      const all    = await db.batiments.toArray();
      const maxNum = Math.max(0, ...all.map(b => {
        const m = b.code.match(/BAT-(\d+)/);
        return m ? parseInt(m[1], 10) : 0;
      }));
      const now = new Date().toISOString().split('T')[0];

      const toInsert: Batiment[] = rows.map((r, i) => ({
        code:              codeFromOffset(maxNum, i),
        nom:               r.nom!,
        type:              r.type      || 'École',
        region:            r.region!,
        prefecture:        r.prefecture,
        commune:           r.commune,
        latitude:          r.latitude  ?? 0,
        longitude:         r.longitude ?? 0,
        score:             r.score     ?? 50,
        etat:              r.etat      || 'État',
        statut:            r.statut    || 'actif',
        adresse:           r.adresse,
        description:       r.description,
        anneeConstruction: r.anneeConstruction,
        superficie:        r.superficie,
        niveaux:           r.niveaux,
        proprietaire:      r.proprietaire,
        gestionnaire:      r.gestionnaire,
        dateCreation:      now,
        dateMiseAJour:     now,
      }));

      await db.batiments.bulkAdd(toInsert);
      setImportDone(true);
    } catch {
      setImportError('Erreur lors de l\'import. Réessayez.');
    } finally {
      setImporting(false);
    }
  }

  const field = (
    label: string,
    key: keyof typeof emptyForm,
    opts?: { type?: string; placeholder?: string; required?: boolean; span?: boolean; step?: string }
  ) => (
    <div className={opts?.span ? 'sm:col-span-2' : ''}>
      <label className="block text-xs font-medium text-slate-600 mb-1">
        {label}{opts?.required && ' *'}
      </label>
      <input
        type={opts?.type ?? 'text'}
        step={opts?.step}
        placeholder={opts?.placeholder}
        value={form[key] as string}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );

  const sel = (label: string, key: keyof typeof emptyForm, options: string[] | { value: string; label: string }[]) => (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label} *</label>
      <select
        value={form[key] as string}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
      >
        {options.map(o =>
          typeof o === 'string'
            ? <option key={o} value={o}>{o}</option>
            : <option key={o.value} value={o.value}>{o.label}</option>
        )}
      </select>
    </div>
  );

  return (
    <Modal open={open} onClose={handleClose} title="Ajouter un bâtiment" size="xl">
      {/* Tab bar */}
      <div className="flex border-b border-slate-200 mb-5 -mt-1">
        <button
          type="button"
          onClick={() => setTab('single')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'single'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <PlusCircle size={14} />
          Saisie manuelle
        </button>
        <button
          type="button"
          onClick={() => setTab('import')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'import'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileSpreadsheet size={14} />
          Import Excel
        </button>
      </div>

      {/* ── Saisie manuelle ─────────────────────────────────────────────────── */}
      {tab === 'single' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('Nom du bâtiment', 'nom', { required: true, span: true, placeholder: 'Ex. : École primaire de Conakry' })}
            {sel('Type', 'type', TYPES)}
            {sel('Source de financement', 'etat', ETATS)}
            {sel('Région', 'region', REGIONS)}
            {field('Préfecture', 'prefecture', { placeholder: 'Ex. : Conakry' })}
            {field('Commune', 'commune', { placeholder: 'Ex. : Ratoma' })}
            {sel('Statut', 'statut', STATUTS as { value: string; label: string }[])}
            {field('Score santé (0 – 100)', 'score', { type: 'number', placeholder: '50' })}
            {field('Latitude', 'latitude', { type: 'number', step: 'any', required: true, placeholder: '9.5912' })}
            {field('Longitude', 'longitude', { type: 'number', step: 'any', required: true, placeholder: '-13.6771' })}
            {field('Année de construction', 'anneeConstruction', { type: 'number', placeholder: '1985' })}
            {field('Superficie (m²)', 'superficie', { type: 'number', placeholder: '1200' })}
            {field('Niveaux', 'niveaux', { type: 'number', placeholder: '2' })}
            {field('Propriétaire', 'proprietaire', { placeholder: 'Ex. : Ministère de l\'Éducation' })}
            {field('Gestionnaire', 'gestionnaire', { placeholder: 'Ex. : Directeur régional' })}
            {field('Adresse', 'adresse', { span: true, placeholder: 'Av. de la République, Conakry' })}

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Description générale du bâtiment…"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <button type="button" onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
              Annuler
            </button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-60 transition-colors">
              {saving ? 'Enregistrement…' : 'Enregistrer le bâtiment'}
            </button>
          </div>
        </form>
      )}

      {/* ── Import Excel ─────────────────────────────────────────────────────── */}
      {tab === 'import' && (
        <div className="space-y-4">
          {/* Télécharger le modèle */}
          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-emerald-800">Modèle Excel à remplir</p>
              <p className="text-xs text-emerald-600 mt-0.5">
                Téléchargez, remplissez, puis importez le fichier ci-dessous
              </p>
            </div>
            <button type="button" onClick={downloadTemplate}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-emerald-700 border border-emerald-300 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap">
              <Download size={14} />
              Modèle .xlsx
            </button>
          </div>

          {/* Zone de dépôt */}
          {!importDone && (
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}
              className="border-2 border-dashed border-slate-300 rounded-xl p-10 text-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/50 transition-colors"
            >
              <Upload size={32} className="mx-auto text-slate-400 mb-3" />
              <p className="text-sm font-medium text-slate-700">
                Cliquez ou déposez votre fichier Excel ici
              </p>
              <p className="text-xs text-slate-400 mt-1">.xlsx ou .xls</p>
              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleFile}
              />
            </div>
          )}

          {/* Message d'erreur / avertissement */}
          {importError && (
            <div className="flex items-start gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              {importError}
            </div>
          )}

          {/* Aperçu des lignes parsées */}
          {rows.length > 0 && !importDone && (
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">
                {rows.length} bâtiment(s) détecté(s) — aperçu
              </p>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      {['Nom', 'Type', 'Région', 'Préfecture', 'Score', 'Statut', 'Etat'].map(h => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-slate-600 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.slice(0, 8).map((r, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="px-3 py-1.5 font-medium text-slate-800 whitespace-nowrap">{r.nom}</td>
                        <td className="px-3 py-1.5 text-slate-600">{r.type}</td>
                        <td className="px-3 py-1.5 text-slate-600 whitespace-nowrap">{r.region}</td>
                        <td className="px-3 py-1.5 text-slate-500">{r.prefecture || '—'}</td>
                        <td className="px-3 py-1.5 text-slate-600">{r.score}</td>
                        <td className="px-3 py-1.5 text-slate-600">{r.statut}</td>
                        <td className="px-3 py-1.5 text-slate-600">{r.etat}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length > 8 && (
                  <p className="text-xs text-slate-400 text-center py-2 border-t border-slate-100">
                    … et {rows.length - 8} autre(s) ligne(s)
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => { setRows([]); setImportError(''); if (fileRef.current) fileRef.current.value = ''; }}
                  className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
                  Changer de fichier
                </button>
                <button type="button" onClick={handleImport} disabled={importing}
                  className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-60 transition-colors">
                  {importing ? 'Import en cours…' : `Importer ${rows.length} bâtiment(s)`}
                </button>
              </div>
            </div>
          )}

          {/* Succès */}
          {importDone && (
            <div className="text-center py-10">
              <CheckCircle2 size={44} className="text-emerald-500 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-800">Import réussi !</p>
              <p className="text-sm text-slate-500 mt-1">
                {rows.length} bâtiment(s) ajouté(s) avec succès
              </p>
              <button type="button" onClick={handleClose}
                className="mt-5 px-6 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors">
                Fermer
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
