import { useRef } from 'react';
import type { FieldSchema } from '../../schemas/form.types';

const INPUT_CLS =
  'w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white';

// ── Wrapper label + champ + erreur ────────────────────────────────────────────
function FieldWrapper({
  label, required, unit, error, children,
}: {
  label: string; required?: boolean; unit?: string; error?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">
        {label}{required && ' *'}
      </label>
      <div className="flex items-center gap-2">
        <div className="flex-1">{children}</div>
        {unit && <span className="text-xs text-slate-400 whitespace-nowrap">{unit}</span>}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ── TextField ────────────────────────────────────────────────────────────────
export function TextField({
  schema, value, onChange, error,
}: {
  schema: FieldSchema; value: unknown; onChange: (v: unknown) => void; error?: string;
}) {
  return (
    <FieldWrapper label={schema.label} required={schema.required} unit={schema.unit} error={error}>
      <input
        type="text"
        value={(value as string) ?? ''}
        placeholder={schema.placeholder}
        onChange={e => onChange(e.target.value)}
        className={INPUT_CLS}
      />
    </FieldWrapper>
  );
}

// ── NumberField ───────────────────────────────────────────────────────────────
export function NumberField({
  schema, value, onChange, error,
}: {
  schema: FieldSchema; value: unknown; onChange: (v: unknown) => void; error?: string;
}) {
  return (
    <FieldWrapper label={schema.label} required={schema.required} unit={schema.unit} error={error}>
      <input
        type="number"
        value={(value as string | number) ?? ''}
        placeholder={schema.placeholder}
        onChange={e => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        className={INPUT_CLS}
      />
    </FieldWrapper>
  );
}

// ── SelectField ───────────────────────────────────────────────────────────────
export function SelectField({
  schema, value, onChange, error,
}: {
  schema: FieldSchema; value: unknown; onChange: (v: unknown) => void; error?: string;
}) {
  return (
    <FieldWrapper label={schema.label} required={schema.required} error={error}>
      <select
        value={(value as string) ?? ''}
        onChange={e => onChange(e.target.value)}
        className={INPUT_CLS}
      >
        {!schema.required && <option value="">— Sélectionner —</option>}
        {schema.options?.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </FieldWrapper>
  );
}

// ── DateField ─────────────────────────────────────────────────────────────────
export function DateField({
  schema, value, onChange, error,
}: {
  schema: FieldSchema; value: unknown; onChange: (v: unknown) => void; error?: string;
}) {
  return (
    <FieldWrapper label={schema.label} required={schema.required} error={error}>
      <input
        type="date"
        value={(value as string) ?? ''}
        onChange={e => onChange(e.target.value)}
        className={INPUT_CLS}
      />
    </FieldWrapper>
  );
}

// ── TextareaField ─────────────────────────────────────────────────────────────
export function TextareaField({
  schema, value, onChange, error,
}: {
  schema: FieldSchema; value: unknown; onChange: (v: unknown) => void; error?: string;
}) {
  return (
    <FieldWrapper label={schema.label} required={schema.required} error={error}>
      <textarea
        rows={3}
        value={(value as string) ?? ''}
        placeholder={schema.placeholder}
        onChange={e => onChange(e.target.value)}
        className={`${INPUT_CLS} resize-none`}
      />
    </FieldWrapper>
  );
}

// ── BooleanField ──────────────────────────────────────────────────────────────
export function BooleanField({
  schema, value, onChange,
}: {
  schema: FieldSchema; value: unknown; onChange: (v: unknown) => void; error?: string;
}) {
  const checked = value === true || value === 'true';
  return (
    <div className="flex items-center gap-3 py-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
          checked ? 'bg-emerald-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
      <label className="text-sm text-slate-700">{schema.label}</label>
    </div>
  );
}

// ── PhotoField ────────────────────────────────────────────────────────────────
export function PhotoField({
  value, onChange,
}: {
  schema: FieldSchema; value: unknown; onChange: (v: unknown) => void; error?: string;
}) {
  const photos  = (value as string[]) ?? [];
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const promises = files.map(file => {
      if (file.size > 1_048_576) {
        alert(`"${file.name}" dépasse 1 Mo et sera ignoré.`);
        return Promise.resolve(null);
      }
      return new Promise<string>(resolve => {
        const reader = new FileReader();
        reader.onload = ev => resolve(ev.target?.result as string);
        reader.readAsDataURL(file);
      });
    });
    Promise.all(promises).then(results => {
      const valid = results.filter(Boolean) as string[];
      onChange([...photos, ...valid]);
    });
    if (e.target) e.target.value = '';
  }

  function remove(idx: number) {
    onChange(photos.filter((_, i) => i !== idx));
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-3">
        {photos.map((src, i) => (
          <div key={i} className="relative group">
            <img
              src={src}
              alt={`photo ${i + 1}`}
              className="w-20 h-20 object-cover rounded-lg border border-slate-200"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-20 h-20 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg text-slate-400 hover:border-emerald-400 hover:text-emerald-600 transition-colors text-xs gap-1"
        >
          <span className="text-2xl leading-none">+</span>
          Photo
        </button>
      </div>
      <p className="text-xs text-slate-400">Max 1 Mo par image. JPEG, PNG, WebP.</p>
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
    </div>
  );
}

// ── Dispatcher : renvoie le bon composant selon FieldSchema.type ──────────────
export function renderField(
  schema: FieldSchema,
  value: unknown,
  onChange: (v: unknown) => void,
  error?: string,
): React.ReactNode {
  switch (schema.type) {
    case 'text':     return <TextField     key={schema.key} schema={schema} value={value} onChange={onChange} error={error} />;
    case 'number':   return <NumberField   key={schema.key} schema={schema} value={value} onChange={onChange} error={error} />;
    case 'select':   return <SelectField   key={schema.key} schema={schema} value={value} onChange={onChange} error={error} />;
    case 'date':     return <DateField     key={schema.key} schema={schema} value={value} onChange={onChange} error={error} />;
    case 'textarea': return <TextareaField key={schema.key} schema={schema} value={value} onChange={onChange} error={error} />;
    case 'boolean':  return <BooleanField  key={schema.key} schema={schema} value={value} onChange={onChange} error={error} />;
    case 'photo':    return <PhotoField    key={schema.key} schema={schema} value={value} onChange={onChange} error={error} />;
    default:         return null;
  }
}
