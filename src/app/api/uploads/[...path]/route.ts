// Serves files saved in ./.uploads during local development (production uses Vercel Blob URLs instead).
import { readFile } from 'fs/promises';
import path from 'path';
import { LOCAL_DIR } from '@/lib/uploads';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', pdf: 'application/pdf' };

export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  const rel = params.path.join('/');
  if (!/^(products|receipts|settings)\/[\w.-]+$/.test(rel)) return new Response('not found', { status: 404 });
  try {
    const buf = await readFile(path.join(LOCAL_DIR, rel));
    return new Response(buf, { headers: { 'Content-Type': TYPES[rel.split('.').pop() || ''] || 'application/octet-stream', 'Cache-Control': 'private, max-age=3600' } });
  } catch { return new Response('not found', { status: 404 }); }
}
