import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

const ACCOUNT_NUMBER = '638180010182646062';

export default function BankAccount() {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
  }, []);

  const copyAccount = async () => {
    await navigator.clipboard.writeText(ACCOUNT_NUMBER);
    setCopied(true);
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="mt-5 mb-6 rounded-2xl border border-white/10 bg-black/15 p-4">
      <div className="flex items-center justify-between gap-3">
        <div><span className="block text-[8px] font-bold tracking-[.17em] text-white/40 uppercase">Cuenta para transferencias</span><strong className="mt-1.5 block text-xs text-[#efca87]">NuBank</strong></div>
        <button type="button" onClick={copyAccount} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white/65 transition hover:bg-white/10 hover:text-white" aria-label="Copiar número de cuenta">{copied ? <Check className="h-4 w-4 text-[#8fd1a9]"/> : <Copy className="h-4 w-4"/>}</button>
      </div>
      <span className="mt-3 block text-[8px] font-bold tracking-[.13em] text-white/40 uppercase">Daniel Uribe Garcia</span>
      <button type="button" onClick={copyAccount} className="mt-2 w-full overflow-hidden text-left font-mono text-[11px] font-semibold tracking-[.08em] text-white/85 sm:text-xs" aria-label="Copiar CLABE NuBank">{ACCOUNT_NUMBER}</button>
      <span className={`mt-2 block text-[8px] font-bold tracking-[.13em] uppercase transition ${copied ? 'text-[#8fd1a9]' : 'text-white/25'}`}>{copied ? 'Cuenta copiada' : 'Toca el número o el icono para copiar'}</span>
    </div>
  );
}
