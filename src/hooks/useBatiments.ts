import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { BatimentStatut } from '../types';

interface BatimentsFilter {
  region?: string;
  statut?: BatimentStatut;
  type?: string;
  etat?: string;
  search?: string;
}

export function useBatiments(filters?: BatimentsFilter) {
  return useLiveQuery(async () => {
    const all = await db.batiments.toArray();
    return all.filter(b => {
      if (filters?.region && b.region !== filters.region) return false;
      if (filters?.statut && b.statut !== filters.statut) return false;
      if (filters?.type   && b.type   !== filters.type)   return false;
      if (filters?.etat   && b.etat   !== filters.etat)   return false;
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        return (
          b.nom.toLowerCase().includes(q) ||
          b.code.toLowerCase().includes(q) ||
          b.region.toLowerCase().includes(q) ||
          (b.prefecture ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filters?.region, filters?.statut, filters?.type, filters?.etat, filters?.search]);
}

export function useBatiment(id: number | undefined) {
  return useLiveQuery(() => (id ? db.batiments.get(id) : undefined), [id]);
}

export function useRegions() {
  return useLiveQuery(async () => {
    const all = await db.batiments.toArray();
    return [...new Set(all.map(b => b.region))].sort();
  });
}

export function useTypes() {
  return useLiveQuery(async () => {
    const all = await db.batiments.toArray();
    return [...new Set(all.map(b => b.type))].sort();
  });
}
