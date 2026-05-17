import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { ticketService } from '../services/ticket.service';
import { workflowService } from '../services/workflow.service';
import { CreateTicketForm } from '../components/forms/TicketForms';
import { useAsset } from '../../assets/hooks/useAssets';
import type { CreateTicketInput } from '../types/maintenance.types';

export default function NewTicketPage() {
  const navigate     = useNavigate();
  const [params]     = useSearchParams();
  const { getSession } = useAuth();
  const session      = getSession();
  const assetIdParam = params.get('assetId');
  const assetId      = assetIdParam ? Number(assetIdParam) : undefined;
  const asset        = useAsset(assetId);

  async function handleSubmit(data: CreateTicketInput) {
    const id = await ticketService.create({
      ...data,
      assetName:  asset?.nom ?? '',
      createdBy:  session?.email ?? 'unknown',
    });
    // Soumettre directement (draft → pending_review)
    await workflowService.submit(id, session?.email ?? 'unknown', session?.role ?? '');
    navigate(`/maintenance/${id}`);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/maintenance" className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors">
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Nouveau ticket de maintenance</h1>
          {asset && <p className="text-sm text-slate-500 mt-0.5">Sur : {asset.codeInventaire} — {asset.nom}</p>}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <CreateTicketForm
          defaultAssetId={assetId}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/maintenance')}
        />
      </div>
    </div>
  );
}
