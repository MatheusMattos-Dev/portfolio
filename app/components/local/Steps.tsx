"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AiFillStar } from "react-icons/ai";
import {
  BiCheck,
  BiCheckDouble,
  BiLinkExternal,
  BiLockAlt,
  BiLogoGoogle,
  BiLogoInstagram,
  BiLogoWhatsapp,
  BiNavigation,
  BiPhone,
  BiSearch,
} from "react-icons/bi";
import PhoneReal from "./PhoneReal";
import { steps } from "@/app/data/local";

/*
 * "Como funciona": quatro cartões, cada um com uma cena pequena que mostra o passo acontecendo.
 * As cenas são feitas de pedaços de interface de verdade (o celular, a conversa do WhatsApp, a barra de
 * endereço, o resultado do Google) e das fotos de um cliente (TRN Autocar, em public/projects/passos).
 * O negócio das cenas é genérico de propósito ("Seu Negócio", seunegocio.com.br): é o de quem está lendo.
 *
 * Estados de cada cartão (data-cena):
 *   parada  é o HTML do servidor: tudo no estado final, sem animação (também com "reduzir movimento");
 *   armada  o cartão está fora da tela: as peças voltam para o começo;
 *   viva    o topo do cartão passou de 78% da tela: as peças entram em sequência.
 * Os laços (o ponto que pulsa) só rodam em "viva", então param fora da tela.
 */
type Estado = "parada" | "armada" | "viva";

// Cada peça some com o cartão armado e entra com ele vivo. O atraso vai no style (animationDelay).
const SOBE = "group-data-[cena=armada]:opacity-0 group-data-[cena=viva]:animate-c-sobe";
const POP = "group-data-[cena=armada]:opacity-0 group-data-[cena=viva]:animate-c-pop";
const REVELA = "group-data-[cena=armada]:[clip-path:inset(0_0_100%_0)] group-data-[cena=viva]:animate-c-revela";
const DIGITA = "group-data-[cena=armada]:[clip-path:inset(0_100%_0_0)] group-data-[cena=viva]:animate-c-digita";
const CRESCE = "group-data-[cena=armada]:scale-y-0 group-data-[cena=viva]:animate-c-cresce";
const RISCA = "group-data-[cena=armada]:[stroke-dashoffset:1] group-data-[cena=viva]:animate-c-risca";
// A foto antiga: no fim ela não está mais lá; com o cartão armado ela volta, e some de novo na hora certa.
const SOME = "opacity-0 group-data-[cena=armada]:opacity-100 group-data-[cena=viva]:animate-c-some";

const s = (delay: number) => ({ animationDelay: `${delay}s` });
const cartao = "border shadow-sm dark:border-zinc-800 border-zinc-200 dark:bg-zinc-900 bg-white";
const recebida = "dark:bg-[#202c33] bg-white dark:text-zinc-100 text-zinc-800";
const enviada = "dark:bg-[#005c4b] bg-[#d9fdd3] dark:text-zinc-50 text-zinc-900";

/* ------------------------------------------------------------------ 1. o exemplo */

function Foto({ src, delay }: { src: string; delay: number }) {
  return (
    <span className={`${POP} relative block h-8 w-8 overflow-hidden rounded-md ring-1 dark:ring-white/10 ring-black/10 min-[360px]:h-9 min-[360px]:w-9 sm:h-12 sm:w-12`} style={s(delay)}>
      <Image src={`/projects/passos/${src}.webp`} alt="" fill sizes="48px" className="object-cover" />
    </span>
  );
}

function Fonte({ icon, nome, delay, children }: { icon: ReactNode; nome: ReactNode; delay: number; children: ReactNode }) {
  return (
    <div className={`${SOBE} ${cartao} rounded-xl p-2.5 sm:p-3`} style={s(delay)}>
      <p className="mb-2 flex items-center gap-1.5 whitespace-nowrap text-xs font-medium dark:text-zinc-300 text-zinc-700">
        {icon}
        <span>{nome}</span>
      </p>
      <div className="flex gap-1.5">{children}</div>
    </div>
  );
}

