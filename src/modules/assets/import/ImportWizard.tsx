import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload, Download, CheckCircle2, AlertCircle, XCircle,
  ChevronRight, Loader2, FileSpreadsheet, SkipForward,
} from 'lucide-react';
import { parseExcelFile }       from './excel.parser';
import { validateRows }         from './row.validator';
import { groupByLevel }         from './hierarchy.resolver';
import { geocodeBatch }         from './geocoding.batch';
import { insertBatch }          from './batch.inserter';
import { downloadImportTemplate } from './template.generator';
import { ASSET_TYPE_LABELS, ASSET_CATEGORY_LABELS } from '../types/asset.types';
import type { ValidatedRow, WizardStep, ImportProgress, ImportSummary } from './import.types';

// ── Helper ────────────────────────────────────────────────────────────────────
function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-500 mb-1">
        <span className="truncate max-w-[280px]">{label}</span>
        <span className="ml-2 shrink-0">{value} / {max}</span>
      </div>
      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function StepIndicator({ step }: { step: WizardStep }) {
  const steps: { key: WizardStep; label: string }[] = [
    { key: 'upload',  label: 'Fichier' },
    { key: 'preview', label: 'Aperçu' },
    { key: 'import',  label: 'Import' },
    { key: 'result',  label: 'Résultats' },
  ];
  const current = steps.findIndex(s => s.key === step);
  return (
    <div className="flex items-center gap-2 mb-8">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center gap-2">
          <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition-colors ${
            i < current  ? 'bg-emerald-600 text-white' :
            i === current ? 'bg-emerald-600 text-white ring-4 ring-emerald-100' :
                           'bg-slate-200 text-slate-500'
          }`}>
            {i < current ? <CheckCircle2 size={14} /> : i + 1}
          </div>
          <span className={`text-xs font-medium hidden sm:block ${i === current ? 'text-slate-800' : 'text-slate-400'}`}>
            {s.label}
          </span>
          {i < steps.length - 1 && <ChevronRight size={14} className="text-slate-300" />}
        </div>
      ))}
    </div>
  );
}

// ── Étape 1 : Upload ──────────────────────────────────────────────────────────
function StepUpload({ onParsed }: { onParsed: (rows: ValidatedRow[], file: File) => void }) {
  const [dragging,  setDragging]  = useState(false);
  const [parsing,   setParsing]   = useState(false);
  const [parseError, setParseError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setParsing(true);
    setParseError('');
    try {
      const raw       = await parseExcelFile(file);
      const validated = validateRows(raw);
      onParsed(validated, file);
    } catch (err) {
      setParseError(`Impossible de lire le fichier : ${String(err)}`);
    } finally {
      setParsing(false);
    }
  }

  function onInput(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  return (
    <div className="space-y-5">
      {/* Template */}
      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">Commencer avec le modèle</p>
          <p className="text-xs text-emerald-600 mt-0.5">Téléchargez, remplissez, puis importez</p>
        </div>
        <button
          type="button"
          onClick={downloadImportTemplate}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-emerald-700 border border-emerald-300 rounded-lg hover:bg-emerald-100 transition-colors"
        >
          <Download size={14} />
          Modèle .xlsx
        </button>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
          dragging ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 hover:border-emerald-400 hover:bg-emerald-50/40'
        }`}
      >
        {parsing ? (
          <Loader2 size={36} className="mx-auto text-emerald-500 animate-spin mb-3" />
        ) : (
          <FileSpreadsheet size={36} className="mx-auto text-slate-400 mb-3" />
        )}
        <p className="text-sm font-medium text-slate-700">
          {parsing ? 'Analyse du fichier…' : 'Cliquez ou déposez votre fichier Excel ici'}
        </p>
        <p className="text-xs text-slate-400 mt-1">.xlsx ou .xls</p>
        <input ref={fileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={onInput} />
      </div>

      {parseError && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <XCircle size={15} />
          {parseError}
        </div>
      )}
    </div>
  );
}

