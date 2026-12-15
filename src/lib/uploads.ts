// Stores uploaded files (product photos, payment receipts, the DuitNow QR, banners), each under an unguessable name.
// With a Postgres database (DATABASE_URL, e.g. Neon): in the database's uploads table, served by /api/uploads/...
// With Vercel Blob (BLOB_READ_WRITE_TOKEN) set: in the Blob store. Local development: ./.uploads.
// The file type is read from the file's first bytes, never trusted from the browser or app.
import 'server-only';
import { randomBytes } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { q } from './db';
import path from 'path';

export class UploadError extends Error { }
type Folder = 'products' | 'receipts' | 'settings';
type Opts = { maxBytes: number; types: string[] };

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif', 'application/pdf': 'pdf' };
const ascii = (b: Buffer, from: number, to: number) => b.toString('latin1', from, to);
const SNIFF: [string, (b: Buffer) => boolean][] = [
  ['image/jpeg', b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ['image/png', b => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))],
  ['image/webp', b => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP'],
  ['application/pdf', b => ascii(b, 0, 5) === '%PDF-'],
  ['image/heic', b => ascii(b, 4, 8) === 'ftyp' && /^(heic|heix|hevc|hevx|heim|heis)$/.test(ascii(b, 8, 12))],
  ['image/heif', b => ascii(b, 4, 8) === 'ftyp' && /^(mif1|msf1|heif)$/.test(ascii(b, 8, 12))],
];
export const sniff = (b: Buffer) => (b.length >= 12 && SNIFF.find(([, ok]) => ok(b))?.[0]) || '';

export const LOCAL_DIR = path.join(process.cwd(), '.uploads');

export async function saveBytes(buf: Buffer, folder: Folder, opts: Opts) {
  if (!buf.length) throw new UploadError('empty');
  if (buf.length > opts.maxBytes) throw new UploadError('too_big');
  const type = sniff(buf);
  if (!type || !opts.types.includes(type)) throw new UploadError('bad_type');
  const name = `${folder}/${Date.now()}-${randomBytes(12).toString('hex')}.${EXT[type]}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob');
    return (await put(name, buf, { access: 'public', contentType: type })).url;
  }
  if (process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.UPLOADS_IN_DB === '1') {
    await q('INSERT INTO uploads (name, type, data) VALUES ($1,$2,$3)', [name, type, buf]);
    return `/api/uploads/${name}`;
  }
  await mkdir(path.join(LOCAL_DIR, folder), { recursive: true });
  await writeFile(path.join(LOCAL_DIR, name), buf);
  return `/api/uploads/${name}`;
}

export async function saveUpload(file: File | null | undefined, folder: Folder, opts: Opts) {
  if (!file || typeof file === 'string' || !file.size) throw new UploadError('empty');
  if (file.size > opts.maxBytes) throw new UploadError('too_big');
  return saveBytes(Buffer.from(await file.arrayBuffer()), folder, opts);
}

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'];