/** As fotos do Google e do Instagram seguem para o celular, e a página se monta nele de cima a baixo. */
function CenaExemplo() {
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-2 px-4 min-[390px]:gap-2.5 sm:gap-6">
      <div className="flex w-[112px] shrink-0 flex-col gap-2.5 min-[360px]:w-[124px] min-[390px]:w-[136px] sm:w-[184px]">
        <Fonte
          icon={<BiLogoGoogle className="shrink-0 text-base text-[#4285F4]" />}
          nome={
            <>
              <span className="max-[389px]:hidden">Perfil no </span>Google
            </>
          }
          delay={0}
        >
          <Foto src="foto-patio" delay={0.3} />
          <Foto src="foto-caminhonetes" delay={0.4} />
        </Fonte>
        <Fonte icon={<BiLogoInstagram className="shrink-0 text-base text-[#E1306C]" />} nome="Instagram" delay={0.15}>
          <Foto src="foto-motor" delay={0.5} />
        </Fonte>
      </div>

      <svg viewBox="0 0 56 100" fill="none" preserveAspectRatio="none" className="h-[100px] w-6 shrink-0 dark:text-zinc-600 text-zinc-400 min-[360px]:w-7 min-[390px]:w-9 sm:w-14">
        <path pathLength={1} strokeDasharray="1" d="M2 24C30 24 26 50 48 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={RISCA} style={s(0.6)} />
        <path pathLength={1} strokeDasharray="1" d="M2 76C30 76 26 50 48 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={RISCA} style={s(0.7)} />
        <path d="M45 44l7 6-7 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={POP} style={s(1.2)} />
      </svg>

      <PhoneReal mini topo="#1b1c20" claro={false} className="w-[84px] shrink-0 min-[360px]:w-[92px] min-[390px]:w-[98px] sm:w-[116px]">
        {/* o esqueleto da página, antes das fotos */}
        <div className="absolute inset-0 flex flex-col gap-[4cqw] p-[6cqw]">
          <span className="h-[7cqw] w-[46%] rounded-[1.5cqw] bg-white/10" />
          <span className="mt-[7cqw] h-[9cqw] w-[88%] rounded-[1.5cqw] bg-white/[0.14]" />
          <span className="h-[9cqw] w-[66%] rounded-[1.5cqw] bg-white/[0.14]" />
          <span className="h-[4cqw] w-[80%] rounded-[1cqw] bg-white/10" />
          <span className="h-[13cqw] w-full rounded-[2.5cqw] bg-primary-color/40" />
          <span className="mt-[5cqw] h-[58cqw] w-full rounded-[3cqw] bg-white/10" />
        </div>
        {/* a página de verdade, que desce por cima */}
        <div className={`absolute inset-0 overflow-hidden ${REVELA}`} style={s(1.3)}>
          <Image src="/projects/locais/trn-r.jpg" alt="" width={585} height={3798} sizes="120px" className="block h-auto w-full" />
        </div>
        <span
          className="absolute inset-x-0 top-full h-[1.6cqw] -translate-y-1/2 bg-primary-color opacity-0 shadow-[0_0_5cqw_1.2cqw_rgba(51,224,146,0.55)] group-data-[cena=viva]:animate-c-varre"
          style={s(1.3)}
        />
      </PhoneReal>
    </div>
  );
}

/* ------------------------------------------------------------------ 2. os ajustes */

