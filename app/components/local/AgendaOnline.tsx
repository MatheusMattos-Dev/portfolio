"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BiCalendar, BiCheck, BiLockAlt, BiLogoWhatsapp, BiTime, BiTimer } from "react-icons/bi";
import { Slide } from "@/app/animation/Slide";
import PhoneReal from "./PhoneReal";
import { whatsappNumber } from "@/app/data/local";

/**
 * Agenda online: o cliente marca pelo celular e o agendamento cai no painel do negócio.
 *
 * Os prints são da agenda da TRN Autocar (em teste, ainda fora do site oficial), tirados no servidor de teste
 * local com agendamentos inventados (scratchpad port-agenda/prints_agenda.py): nenhum dado de cliente de verdade.
 * O único WhatsApp que aparece neles é o do Matheus.
 *
 * Os passos andam sozinhos só com o bloco na tela e sem "reduzir movimento"; o primeiro toque num passo para.
 * No passo "Pronto", um ponto leva o agendamento do celular ao painel e o cartão novo ganha destaque.
 * Sem JS, aparece o primeiro passo.
 */
type Passo = { curto: string; legenda: string; img: string; dur: number };

const passos: Passo[] = [
  {
    curto: "Serviço",
    legenda: "O cliente escolhe o serviço e já vê quanto tempo ele leva.",
    img: "/projects/agenda/passo-1.jpg",
    dur: 3800,
  },
  {
    curto: "Horário",
    legenda: "Só aparecem os horários livres. Dia sem vaga para aquele serviço vem riscado.",
    img: "/projects/agenda/passo-2.jpg",
    dur: 3800,
  },
  {
    curto: "Dados",
    legenda: "Nome, WhatsApp, carro e placa. Se a placa vier errada, a página avisa na hora.",
    img: "/projects/agenda/passo-3.jpg",
    dur: 3800,
  },
  {
    curto: "Pronto",
    legenda: "Ele recebe um código e manda a mensagem pronta no WhatsApp. No painel, o agendamento já aparece como novo.",
    img: "/projects/agenda/passo-4.jpg",
    dur: 6000,
  },
];
const PRONTO = passos.length - 1;

/** Onde está, no print do painel, o cartão do agendamento feito no celular (em % do print; medido por prints_agenda.py). */
const NOVO = { x: 42.83, y: 38.43, w: 45.83, h: 42.88 };

const recursos = [
  {
    icone: BiTime,
    titulo: "Só horário livre",
    texto: "Cada serviço ocupa o tempo dele. A agenda desconta o almoço e os dias fechados e nunca marca um carro em cima de outro.",
  },
  {
    icone: BiCalendar,
    titulo: "Painel com calendário",
    texto: "O dono vê o mês inteiro, conclui, cancela, bloqueia dias e lança quem ligou pedindo horário.",
  },
  {
    icone: BiTimer,
    titulo: "Tempo ajustável",
    texto: "O dono muda o tempo de cada serviço. Se um carro precisar de mais, estende só aquele, até o dia seguinte.",
  },
  {
    icone: BiLockAlt,
    titulo: "Dados protegidos",
    texto: "Nome, WhatsApp e placa ficam no painel, que tem senha. A página mostra só os horários.",
  },
];

