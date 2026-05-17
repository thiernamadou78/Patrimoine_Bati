import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { Asset } from '../types/asset.types';

interface Props {
  // Chaîne complète [racine, ..., parent, courant]
  ancestors: Asset[];
}

export function AssetBreadcrumb({ ancestors }: Props) {
  return (
    <nav className="flex items-center flex-wrap gap-0.5 text-sm text-slate-500 mb-4">
      <Link to="/assets" className="hover:text-emerald-600 transition-colors">
        Inventaire
      </Link>

      {ancestors.map((a, i) => {
        const isLast = i === ancestors.length - 1;
        return (
          <span key={a.id} className="flex items-center gap-0.5">
            <ChevronRight size={12} className="text-slate-300 shrink-0" />
            {isLast ? (
              <span className="text-slate-800 font-medium">{a.nom}</span>
            ) : (
              <Link to={`/assets/${a.id}`} className="hover:text-emerald-600 transition-colors truncate max-w-[140px]">
                {a.nom}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
