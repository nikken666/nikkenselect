'use client';
import { useState } from 'react';

export default function Copy({ text, label }: { text: string; label: string }) {
  const [ok, setOk] = useState(false);
  return (<>
    <div className="msg" id="ordermsg" style={{ width: '100%' }}>{text}</div>
    <button className="btn ghost" onClick={() => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); }, () => {
      const r = document.createRange(); r.selectNodeContents(document.getElementById('ordermsg')!); getSelection()?.removeAllRanges(); getSelection()?.addRange(r);
    })}>{ok ? '✓' : label}</button>
  </>);
}
