import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Map, ClipboardList, AlertTriangle,
  Wrench, Banknote, Users2, BarChart3, LogOut, ChevronLeft, ChevronRight, Eye, Package, HardHat,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useState } from 'react';

const ADMIN_ROLES = ['Super Admin', 'Admin'];

const navItems = [
  { to: '/dashboard',      label: 'Tableau de bord',  icon: <LayoutDashboard size={18} /> },
  { to: '/assets',         label: 'Inventaire',        icon: <Package  size={18} /> },
  { to: '/maintenance',    label: 'Maintenance',       icon: <HardHat  size={18} /> },
  { to: '/batiments',      label: 'Bâtiments',         icon: <Building2 size={18} /> },
  { to: '/carte',          label: 'Carte interactive', icon: <Map size={18} /> },
  { to: '/inspections',    label: 'Inspections',       icon: <ClipboardList size={18} /> },
  { to: '/anomalies',      label: 'Anomalies',         icon: <AlertTriangle size={18} /> },
  { to: '/interventions',  label: 'Interventions',     icon: <Wrench size={18} /> },
  { to: '/financements',   label: 'Financements',      icon: <Banknote size={18} /> },
  { to: '/frequentation',  label: 'Fréquentation',     icon: <Eye size={18} /> },
  { to: '/utilisateurs',   label: 'Utilisateurs',      icon: <Users2 size={18} />, adminOnly: true },
  { to: '/rapports',       label: 'Rapports',          icon: <BarChart3 size={18} /> },
] as const;

export function Sidebar() {
  const { getSession, logout } = useAuth();
  const session = getSession();
  const [collapsed, setCollapsed] = useState(false);

  const isAdmin = session && ADMIN_ROLES.includes(session.role);

  return (
    <aside
      className={`flex flex-col bg-slate-900 transition-all duration-300 flex-shrink-0 min-h-screen ${collapsed ? 'w-16' : 'w-64'}`}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-slate-700 gap-3">
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm leading-tight truncate">Patrimoine Bâti</p>
            <p className="text-emerald-400 text-xs truncate">République de Guinée</p>
          </div>
        )}
        <button
          type="button"
          onClick={() => setCollapsed(c => !c)}
          className="text-slate-400 hover:text-white p-1 rounded transition-colors flex-shrink-0"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-0.5 px-2">
          {navItems
            .filter(item => !('adminOnly' in item) || !item.adminOnly || isAdmin)
            .map(item => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              </li>
            ))}
        </ul>
      </nav>

      {/* Session + Déconnexion */}
      <div className="border-t border-slate-700 p-3">
        {!collapsed && session && (
          <div className="mb-2 px-2">
            <p className="text-white text-sm font-medium truncate">{session.prenom} {session.nom}</p>
            <p className="text-slate-400 text-xs truncate">{session.role}</p>
            <p className="text-slate-500 text-xs truncate">{session.region}</p>
          </div>
        )}
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg text-sm transition-colors"
          title={collapsed ? 'Déconnexion' : undefined}
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
}
