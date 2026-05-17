import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAssetsList } from '../../../assets/hooks/useAssets';
import {
  createTicketSchema, rejectTicketSchema, assignTechnicianSchema, resolveTicketSchema,
  TYPE_LABELS, PRIORITY_LABELS,
  type CreateTicketInput, type RejectTicketInput,
  type AssignTechnicianInput, type ResolveTicketInput,
} from '../../types/maintenance.types';

const INPUT  = 'w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white';
const LABEL  = 'block text-xs font-medium text-slate-600 mb-1';
const ERR    = 'mt-1 text-xs text-red-500';
const BTN_OK = 'px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors';
const BTN_LO = 'px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors';

// ── Créer un ticket ───────────────────────────────────────────────────────────
export function CreateTicketForm({
  onSubmit, onCancel, defaultAssetId,
}: {
  onSubmit:       (data: CreateTicketInput) => Promise<void>;
  onCancel:       () => void;
  defaultAssetId?: number;
}) {
  const assets = useAssetsList() ?? [];
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<CreateTicketInput>({
    resolver:      zodResolver(createTicketSchema),
    defaultValues: { assetId: defaultAssetId, type: 'repair', priority: 'medium' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className={LABEL}>Bien concerné *</label>
        <Controller name="assetId" control={control} render={({ field }) => (
          <select {...field} onChange={e => field.onChange(Number(e.target.value))} className={INPUT}>
            <option value="">— Sélectionner un bien —</option>
            {assets.map(a => <option key={a.id} value={a.id}>{a.codeInventaire} — {a.nom}</option>)}
          </select>
        )} />
        {errors.assetId && <p className={ERR}>{errors.assetId.message}</p>}
      </div>

      <div>
        <label className={LABEL}>Titre du ticket *</label>
        <input {...register('title')} placeholder="Ex. : Climatiseur en panne — Bureau DG" className={INPUT} />
        {errors.title && <p className={ERR}>{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={LABEL}>Type *</label>
          <select {...register('type')} className={INPUT}>
            {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className={LABEL}>Priorité *</label>
          <select {...register('priority')} className={INPUT}>
            {Object.entries(PRIORITY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className={LABEL}>Description</label>
        <textarea {...register('description')} rows={3} placeholder="Détaillez le problème…" className={`${INPUT} resize-none`} />
      </div>

      <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
        <button type="button" onClick={onCancel} className={BTN_LO}>Annuler</button>
        <button type="submit" disabled={isSubmitting} className={BTN_OK}>
          {isSubmitting ? 'Création…' : 'Créer le ticket'}
        </button>
      </div>
    </form>
  );
}

// ── Rejeter un ticket ─────────────────────────────────────────────────────────
export function RejectTicketForm({ onSubmit, onCancel }: { onSubmit: (d: RejectTicketInput) => Promise<void>; onCancel: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RejectTicketInput>({
    resolver: zodResolver(rejectTicketSchema),
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className={LABEL}>Motif du rejet *</label>
        <textarea {...register('rejectionReason')} rows={4}
          placeholder="Expliquez pourquoi ce ticket est rejeté (min. 10 caractères)…"
          className={`${INPUT} resize-none`} />
        {errors.rejectionReason && <p className={ERR}>{errors.rejectionReason.message}</p>}
      </div>
      <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
        <button type="button" onClick={onCancel} className={BTN_LO}>Annuler</button>
        <button type="submit" disabled={isSubmitting} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors">
          {isSubmitting ? 'Rejet…' : 'Confirmer le rejet'}
        </button>
      </div>
    </form>
  );
}

// ── Assigner un technicien ────────────────────────────────────────────────────
export function AssignTechnicianForm({ onSubmit, onCancel }: { onSubmit: (d: AssignTechnicianInput) => Promise<void>; onCancel: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AssignTechnicianInput>({
    resolver: zodResolver(assignTechnicianSchema),
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className={LABEL}>Email du technicien</label>
        <input {...register('assignedTechnicianId')} type="email" placeholder="tech@patrimoine.gov.gn" className={INPUT} />
        {errors.assignedTechnicianId && <p className={ERR}>{errors.assignedTechnicianId.message}</p>}
      </div>
      <div>
        <label className={LABEL}>Ou prestataire externe</label>
        <input {...register('assignedProviderName')} placeholder="Nom de la société prestataire" className={INPUT} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={LABEL}>Date estimée *</label>
          <input {...register('estimatedResolutionDate')} type="date" className={INPUT} />
          {errors.estimatedResolutionDate && <p className={ERR}>{errors.estimatedResolutionDate.message}</p>}
        </div>
        <div>
          <label className={LABEL}>Coût estimé (GNF)</label>
          <input {...register('estimatedCost')} type="number" placeholder="0" className={INPUT} />
        </div>
      </div>
      <div>
        <label className={LABEL}>Commentaire</label>
        <input {...register('comment')} placeholder="Instructions particulières…" className={INPUT} />
      </div>
      <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
        <button type="button" onClick={onCancel} className={BTN_LO}>Annuler</button>
        <button type="submit" disabled={isSubmitting} className={BTN_OK}>
          {isSubmitting ? 'Assignation…' : 'Assigner et planifier'}
        </button>
      </div>
    </form>
  );
}

// ── Rapport de résolution ─────────────────────────────────────────────────────
export function ResolveTicketForm({ onSubmit, onCancel }: { onSubmit: (d: ResolveTicketInput) => Promise<void>; onCancel: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResolveTicketInput>({
    resolver: zodResolver(resolveTicketSchema),
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className={LABEL}>Rapport d'intervention *</label>
        <textarea {...register('resolutionReport')} rows={5}
          placeholder="Décrivez les actions réalisées, les observations, les résultats… (min. 20 caractères)"
          className={`${INPUT} resize-none`} />
        {errors.resolutionReport && <p className={ERR}>{errors.resolutionReport.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={LABEL}>Coût réel (GNF)</label>
          <input {...register('actualCost')} type="number" placeholder="0" className={INPUT} />
        </div>
        <div>
          <label className={LABEL}>Pièces remplacées</label>
          <input {...register('partsReplaced')} placeholder="Ex. : Filtre, joint, carte mère" className={INPUT} />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
        <button type="button" onClick={onCancel} className={BTN_LO}>Annuler</button>
        <button type="submit" disabled={isSubmitting} className={BTN_OK}>
          {isSubmitting ? 'Envoi…' : 'Marquer comme résolu'}
        </button>
      </div>
    </form>
  );
}
