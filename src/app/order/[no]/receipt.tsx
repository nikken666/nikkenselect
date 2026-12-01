'use client';
// Upload the bank transfer receipt from the order page. Big photos are shrunk to a sharp JPEG in the browser first.
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export type ReceiptLabels = { choose: string; replace: string; uploading: string; failed: string; tooBig: string; badType: string };

async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) return file; // PDF receipts go as they are
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1400 / bmp.width, 5000 / bmp.height);
    if (scale === 1 && file.size < 1_500_000 && /^image\/(jpeg|png|webp)$/.test(file.type)) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>(r => c.toBlob(r, 'image/jpeg', 0.72));
    return out || file;
  } catch { return file; } // e.g. HEIC in a browser that cannot read it: the server accepts it as it is
}

export default function ReceiptUpload({ no, token, has, l }: { no: string; token: string; has: boolean; l: ReceiptLabels }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const send = async (file?: File) => {
    if (!file) return;
    setErr(''); setBusy(true);
    try {
      const b = await shrink(file);
      const fd = new FormData();
      fd.append('file', b, b === file ? file.name : 'receipt.jpg');
      const r = await fetch(`/api/app/orders/${encodeURIComponent(no)}/receipt?t=${encodeURIComponent(token)}`, { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'failed');
      router.refresh();
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      setErr(code === 'too_big' ? l.tooBig : code === 'bad_type' ? l.badType : l.failed);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };
  return (<>
    <input ref={input} type="file" accept="image/*,application/pdf" hidden onChange={e => send(e.target.files?.[0])} />
    <button type="button" className={has ? 'btn ghost' : 'btn'} disabled={busy} onClick={() => input.current?.click()}>{busy ? l.uploading : has ? l.replace : l.choose}</button>
    {err && <p className="err" role="alert">{err}</p>}
  </>);
}
