// Navigation links for a pickup point: exact coordinates when staff set them, otherwise the address.
export function mapLinks(p: { name?: string; address?: string; lat?: number | null; lng?: number | null }) {
  const has = p.lat != null && p.lng != null && !Number.isNaN(p.lat) && !Number.isNaN(p.lng);
  const query = has ? `${p.lat},${p.lng}` : [p.name, p.address].filter(Boolean).join(', ');
  return {
    waze: has ? `https://waze.com/ul?ll=${p.lat},${p.lng}&navigate=yes` : `https://waze.com/ul?q=${encodeURIComponent(query)}&navigate=yes`,
    google: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
  };
}
