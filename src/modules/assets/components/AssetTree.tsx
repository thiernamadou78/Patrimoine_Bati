import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { useAssetChildren } from '../hooks/useAssets';
import { ASSET_TYPE_LABELS, ETAT_COLORS, type Asset } from '../types/asset.types';

// ── Nœud récursif ─────────────────────────────────────────────────────────────
function AssetTreeNode({ asset, depth }: { asset: Asset; depth: number }) {
  const { id: currentId } = useParams();
  const navigate  = useNavigate();
  const children  = useAssetChildren(asset.id) ?? [];
  const [open, setOpen] = useState(depth === 0 || String(asset.id) === currentId);

  const isActive  = String(asset.id) === currentId;
  const hasChildren = children.length > 0;

  return (
    <li>
      <div
        className={`flex items-center gap-1 rounded-lg px-2 py-1.5 cursor-pointer transition-colors group ${
          isActive ? 'bg-emerald-50 text-emerald-700' : 'hover:bg-slate-100 text-slate-600'
        }`}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
      >
        {/* Toggle expand/collapse */}
        <button
          type="button"
          className="shrink-0 w-4 h-4 flex items-center justify-center"
          onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
        >
          {hasChildren
            ? (open ? <ChevronDown size={12} /> : <ChevronRight size={12} />)
            : <span className="w-3 h-3 rounded-full inline-block bg-current opacity-20" />
          }
        </button>

        {/* Nom + type */}
        <span
          className="flex-1 min-w-0 text-xs"
          onClick={() => navigate(`/assets/${asset.id}`)}
        >
          <span className={`font-medium truncate block ${isActive ? 'text-emerald-700' : ''}`}>{asset.nom}</span>
          <span className="text-slate-400 text-[10px]">{ASSET_TYPE_LABELS[asset.type]}</span>
        </span>

        {/* Point d'état */}
        <span className={`w-2 h-2 rounded-full shrink-0 ${ETAT_COLORS[asset.etat].split(' ')[0].replace('bg-', 'bg-').replace('-100', '-400')}`} />
      </div>

      {/* Enfants */}
      {open && hasChildren && (
        <ul>
          {children.map(child => (
            <AssetTreeNode key={child.id} asset={child} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

// ── Arbre principal ───────────────────────────────────────────────────────────
export function AssetTree({ rootAssets }: { rootAssets: Asset[] }) {
  if (rootAssets.length === 0) {
    return <p className="text-xs text-slate-400 px-3 py-2">Aucun actif</p>;
  }
  return (
    <ul className="space-y-0.5">
      {rootAssets.map(a => (
        <AssetTreeNode key={a.id} asset={a} depth={0} />
      ))}
    </ul>
  );
}
