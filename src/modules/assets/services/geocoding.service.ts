export interface GeoResult {
  lat:         number;
  lng:         number;
  displayName: string;
}

// Nominatim (OpenStreetMap) — gratuit, 1 req/s max, usage non-commercial
export async function geocodeLocalisation(query: string): Promise<GeoResult | null> {
  // On ajoute "Guinée" pour contextualiser les recherches
  const full = `${query.trim()}, Guinée`;
  const url  = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(full)}&format=json&limit=1&accept-language=fr`;

  const res = await fetch(url, {
    headers: { 'User-Agent': 'PatrimoineBati-Guinea/1.0 (contact@patrimoine.gov.gn)' },
  });

  if (!res.ok) throw new Error(`Erreur réseau : ${res.status}`);

  const data: { lat: string; lon: string; display_name: string }[] = await res.json();
  if (!data.length) return null;

  return {
    lat:         parseFloat(data[0].lat),
    lng:         parseFloat(data[0].lon),
    displayName: data[0].display_name,
  };
}
