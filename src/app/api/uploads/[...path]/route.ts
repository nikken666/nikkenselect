// Serves uploaded files: from the database (production on Netlify + Neon), or from ./.uploads in local development.
import { readFile } from 'fs/promises';
import path from 'path';
import { one } from '@/lib/db';
import { LOCAL_DIR } from '@/lib/uploads';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', pdf: 'application/pdf' };

export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  const rel = params.path.join('/');
  if (!/^(products|receipts|settings)\/[\w.-]+$/.test(rel)) return new Response('not found', { status: 404 });
  // names are random and never reused, so the file can be cached for good
  const headers = (type: string) => ({ 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
  try {
    const row = await one<{ type: string; data: Uint8Array }>('SELECT type, data FROM uploads WHERE name=$1', [rel]);
    if (row) return new Response(Buffer.from(row.data), { headers: headers(row.type) });
  } catch { /* no database table yet */ }
  try {
    const buf = await readFile(path.join(LOCAL_DIR, rel));
    return new Response(buf, { headers: headers(TYPES[rel.split('.').pop() || ''] || 'application/octet-stream') });
  } catch { return new Response('not found', { status: 404 }); }
}
