import { db } from '../db/database';
import type { UtilisateurSession, UserRole } from '../types';

const SESSION_KEY = 'session';

export interface RegisterData {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  role: UserRole;
  telephone?: string;
  region: string;
  prefecture?: string;
  commune?: string;
}

export function useAuth() {
  const getSession = (): UtilisateurSession | null => {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw) as UtilisateurSession; }
    catch { return null; }
  };

  const login = async (email: string, motDePasse: string): Promise<UtilisateurSession> => {
    const user = await db.utilisateurs.where('email').equals(email.trim().toLowerCase()).first();
    if (!user) throw new Error('Utilisateur introuvable');
    if (user.motDePasse !== motDePasse) throw new Error('Mot de passe incorrect');
    if (user.statut === 'Inactif') throw new Error('Ce compte est désactivé. Contactez un administrateur.');
    const session: UtilisateurSession = {
      id: user.id!, prenom: user.prenom, nom: user.nom,
      email: user.email, role: user.role, region: user.region,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  };

  const logout = (): void => {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = '/login';
  };

  const register = async (data: RegisterData): Promise<void> => {
    const email = data.email.trim().toLowerCase();
    const existe = await db.utilisateurs.where('email').equals(email).first();
    if (existe) throw new Error('Cet email est déjà utilisé');
    await db.utilisateurs.add({
      ...data, email,
      statut: 'Actif',
      createdAt: new Date().toISOString(),
    });
  };

  return { getSession, login, logout, register };
}