// ── Étape 2 : Aperçu & Validation ────────────────────────────────────────────
function StepPreview({
  rows, fileName,
  onImport, onBack,
}: {
  rows: ValidatedRow[];
  fileName: string;
  onImport: (onlyValid: boolean) => void;
  onBack:   () => void;
}) {
  const [filter, setFilter] = useState<'all' | 'valid' | 'invalid'>('all');
  const valid   = rows.filter(r => r.status === 'valid');
  const invalid = rows.filter(r => r.status === 'invalid');

  const visible = filter === 'valid'   ? valid
                : filter === 'invalid' ? invalid
                : rows;

  return (
    <div className="space-y-4">
      {/* Résumé */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total',   value: rows.length,   color: 'slate' },
          { label: 'Valides', value: valid.length,   color: 'emerald' },
          { label: 'Erreurs', value: invalid.length, color: invalid.length ? 'red' : 'slate' },
        ].map(s => (
          <div key={s.label} className={`bg-white rounded-xl border px-4 py-3 text-center border-${s.color}-200`}>
            <p className={`text-2xl font-bold text-${s.color}-600`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex gap-2 text-xs font-medium">
        {(['all', 'valid', 'invalid'] as const).map(f => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full border transition-colors ${
              filter === f ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-300 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f === 'all' ? `Tous (${rows.length})` : f === 'valid' ? `Valides (${valid.length})` : `Erreurs (${invalid.length})`}
          </button>
        ))}
      </div>

      {/* Tableau */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 max-h-72">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
            <tr>
              {['Ligne', 'Statut', 'Nom', 'Catégorie', 'Type', 'Parent', 'Erreurs'].map(h => (
                <th key={h} className="px-3 py-2.5 text-left font-semibold text-slate-600 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map(row => (
              <tr key={row.rowIndex} className={row.status === 'invalid' ? 'bg-red-50' : ''}>
                <td className="px-3 py-2 text-slate-400">{row.rowIndex}</td>
                <td className="px-3 py-2">
                  {row.status === 'valid'
                    ? <CheckCircle2 size={13} className="text-emerald-500" />
                    : <XCircle      size={13} className="text-red-500" />
                  }
                </td>
                <td className="px-3 py-2 font-medium text-slate-800 whitespace-nowrap max-w-[160px] truncate">{row.nom ?? '—'}</td>
                <td className="px-3 py-2 text-slate-600">{row.categorie ? ASSET_CATEGORY_LABELS[row.categorie as keyof typeof ASSET_CATEGORY_LABELS] ?? row.categorie : '—'}</td>
                <td className="px-3 py-2 text-slate-600">{row.type ? (ASSET_TYPE_LABELS[row.type as keyof typeof ASSET_TYPE_LABELS] ?? row.type) : '—'}</td>
                <td className="px-3 py-2 text-slate-400 italic max-w-[120px] truncate">{row.parentNom ?? ''}</td>
                <td className="px-3 py-2 text-red-500 max-w-[200px]">
                  {row.errors.map((e, i) => <p key={i}>{e}</p>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400">Fichier : {fileName}</p>

      {/* Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <button type="button" onClick={onBack} className="text-sm text-slate-500 hover:text-slate-800 transition-colors">
          ← Retour
        </button>
        <div className="flex gap-3">
          {invalid.length > 0 && valid.length > 0 && (
            <button
              type="button"
              onClick={() => onImport(true)}
              className="px-4 py-2 text-sm border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Importer les {valid.length} valides seulement
            </button>
          )}
          <button
            type="button"
            onClick={() => onImport(false)}
            disabled={rows.length === 0 || (invalid.length === rows.length)}
            className="px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            Lancer l'import ({valid.length} lignes)
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Étape 3 : Import (géocodage + insertion) ──────────────────────────────────
function StepImport({ progress, onSkipGeo }: { progress: ImportProgress | null; onSkipGeo: () => void }) {
  const phase = progress?.phase;
  return (
    <div className="space-y-6 py-4">
      {/* Géocodage */}
      <div className={`rounded-xl border p-5 transition-opacity ${phase === 'inserting' ? 'opacity-50' : ''}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {phase === 'geocoding'
              ? <Loader2 size={16} className="animate-spin text-emerald-600" />
              : <CheckCircle2 size={16} className="text-emerald-500" />
            }
            <span className="text-sm font-semibold text-slate-700">Géocodage automatique</span>
          </div>
          {phase === 'geocoding' && (
            <button
              type="button"
              onClick={onSkipGeo}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
            >
              <SkipForward size={12} />
              Passer
            </button>
          )}
        </div>
        {progress && phase === 'geocoding' && (
          <ProgressBar
            value={progress.current}
            max={progress.total}
            label={progress.label}
          />
        )}
        {phase !== 'geocoding' && !progress && (
          <p className="text-xs text-slate-400">En attente…</p>
        )}
      </div>

      {/* Insertion */}
      <div className={`rounded-xl border p-5 transition-opacity ${phase !== 'inserting' ? 'opacity-40' : ''}`}>
        <div className="flex items-center gap-2 mb-3">
          {phase === 'inserting'
            ? <Loader2 size={16} className="animate-spin text-emerald-600" />
            : <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
          }
          <span className="text-sm font-semibold text-slate-700">Insertion en base</span>
        </div>
        {progress && phase === 'inserting' && (
          <ProgressBar
            value={progress.current}
            max={progress.total}
            label={progress.label}
          />
        )}
      </div>

      <p className="text-xs text-slate-400 text-center">Ne fermez pas cette fenêtre pendant l'import</p>
    </div>
  );
}

// ── Étape 4 : Résultats ───────────────────────────────────────────────────────
function StepResult({ summary, rows, onClose }: { summary: ImportSummary; rows: ValidatedRow[]; onClose: () => void }) {
  const navigate = useNavigate();
  const failed   = rows.filter(r => r.insertStatus === 'error');

  return (
    <div className="space-y-5">
      {/* Résumé */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Insérés',  value: summary.inserted, color: 'emerald', Icon: CheckCircle2 },
          { label: 'Échoués',  value: summary.failed,   color: summary.failed ? 'red' : 'slate', Icon: XCircle },
          { label: 'Géocodés', value: summary.geocoded, color: 'blue', Icon: CheckCircle2 },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 px-4 py-4 text-center">
            <s.Icon size={20} className={`mx-auto mb-1 text-${s.color}-500`} />
            <p className={`text-2xl font-bold text-${s.color}-600`}>{s.value}</p>
            <p className="text-xs text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Erreurs d'insertion */}
      {failed.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-2">
            <AlertCircle size={14} />
            {failed.length} insertion(s) échouée(s)
          </p>
          <ul className="space-y-1">
            {failed.map(r => (
              <li key={r.rowIndex} className="text-xs text-red-600">
                Ligne {r.rowIndex} — {r.nom} : {r.insertError}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
        <button type="button" onClick={onClose}
          className="px-4 py-2 text-sm border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors">
          Nouvel import
        </button>
        <button
          type="button"
          onClick={() => navigate('/assets')}
          className="px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
        >
          Voir l'inventaire →
        </button>
      </div>
    </div>
  );
}

// ── Wizard principal ──────────────────────────────────────────────────────────
export function ImportWizard() {
  const [step,     setStep]     = useState<WizardStep>('upload');
  const [rows,     setRows]     = useState<ValidatedRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [summary,  setSummary]  = useState<ImportSummary | null>(null);
  const [result,   setResult]   = useState<ValidatedRow[]>([]);
  const skipGeoRef = useRef(false);

  function reset() {
    setStep('upload'); setRows([]); setFileName('');
    setProgress(null); setSummary(null); setResult([]);
    skipGeoRef.current = false;
  }

  function handleParsed(validated: ValidatedRow[], file: File) {
    setRows(validated);
    setFileName(file.name);
    setStep('preview');
  }

  async function handleImport(onlyValid: boolean) {
    skipGeoRef.current = false;
    const toImport = onlyValid ? rows.filter(r => r.status === 'valid') : rows.filter(r => r.status === 'valid');
    setStep('import');
    setProgress(null);

    // Phase 1 : géocodage
    const geocoded = await geocodeBatch(
      toImport,
      p => setProgress(p),
      () => skipGeoRef.current,
    );

    const geoCount = geocoded.filter(r => r.latitude != null).length;

    // Phase 2 : insertion hiérarchique
    const levels  = groupByLevel(geocoded);
    const inserted = await insertBatch(levels, p => setProgress(p));

    const success = inserted.filter(r => r.insertStatus === 'success').length;
    const failed  = inserted.filter(r => r.insertStatus === 'error').length;

    setSummary({ total: toImport.length, valid: toImport.length, invalid: 0, geocoded: geoCount, inserted: success, failed });
    setResult(inserted);
    setStep('result');
  }

  const titles: Record<WizardStep, string> = {
    upload:  'Importer depuis Excel',
    preview: 'Aperçu & Validation',
    import:  'Import en cours…',
    result:  'Import terminé',
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <StepIndicator step={step} />
        <h2 className="text-lg font-bold text-slate-900 mb-5">{titles[step]}</h2>

        {step === 'upload'  && <StepUpload  onParsed={handleParsed} />}
        {step === 'preview' && <StepPreview rows={rows} fileName={fileName} onImport={handleImport} onBack={() => setStep('upload')} />}
        {step === 'import'  && <StepImport  progress={progress} onSkipGeo={() => { skipGeoRef.current = true; }} />}
        {step === 'result'  && summary && <StepResult summary={summary} rows={result} onClose={reset} />}
      </div>
    </div>
  );
}
