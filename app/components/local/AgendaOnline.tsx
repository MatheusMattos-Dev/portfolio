"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BiCalendar, BiCheck, BiChevronRight, BiLockAlt, BiLogoWhatsapp, BiTime, BiTimer } from "react-icons/bi";
import { Slide } from "@/app/animation/Slide";
import PhoneReal from "./PhoneReal";
import { whatsappNumber } from "@/app/data/local";

/**
 * Agenda online: o cliente marca pelo celular e o agendamento chega no painel do negócio.
 *
 * Os prints são da agenda da TRN Autocar (em teste, ainda fora do site oficial), tirados no servidor de teste
 * local com agendamentos inventados (scratchpad port-agenda/prints_agenda_v3.py): nenhum dado de cliente de verdade.
 * O único WhatsApp que aparece neles é o do Matheus.
 * - Celular: cada passo é uma captura longa da página a 3x, do alto do cartão de agendamento (com os números 1-2-3-4)
 *   até o que importa naquele passo. A tela rola devagar até lá e para num ponto limpo (logo abaixo dos números ou
 *   num vão entre campos, nunca no meio de um texto); a barra de baixo do cartão, que no celular fica presa no pé da
 *   tela, é outra imagem, parada por cima. A janela da tela é a parte da página entre a barra de status e a barra do
 *   navegador (390 x 686).
 * - Painel no computador: 1016 x 720 a 2,5x, antes e depois do agendamento.
 * - Painel no celular do visitante: recorte da lista do dia no layout de celular do painel (420 de largura, 3x).
 *
 * Os passos andam sozinhos só com o bloco na tela e sem "reduzir movimento"; o primeiro toque num passo para.
 * A troca de tela no celular é a de um aplicativo: a nova entra por cima da anterior, nunca duas telas transparentes
 * juntas. No "Pronto", um ponto leva o agendamento do celular até o painel, e o painel escurece, atualiza e acende com
 * o cartão novo em destaque. Com "reduzir movimento", as telas trocam direto e já mostram o fim da rolagem.
 * Sem JS, aparece o primeiro passo, do alto.
 */
type Barra = { img: string; x: number; y: number; w: number; h: number; largura: number; altura: number };
type Tela = { img: string; altura: number; rolagem: number; barra?: Barra };
type Passo = { curto: string; legenda: string; dur: number; tela: Tela };

/** a janela da tela do celular, em px da página: entre a barra de status e a barra do navegador */
const JANELA = { w: 390, h: 686 };

// medidas de prints_agenda_v3.py (px da página, 390 de largura); a barra tem o tamanho do arquivo a 3x
const barra = (n: number, y: number, h: number, altura: number): Barra => ({
  img: `/projects/agenda/passo-${n}-barra.jpg`,
  x: 16,
  y,
  w: 358,
  h,
  largura: 1074,
  altura,
});

const passos: Passo[] = [
  {
    curto: "Serviço",
    legenda: "O cliente escolhe o serviço e já vê quanto tempo ele leva.",
    dur: 4000,
    tela: { img: "/projects/agenda/passo-1.jpg", altura: 792, rolagem: 106, barra: barra(1, 584.81, 101.19, 306) },
  },
  {
    curto: "Horário",
    legenda: "Só aparecem os horários livres. Dia sem vaga para aquele serviço vem riscado.",
    dur: 5000,
    tela: { img: "/projects/agenda/passo-2.jpg", altura: 988, rolagem: 302, barra: barra(2, 609, 77, 231) },
  },
  {
    curto: "Dados",
    legenda: "Nome, WhatsApp, carro e placa. Se a placa vier errada, a página avisa na hora.",
    dur: 4800,
    tela: { img: "/projects/agenda/passo-3.jpg", altura: 908, rolagem: 222, barra: barra(3, 609, 77, 231) },
  },
  {
    curto: "Pronto",
    legenda: "Ele recebe um código e manda a mensagem pronta no WhatsApp. No painel da oficina, o agendamento chega na hora, marcado como novo.",
    dur: 7600,
    tela: { img: "/projects/agenda/passo-4.jpg", altura: 792, rolagem: 106 },
  },
];
const PRONTO = passos.length - 1;

