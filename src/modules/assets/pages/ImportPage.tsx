import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { ImportWizard } from '../import/ImportWizard';

export default function ImportPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/assets" className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors">
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Import massif de biens</h1>
          <p className="text-sm text-slate-500 mt-0.5">Importez plusieurs biens depuis un fichier Excel avec hiérarchie et géocodage automatique</p>
        </div>
      </div>
      <ImportWizard />
    </div>
  );
}
