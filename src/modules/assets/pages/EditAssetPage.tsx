import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Package } from 'lucide-react';
import { useAsset } from '../hooks/useAssets';
import { DynamicAssetForm } from '../forms/DynamicAssetForm';
import { assetService } from '../services/asset.service';
import type { CreateAssetDTO } from '../types/asset.types';

export default function EditAssetPage() {
  const { id }   = useParams();
  const assetId  = id ? Number(id) : undefined;
  const navigate = useNavigate();
  const asset    = useAsset(assetId);

  async function handleSubmit(data: CreateAssetDTO) {
    if (!assetId) return;
    await assetService.updateAsset(assetId, data);
    navigate(`/assets/${assetId}`);
  }

  // Chargement
  if (asset === undefined) {
    return (
      <div className="text-center py-20">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500">Chargement…</p>
      </div>
    );
  }

  // Introuvable
  if (!asset) {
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
    <div className="max-w-3xl mx-auto space-y-5">
      {/* En-tête */}
      <div className="flex items-center gap-3">
        <Link
          to={`/assets/${assetId}`}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Modifier le bien</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            <span className="font-mono">{asset.codeInventaire}</span> — {asset.nom}
          </p>
        </div>
      </div>

      {/* Formulaire pré-rempli */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <DynamicAssetForm
          initialValues={asset}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/assets/${assetId}`)}
        />
      </div>
    </div>
  );
}