const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
  "Oi, Matheus! Vi a agenda online no teu portfólio e quero uma pro meu negócio."
)}`;

export default function AgendaOnline() {
  const [atual, setAtual] = useState(0);
  // só depois que a pessoa escolhe um passo o leitor de tela anuncia a troca (a troca sozinha não fala)
  const [manual, setManual] = useState(false);
  const [naTela, setNaTela] = useState(false);
  const [semMovimento, setSemMovimento] = useState(false);
  // telas já abertas no celular (e a próxima): as outras nem carregam a imagem
  const [vistos, setVistos] = useState<number[]>([0, 1]);
  // cada volta do bloco à tela recomeça o passo aberto (o tempo e a barra)
  const [voltas, setVoltas] = useState(0);
  const palco = useRef<HTMLDivElement>(null);
  const estavaNaTela = useRef(false);

  useEffect(() => {
    // lido aqui, depois da hidratação: lido durante a renderização, o HTML do servidor e o do navegador divergiriam
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ver = () => setSemMovimento(mq.matches);
    ver();
    mq.addEventListener("change", ver);
    let io: IntersectionObserver | undefined;
    if (palco.current) {
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting && !estavaNaTela.current) setVoltas((v) => v + 1);
          estavaNaTela.current = e.isIntersecting;
          setNaTela(e.isIntersecting);
        },
        { threshold: 0.3 }
      );
      io.observe(palco.current);
    }
    return () => {
      mq.removeEventListener("change", ver);
      io?.disconnect();
    };
  }, []);

  const auto = naTela && !manual && !semMovimento;

  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => {
      // com a aba escondida não avança: recomeça o passo quando ela voltar
      if (document.visibilityState === "visible") setAtual((i) => (i + 1) % passos.length);
      else setVoltas((v) => v + 1);
    }, passos[atual].dur);
    return () => clearTimeout(t);
  }, [auto, atual, voltas]);

  useEffect(() => {
    setVistos((v) => {
      const novos = [atual, (atual + 1) % passos.length].filter((i) => !v.includes(i));
      return novos.length ? [...v, ...novos] : v;
    });
  }, [atual]);

  const escolher = (i: number) => {
    setManual(true);
    setAtual(i);
  };
  const pronto = atual === PRONTO;

  return (
    <section id="agenda-online" aria-labelledby="agenda-titulo" className="mt-32 grid scroll-mt-24 grid-cols-1 gap-x-14 lg:grid-cols-2">
      <div className="lg:col-start-1 lg:row-start-1">
        <Slide>
          <div className="max-w-xl">
            <p className="mb-3 flex items-center gap-x-2.5 text-xs uppercase tracking-[0.2em] dark:text-primary-color text-secondary-color">
              Agenda online
              <span className="rounded bg-primary-color px-1.5 py-0.5 text-[10px] font-semibold tracking-widest text-zinc-900">Novo</span>
            </p>
            <h2 id="agenda-titulo" className="mb-4 font-incognito text-4xl font-bold tracking-tight">
              O cliente marca o horário sozinho, direto na página.
            </h2>
            <p className="leading-relaxed dark:text-zinc-400 text-zinc-600">
              Ele escolhe o serviço, vê só os horários livres e confirma. Na mesma hora, o agendamento aparece num painel com
              calendário, protegido por senha.
            </p>
            <p className="mt-4 text-sm text-zinc-500">
              Em teste com a TRN Autocar, de Alegrete. Os nomes e as placas nas telas são de exemplo.
            </p>
          </div>
        </Slide>
      </div>

      <div className="mt-10 lg:col-span-2 lg:row-start-2">
        <Slide>
          <div ref={palco} className="relative isolate overflow-hidden rounded-3xl bg-zinc-950 p-4 text-white ring-1 ring-white/10 sm:p-8 lg:p-10">
            {/* uma luz só, atrás do celular (degradê, não filtro de desfoque: o filtro pisca no iPhone), e um fio de brilho na borda de cima */}
            <div
              aria-hidden
              className="brilho-convite absolute left-1/2 top-[30rem] -z-10 h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 lg:left-[11rem] lg:top-[60%] lg:h-[46rem] lg:w-[46rem]"
            />
            <div aria-hidden className="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

            <div role="group" aria-label="Passos do agendamento" className="grid grid-cols-4 gap-1.5 sm:gap-3">
              {passos.map((p, i) => (
                <button
                  key={p.curto}
                  type="button"
                  onClick={() => escolher(i)}
                  aria-pressed={i === atual}
                  className={`relative flex min-h-[44px] flex-col items-center justify-start overflow-hidden rounded-xl px-1 py-2.5 text-center ring-1 transition-[background-color,box-shadow] duration-200 sm:items-start sm:px-4 sm:py-3 sm:text-left ${
                    i === atual ? "bg-white/[0.08] ring-white/25" : "bg-white/[0.02] ring-white/10 hover:ring-white/25"
                  }`}
                >
                  <span className="flex flex-col items-center gap-1 sm:flex-row sm:gap-2.5">
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold sm:h-6 sm:w-6 sm:text-xs ${
                        i === atual ? "bg-primary-color text-zinc-900" : "bg-white/10 text-zinc-300"
                      }`}
                    >
                      {i + 1}
                    </span>
                    {/* o nome tem sempre a largura do negrito: abrir um passo não empurra o texto */}
                    <span className="grid text-[13px] sm:text-sm">
                      <span aria-hidden className="invisible col-start-1 row-start-1 font-semibold">
                        {p.curto}
                      </span>
                      <span className={`col-start-1 row-start-1 ${i === atual ? "font-semibold text-white" : "text-zinc-300"}`}>{p.curto}</span>
                    </span>
                  </span>
                  <span className="mt-2 hidden text-[13px] leading-snug text-zinc-400 lg:block">{p.legenda}</span>
                  {auto && i === atual && (
                    <span
                      key={`${atual}-${voltas}`}
                      aria-hidden
                      className="agenda-progresso absolute inset-x-0 bottom-0 h-0.5 bg-primary-color"
                      style={{ animationDuration: `${p.dur}ms` }}
                    />
                  )}
                </button>
              ))}
            </div>
            {/* no celular, a explicação do passo aberto fica embaixo dos botões (todas, invisíveis, na mesma célula: a altura não pula) */}
            <p aria-hidden className="mt-3 grid text-sm leading-snug text-zinc-300 lg:hidden">
              {passos.map((p) => (
                <span key={p.curto} className="invisible col-start-1 row-start-1">
                  {p.legenda}
                </span>
              ))}
              <span className="col-start-1 row-start-1">{passos[atual].legenda}</span>
            </p>
            <p className="sr-only" aria-live={manual ? "polite" : "off"}>
              {`Passo ${atual + 1} de ${passos.length}, ${passos[atual].curto}: ${passos[atual].legenda}`}
            </p>

            <div className="mt-8 flex flex-col items-center lg:mt-10 lg:flex-row">
              <figure className="flex shrink-0 flex-col items-center">
                <PhoneReal host="trnautocar.com.br" topo="#131417" claro={false} className="w-[228px] sm:w-[256px] lg:w-[262px]">
                  {passos.map(
                    (p, i) =>
                      vistos.includes(i) && (
                        <Image
                          key={p.img}
                          src={p.img}
                          alt=""
                          width={780}
                          height={1372}
                          sizes="(min-width: 640px) 240px, 210px"
                          className={`absolute inset-x-0 top-0 h-auto w-full transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
                            i === atual ? "opacity-100" : "translate-y-[1.5%] opacity-0"
                          }`}
                        />
                      )
                  )}
                </PhoneReal>
                <figcaption className="mt-7 text-sm text-zinc-400">Na página, pelo celular</figcaption>
              </figure>

              {/* o caminho do agendamento: para baixo no celular, para o lado no computador */}
              <div
                aria-hidden
                className="relative my-5 h-10 w-px shrink-0 [--dx:0px] [--dy:2.5rem] lg:mx-5 lg:my-0 lg:h-px lg:-translate-y-5 lg:w-12 lg:[--dx:3rem] lg:[--dy:0px]"
              >
                <span className="absolute inset-0 border-l-2 border-dashed border-white/20 lg:border-l-0 lg:border-t-2" />
                {pronto && !semMovimento && (
                  <span
                    key={`ponto-${voltas}`}
                    className="agenda-ponto absolute -left-[5px] -top-[5px] h-3 w-3 rounded-full bg-primary-color shadow-[0_0_0_4px_rgba(51,224,146,0.18)]"
                  />
                )}
              </div>

              <figure className="w-full min-w-0 lg:flex-1">
                <div className="overflow-hidden rounded-xl bg-[#141518] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
                  <div aria-hidden className="flex h-7 items-center gap-1.5 border-b border-white/[0.06] bg-[#1c1d21] px-3 sm:h-9 sm:px-4">
                    <span className="h-2 w-2 rounded-full bg-[#ff5f57] sm:h-2.5 sm:w-2.5" />
                    <span className="h-2 w-2 rounded-full bg-[#febc2e] sm:h-2.5 sm:w-2.5" />
                    <span className="h-2 w-2 rounded-full bg-[#28c840] sm:h-2.5 sm:w-2.5" />
                    <span className="mx-auto flex items-center gap-1 rounded-md bg-white/[0.06] px-3 py-0.5 text-[10px] text-zinc-400 sm:px-4 sm:py-1 sm:text-xs">
                      <BiLockAlt className="opacity-70" />
                      trnautocar.com.br
                    </span>
                    {/* contrapeso das três bolinhas: o endereço fica no meio */}
                    <span className="w-8 sm:w-10" />
                  </div>
                  <div className="relative aspect-[2400/1560] overflow-hidden [container-type:inline-size]">
                    <Image
                      src="/projects/agenda/painel.jpg"
                      alt="Painel da oficina: o calendário de janeiro com o número de carros de cada dia e, ao lado, os agendamentos de segunda-feira. O diagnóstico marcado pelo celular está em primeiro, com a etiqueta Novo."
                      fill
                      sizes="(min-width: 1280px) 800px, (min-width: 1024px) 62vw, 100vw"
                      quality={90}
                      className="object-cover object-top"
                    />
                    {/* o destaque do agendamento que acabou de chegar: o resto do painel escurece em volta do cartão */}
                    <div
                      aria-hidden
                      className={`absolute rounded-[1.1cqw] shadow-[0_0_0_100vmax_rgba(9,9,11,0.5)] ring-2 ring-primary-color transition-opacity duration-500 motion-reduce:transition-none ${
                        pronto ? "opacity-100 delay-500 motion-reduce:delay-0" : "opacity-0"
                      }`}
                      style={{ left: `${NOVO.x}%`, top: `${NOVO.y}%`, width: `${NOVO.w}%`, height: `${NOVO.h}%` }}
                    >
                      {pronto && (
                        <span className="absolute -top-3 right-[3cqw] hidden items-center gap-1 rounded-full bg-primary-color px-2.5 py-1 text-xs font-semibold text-zinc-900 shadow-lg animate-c-pop [animation-delay:800ms] motion-reduce:animate-none sm:inline-flex">
                          <BiCheck className="text-base" />
                          Chegou agora
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <figcaption className="mt-4 text-center text-sm text-zinc-400 lg:text-left">No painel da oficina, protegido por senha</figcaption>
              </figure>
            </div>
          </div>
        </Slide>
      </div>

      <ul className="mt-12 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:self-start lg:pt-9">
        {recursos.map((r) => (
          <li key={r.titulo} className="flex gap-x-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg dark:bg-primary-color/10 bg-secondary-color/10 dark:text-primary-color text-secondary-color">
              <r.icone className="text-xl" aria-hidden />
            </span>
            <div>
              <h3 className="mb-1 font-semibold">{r.titulo}</h3>
              <p className="text-sm leading-relaxed dark:text-zinc-400 text-zinc-600">{r.texto}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 lg:col-span-2 lg:row-start-3">
        <a
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex min-h-[48px] items-center gap-x-2 rounded-md bg-primary-color px-5 py-3 font-medium text-zinc-900 transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[0.98]"
        >
          <BiLogoWhatsapp className="text-xl" aria-hidden />
          Quero uma agenda assim
        </a>
        <p className="text-sm dark:text-zinc-400 text-zinc-600">Serve para quem trabalha com hora marcada: oficina, salão, clínica, estúdio.</p>
      </div>
    </section>
  );
}
