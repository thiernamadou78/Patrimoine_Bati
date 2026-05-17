import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Package, Plus, Pencil, Trash2 } from 'lucide-react';
import { useAsset, useAssetBreadcrumb, useAssetChildren, useAssetRoots } from '../hooks/useAssets';
import { AssetBreadcrumb } from '../components/AssetBreadcrumb';
import { AssetDetails } from '../components/AssetDetails';
import { AssetTree } from '../components/AssetTree';
import { assetService } from '../services/asset.service';
import { useAuth } from '../../../hooks/useAuth';

const ADMIN_ROLES = ['Super Admin', 'Admin'];

export default function AssetDetailPage() {
  const { id }    = useParams();
  const assetId   = id ? Number(id) : undefined;
  const navigate  = useNavigate();
  const { getSession } = useAuth();
  const session   = getSession();
  const isAdmin   = session && ADMIN_ROLES.includes(session.role);

  const asset      = useAsset(assetId);
  const children   = useAssetChildren(assetId) ?? [];
  const ancestors  = useAssetBreadcrumb(assetId) ?? [];
  const roots      = useAssetRoots() ?? [];

  async function handleDelete() {
    if (!assetId) return;
    const childCount = children.length;
    const msg = childCount > 0
      ? `Supprimer "${asset?.nom}" et ses ${childCount} actif(s) associé(s) ? Cette action est irréversible.`
      : `Supprimer "${asset?.nom}" ? Cette action est irréversible.`;
    if (!window.confirm(msg)) return;
    await assetService.deleteAsset(assetId);
    navigate('/assets');
  }

  // Loading
  if (asset === undefined) {
    return (
      <div className="text-center py-20">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500">Chargement…</p>
      </div>
    );
  }

  // Not found
  if (asset === null) {
    return (
      <div className="text-center py-20">
        <Package size={40} className="text-slate-300 mx-auto mb-3" />
        <p className="text-slate-600 font-medium">Actif introuvable</p>
        <Link to="/assets" className="mt-3 inline-block text-sm text-emerald-600 hover:underline">
          ← Retour à l'inventaire
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* ── Barre du haut ── */}
      <div className="flex items-center justify-between">
        <Link to="/assets" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors">
          <ChevronLeft size={16} />
          Inventaire
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to={`/assets/new?parentId=${assetId}`}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Plus size={14} />
            Sous-actif
          </Link>
          <Link
            to={`/assets/${assetId}/edit`}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-emerald-300 rounded-lg text-emerald-700 hover:bg-emerald-50 transition-colors"
          >
            <Pencil size={14} />
            Modifier
          </Link>
          {isAdmin && (
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-red-200 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
            >
              <Trash2 size={14} />
              Supprimer
            </button>
          )}
        </div>
      </div>

      {/* ── Layout : détail (2/3) + arbre (1/3) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

        {/* ── Colonne principale ── */}
        <div className="lg:col-span-2 space-y-4">
          <AssetBreadcrumb ancestors={ancestors} />
          <AssetDetails asset={asset} children={children} />
        </div>

        {/* ── Arbre latéral ── */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 lg:sticky lg:top-4">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Arborescence
          </h2>
          <AssetTree rootAssets={roots} />
        </div>
      </div>
    </div>
  );
}
