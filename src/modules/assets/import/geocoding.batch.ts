import { geocodeLocalisation } from '../services/geocoding.service';
import type { ValidatedRow, ImportProgress } from './import.types';

const DELAY_MS = 1100; // Respect Nominatim 1 req/s

export async function geocodeBatch(
  rows:       ValidatedRow[],
  onProgress: (p: ImportProgress) => void,
  cancelled:  () => boolean,
): Promise<ValidatedRow[]> {
  // Uniquement les lignes qui ont une localisation et ne sont pas MOBILIER
  const toGeocode = rows.filter(
    r => r.status === 'valid' && r.localisation && r.categorie !== 'MOBILIER',
  );
  const total  = toGeocode.length;
  const result = rows.map(r => ({ ...r })); // copie profonde shallow

  for (let i = 0; i < toGeocode.length; i++) {
    if (cancelled()) break;

    const row = toGeocode[i];
    onProgress({ phase: 'geocoding', current: i + 1, total, label: row.nom ?? '' });

    try {
      const geo = await geocodeLocalisation(row.localisation!);
      if (geo) {
        const idx = result.findIndex(r => r.rowIndex === row.rowIndex);
        if (idx !== -1) {
          result[idx].latitude  = geo.lat;
          result[idx].longitude = geo.lng;
        }
      }
    } catch {
      // échec silencieux → on continue sans coordonnées
    }

    if (i < toGeocode.length - 1 && !cancelled()) {
      await new Promise(res => setTimeout(res, DELAY_MS));
    }
  }

  return result;
}
