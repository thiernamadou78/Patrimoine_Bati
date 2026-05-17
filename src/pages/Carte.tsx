import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { scoreColor, scoreLabel, scoreBgColor } from '../lib/score';
import { StatutBatimentBadge } from '../components/ui/Badge';
import { Search } from 'lucide-react';
import { ASSET_TYPE_LABELS, ETAT_LABELS, ETAT_COLORS } from '../modules/assets/types/asset.types';

// ── Légendes ──────────────────────────────────────────────────────────────────
const SCORE_LEGEND = [
  { label: 'Excellent (80-100)', cls: 'bg-emerald-500' },
  { label: 'Bon (60-79)',        cls: 'bg-blue-500'    },
  { label: 'Moyen (40-59)',      cls: 'bg-amber-500'   },
  { label: 'Critique (0-39)',    cls: 'bg-red-500'     },
];
const ASSET_LEGEND = [
  { label: 'Bon état',     cls: 'bg-emerald-500' },
  { label: 'Usagé',        cls: 'bg-blue-500'    },
  { label: 'Dégradé',      cls: 'bg-amber-500'   },
  { label: 'Hors service', cls: 'bg-red-500'     },
];

// ── Couleurs ──────────────────────────────────────────────────────────────────
function scoreHex(score: number): string {
  if (score >= 80) return '#10b981';
  if (score >= 60) return '#3b82f6';
  if (score >= 40) return '#f59e0b';
  return '#ef4444';
}

const ETAT_HEX: Record<string, string> = {
  bon:          '#10b981',
  use:          '#3b82f6',
  degrade:      '#f59e0b',
  hors_service: '#ef4444',
};

// ── Icônes ────────────────────────────────────────────────────────────────────
// Batiment : cercle (existant)
const makeBatimentIcon = (score: number) =>
  new L.DivIcon({
    html: `<div style="background:${scoreHex(score)};width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.5)"></div>`,
    iconSize: [16, 16], iconAnchor: [8, 8], className: '',
  });

// Asset : losange (rotation 45° d'un carré)
const makeAssetIcon = (etat: string) =>
  new L.DivIcon({
    html: `<div style="background:${ETAT_HEX[etat] ?? '#64748b'};width:14px;height:14px;border-radius:3px;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.5);transform:rotate(45deg)"></div>`,
    iconSize: [14, 14], iconAnchor: [7, 7], className: '',
  });

