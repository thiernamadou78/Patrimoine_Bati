import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { DynamicAssetForm } from '../forms/DynamicAssetForm';
import { assetService } from '../services/asset.service';
import type { CreateAssetDTO } from '../types/asset.types';

export default function NewAssetPage() {
  const navigate      = useNavigate();
  const [params]      = useSearchParams();
  const parentIdParam = params.get('parentId');
  const parentId      = parentIdParam ? Number(parentIdParam) : undefined;

  async function handleSubmit(data: CreateAssetDTO) {
    const id = await assetService.createAsset(data);
    navigate(`/assets/${id}`);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to={parentId ? `/assets/${parentId}` : '/assets'}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Nouvel actif</h1>
          {parentId && (
            <p className="text-sm text-slate-500 mt-0.5">
              Sous-actif de{' '}
              <Link to={`/assets/${parentId}`} className="text-emerald-600 hover:underline">
                #{parentId}
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* Formulaire */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <DynamicAssetForm
          parentAssetId={parentId}
          onSubmit={handleSubmit}
          onCancel={() => navigate(parentId ? `/assets/${parentId}` : '/assets')}
        />
      </div>
    </div>
  );
}
