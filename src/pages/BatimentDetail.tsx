import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, MapPin, Calendar, Ruler, Layers, User, Building2, Tag } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { ScoreBar } from '../components/ui/ScoreBar';
import {
  StatutBatimentBadge, StatutInspectionBadge, GraviteBadge,
  StatutAnomalieBadge, StatutInterventionBadge, StatutFinancementBadge,
} from '../components/ui/Badge';
import { formatDate, formatGNF, scoreColor } from '../lib/score';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const TABS = ['Vue d\'ensemble', 'Inspections', 'Anomalies', 'Interventions', 'Financements'] as const;

const makeIcon = (score: number) => {
  const colors: [number, string][] = [[80,'#10b981'],[60,'#3b82f6'],[40,'#f59e0b'],[0,'#ef4444']];
  const color = (colors.find(([min]) => score >= min) ?? colors[3])[1];
  return new L.DivIcon({
    html: `<div style="background:${color};width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>`,
    iconSize: [16, 16], iconAnchor: [8, 8], className: '',
  });
};

export default function BatimentDetail() {
  const { id } = useParams<{ id: string }>();
  const batId = Number(id);
  const [tab, setTab] = useState(0);

  const bat          = useLiveQuery(() => db.batiments.get(batId), [batId]);
  const inspections  = useLiveQuery(() => db.inspections.where('batimentId').equals(batId).toArray(), [batId]) ?? [];
  const anomalies    = useLiveQuery(() => db.anomalies.where('batimentId').equals(batId).toArray(), [batId]) ?? [];
  const interventions= useLiveQuery(() => db.interventions.where('batimentId').equals(batId).toArray(), [batId]) ?? [];
  const financements = useLiveQuery(() => db.financements.where('batimentId').equals(batId).toArray(), [batId]) ?? [];

  if (!bat) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Building2 size={40} className="text-slate-300 mx-auto mb-3" />
        <p className="text-slate-500">Bâtiment introuvable</p>
        <Link to="/batiments" className="text-emerald-600 text-sm mt-2 inline-block hover:underline">
          ← Retour à la liste
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Fil d'Ariane */}
      <Link to="/batiments" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-emerald-600 transition-colors">
        <ChevronLeft size={16} />Retour aux bâtiments
      </Link>

      {/* En-tête */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap mb-1">
              <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{bat.code}</span>
              <h2 className="text-xl font-bold text-slate-900">{bat.nom}</h2>
              <StatutBatimentBadge statut={bat.statut} />
            </div>
            <p className="text-slate-500 text-sm">{bat.type} · {bat.etat}</p>
          </div>
          <div className="text-right">
            <p className={`text-3xl font-bold ${scoreColor(bat.score)}`}>{bat.score}</p>
            <p className="text-xs text-slate-400">Score d'état / 100</p>
          </div>
        </div>

        <div className="mt-4">
          <ScoreBar score={bat.score} size="lg" />
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
          {[
            { icon: <MapPin size={14} />,      label: 'Localisation',  value: `${bat.region}${bat.prefecture ? ` / ${bat.prefecture}` : ''}` },
            { icon: <Calendar size={14} />,    label: 'Construction',  value: bat.anneeConstruction ?? '—' },
            { icon: <Ruler size={14} />,       label: 'Superficie',    value: bat.superficie ? `${bat.superficie.toLocaleString('fr-FR')} m²` : '—' },
            { icon: <Layers size={14} />,      label: 'Niveaux',       value: bat.niveaux ?? '—' },
          ].map(({ icon, label, value }) => (
            <div key={label}>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-0.5">{icon}{label}</div>
              <p className="text-sm font-semibold text-slate-700">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {bat.proprietaire && (
            <div className="flex items-center gap-1.5 text-sm text-slate-600">
              <User size={13} className="text-slate-400" />
              <span className="text-slate-400">Propriétaire :</span> {bat.proprietaire}
            </div>
          )}
          {bat.gestionnaire && (
            <div className="flex items-center gap-1.5 text-sm text-slate-600">
              <User size={13} className="text-slate-400" />
              <span className="text-slate-400">Gestionnaire :</span> {bat.gestionnaire}
            </div>
          )}
          <div className="flex items-center gap-1.5 text-sm text-slate-600">
            <Tag size={13} className="text-slate-400" />
            <span className="text-slate-400">Source :</span> {bat.etat}
          </div>
        </div>

        {bat.description && (
          <p className="mt-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
            {bat.description}
          </p>
        )}
      </div>

      {/* Onglets */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-200 overflow-x-auto">
          {TABS.map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(i)}
              className={`px-5 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                tab === i
                  ? 'border-emerald-600 text-emerald-700 bg-emerald-50'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="p-5">

          {/* Vue d'ensemble */}
          {tab === 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-700">Résumé</h4>
                {[
                  { label: 'Inspections réalisées',     value: inspections.filter(i => i.statut === 'terminee').length },
                  { label: 'Anomalies ouvertes',        value: anomalies.filter(a => a.statut === 'ouverte').length },
                  { label: 'Interventions en cours',    value: interventions.filter(i => i.statut === 'en_cours').length },
                  { label: 'Budget total interventions', value: formatGNF(interventions.reduce((s, i) => s + i.cout, 0)) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-slate-50">
                    <span className="text-sm text-slate-600">{label}</span>
                    <span className="text-sm font-semibold text-slate-800">{value}</span>
                  </div>
                ))}
              </div>
              <div className="h-52 rounded-lg overflow-hidden border border-slate-200">
                <MapContainer center={[bat.latitude, bat.longitude]} zoom={14} className="h-full w-full" zoomControl={false}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[bat.latitude, bat.longitude]} icon={makeIcon(bat.score)}>
                    <Popup><strong>{bat.nom}</strong><br />{bat.code}</Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>
          )}

          {/* Inspections */}
          {tab === 1 && (
            <div className="space-y-3">
              {inspections.length === 0
                ? <p className="text-slate-400 text-sm">Aucune inspection enregistrée.</p>
                : inspections.sort((a, b) => b.date.localeCompare(a.date)).map(insp => (
                  <div key={insp.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-slate-700">{formatDate(insp.date)}</span>
                        <StatutInspectionBadge statut={insp.statut} />
                      </div>
                      {insp.scoreGlobal > 0 && (
                        <span className={`text-lg font-bold ${scoreColor(insp.scoreGlobal)}`}>{insp.scoreGlobal}/100</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mb-1">Inspecteur : {insp.inspecteur}</p>
                    {insp.notes && <p className="text-sm text-slate-600">{insp.notes}</p>}
                  </div>
                ))
              }
            </div>
          )}

          {/* Anomalies */}
          {tab === 2 && (
            <div className="space-y-3">
              {anomalies.length === 0
                ? <p className="text-slate-400 text-sm">Aucune anomalie enregistrée.</p>
                : anomalies.map(a => (
                  <div key={a.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-sm font-semibold text-slate-800">{a.type}</span>
                      <GraviteBadge gravite={a.gravite} />
                      <StatutAnomalieBadge statut={a.statut} />
                    </div>
                    <p className="text-sm text-slate-600 mb-1">{a.description}</p>
                    <p className="text-xs text-slate-400">Lieu : {a.localisation} · {formatDate(a.dateDetection)}</p>
                  </div>
                ))
              }
            </div>
          )}

          {/* Interventions */}
          {tab === 3 && (
            <div className="space-y-3">
              {interventions.length === 0
                ? <p className="text-slate-400 text-sm">Aucune intervention enregistrée.</p>
                : interventions.map(i => (
                  <div key={i.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-sm font-semibold text-slate-800">{i.type}</span>
                      <StatutInterventionBadge statut={i.statut} />
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{i.description}</p>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                      <span>Début : {formatDate(i.dateDebut)}</span>
                      {i.dateFin && <span>Fin : {formatDate(i.dateFin)}</span>}
                      <span className="font-medium text-slate-600">{formatGNF(i.cout)}</span>
                      <span>{i.responsable}</span>
                    </div>
                  </div>
                ))
              }
            </div>
          )}

          {/* Financements */}
          {tab === 4 && (
            <div className="space-y-3">
              {financements.length === 0
                ? <p className="text-slate-400 text-sm">Aucun financement enregistré.</p>
                : financements.map(f => (
                  <div key={f.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-semibold text-slate-800">{f.source}</span>
                      <StatutFinancementBadge statut={f.statut} />
                    </div>
                    <p className="text-lg font-bold text-emerald-700">{formatGNF(f.montant)}</p>
                    <p className="text-xs text-slate-400 mt-1">{formatDate(f.dateObtention)}</p>
                    {f.notes && <p className="text-xs text-slate-500 mt-1">{f.notes}</p>}
                  </div>
                ))
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