/** A conversa em que o dono pede a troca, e a foto trocando na página. */
function CenaAjustes() {
  return (
    <div className="absolute inset-0 flex items-center gap-3 px-4 sm:gap-8 sm:px-9">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className={`${SOBE} ${recebida} max-w-[96%] self-start rounded-2xl rounded-tl-md px-3 py-2 text-xs leading-snug shadow-sm min-[360px]:text-[13px]`} style={s(0.1)}>
          Dá pra trocar a foto da fachada?
        </p>
        <p className={`${SOBE} ${enviada} max-w-[96%] self-end rounded-2xl rounded-tr-md px-3 py-2 text-xs leading-snug shadow-sm min-[360px]:text-[13px]`} style={s(1.2)}>
          Trocada. Olha como ficou
          <BiCheckDouble className="ml-1 inline-block align-[-2px] text-sm text-sky-400" />
        </p>
        <div className={`${SOBE} mt-2 flex flex-wrap gap-1.5 max-[359px]:hidden`} style={s(0.55)}>
          {["Texto", "Foto", "Serviço", "Horário"].map((t) => (
            <span
              key={t}
              className={`rounded-full border px-2.5 py-1 text-xs ${
                t === "Foto"
                  ? "border-primary-color/70 bg-primary-color/[0.14] font-medium dark:text-primary-color text-tertiary-color"
                  : "dark:border-zinc-700 border-zinc-300 text-zinc-500"
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className={`${SOBE} relative w-[104px] shrink-0 min-[360px]:w-[116px] sm:w-[172px]`} style={s(0.3)}>
        <div className="overflow-hidden rounded-xl border shadow-lg dark:border-zinc-700 border-zinc-200 dark:bg-zinc-900 bg-white">
          <div className="flex items-center gap-1 border-b px-2 py-1.5 dark:border-zinc-800 border-zinc-200">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1 w-1 rounded-full bg-zinc-500/50" />
            ))}
          </div>
          <div className="relative aspect-[3/2]">
            <Image src="/projects/passos/depois.webp" alt="" fill sizes="172px" className="object-cover" />
            <Image src="/projects/passos/antes.webp" alt="" fill sizes="172px" className={`object-cover ${SOME}`} style={s(1.8)} />
          </div>
          <div className="space-y-1.5 p-2.5">
            <span className="block h-1.5 w-3/4 rounded-full dark:bg-zinc-700 bg-zinc-300" />
            <span className="block h-1.5 w-1/2 rounded-full dark:bg-zinc-800 bg-zinc-200" />
          </div>
        </div>
        <span
          className={`${POP} absolute -right-2 -top-2.5 inline-flex items-center gap-0.5 rounded-full bg-primary-color py-1 pl-1.5 pr-2 text-[11px] font-semibold text-zinc-900 shadow-md`}
          style={s(2.4)}
        >
          <BiCheck className="text-sm" />
          Ajustado
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 3. o domínio */

/** A janela do navegador: o endereço .com.br se digita, a página entra no ar e o botão manda a mensagem pronta. */
function CenaDominio() {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-4 pb-4 sm:px-10">
      <div className="relative w-full max-w-[440px]">
        <div className={`${SOBE} overflow-hidden rounded-xl border shadow-lg dark:border-zinc-700 border-zinc-200 dark:bg-zinc-900 bg-white`} style={s(0)}>
          {/* barra do navegador */}
          <div className="flex items-center gap-2 border-b px-2.5 py-2 dark:border-zinc-800 border-zinc-200 dark:bg-black/30 bg-zinc-100">
            <span className="hidden gap-1 pl-1 sm:flex">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-1.5 w-1.5 rounded-full bg-zinc-500/50" />
              ))}
            </span>
            <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full px-3 py-1.5 dark:bg-zinc-800 bg-white">
              <BiLockAlt className="shrink-0 text-sm dark:text-primary-color text-tertiary-color" />
              <span
                className="min-w-0 flex-1 truncate text-[13px] dark:text-zinc-100 text-zinc-800"
                style={{ fontFamily: "var(--gitlabmono), ui-monospace, monospace" }}
              >
                <span className={`inline-block ${DIGITA}`} style={s(0.45)}>
                  www.seunegocio.com.br
                </span>
              </span>
            </span>
          </div>
          {/* a página: título, linha de texto e o botão */}
          <div className="relative px-4 pb-9 pt-4">
            <span
              className={`${POP} absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-primary-color/[0.14] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider dark:text-primary-color text-tertiary-color`}
              style={s(1.7)}
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-primary-color opacity-60 group-data-[cena=viva]:animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary-color" />
              </span>
              No ar
            </span>
            <span className="block h-2.5 w-[48%] rounded-full dark:bg-zinc-700 bg-zinc-300" />
            <span className="mt-2 block h-2.5 w-[34%] rounded-full dark:bg-zinc-800 bg-zinc-200" />
            <span
              className={`${SOBE} relative mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-2 text-[13px] font-semibold text-zinc-900 shadow-md`}
              style={s(2)}
            >
              <BiLogoWhatsapp className="text-base" />
              <span>
                Agendar<span className="hidden sm:inline"> pelo WhatsApp</span>
              </span>
              {/* o toque no botão */}
              <span className="absolute left-1/2 top-1/2 -ml-3 -mt-3 h-6 w-6 rounded-full border-2 border-white opacity-0 group-data-[cena=viva]:animate-[tap_0.75s_ease-out_2.8s_forwards]" />
            </span>
          </div>
        </div>
        {/* a mensagem pronta que o botão manda */}
        <p
          className={`${POP} ${enviada} absolute -bottom-4 right-3 max-w-[60%] origin-bottom-right rounded-2xl rounded-br-md px-3 py-2 text-[13px] leading-snug shadow-lg sm:max-w-none`}
          style={s(3.3)}
        >
          Olá! Vi a página e quero agendar.
          <BiCheckDouble className="ml-1 inline-block align-[-2px] text-sm text-sky-400" />
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 4. o Google */

const BOTOES = [
  { nome: "Rotas", Icon: BiNavigation },
  { nome: "Ligar", Icon: BiPhone },
  { nome: "Site", Icon: BiLinkExternal },
];
const BARRAS = [34, 48, 42, 66, 58, 88];

/** A busca no Google, o resultado, o botão Site do perfil no Maps e os cliques da semana. */
function CenaGoogle() {
  return (
    <div className="absolute inset-0 flex items-center gap-3 px-4 sm:gap-8 sm:px-9">
      <div className="min-w-0 flex-1">
        <div className={`${SOBE} ${cartao} mb-2.5 flex items-center gap-2 rounded-full px-3 py-1.5`} style={s(0)}>
          <BiSearch className="shrink-0 text-sm text-zinc-500" />
          <span className={`block min-w-0 flex-1 truncate text-xs dark:text-zinc-200 text-zinc-700 ${DIGITA}`} style={s(0.3)}>
            <span className="max-[389px]:hidden">seu </span>serviço na sua cidade
          </span>
        </div>
        <div className={`${SOBE} ${cartao} rounded-xl p-3`} style={s(1.3)}>
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-color text-[11px] font-bold text-zinc-900">S</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-xs dark:text-zinc-200 text-zinc-800">Seu Negócio</span>
              <span className="block truncate text-[11px] text-zinc-500">seunegocio.com.br</span>
            </span>
          </div>
          <p className="mt-2 truncate text-[13px] font-medium leading-snug dark:text-[#8ab4f8] text-[#1a0dab] min-[390px]:text-sm sm:text-[15px]">Seu Negócio · Sua cidade</p>
          <p className="mt-1 flex items-center gap-1.5 whitespace-nowrap text-xs text-zinc-500">
            <span className="inline-flex text-amber-400">
              {[0, 1, 2, 3, 4].map((i) => (
                <AiFillStar key={i} />
              ))}
            </span>
            no Google
          </p>
        </div>
        <div className="mt-2.5 flex gap-1.5 sm:gap-2">
          {BOTOES.map(({ nome, Icon }, i) => (
            <span
              key={nome}
              className={`${POP} relative inline-flex flex-1 items-center justify-center gap-1 rounded-full border py-1.5 text-xs ${
                nome === "Site"
                  ? "border-primary-color bg-primary-color/[0.14] font-semibold dark:text-primary-color text-tertiary-color"
                  : "dark:border-zinc-700 border-zinc-300 dark:text-zinc-300 text-zinc-600"
              }`}
              style={s(1.75 + i * 0.12)}
            >
              <Icon className="text-sm max-[359px]:hidden" />
              {nome}
            </span>
          ))}
        </div>
      </div>

      <div className={`${SOBE} w-[72px] shrink-0 min-[390px]:w-[88px] sm:w-[128px]`} style={s(2.2)}>
        <p className="mb-2 text-[11px] font-medium uppercase leading-tight tracking-wider text-zinc-500">Cliques no WhatsApp</p>
        <div className="flex h-[92px] items-end gap-1 border-b dark:border-zinc-700 border-zinc-300 min-[390px]:gap-1.5">
          {BARRAS.map((h, i) => (
            <span
              key={i}
              className={`flex-1 origin-bottom rounded-t-sm ${i === BARRAS.length - 1 ? "bg-primary-color" : "bg-primary-color/40"} ${CRESCE}`}
              style={{ height: `${h}%`, ...s(2.5 + i * 0.1) }}
            />
          ))}
        </div>
        <p className="mt-1.5 text-[11px] text-zinc-500">por semana</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ os cartões */

const CENAS = [CenaExemplo, CenaAjustes, CenaDominio, CenaGoogle];

function Passo({ n, title, text }: { n: number; title: string; text: string }) {
  const ref = useRef<HTMLLIElement>(null);
  const [estado, setEstado] = useState<Estado>("parada");
  const Cena = CENAS[n - 1];

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Entra quando o topo do cartão passa de 78% da tela (não depende de quanto dele já aparece)
    // e se arma de novo quando ele sai inteiro, para a cena tocar outra vez na volta.
    const entra = new IntersectionObserver(([e]) => e.isIntersecting && setEstado("viva"), { threshold: 0, rootMargin: "0px 0px -22% 0px" });
    const sai = new IntersectionObserver(([e]) => !e.isIntersecting && setEstado("armada"), { threshold: 0 });
    entra.observe(el);
    sai.observe(el);
    return () => {
      entra.disconnect();
      sai.disconnect();
    };
  }, []);

  return (
    <li
      ref={ref}
      data-cena={estado}
      className="group relative flex flex-col overflow-hidden rounded-2xl border dark:border-zinc-800 border-zinc-200 dark:bg-zinc-900/50 bg-white"
    >
      <div aria-hidden className="relative h-[240px] overflow-hidden border-b dark:border-zinc-800 border-zinc-200 dark:bg-[#0c0d0f] bg-zinc-50 sm:h-[270px]">
        <div
          className="absolute inset-0 dark:text-white/[0.06] text-black/[0.07]"
          style={{ backgroundImage: "radial-gradient(currentColor 1px, transparent 1px)", backgroundSize: "18px 18px" }}
        />
        {/* Aqui havia uma luz verde no alto da cena. No iPhone ela piscava (era um filtro de desfoque) e o Matheus
            preferiu tirar: fica só a malha de pontos. */}
        <Cena />
      </div>
      <div className="relative flex-1 p-6 sm:p-7">
        <span aria-hidden className="absolute right-6 top-5 font-incognito text-5xl font-bold leading-none dark:text-zinc-800 text-zinc-200">
          {String(n).padStart(2, "0")}
        </span>
        <p className="mb-2 text-xs uppercase tracking-[0.2em] dark:text-primary-color text-secondary-color">Passo {n}</p>
        <h3 className="mb-2 pr-16 font-incognito text-2xl font-semibold tracking-tight">{title}</h3>
        <p className="leading-relaxed dark:text-zinc-400 text-zinc-600">{text}</p>
      </div>
    </li>
  );
}

export default function Steps() {
  return (
    <ol className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {steps.map((step, i) => (
        <Passo key={step.title} n={i + 1} title={step.title} text={step.text} />
      ))}
    </ol>
  );
}
