import { read, utils } from 'xlsx';
import type { RawRow } from './import.types';

// Colonnes de base reconnues — tout le reste va dans metadata
const BASE_COLS = new Set(['nom', 'categorie', 'type', 'parentNom', 'localisation', 'etat', 'dateAcquisition', 'description']);

function str(v: unknown): string | undefined {
  const s = String(v ?? '').trim();
  return s || undefined;
}

export async function parseExcelFile(file: File): Promise<RawRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror  = () => reject(new Error('Lecture du fichier échouée'));
    reader.onload   = (e) => {
      try {
        const wb   = read(e.target?.result, { type: 'array' });
        const ws   = wb.Sheets[wb.SheetNames[0]];
        const json = utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });

        const rows: RawRow[] = json
          .map((raw, i): RawRow => {
            const metadata: Record<string, unknown> = {};
            for (const key of Object.keys(raw)) {
              if (!BASE_COLS.has(key)) metadata[key] = raw[key];
            }
            return {
              rowIndex:        i + 2,
              nom:             str(raw['nom']),
              categorie:       str(raw['categorie']),
              type:            str(raw['type']),
              parentNom:       str(raw['parentNom']),
              localisation:    str(raw['localisation']),
              etat:            str(raw['etat']),
              dateAcquisition: str(raw['dateAcquisition']),
              description:     str(raw['description']),
              metadata,
            };
          })
          // Ignorer les lignes entièrement vides
          .filter(r => r.nom || r.categorie || r.type);

        resolve(rows);
      } catch (err) {
        reject(err);
      }
    };

    reader.readAsArrayBuffer(file);
  });
}