// ── Composant ─────────────────────────────────────────────────────────────────
export default function Carte() {
  const [search,   setSearch]   = useState('');
  const [source,   setSource]   = useState<'tous' | 'batiments' | 'assets'>('tous');
  const [selected, setSelected] = useState<string | null>(null);  // "b-{id}" ou "a-{id}"

  const batiments = useLiveQuery(() => db.batiments.toArray(), []) ?? [];
  const assets    = useLiveQuery(async () => {
    const all = await db.assets.toArray();
    return all.filter(a => a.latitude != null && a.longitude != null);
  }, []) ?? [];

  const q = search.toLowerCase();

  const filteredBatiments = (source === 'assets') ? [] : batiments.filter(b =>
    !q || b.nom.toLowerCase().includes(q) || b.code.toLowerCase().includes(q) || b.region.toLowerCase().includes(q)
  );

  const filteredAssets = (source === 'batiments') ? [] : assets.filter(a =>
    !q || a.nom.toLowerCase().includes(q) || a.codeInventaire.toLowerCase().includes(q) || a.localisation.toLowerCase().includes(q)
  );

  const center: [number, number] = [10.2, -11.5];

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">

      {/* ── Panneau latéral ── */}
      <div className="w-72 flex flex-col gap-3 flex-shrink-0">

        {/* Recherche */}
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un bien…"
            className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Filtre source */}
        <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs font-medium">
          {(['tous', 'batiments', 'assets'] as const).map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setSource(s)}
              className={`flex-1 py-1.5 transition-colors ${
                source === s ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50 bg-white'
              }`}
            >
              {s === 'tous' ? 'Tous' : s === 'batiments' ? 'Bâtiments' : 'Inventaire'}
            </button>
          ))}
        </div>

        {/* Légendes */}
        <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-3">
          {source !== 'assets' && (
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">● Bâtiments — Score d'état</p>
              {SCORE_LEGEND.map(({ label, cls }) => (
                <div key={label} className="flex items-center gap-2 mb-1 last:mb-0">
                  <div className={`w-3 h-3 rounded-full border-2 border-white shadow ${cls}`} />
                  <span className="text-xs text-slate-500">{label}</span>
                </div>
              ))}
            </div>
          )}
          {source !== 'batiments' && (
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">◆ Inventaire — État</p>
              {ASSET_LEGEND.map(({ label, cls }) => (
                <div key={label} className="flex items-center gap-2 mb-1 last:mb-0">
                  <div className={`w-3 h-3 rounded border-2 border-white shadow rotate-45 ${cls}`} />
                  <span className="text-xs text-slate-500">{label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Liste unifiée */}
        <div className="flex-1 overflow-y-auto space-y-1.5">
          {/* Bâtiments */}
          {filteredBatiments.map(b => (
            <button
              key={`b-${b.id}`}
              type="button"
              onClick={() => setSelected(selected === `b-${b.id}` ? null : `b-${b.id!}`)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                selected === `b-${b.id}` ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${scoreBgColor(b.score)}`} />
                <p className="text-sm font-medium text-slate-700 truncate">{b.nom}</p>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">{b.code} · {b.region}</span>
                <span className={`text-xs font-bold ${scoreColor(b.score)}`}>{b.score}/100</span>
              </div>
            </button>
          ))}

          {/* Assets inventaire */}
          {filteredAssets.map(a => (
            <button
              key={`a-${a.id}`}
              type="button"
              onClick={() => setSelected(selected === `a-${a.id}` ? null : `a-${a.id!}`)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                selected === `a-${a.id}` ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div
                  className={`w-2.5 h-2.5 rounded-sm flex-shrink-0 rotate-45 ${ETAT_COLORS[a.etat].split(' ')[0]}`}
                />
                <p className="text-sm font-medium text-slate-700 truncate">{a.nom}</p>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">{a.codeInventaire} · {ASSET_TYPE_LABELS[a.type]}</span>
                <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${ETAT_COLORS[a.etat]}`}>
                  {ETAT_LABELS[a.etat]}
                </span>
              </div>
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-400 text-center">
          {filteredBatiments.length + filteredAssets.length} bien(s) affiché(s)
        </p>
      </div>

      {/* ── Carte Leaflet ── */}
      <div className="flex-1 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
        <MapContainer center={center} zoom={7} className="h-full w-full">
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© <a href="https://openstreetmap.org">OpenStreetMap</a>'
          />

          {/* Markers bâtiments */}
          {filteredBatiments.map(b => (
            <Marker key={`b-${b.id}`} position={[b.latitude, b.longitude]} icon={makeBatimentIcon(b.score)}>
              <Popup>
                <div className="min-w-[190px]">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">{b.code}</span>
                    <StatutBatimentBadge statut={b.statut} />
                  </div>
                  <p className="font-semibold text-slate-800 mb-0.5">{b.nom}</p>
                  <p className="text-xs text-slate-500 mb-2">{b.type} · {b.region}{b.prefecture ? ` / ${b.prefecture}` : ''}</p>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400">{scoreLabel(b.score)}</span>
                    <span className={`text-sm font-bold ${scoreColor(b.score)}`}>{b.score}/100</span>
                  </div>
                  <Link
                    to={`/batiments/${b.id}`}
                    className="block text-center text-xs bg-emerald-600 text-white rounded py-1 px-2 hover:bg-emerald-700 transition-colors"
                  >
                    Voir le bâtiment
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Markers assets inventaire */}
          {filteredAssets.map(a => (
            <Marker
              key={`a-${a.id}`}
              position={[a.latitude!, a.longitude!]}
              icon={makeAssetIcon(a.etat)}
            >
              <Popup>
                <div className="min-w-[190px]">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">{a.codeInventaire}</span>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${ETAT_COLORS[a.etat]}`}>
                      {ETAT_LABELS[a.etat]}
                    </span>
                  </div>
                  <p className="font-semibold text-slate-800 mb-0.5">{a.nom}</p>
                  <p className="text-xs text-slate-500 mb-1">{ASSET_TYPE_LABELS[a.type]}</p>
                  <p className="text-xs text-slate-400 mb-2">{a.localisation}</p>
                  <Link
                    to={`/assets/${a.id}`}
                    className="block text-center text-xs bg-emerald-600 text-white rounded py-1 px-2 hover:bg-emerald-700 transition-colors"
                  >
                    Voir l'actif
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
