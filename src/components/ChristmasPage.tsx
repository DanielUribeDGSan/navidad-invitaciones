import { useEffect, useState } from 'react';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, ExternalLink, MapPin, Pause, Play, Snowflake } from 'lucide-react';
import { cabinPhotos as photos, guests } from '../data/guests';
import BankAccount from './BankAccount';
import { ElfParade, SantaSky, SoundToggle } from './magic/ChristmasMagic';
const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2, maximumFractionDigits: 3 });

export default function ChristmasPage() {
  const [photo, setPhoto] = useState(0);
  const [playing, setPlaying] = useState(false);

  const totalCost = 16515.94;
  const rawPaid = guests.reduce((sum, g) => sum + (g.paid ?? 0), 0);
  const isAllPaid = rawPaid >= totalCost;
  const totalPaid = Math.min(totalCost, rawPaid);
  const totalRemaining = Math.max(0, totalCost - totalPaid);
  const totalProgress = Math.min(100, (totalPaid / totalCost) * 100);
  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => setPhoto((value) => (value + 1) % photos.length), 3000);
    return () => window.clearInterval(timer);
  }, [playing]);
  const move = (direction: number) => setPhoto((value) => (value + direction + photos.length) % photos.length);

  return (
    <main className="min-h-screen overflow-hidden bg-[#071b1d] text-[#f6efe2] antialiased">
      <SantaSky />
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">{Array.from({ length: 30 }, (_, index) => <i className="snow-dot" key={index} style={{ '--i': index } as React.CSSProperties}/>)}</div>

      <header id="inicio" className="relative isolate min-h-[780px] overflow-hidden border-b border-white/10 bg-[#123c36] lg:min-h-[900px]">
        <img className="absolute inset-0 h-full w-full object-cover object-center" src="/hero-v2.png" alt="Villa navideña tridimensional cubierta de nieve" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061a1b]/55 via-transparent to-[#061a1b]/10" />
        <div className="tree-lights pointer-events-none absolute inset-0 z-[2]" aria-hidden="true">{Array.from({ length: 24 }, (_, index) => <i key={index}/>)}</div>
        <ElfParade className="bottom-0 z-[5] h-[24%] min-h-[170px]" />
        <nav className="relative z-20 mx-auto flex max-w-7xl items-center px-6 py-7 lg:px-10 lg:py-9">
          <a href="#inicio" className="flex items-center gap-2.5 text-xs font-bold tracking-[.18em] uppercase"><Snowflake className="h-5 w-5 text-[#e8bf79]"/>Navidad 2026</a>
          <div className="ml-auto hidden items-center gap-10 text-[10px] font-semibold tracking-[.24em] text-white/70 uppercase sm:flex"><a className="transition hover:text-white" href="#invitados">Invitados</a><a className="transition hover:text-white" href="#cabana">La cabaña</a></div>
          <SoundToggle className="ml-auto sm:ml-8" />
        </nav>
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 pt-14 text-center sm:pt-20 lg:pt-24">
          <p className="flex items-center gap-4 text-[10px] font-bold tracking-[.38em] text-[#e3b56b] uppercase before:h-px before:w-10 before:bg-[#e3b56b]/60 after:h-px after:w-10 after:bg-[#e3b56b]/60">Una noche para recordar</p>
          <h1 className="mt-7 text-5xl leading-[.94] font-extrabold tracking-[-.06em] text-[#fff8eb] sm:text-7xl lg:text-[92px]">Navidad<br/><span className="text-[#efb861]">en familia</span></h1>
          <p className="mt-6 max-w-lg text-sm font-medium tracking-wide text-white/75 sm:text-base">El mejor regalo es volver a encontrarnos.</p>
          <div className="mt-7 flex flex-col items-center gap-3 text-[10px] font-semibold tracking-[.15em] text-white/70 uppercase sm:flex-row sm:gap-7"><span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[#e7bd75]"/>24–26 diciembre</span><span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#e7bd75]"/>Zurumbeneo, Michoacán</span></div>
        </div>
      </header>

      <section id="invitados" className="relative bg-[radial-gradient(circle_at_20%_0%,#173e38_0%,#081d1f_50%)] px-5 py-20 sm:px-8 lg:py-28">
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col gap-7 border-b border-white/10 pb-9 md:flex-row md:items-end md:justify-between">
            <div><p className="text-[10px] font-bold tracking-[.3em] text-[#d7aa63] uppercase">Nuestra mesa está lista</p><h2 className="mt-3 text-4xl font-extrabold tracking-[-.04em] sm:text-6xl">Los invitados</h2></div>
            <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold tracking-[.12em] uppercase"><span className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5">14 huéspedes</span><span className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5">1 niño</span><span className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5">2 mascotas</span></div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(360px,.75fr)]">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
              {guests.map((guest, index) => {
                const isPaid = (guest.paid ?? 0) >= guest.amount;
                return (
                  <a
                    href={`/invitacion/${guest.slug}`}
                    key={guest.name}
                    className={`guest-card guest-card-${index + 1} group relative overflow-hidden rounded-[24px] border ${
                      isPaid
                        ? 'border-[#52b788]/40 shadow-[0_22px_55px_rgba(18,72,52,.35)] ring-1 ring-[#52b788]/20'
                        : 'border-[#d6ab67]/20 shadow-[0_24px_60px_rgba(0,0,0,.4)]'
                    } p-3 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#d7aa63]/50 sm:p-4`}
                    aria-label={`Abrir invitación de ${guest.name}`}
                  >
                    <div className={`ornament-scene ornament-scene-${index + 1} relative flex aspect-[1/1.04] items-center justify-center overflow-hidden rounded-[18px] border border-white/8`}>
                      <div className="card-snow" aria-hidden="true">
                        {Array.from({ length: 12 }, (_, snowIndex) => (
                          <i
                            key={snowIndex}
                            style={{
                              '--left': `${(snowIndex * 37 + index * 11) % 100}%`,
                              '--delay': `${-(snowIndex % 6)}s`,
                              '--duration': `${5 + (snowIndex % 5)}s`,
                            } as React.CSSProperties}
                          />
                        ))}
                      </div>
                      <span className="ornament-thread" />
                      <div className={`ornament ornament-${index + 1}`}>
                        <span className="ornament-initials">{guest.ornament}</span>
                      </div>
                      <span className="absolute right-3 top-3 text-[10px] text-white/40">{String(index + 1).padStart(2, '0')}</span>

                      {isPaid && (
                        <span className="absolute left-2.5 top-2.5 z-10 flex items-center gap-1.5 rounded-full border border-[#52b788]/50 bg-[#07241e]/90 px-2.5 py-1 text-[8px] font-extrabold tracking-[.14em] text-[#86efac] shadow-[0_4px_12px_rgba(0,0,0,.5)] backdrop-blur-md">
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#4ade80] shadow-[0_0_6px_#4ade80]" />
                          PAGADO
                        </span>
                      )}

                      <div className="absolute inset-x-0 bottom-0 h-[14%] rounded-[50%_50%_0_0] bg-[#eee3d0] shadow-[0_-7px_20px_rgba(255,255,255,.16)]" />
                    </div>

                    <div className="px-1 pb-1 pt-4">
                      <p className="min-h-10 text-xs font-bold leading-5 sm:text-sm">{guest.name}</p>
                      <p className={`mt-1 text-[10px] font-semibold tracking-wide ${isPaid ? 'text-[#86efac]' : 'text-[#e2b86f]'}`}>
                        {money.format(guest.amount)}
                      </p>
                    </div>
                    <span className={`absolute right-5 bottom-5 text-[8px] font-bold tracking-[.15em] uppercase transition ${isPaid ? 'text-[#86efac]/60 group-hover:text-[#86efac]' : 'text-white/30 group-hover:text-[#e2b86f]'}`}>
                      Abrir →
                    </span>
                  </a>
                );
              })}
            </div>

            <aside id="cabana" className="sticky top-5 overflow-hidden rounded-[28px] border border-white/10 bg-[#102a29] shadow-[0_30px_80px_rgba(0,0,0,.35)]">
              <div className="relative h-[320px] overflow-hidden"><img className="h-full w-full object-cover transition duration-500" src={photos[photo]} alt={`Vista ${photo + 1} de la cabaña`}/><div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/75"/>
                <span className="absolute left-5 top-5 rounded-full border border-white/20 bg-black/25 px-3 py-2 text-[9px] font-bold tracking-[.18em] uppercase backdrop-blur-md">La cabaña</span>
                <button className="absolute inset-0 m-auto grid h-16 w-16 place-items-center rounded-full border border-white/50 bg-[#071b1d]/55 text-white backdrop-blur-md transition hover:scale-105" onClick={() => setPlaying((value) => !value)} aria-label={playing ? 'Pausar galería' : 'Reproducir galería'}>{playing ? <Pause className="h-5 w-5"/> : <Play className="ml-1 h-5 w-5"/>}</button>
                <div className="absolute bottom-5 left-5 flex gap-2"><button className="gallery-button" onClick={() => move(-1)} aria-label="Foto anterior"><ChevronLeft/></button><button className="gallery-button" onClick={() => move(1)} aria-label="Foto siguiente"><ChevronRight/></button></div><span className="absolute bottom-7 right-5 text-[10px] font-semibold tracking-[.18em]">{String(photo + 1).padStart(2,'0')} / {photos.length}</span>
              </div>
              <div className="p-6 sm:p-7">
                <div className="grid grid-cols-2 gap-5 border-b border-white/10 pb-6"><Info label="Llegada" title="Jue 24 de dic" detail="3:00 p.m."/><Info label="Salida" title="Sáb 26 de dic" detail="12:00 p.m." bordered/></div>
                <div className="flex gap-3 py-6"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#ddb26b]"/><div><Label>Dirección</Label><p className="mt-1 text-xs font-medium leading-5 text-white/85">Doctor Miguel Silva González S/N,<br/>Zurumbeneo, Michoacán, México</p></div></div>
                <a className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#c45849] text-[10px] font-bold tracking-[.16em] uppercase shadow-[0_10px_25px_rgba(145,55,45,.35)] transition hover:bg-[#da6656]" href="https://maps.app.goo.gl/Uj2xVWX96sSvhEco6" target="_blank" rel="noreferrer">Ir al lugar <ExternalLink className="h-4 w-4"/></a>
                <div className="my-6 border-t border-white/10"/><div className="flex items-end justify-between"><Label>Costo total</Label><p className="text-xl font-extrabold tracking-[-.04em] text-[#f1cd8c]">{money.format(totalCost)} <span className="text-[9px] font-semibold tracking-wider text-white/40">MXN</span></p></div>
                <div className="my-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isAllPaid
                        ? 'bg-gradient-to-r from-[#2a9d68] to-[#4ade80] shadow-[0_0_10px_rgba(74,222,128,.5)]'
                        : 'bg-[#c95b4b]'
                    }`}
                    style={{ width: `${totalProgress}%` }}
                  />
                </div>
                <div className="flex justify-between">
                  <div><Label>Pagado</Label><b className={`text-xs ${isAllPaid ? 'text-[#86efac]' : ''}`}>{money.format(totalPaid)}</b></div>
                  <div className="text-right"><Label>Faltante</Label><b className="text-xs">{money.format(totalRemaining)}</b></div>
                </div>
                {isAllPaid ? (
                  <div className="mt-5 rounded-2xl border border-[#52b788]/40 bg-[radial-gradient(ellipse_at_top,#14493a_0%,#092620_100%)] p-4 shadow-[0_12px_30px_rgba(0,0,0,.35)]">
                    <div className="flex items-start gap-3">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#52b788]/60 bg-[#165a44] text-[#86efac] shadow-[0_0_14px_rgba(74,222,128,.3)]">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[8px] font-extrabold tracking-[.16em] text-[#86efac] uppercase">Cabaña 100% Liquidada</span>
                          <span className="rounded-full border border-[#52b788]/40 bg-[#0e3b2e] px-2 py-0.5 text-[7px] font-bold tracking-[.12em] text-[#86efac] uppercase">Confirmado</span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-white/75">
                          Todos los invitados ya completaron su aportación. ¡Nos vemos en Navidad!
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <BankAccount />
                    <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#d8ad65]/20 bg-[#173936] p-4"><CalendarDays className="h-5 w-5 text-[#e2b86f]"/><div><Label>Fecha límite de pago</Label><b className="text-sm">1 de diciembre</b></div></div>
                  </>
                )}
                <p className="mt-4 text-[9px] leading-4 text-white/35">* Los importes corresponden únicamente al hospedaje en la cabaña.</p>
              </div>
            </aside>
          </div>
        </div>
      </section>
      <footer className="border-t border-white/10 bg-[#061719] px-5 py-20 text-center"><Snowflake className="mx-auto h-6 w-6 text-[#deb46e]"/><h2 className="mt-5 text-3xl font-extrabold tracking-[-.04em] sm:text-5xl">Nos vemos en Navidad</h2><p className="mt-4 text-[10px] font-bold tracking-[.32em] text-white/40">24 · 12 · 2026</p></footer>
    </main>
  );
}

function Label({ children }: { children: React.ReactNode }) { return <span className="block text-[8px] font-bold tracking-[.18em] text-white/40 uppercase">{children}</span>; }
function Info({ label, title, detail, bordered = false }: { label: string; title: string; detail: string; bordered?: boolean }) { return <div className={bordered ? 'border-l border-white/10 pl-5' : ''}><Label>{label}</Label><b className="mt-1 block text-xs">{title}</b><span className="mt-1 flex items-center gap-1.5 text-[10px] text-white/45"><Clock3 className="h-3 w-3"/>{detail}</span></div>; }
