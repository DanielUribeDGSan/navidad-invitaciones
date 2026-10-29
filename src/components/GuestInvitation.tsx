import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Check, ChevronLeft, ChevronRight, ExternalLink, Images, MapPin, Pause, Play, Snowflake, X } from 'lucide-react';
import type { Guest } from '../data/guests';
import { cabinPhotos } from '../data/guests';
import BankAccount from './BankAccount';
import { christmasAudio } from './magic/audio';
import { ElfParade, SantaSky, SoundToggle } from './magic/ChristmasMagic';

interface GuestInvitationProps { guest: Guest }
const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2, maximumFractionDigits: 3 });

export default function GuestInvitation({ guest }: GuestInvitationProps) {
  const paid = guest.paid ?? 0;
  const remaining = Math.max(0, guest.amount - paid);
  const isPaid = paid >= guest.amount;
  const paidPercentage = guest.amount > 0 ? Math.min(100, (paid / guest.amount) * 100) : 0;
  const [opened, setOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryPlaying, setGalleryPlaying] = useState(false);

  useEffect(() => {
    if (!opened) return undefined;
    const revealTimer = window.setTimeout(() => setRevealed(true), 3000);
    return () => window.clearTimeout(revealTimer);
  }, [opened]);

  useEffect(() => {
    if (!galleryPlaying || !galleryOpen) return undefined;
    const timer = window.setInterval(() => setGalleryIndex((index) => (index + 1) % cabinPhotos.length), 3200);
    return () => window.clearInterval(timer);
  }, [galleryPlaying, galleryOpen]);

  const moveGallery = (direction: number) => setGalleryIndex((index) => (index + direction + cabinPhotos.length) % cabinPhotos.length);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#061719] text-[#fff7e9]">
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">{Array.from({ length: 26 }, (_, index) => <i className="snow-dot" key={index} style={{ '--i': index } as React.CSSProperties}/>)}</div>
      <img className="absolute inset-x-0 top-0 h-[150vh] w-full object-cover object-center" src="/hero-v2.png" alt="" aria-hidden="true"/>
      <div className="absolute inset-0 bg-gradient-to-b from-[#061a1b]/65 via-[#061a1b]/30 to-[#061a1b]/90" />
      <div className="tree-lights pointer-events-none absolute inset-x-0 top-0 z-[2] h-[150vh]" aria-hidden="true">{Array.from({ length: 24 }, (_, index) => <i key={index}/>)}</div>
      <ElfParade className="top-[calc(150vh-190px)] z-[3] h-[190px]" />
      {revealed && <SantaSky firstDelay={.4} />}

      <div className={`envelope-stage fixed inset-0 z-40 grid place-items-center overflow-hidden bg-[radial-gradient(circle_at_center,#174b43_0%,#0b2d2a_48%,#041719_100%)] px-5 transition-all duration-[1250ms] ease-[cubic-bezier(.22,.75,.25,1)] ${revealed ? 'pointer-events-none scale-[1.04] opacity-0 blur-sm' : 'scale-100 opacity-100 blur-0'}`}>
        <button type="button" onClick={() => { setOpened(true); christmasAudio.enable(); }} disabled={opened} className={`envelope text-white ${opened ? 'is-open' : ''}`} aria-label={`Abrir invitación de ${guest.name}`}>
          <div className="envelope-letter">
            <img src="/hero-v2.png" alt="" />
            <div className="mini-invitation-shade"/>
            <div className="mini-invitation-frame"/>
            <div className="mini-invitation-copy">
              <Snowflake/>
              <small>Navidad 2026</small>
              <strong>Celebremos<br/>juntos</strong>
              <p>{guest.name}</p>
              <span>24 — 26 diciembre</span>
              {isPaid && (
                <span className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-[#52b788]/60 bg-[#0a2f24]/90 px-2.5 py-0.5 text-[7px] font-extrabold tracking-[.16em] text-[#86efac] uppercase shadow-sm">
                  ✓ Pagado
                </span>
              )}
            </div>
          </div>
          <div className="envelope-back"/><div className="envelope-front"/><div className="envelope-flap"/>
          <div className="envelope-seal"><Snowflake/></div>
          <div className="envelope-name">
            <small>Una invitación para</small>
            <strong>{guest.name}</strong>
            {isPaid && (
              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#86efac]/35 bg-[#0b2b22]/90 px-3 py-1 text-[8px] font-extrabold tracking-[.16em] text-[#86efac] uppercase shadow-md">
                <Check className="h-3 w-3 stroke-[3]" /> Aportación Pagada
              </span>
            )}
          </div>
          <span className="envelope-open-hint">{opened ? 'Abriendo invitación…' : 'Abrir invitación'}</span>
        </button>
      </div>

      <section className={`relative z-10 mx-auto min-h-screen max-w-7xl origin-center px-5 py-6 transition-all duration-[1250ms] ease-[cubic-bezier(.22,.75,.25,1)] sm:px-8 lg:px-10 ${revealed ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-[.985] opacity-0'}`}>
        <nav className="flex items-center justify-between"><a href="/" className="flex items-center gap-2 text-[9px] font-bold tracking-[.16em] text-white/60 uppercase transition hover:text-white"><ArrowLeft className="h-4 w-4"/>Volver</a><div className="flex items-center gap-4"><span className="hidden items-center gap-2 text-[10px] font-bold tracking-[.16em] uppercase sm:flex"><Snowflake className="h-4 w-4 text-[#e2b56b]"/>Navidad 2026</span><SoundToggle /></div></nav>

        <div className="grid min-h-[calc(100vh-70px)] items-center gap-8 py-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-14">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[10px] font-bold tracking-[.34em] text-[#e7ba70] uppercase">Estás cordialmente invitado</p>
              {isPaid && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#52b788]/50 bg-[#092e24]/90 px-3 py-1 text-[8px] font-extrabold tracking-[.14em] text-[#86efac] uppercase shadow-[0_4px_14px_rgba(20,80,50,.35)] backdrop-blur-md">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#4ade80] shadow-[0_0_6px_#4ade80]" />
                  Pagado
                </span>
              )}
            </div>
            <h1 className="mt-5 text-5xl leading-[.9] font-extrabold tracking-[-.06em] sm:text-7xl lg:text-[88px]">{guest.name.split(' ')[0]},<br/><span className="text-[#efb65f]">celebremos juntos</span></h1>
            <p className="mt-7 max-w-lg text-sm leading-7 text-white/65">Esta Navidad queremos compartir contigo una estancia especial entre familia, luces cálidas y momentos que se quedan para siempre.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {isPaid && (
                <span className="flex items-center gap-2 rounded-full border border-[#52b788]/40 bg-[#0d2f26]/80 px-4 py-3 text-[9px] font-extrabold tracking-[.14em] text-[#86efac] uppercase shadow-[0_4px_16px_rgba(20,80,50,.3)] backdrop-blur-md">
                  <Check className="h-4 w-4 text-[#4ade80] stroke-[2.5]" />
                  Lugar Confirmado
                </span>
              )}
              <Tag icon={<CalendarDays/>}>24–26 diciembre</Tag>
              <Tag icon={<MapPin/>}>Zurumbeneo, Michoacán</Tag>
            </div>
          </div>

          <aside className="overflow-hidden rounded-[30px] border border-white/15 bg-[#0d2928]/90 shadow-[0_35px_100px_rgba(0,0,0,.55)] backdrop-blur-xl">
            <button type="button" onClick={() => setGalleryOpen(true)} className="group relative block h-64 w-full overflow-hidden text-left" aria-label="Abrir todas las fotografías de la cabaña"><img className="h-full w-full object-cover transition duration-700 group-hover:scale-105" src={cabinPhotos[5]} alt="Vista de la cabaña"/><div className="absolute inset-0 bg-gradient-to-t from-[#0d2928] via-transparent to-black/20"/><span className="absolute bottom-6 left-6 text-[9px] font-bold tracking-[.2em] uppercase">Tu estancia navideña</span><span className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3 py-2 text-[8px] font-bold tracking-[.12em] uppercase backdrop-blur-md transition group-hover:bg-black/55"><Images className="h-4 w-4 text-[#e5ba70]"/>Ver {cabinPhotos.length} fotos</span></button>
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-bold tracking-[.2em] text-white/40 uppercase">Aportación asignada</p>
                {isPaid && (
                  <span className="rounded-full border border-[#52b788]/40 bg-[#0b2f25] px-2.5 py-1 text-[8px] font-extrabold tracking-[.14em] text-[#86efac] uppercase">
                    ✓ 100% Cubierto
                  </span>
                )}
              </div>
              <p className="mt-2 text-3xl font-extrabold tracking-[-.05em] text-[#f0c87f]">{money.format(guest.amount)}</p>
              
              <div className="my-6 h-px bg-white/10"/>
              
              <div className="grid grid-cols-2 gap-5">
                <Value label="Pagado" value={money.format(paid)} success={isPaid} />
                <Value label="Saldo pendiente" value={money.format(remaining)} highlight={!isPaid} status={isPaid ? 'Sin pendientes' : undefined} />
              </div>
              
              <div className="my-6 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isPaid
                      ? 'bg-gradient-to-r from-[#2a9d68] to-[#4ade80] shadow-[0_0_10px_rgba(74,222,128,.5)]'
                      : 'bg-[#c95a4b]'
                  }`}
                  style={{ width: `${paidPercentage}%` }}
                />
              </div>

              {isPaid ? (
                <>
                  <div className="my-5 rounded-2xl border border-[#52b788]/40 bg-[radial-gradient(ellipse_at_top,#14493a_0%,#092620_100%)] p-4 shadow-[0_12px_30px_rgba(0,0,0,.35)] backdrop-blur-md">
                    <div className="flex items-start gap-3.5">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#52b788]/60 bg-[#165a44] text-[#86efac] shadow-[0_0_15px_rgba(74,222,128,.35)]">
                        <Check className="h-5 w-5 stroke-[3]" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[8px] font-extrabold tracking-[.18em] text-[#86efac] uppercase">Aportación Liquidada</span>
                          <span className="rounded-full border border-[#52b788]/40 bg-[#0e3b2e] px-2 py-0.5 text-[7px] font-bold tracking-[.14em] text-[#86efac] uppercase">Confirmado</span>
                        </div>
                        <strong className="mt-1 block text-sm font-bold text-white">¡Muchas gracias, {guest.name.split(' ')[0]}!</strong>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-white/75">
                          Tu aportación para la cabaña está completamente pagada. Tu lugar está 100% confirmado para celebrar juntos esta Navidad.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <BankAccount />
                  <div className="rounded-2xl border border-[#e0b56c]/20 bg-[#173b37] p-4"><span className="flex items-center gap-2 text-[8px] font-bold tracking-[.16em] text-white/40 uppercase"><CalendarDays className="h-4 w-4 text-[#e3b66d]"/>Fecha límite de pago</span><strong className="mt-2 block text-sm">1 de diciembre de 2026</strong></div>
                </>
              )}

              <div className="my-6 h-px bg-white/10"/>
              <div className="grid grid-cols-2 gap-4"><Value label="Llegada" value="Jue 24 · 3:00 p.m."/><Value label="Salida" value="Sáb 26 · 12:00 p.m."/></div>
              <div className="mt-6 flex gap-3"><MapPin className="mt-1 h-5 w-5 shrink-0 text-[#e2b66e]"/><div><p className="text-[8px] font-bold tracking-[.16em] text-white/40 uppercase">Dirección</p><p className="mt-1 text-xs leading-5 text-white/75">Doctor Miguel Silva González S/N,<br/>Zurumbeneo, Michoacán, México</p></div></div>
              <a className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-[#c45849] text-[9px] font-bold tracking-[.17em] uppercase transition hover:bg-[#d66758]" href="https://maps.app.goo.gl/Uj2xVWX96sSvhEco6" target="_blank" rel="noreferrer">Ver ubicación <ExternalLink className="h-4 w-4"/></a>
              <p className="mt-4 text-[8px] leading-4 text-white/30">* La aportación corresponde únicamente al hospedaje en la cabaña.</p>
            </div>
          </aside>
        </div>
      </section>

      {galleryOpen && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#020a0c]/95 p-4 backdrop-blur-xl" role="dialog" aria-modal="true" aria-label="Galería de la cabaña">
        <button type="button" onClick={() => { setGalleryOpen(false); setGalleryPlaying(false); }} className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 transition hover:bg-white/10" aria-label="Cerrar galería"><X className="h-5 w-5"/></button>
        <div className="relative w-full max-w-6xl overflow-hidden rounded-[24px] border border-white/10 bg-[#071719] shadow-2xl">
          <img className="h-[72vh] w-full object-contain transition duration-500" src={cabinPhotos[galleryIndex]} alt={`Fotografía ${galleryIndex + 1} de la cabaña`}/>
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/90 to-transparent px-5 pb-5 pt-16 sm:px-8">
            <div><p className="text-[9px] font-bold tracking-[.18em] text-white/45 uppercase">La cabaña</p><p className="mt-1 text-xs font-semibold">{String(galleryIndex + 1).padStart(2, '0')} / {cabinPhotos.length}</p></div>
            <div className="flex gap-2"><GalleryButton label="Foto anterior" onClick={() => moveGallery(-1)}><ChevronLeft/></GalleryButton><GalleryButton label={galleryPlaying ? 'Pausar galería' : 'Reproducir galería'} onClick={() => setGalleryPlaying((value) => !value)}>{galleryPlaying ? <Pause/> : <Play/>}</GalleryButton><GalleryButton label="Foto siguiente" onClick={() => moveGallery(1)}><ChevronRight/></GalleryButton></div>
          </div>
        </div>
      </div>}
    </main>
  );
}

function Tag({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) { return <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-[9px] font-bold tracking-[.12em] uppercase [&_svg]:h-4 [&_svg]:w-4 [&_svg]:text-[#e2b56b]">{icon}{children}</span>; }
function Value({
  label,
  value,
  highlight = false,
  success = false,
  status,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  success?: boolean;
  status?: string;
}) {
  return (
    <div>
      <span className="block text-[8px] font-bold tracking-[.16em] text-white/35 uppercase">{label}</span>
      <strong className={`mt-2 block text-xs ${success ? 'text-[#86efac]' : highlight ? 'text-[#e8bd75]' : ''}`}>
        {value}
      </strong>
      {status && <span className="mt-1 block text-[8px] font-bold tracking-[.12em] text-[#86efac] uppercase">{status}</span>}
    </div>
  );
}
function GalleryButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) { return <button type="button" onClick={onClick} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 transition hover:bg-white/20 [&_svg]:h-4 [&_svg]:w-4" aria-label={label}>{children}</button>; }