/** a rolagem dentro da tela começa 0,9 s depois da troca e dura conforme a distância */
const rolarMs = (t: Tela) => Math.round(500 + t.rolagem * 3);
/** no "Pronto" (ms desde a troca): o ponto sai do celular quando a tela para de rolar; o painel atualiza quando ele chega */
const PONTO = 1750;
const CHEGA = 2550;
const DESTAQUE = CHEGA + 650;

type Papel = "parado" | "entra" | "sai" | "volta-entra" | "volta-sai" | "fora";
const CLASSE_TELA: Record<Papel, string> = {
  parado: "z-20",
  entra: "z-20 agenda-entra",
  sai: "z-10 agenda-sai",
  "volta-entra": "z-10 agenda-volta-entra",
  "volta-sai": "z-20 agenda-volta-sai",
  fora: "invisible",
};

/** As duas vistas do painel: o print inteiro (computador) e o recorte da lista do dia (celular). */
type Vista = {
  antes: string;
  depois: string;
  largura: number;
  altura: number;
  /** o cartão do agendamento feito no celular, em % do print */
  novo: { x: number; y: number; w: number; h: number };
  /** canto do cartão (16 px do painel) em % da largura do print */
  canto: number;
  sizes: string;
  /** o quanto o painel fica apagado nos passos 1 a 3 (no celular os dois não aparecem juntos: só um toque) */
  base: number;
};

const PAINEL_PC: Vista = {
  antes: "/projects/agenda/painel-antes.jpg",
  depois: "/projects/agenda/painel-depois.jpg",
  largura: 1016,
  altura: 720,
  novo: { x: 41.54, y: 41.63, w: 54.13, h: 46.46 },
  canto: 1.57,
  sizes: "(min-width: 1280px) 780px, 64vw",
  base: 0.45,
};

const PAINEL_CEL: Vista = {
  antes: "/projects/agenda/painel-m-antes.jpg",
  depois: "/projects/agenda/painel-m-depois.jpg",
  largura: 420,
  altura: 537.25,
  novo: { x: 3.81, y: 11.31, w: 92.38, h: 66.36 },
  canto: 3.81,
  sizes: "(min-width: 640px) 560px, 92vw",
  base: 0.2,
};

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

/**
 * Um print do painel. Nos passos 1 a 3, o de antes, apagado. Quando o "Pronto" abre (`trocou`), o painel escurece,
 * troca para o print de depois por baixo do escuro e acende; o cartão novo ganha o destaque. Ao fechar, o mesmo ao contrário.
 */
