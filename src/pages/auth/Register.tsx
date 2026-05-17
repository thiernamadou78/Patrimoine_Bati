import { useState, type FormEvent, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth, type RegisterData } from '../../hooks/useAuth';
import { USER_ROLES, REGIONS, type UserRole, type Region } from '../../types';

interface FormState {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  motDePasse: string;
  confirmPassword: string;
  role: UserRole;
  region: Region;
  prefecture: string;
  commune: string;
}

const INITIAL: FormState = {
  prenom: '', nom: '', email: '', telephone: '',
  motDePasse: '', confirmPassword: '',
  role: 'Lecteur', region: 'National',
  prefecture: '', commune: '',
};

const inputCls =
  'w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white';

const labelCls = 'block text-sm font-medium text-slate-700 mb-1';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]               = useState<FormState>(INITIAL);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);

  const set =
    <K extends keyof FormState>(field: K) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.motDePasse !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (form.motDePasse.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setLoading(true);
    try {
      const data: RegisterData = {
        prenom:     form.prenom.trim(),
        nom:        form.nom.trim(),
        email:      form.email.trim(),
        motDePasse: form.motDePasse,
        role:       form.role,
        region:     form.region,
        telephone:  form.telephone.trim() || undefined,
        prefecture: form.prefecture.trim() || undefined,
        commune:    form.commune.trim() || undefined,
      };
      await register(data);
      navigate('/login', { state: { successMessage: 'Compte créé avec succès ! Vous pouvez maintenant vous connecter.' } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f0fdf4]">
      <div className="w-full max-w-[480px]">

        {/* En-tête */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-600 rounded-2xl mb-3 shadow-md">
            <Building2 size={28} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Patrimoine Bâti Guinée</h1>
          <p className="text-sm text-slate-500 mt-0.5">République de Guinée</p>
        </div>

        {/* Carte */}
        <div className="bg-white rounded-2xl shadow-lg p-7">
          <h2 className="text-lg font-semibold text-slate-800 mb-5">Créer un compte</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Identité */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-prenom" className={labelCls}>
                  Prénom <span className="text-red-500">*</span>
                </label>
                <input id="reg-prenom" type="text" required value={form.prenom}
                  onChange={set('prenom')} placeholder="Mamadou" className={inputCls} />
              </div>
              <div>
                <label htmlFor="reg-nom" className={labelCls}>
                  Nom <span className="text-red-500">*</span>
                </label>
                <input id="reg-nom" type="text" required value={form.nom}
                  onChange={set('nom')} placeholder="Diallo" className={inputCls} />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className={labelCls}>
                Email <span className="text-red-500">*</span>
              </label>
              <input id="reg-email" type="email" required value={form.email}
                onChange={set('email')} placeholder="vous@exemple.gn"
                autoComplete="email" className={inputCls} />
            </div>

            {/* Téléphone */}
            <div>
              <label htmlFor="reg-telephone" className={labelCls}>Téléphone</label>
              <input id="reg-telephone" type="tel" value={form.telephone}
                onChange={set('telephone')} placeholder="+224 6XX XX XX XX" className={inputCls} />
            </div>

            {/* Mots de passe */}
            <div>
              <label htmlFor="reg-password" className={labelCls}>
                Mot de passe <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input id="reg-password" type={showPassword ? 'text' : 'password'} required
                  value={form.motDePasse} onChange={set('motDePasse')}
                  placeholder="Minimum 6 caractères" autoComplete="new-password"
                  className={`${inputCls} pr-10`} />
                <button type="button"
                  onClick={() => setShowPassword(s => !s)}
                  aria-label={showPassword ? 'Masquer' : 'Afficher'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-confirm" className={labelCls}>
                Confirmer le mot de passe <span className="text-red-500">*</span>
              </label>
              <input id="reg-confirm" type={showPassword ? 'text' : 'password'} required
                value={form.confirmPassword} onChange={set('confirmPassword')}
                placeholder="Répétez le mot de passe" autoComplete="new-password"
                className={inputCls} />
            </div>

            {/* Rôle */}
            <div>
              <label htmlFor="reg-role" className={labelCls}>
                Rôle <span className="text-red-500">*</span>
              </label>
              <select id="reg-role" required value={form.role} onChange={set('role')}
                className={inputCls}>
                {USER_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            {/* Région */}
            <div>
              <label htmlFor="reg-region" className={labelCls}>Région</label>
              <select id="reg-region" value={form.region} onChange={set('region')}
                className={inputCls}>
                {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            {/* Préfecture + Commune */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-prefecture" className={labelCls}>Préfecture</label>
                <input id="reg-prefecture" type="text" value={form.prefecture}
                  onChange={set('prefecture')} placeholder="ex. Coyah" className={inputCls} />
              </div>
              <div>
                <label htmlFor="reg-commune" className={labelCls}>Commune</label>
                <input id="reg-commune" type="text" value={form.commune}
                  onChange={set('commune')} placeholder="ex. Kaloum" className={inputCls} />
              </div>
            </div>

            {/* Bouton */}
            <button type="submit" disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors mt-2">
              {loading
                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <UserPlus size={16} />}
              {loading ? 'Création en cours…' : "S'inscrire"}
            </button>
          </form>

          {/* Lien connexion */}
          <p className="text-center text-sm text-slate-500 mt-5">
            Déjà un compte ?{' '}
            <Link to="/login" className="text-emerald-600 font-medium hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
