"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AiFillStar } from "react-icons/ai";
import { BiCheckDouble, BiLinkExternal, BiLogoWhatsapp } from "react-icons/bi";
import PhoneFrame from "./PhoneFrame";
import type { Quote } from "@/app/data/local";

/**
 * Depoimentos num palco só: a mensagem de WhatsApp em tamanho de título, quem mandou,
 * a nota do negócio no Google e a página de que a pessoa estava falando.
 *
 * As barras de cima marcam o tempo, como nos stories: quando a barra enche, vem a próxima
 * mensagem (com o "digitando…" antes). A barra só anda com o palco na tela; fora dela, com o
 * foco do teclado dentro ou com "reduzir movimento", fica parada.
 * O HTML do servidor já traz a primeira mensagem inteira.
 */
export default function QuoteStage({ quotes }: { quotes: Quote[] }) {
  const [atual, setAtual] = useState(0);
  const [fase, setFase] = useState<"mostra" | "digita">("mostra");
  const [mexeu, setMexeu] = useState(false); // a primeira mensagem não anima: já veio pronta do servidor
  const [manual, setManual] = useState(false); // o leitor de tela só anuncia a troca feita pela pessoa
  const [naTela, setNaTela] = useState(false);
  const [foco, setFoco] = useState(false);
  const [calmo, setCalmo] = useState(false);
  const palco = useRef<HTMLDivElement>(null);
  const espera = useRef(0);
  const q = quotes[atual];

  useEffect(() => {
    setCalmo(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = palco.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNaTela(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(espera.current);
    };
  }, []);

  const ir = (i: number, daPessoa: boolean) => {
    clearTimeout(espera.current);
    setMexeu(true);
    if (daPessoa) setManual(true);
    setAtual(i);
    if (calmo) return setFase("mostra");
    setFase("digita");
    espera.current = window.setTimeout(() => setFase("mostra"), 750);
  };
  const proxima = () => ir((atual + 1) % quotes.length, false);

  return (
    <div
      ref={palco}
      // só o foco do teclado pausa a troca; o clique do mouse também foca o botão no Chrome e travava tudo
      onFocusCapture={(e) => {
        let teclado = false;
        try {
          teclado = (e.target as HTMLElement).matches(":focus-visible");
        } catch {}
        setFoco(teclado);
      }}
      onBlurCapture={() => setFoco(false)}
      className="relative overflow-hidden rounded-3xl border dark:border-zinc-800 border-zinc-200 dark:bg-[#0b141a] bg-[#efeae2]"
    >
      {/* papel de parede de conversa */}
      <div
        aria-hidden
        className="absolute inset-0 dark:text-white/[0.06] text-black/[0.07]"
        style={{ backgroundImage: "radial-gradient(currentColor 1px, transparent 1px)", backgroundSize: "18px 18px" }}
      />
      <div aria-hidden className="absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full blur-3xl dark:bg-primary-color/[0.15] bg-secondary-color/20" />

      <div className="relative grid grid-cols-1 items-center gap-x-10 gap-y-8 p-6 sm:p-10 lg:grid-cols-[1.5fr_1fr] lg:p-14">
        <div className="min-w-0 [container-type:inline-size]">
          {/* barras de tempo: uma por mensagem */}
          <div className="mb-5 flex gap-2" role="group" aria-label="Escolher o depoimento">
            {quotes.map((x, i) => (
              <button
                key={x.slug}
                type="button"
                onClick={() => ir(i, true)}
                aria-label={`Depoimento de ${x.name}`}
                aria-current={i === atual ? "true" : undefined}
                className="group relative h-10 flex-1"
              >
                <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full dark:bg-white/20 bg-black/10 dark:group-hover:bg-white/30 group-hover:bg-black/20">
                  {i < atual && <span className="block h-full rounded-full bg-primary-color" />}
                  {i === atual && (
                    <span
                      key={`${atual}-${mexeu}`}
                      onAnimationEnd={proxima}
                      className={`block h-full origin-left rounded-full bg-primary-color ${calmo ? "" : "animate-encher"}`}
                      style={{ animationPlayState: naTela && !foco ? "running" : "paused" }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>

          {/* quem mandou: os três na mesma célula, para a altura não mudar de um nome para o outro */}
          <div className="flex items-center gap-x-4">
            <div className="grid min-w-0 flex-1">
              {quotes.map((x, i) => (
                <div
                  key={x.slug}
                  aria-hidden={i !== atual}
                  className={`col-start-1 row-start-1 flex min-w-0 items-center gap-x-4 ${i === atual ? "" : "invisible"}`}
                >
                  {x.avatar ? (
                    <Image
                      src={x.avatar}
                      alt=""
                      width={64}
                      height={64}
                      className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 dark:ring-white/10 ring-black/10 sm:h-16 sm:w-16"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-base font-semibold text-white sm:h-16 sm:w-16"
                      style={{ backgroundColor: x.color }}
                    >
                      {x.initials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xl font-semibold leading-tight dark:text-white text-zinc-900 sm:text-2xl">{x.name}</p>
                    <p className="text-sm leading-snug dark:text-zinc-400 text-zinc-600">
                      {x.business} · {x.city}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <span className="inline-flex shrink-0 items-center gap-x-1.5 text-xs uppercase tracking-widest dark:text-zinc-400 text-zinc-600">
              <BiLogoWhatsapp className="text-2xl text-[#25D366]" aria-hidden />
              <span className="hidden sm:inline">WhatsApp</span>
            </span>
          </div>

          {/* a mensagem, do tamanho de um título */}
          <figure className="relative mt-6">
            <svg aria-hidden viewBox="0 0 8 13" className="absolute -left-2.5 top-0 h-5 w-3 dark:fill-[#202c33] fill-white">
              <path d="M8 0H0l8 13z" />
            </svg>
            <blockquote className="rounded-[28px] rounded-tl-none px-6 pb-4 pt-6 shadow-xl dark:bg-[#202c33] bg-white sm:px-9 sm:pb-5 sm:pt-8">
              {/* todas as mensagens na mesma célula: a maior define o tamanho e o balão não pula */}
              <div className="grid items-center" aria-live={manual ? "polite" : "off"}>
                {quotes.map((x, i) => {
                  const on = i === atual && fase === "mostra";
                  return (
                    <p
                      key={x.slug}
                      aria-hidden={!on}
                      className={`col-start-1 row-start-1 font-incognito font-semibold leading-[1.08] tracking-tight dark:text-zinc-50 text-zinc-900 text-[clamp(1.75rem,9.6cqi,4rem)] ${
                        on ? (mexeu ? "animate-rise motion-reduce:animate-none" : "") : "invisible"
                      }`}
                    >
                      “{x.text}”
                    </p>
                  );
                })}
                <span
                  aria-hidden
                  className={`col-start-1 row-start-1 inline-flex items-center gap-x-2 ${fase === "digita" ? "" : "invisible"}`}
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-3.5 w-3.5 rounded-full bg-zinc-400 animate-bounce motion-reduce:animate-none"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </span>
              </div>
              <footer className="mt-4 flex items-center justify-end gap-x-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {q.date}
                <BiCheckDouble className="text-lg text-sky-400" aria-hidden />
              </footer>
            </blockquote>
          </figure>

          {/* a nota do negócio e a página */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <span className="inline-flex items-center gap-x-2 text-sm dark:text-zinc-300 text-zinc-700">
              <span className="inline-flex text-lg text-amber-400" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => (
                  <AiFillStar key={i} />
                ))}
              </span>
              <span>
                <strong className="font-semibold dark:text-white text-zinc-900">{q.rating}</strong> no Google, com {q.reviews}&nbsp;avaliações
              </span>
            </span>
            <a
              href={q.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-x-1.5 text-sm font-medium dark:text-primary-color text-tertiary-color hover:underline"
            >
              Ver a página <span className="sr-only">de {q.name}</span>
              <BiLinkExternal aria-hidden />
            </a>
          </div>
        </div>

        {/* a página de que a mensagem fala; no celular ela aparece só até a metade, saindo por baixo */}
        <div className="relative mx-auto -mb-44 w-[190px] self-end sm:-mb-52 sm:w-[220px] lg:-mb-40 lg:w-[290px]" aria-hidden>
          <div className="absolute -inset-8 rounded-full blur-3xl dark:bg-primary-color/20 bg-secondary-color/25" />
          <div className="relative rotate-[4deg]">
          <div className="grid animate-float motion-reduce:animate-none [overflow-anchor:none]">
            {quotes.map((x, i) => (
              <div
                key={x.slug}
                className={`col-start-1 row-start-1 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none ${
                  i === atual ? "opacity-100 [transform:none]" : "opacity-0 [transform:translateY(22px)_scale(.95)]"
                }`}
              >
                <PhoneFrame src={`/projects/locais/${x.slug}-m.jpg`} alt="" sizes="290px" />
              </div>
            ))}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