function PrintPainel({
  v,
  pronto,
  trocou,
  parado,
  className,
}: {
  v: Vista;
  pronto: boolean;
  trocou: boolean;
  parado: boolean;
  className: string;
}) {
  const anima = trocou && !parado;
  const vars = { "--base": v.base, "--chega": `${CHEGA}ms` } as CSSProperties;
  return (
    <div className={`relative overflow-hidden [container-type:inline-size] ${className}`} style={{ aspectRatio: `${v.largura} / ${v.altura}` }}>
      <Image src={v.antes} alt="" fill sizes={v.sizes} quality={90} className="object-cover object-top" />
      <Image
        src={v.depois}
        alt="Painel da oficina: o calendário de janeiro com o número de carros de cada dia e, ao lado, os agendamentos de segunda-feira. O diagnóstico marcado pelo celular está em primeiro, com a etiqueta Novo."
        fill
        sizes={v.sizes}
        quality={90}
        className={`object-cover object-top ${anima ? (pronto ? "agenda-troca-entra" : "agenda-troca-sai") : ""}`}
        style={{ ...vars, opacity: pronto ? 1 : 0 }}
      />
      {/* a lista continua para baixo: o pé da janela esmaece em vez de cortar seco */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[9%] bg-gradient-to-t from-[#141518] to-transparent" />
      <div
        aria-hidden
        className={`absolute inset-0 bg-zinc-950 ${anima ? (pronto ? "agenda-painel-chega" : "agenda-painel-volta") : ""}`}
        style={{ ...vars, opacity: pronto ? 0 : v.base }}
      />
      {/* o agendamento que acabou de chegar: o resto do painel escurece em volta do cartão */}
      <div
        aria-hidden
        className={`absolute shadow-[0_0_0_100vmax_rgba(9,9,11,0.45)] ring-2 ring-primary-color transition-opacity ${
          pronto ? "opacity-100 duration-500" : "opacity-0 duration-200"
        }`}
        style={{
          left: `${v.novo.x}%`,
          top: `${v.novo.y}%`,
          width: `${v.novo.w}%`,
          height: `${v.novo.h}%`,
          borderRadius: `${v.canto}cqw`,
          transitionDelay: pronto && anima ? `${DESTAQUE}ms` : "0ms",
        }}
      >
        {pronto && (
          <span
            className="absolute -top-3 right-[4%] inline-flex items-center gap-1 rounded-full bg-primary-color px-2.5 py-1 text-xs font-semibold text-zinc-900 shadow-lg animate-c-pop motion-reduce:animate-none"
            style={{ animationDelay: anima ? `${DESTAQUE + 250}ms` : "0ms" }}
          >
            <BiCheck className="text-base" />
            Chegou agora
          </span>
        )}
      </div>
    </div>
  );
}

export default function AgendaOnline() {
  // o passo aberto, o de onde veio (a tela que sai) e o sentido (voltar a um passo anterior desliza ao contrário)
  const [nav, setNav] = useState<{ atual: number; de: number | null; dir: 1 | -1 }>({ atual: 0, de: null, dir: 1 });
  // só depois que a pessoa escolhe um passo o leitor de tela anuncia a troca (a troca sozinha não fala)
  const [manual, setManual] = useState(false);
  const [naTela, setNaTela] = useState(false);
  // a primeira vez que o bloco aparece: a tela do celular começa a rolar (antes disso, fica no alto)
  const [comecou, setComecou] = useState(false);
  const [semMovimento, setSemMovimento] = useState(false);
  // telas já abertas no celular (e a próxima): as outras nem carregam a imagem
  const [vistos, setVistos] = useState<number[]>([0, 1]);
  // cada volta do bloco à tela recomeça o passo aberto (o tempo e a barra)
  const [voltas, setVoltas] = useState(0);
  const palco = useRef<HTMLDivElement>(null);
  const estavaNaTela = useRef(false);
  const atual = nav.atual;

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
          if (e.isIntersecting) setComecou(true);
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
      if (document.visibilityState === "visible") setNav((n) => ({ atual: (n.atual + 1) % passos.length, de: n.atual, dir: 1 }));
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
    setComecou(true);
    setNav((n) => (n.atual === i ? n : { atual: i, de: n.atual, dir: i > n.atual ? 1 : -1 }));
  };
  const pronto = atual === PRONTO;
  // o "Pronto" acabou de abrir ou de fechar: o painel atualiza e o ponto viaja
  const trocou = nav.de !== null && (nav.atual === PRONTO) !== (nav.de === PRONTO);
  const ponto = pronto && trocou && !semMovimento;

  const papel = (i: number): Papel => {
    if (semMovimento || nav.de === null) return i === atual ? "parado" : "fora";
    if (i === atual) return nav.dir > 0 ? "entra" : "volta-entra";
    if (i === nav.de) return nav.dir > 0 ? "sai" : "volta-sai";
    return "fora";
  };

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
          <div
            ref={palco}
            className="relative isolate overflow-hidden rounded-3xl bg-zinc-950 px-4 pb-7 pt-6 text-white ring-1 ring-white/10 sm:px-8 sm:pt-8 lg:px-12 lg:pb-12 lg:pt-11"
          >
            {/* uma luz só, atrás do celular (degradê, não filtro de desfoque: o filtro pisca no iPhone), e um fio de brilho na borda de cima */}
            <div
              aria-hidden
              className="brilho-convite absolute left-1/2 top-[26rem] -z-10 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 lg:left-[14%] lg:top-[64%] lg:h-[52rem] lg:w-[52rem]"
            />
            <div aria-hidden className="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

            {/* os passos: uma barra por passo, que enche enquanto ele está aberto */}
            <div role="group" aria-label="Passos do agendamento" className="grid grid-cols-4 gap-2 sm:gap-4">
              {passos.map((p, i) => {
                const ativo = i === atual;
                const feito = i < atual;
                return (
                  <button
                    key={p.curto}
                    type="button"
                    onClick={() => escolher(i)}
                    aria-pressed={ativo}
                    className="group/p flex min-h-[48px] flex-col gap-2.5 rounded-md pb-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-color"
                  >
                    <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/[0.12]">
                      {(feito || (ativo && !auto)) && (
                        <span className={`absolute inset-0 rounded-full ${ativo ? "bg-primary-color" : "bg-white/40"}`} />
                      )}
                      {ativo && auto && (
                        <span
                          key={`${atual}-${voltas}`}
                          aria-hidden
                          className="agenda-progresso absolute inset-0 rounded-full bg-primary-color"
                          style={{ animationDuration: `${p.dur}ms` }}
                        />
                      )}
                    </span>
                    <span className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
                      <span className={`font-mono text-[11px] tracking-wider ${ativo ? "text-primary-color" : "text-zinc-500"}`}>
                        0{i + 1}
                      </span>
                      {/* o nome tem sempre a largura do negrito: abrir um passo não empurra o texto */}
                      <span className="grid text-[13px] sm:text-[15px]">
                        <span aria-hidden className="invisible col-start-1 row-start-1 font-semibold">
                          {p.curto}
                        </span>
                        <span
                          className={`col-start-1 row-start-1 transition-colors duration-200 ${
                            ativo ? "font-semibold text-white" : "text-zinc-400 group-hover/p:text-zinc-200"
                          }`}
                        >
                          {p.curto}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {/* a explicação do passo aberto (todas, invisíveis, na mesma célula: a altura não pula) */}
            <p aria-hidden className="mt-5 grid max-w-3xl text-[15px] leading-relaxed text-zinc-200 sm:text-lg">
              {passos.map((p) => (
                <span key={p.curto} className="invisible col-start-1 row-start-1">
                  {p.legenda}
                </span>
              ))}
              <span key={atual} className="agenda-legenda col-start-1 row-start-1">
                {passos[atual].legenda}
              </span>
            </p>
            <p className="sr-only" aria-live={manual ? "polite" : "off"}>
              {`Passo ${atual + 1} de ${passos.length}, ${passos[atual].curto}: ${passos[atual].legenda}`}
            </p>

            {/* o celular do cliente e o painel da oficina: um embaixo do outro no celular; no computador, lado a lado, no mesmo chão */}
            <div className="mt-8 flex flex-col items-center lg:mt-12 lg:flex-row lg:items-end">
              <figure className="relative z-10 flex shrink-0 flex-col items-center lg:w-[26%]">
                <PhoneReal host="trnautocar.com.br" topo="#131417" claro={false} className="w-[min(252px,70vw)] lg:w-full">
                  {passos.map((p, i) => {
                    if (!vistos.includes(i)) return null;
                    const pp = papel(i);
                    const t = p.tela;
                    const rolar = semMovimento ? "agenda-rolar-fim" : pp !== "fora" && comecou ? "agenda-rolar" : "";
                    return (
                      // altura da janela pelo padding (686/390 da largura): com aspect-ratio, o Safari estica a caixa até a altura do print longo
                      <div
                        key={t.img}
                        className={`absolute inset-x-0 top-0 h-0 overflow-hidden bg-[#131417] pb-[175.897%] motion-reduce:animate-none ${CLASSE_TELA[pp]}`}
                      >
                        <div
                          className={rolar}
                          style={
                            {
                              "--rolar": `-${((t.rolagem / t.altura) * 100).toFixed(3)}%`,
                              "--rolar-dur": `${rolarMs(t)}ms`,
                            } as CSSProperties
                          }
                        >
                          <Image
                            src={t.img}
                            alt=""
                            width={1170}
                            height={t.altura * 3}
                            sizes="(min-width: 1024px) 270px, 232px"
                            quality={90}
                            className="block h-auto w-full"
                          />
                        </div>
                        {/* a barra de baixo do cartão: presa no pé da tela enquanto a página rola */}
                        {t.barra && (
                          <Image
                            src={t.barra.img}
                            alt=""
                            width={t.barra.largura}
                            height={t.barra.altura}
                            sizes="(min-width: 1024px) 250px, 215px"
                            quality={90}
                            className="absolute h-auto"
                            style={{
                              left: `${(t.barra.x / JANELA.w) * 100}%`,
                              top: `${(t.barra.y / JANELA.h) * 100}%`,
                              width: `${(t.barra.w / JANELA.w) * 100}%`,
                            }}
                          />
                        )}
                        {/* a tela que fica para trás escurece */}
                        {pp === "sai" && <span aria-hidden className="agenda-sombra-sai absolute inset-0 bg-black" />}
                        {pp === "volta-entra" && <span aria-hidden className="agenda-sombra-volta absolute inset-0 bg-black" />}
                      </div>
                    );
                  })}
                </PhoneReal>
                <figcaption className="mt-7 text-sm text-zinc-400">Na página, pelo celular</figcaption>
              </figure>

              {/* o caminho do agendamento até o painel: para o lado no computador, para baixo no celular */}
              <div aria-hidden className="relative hidden shrink-0 self-stretch [container-type:inline-size] lg:block lg:w-[8%]">
                <span className="absolute inset-x-[14%] top-[56%] border-t-2 border-dashed border-white/20" />
                <BiChevronRight className="absolute right-[2%] top-[56%] -translate-y-[45%] text-lg text-white/30" />
                {ponto && (
                  <span
                    className="agenda-ponto absolute left-[14%] top-[56%] -ml-1.5 -mt-[5px] h-3 w-3 rounded-full bg-primary-color shadow-[0_0_0_4px_rgba(51,224,146,0.18)] [--dx:70cqw]"
                    style={{ "--ponto-delay": `${PONTO}ms` } as CSSProperties}
                  />
                )}
              </div>
              <div aria-hidden className="relative my-5 h-10 w-px shrink-0 lg:hidden">
                <span className="absolute inset-0 border-l-2 border-dashed border-white/20" />
                {ponto && (
                  <span
                    className="agenda-ponto absolute -left-[5px] -top-[5px] h-3 w-3 rounded-full bg-primary-color shadow-[0_0_0_4px_rgba(51,224,146,0.18)] [--dy:2.5rem]"
                    style={{ "--ponto-delay": `${PONTO}ms` } as CSSProperties}
                  />
                )}
              </div>

              <figure className="w-full min-w-0 max-w-[560px] lg:max-w-none lg:flex-1">
                <div className="overflow-hidden rounded-xl bg-[#141518] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85)] ring-1 ring-white/10">
                  <div aria-hidden className="flex h-7 items-center gap-1.5 border-b border-white/[0.06] bg-[#1c1d21] px-3 sm:h-9 sm:px-4">
                    <span className="h-2 w-2 rounded-full bg-[#ff5f57] sm:h-2.5 sm:w-2.5" />
                    <span className="h-2 w-2 rounded-full bg-[#febc2e] sm:h-2.5 sm:w-2.5" />
                    <span className="h-2 w-2 rounded-full bg-[#28c840] sm:h-2.5 sm:w-2.5" />
                    <span className="mx-auto flex items-center gap-1 rounded-md bg-white/[0.06] px-3 py-0.5 text-[11px] text-zinc-400 sm:px-4 sm:py-1 sm:text-xs">
                      <BiLockAlt className="opacity-70" />
                      trnautocar.com.br
                    </span>
                    {/* contrapeso das três bolinhas: o endereço fica no meio */}
                    <span className="w-8 sm:w-10" />
                  </div>
                  <PrintPainel v={PAINEL_PC} pronto={pronto} trocou={trocou} parado={semMovimento} className="hidden lg:block" />
                  <PrintPainel v={PAINEL_CEL} pronto={pronto} trocou={trocou} parado={semMovimento} className="lg:hidden" />
                </div>
                <figcaption className="mt-4 text-center text-sm text-zinc-400 lg:mt-7">No painel da oficina, protegido por senha</figcaption>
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
