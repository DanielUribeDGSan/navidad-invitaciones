import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { christmasAudio } from './audio';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Santa en 3D volando por toda la ventana (three.js se carga aparte). */
export function SantaSky({ firstDelay }: { firstDelay?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current || prefersReducedMotion()) return undefined;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    void import('./sky').then(({ mountSky }) => {
      if (!cancelled && canvas.current) dispose = mountSky(canvas.current, { firstDelay });
    });
    return () => { cancelled = true; dispose?.(); };
  }, [firstDelay]);
  return <canvas ref={canvas} className="pointer-events-none fixed inset-0 z-[45] h-full w-full" aria-hidden="true" />;
}

/** Duendes en 3D caminando sobre la nieve; se coloca dentro de un contenedor relativo. */
export function ElfParade({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current || prefersReducedMotion()) return undefined;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    void import('./elves').then(({ mountElves }) => {
      if (!cancelled && canvas.current) dispose = mountElves(canvas.current);
    });
    return () => { cancelled = true; dispose?.(); };
  }, []);
  return <canvas ref={canvas} className={`pointer-events-none absolute inset-x-0 w-full ${className}`} aria-hidden="true" />;
}

export function SoundToggle({ className = '' }: { className?: string }) {
  const [on, setOn] = useState(christmasAudio.enabled);
  useEffect(() => christmasAudio.subscribe(setOn), []);
  return (
    <button type="button" onClick={() => christmasAudio.toggle()} className={`flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-[8px] font-bold tracking-[.14em] text-white/80 uppercase backdrop-blur-md transition hover:border-[#efbd6d]/50 hover:text-white ${className}`} aria-label={on ? 'Silenciar música y sonidos navideños' : 'Activar música y sonidos navideños'} aria-pressed={on}>
      {on ? <Volume2 className="h-3.5 w-3.5 text-[#efbd6d]"/> : <VolumeX className="h-3.5 w-3.5 text-[#efbd6d]"/>}
      <span className="hidden sm:inline">{on ? 'Sonido' : 'Activar sonido'}</span>
    </button>
  );
}
