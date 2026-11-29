"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BiLogoWhatsapp, BiDownArrowAlt, BiSend } from "react-icons/bi";
import PhoneReal from "./PhoneReal";
import { clients, examples, whatsappNumber } from "@/app/data/local";

/**
 * Convite final. A pessoa escolhe o ramo do negócio; o celular abre uma página de verdade desse ramo
 * (ela rola na tela, com o endereço na barra do navegador), o título acompanha ("…a da sua oficina.")
 * e a mensagem do WhatsApp já sai escrita com o ramo.
 *
 * Um bloco escuro nos dois temas, com um fundo leve e parado (pontos que somem longe do celular e
 * anéis finos em volta dele): quem aparece é o celular.
 * Sozinho, passa pelos ramos devagar (só na tela e sem "reduzir movimento"); o primeiro toque para.
 * Sem JS, aparece o primeiro ramo e o botão leva a mensagem dele.
 */
type Ramo = {
  nome: string;
  /** Página mostrada no celular: o slug de um cliente ou de um exemplo em app/data/local.ts. */
  slug: string;
  /** Dentro da mensagem: "Tenho ___ e quero ver…". Vazio em "Outro ramo". */
  frase: string;
  /** Última linha do título: "A próxima página pode ser a ___". */
  titulo: string;
  /** Cor do alto da página e se ela é clara: saem de scripts/shot_rolagem.py. */
  topo: string;
  claro: boolean;
};

const ramos: Ramo[] = [
  { nome: "Oficina", slug: "trn", frase: "uma oficina", titulo: "da sua oficina.", topo: "#1b1c20", claro: false },
  { nome: "Salão de beleza", slug: "val", frase: "um salão de beleza", titulo: "do seu salão.", topo: "#292219", claro: false },
  { nome: "Odontologia", slug: "luvie", frase: "uma clínica odontológica", titulo: "da sua clínica.", topo: "#f5f2ea", claro: true },
  { nome: "Massoterapia", slug: "marta", frase: "um espaço de massoterapia", titulo: "do seu espaço.", topo: "#f6f1e9", claro: true },
  { nome: "Contabilidade", slug: "eficaz", frase: "um escritório de contabilidade", titulo: "do seu escritório.", topo: "#f3f2ed", claro: true },
  { nome: "Energia solar", slug: "ecosolar", frase: "uma empresa de energia solar", titulo: "da sua empresa.", topo: "#ffffff", claro: true },
  { nome: "Unhas", slug: "aline", frase: "um espaço de unhas", titulo: "do seu espaço.", topo: "#f8e9e5", claro: true },
  { nome: "Pet shop", slug: "mundopet", frase: "um pet shop", titulo: "do seu pet shop.", topo: "#f7efed", claro: true },
  { nome: "Climatização", slug: "tecnofrio", frase: "uma empresa de climatização", titulo: "da sua empresa.", topo: "#ffffff", claro: true },
  { nome: "Advocacia", slug: "maise", frase: "um escritório de advocacia", titulo: "do seu escritório.", topo: "#241d17", claro: false },
  { nome: "Tatuagem", slug: "natalia", frase: "um estúdio de tatuagem", titulo: "do seu estúdio.", topo: "#f1efeb", claro: true },
  { nome: "Vidraçaria", slug: "simao", frase: "uma vidraçaria", titulo: "da sua vidraçaria.", topo: "#f3f7f9", claro: true },
  { nome: "Outro ramo", slug: "fagundes", frase: "", titulo: "do seu negócio.", topo: "#16171c", claro: false },
];
const titulos = Array.from(new Set(ramos.map((r) => r.titulo)));

/** Nome, cidade, endereço e se é cliente: tudo vem dos mesmos dados dos cartões. */
const paginas = ramos.map((r) => {
  const cliente = clients.find((c) => c.slug === r.slug);
  const site = cliente || examples.find((e) => e.slug === r.slug)!;
  return {
    tipo: cliente ? "Cliente" : "Exemplo",
    quem: `${site.name}, ${site.city}`,
    host: new URL(site.url).host.replace(/^www\./, ""),
  };
});

const INICIO = "Oi, Matheus! ";
const mensagem = (r: Ramo) =>
  r.frase ? `${INICIO}Tenho ${r.frase} e quero ver um exemplo da página do meu negócio.` : `${INICIO}Quero ver um exemplo da página do meu negócio.`;

function Legenda({ i }: { i: number }) {
  const p = paginas[i];
  return (
    <>
      <span className="mb-2 block">
        <span
          className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${
            p.tipo === "Cliente" ? "bg-primary-color text-zinc-900" : "bg-white/[0.14] text-zinc-200"
          }`}
        >
          {p.tipo}
        </span>
      </span>
      {p.quem}
    </>
  );
}

export default function ExemploRamo() {
  const [atual, setAtual] = useState(0);
  const [digitado, setDigitado] = useState(mensagem(ramos[0]));
  // só depois que a pessoa escolhe um ramo o leitor de tela passa a anunciar a mensagem (a troca sozinha não fala)
  const [manual, setManual] = useState(false);
  const [naTela, setNaTela] = useState(false);
  // páginas já abertas no celular (e a próxima): as outras nem carregam a imagem
  const [vistos, setVistos] = useState<number[]>([0]);
  const parou = useRef(false);
  const visivel = useRef(false);
  const caixa = useRef<HTMLDivElement>(null);
  const r = ramos[atual];

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visivel.current = e.isIntersecting;
        setNaTela(e.isIntersecting);
      },
      { threshold: 0 }
    );
    io.observe(el);
    // passa pelos ramos sozinho enquanto ninguém mexe, só com o bloco na tela
    let t = 0;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = window.setInterval(() => {
        if (visivel.current && !parou.current && document.visibilityState === "visible") setAtual((i) => (i + 1) % ramos.length);
      }, 6000);
    }
    return () => {
      io.disconnect();
      clearInterval(t);
    };
  }, []);

  useEffect(() => {
    setVistos((v) => {
      const novos = [atual, (atual + 1) % ramos.length].filter((i) => !v.includes(i));
      return novos.length ? [...v, ...novos] : v;
    });
    // a mensagem se escreve de novo a cada ramo (o texto inteiro já está no link desde o início)
    const alvo = mensagem(ramos[atual]);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDigitado(alvo);
      return;
    }
    // pelo tempo, não por tique: a frase termina em 0,8 s mesmo com o relógio do navegador devagar
    const inicio = performance.now();
    let raf = 0;
    const passo = (agora: number) => {
      const u = Math.min(1, (agora - inicio) / 800);
      setDigitado(alvo.slice(0, Math.round(INICIO.length + (alvo.length - INICIO.length) * u)));
      if (u < 1) raf = requestAnimationFrame(passo);
    };
    setDigitado(INICIO);
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [atual]);

  const escolher = (i: number) => {
    parou.current = true;
    setManual(true);
    setAtual(i);
  };
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(mensagem(r))}`;

  return (
    <div ref={caixa} className="relative isolate overflow-hidden rounded-3xl bg-zinc-950 text-white ring-1 ring-white/10">
      {/* uma luz só, atrás do celular, e um fio de brilho na borda de cima */}
      <div
        aria-hidden
        className="absolute left-1/2 top-[24rem] h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-color/[0.14] blur-3xl lg:left-auto lg:right-[3%] lg:top-1/2 lg:h-[36rem] lg:w-[36rem] lg:translate-x-0"
      />
      <div aria-hidden className="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      {/* o fundo leve: uma malha de pontos que aparece em volta do celular e some para o lado do texto */}
      <div aria-hidden className="convite-pontos absolute inset-0" />

      <div className="relative grid grid-cols-1 gap-x-12 gap-y-9 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-y-8 lg:p-14">
        {/* no celular a ordem é: título, celular, ramos e mensagem (quem toca no ramo vê a página trocar) */}
        <div className="order-1 min-w-0 [container-type:inline-size] lg:order-none lg:col-start-1 lg:row-start-1">
          <p className="mb-5 text-xs uppercase tracking-[0.2em] text-primary-color">Sem compromisso</p>
          <h2 className="font-incognito font-bold leading-[1.05] tracking-tight text-[min(10.4cqi,3.4rem)]">
            <span className="block">A próxima página</span>
            <span className="block">pode ser a</span>
            {/* todas as frases, invisíveis, na mesma célula: a linha tem sempre a largura e a altura da maior */}
            <span className="grid text-primary-color">
              {titulos.map((t) => (
                <span key={t} aria-hidden className="invisible col-start-1 row-start-1 whitespace-nowrap">
                  {t}
                </span>
              ))}
              <span key={r.titulo} className="col-start-1 row-start-1 whitespace-nowrap animate-troca motion-reduce:animate-none">
                {r.titulo}
              </span>
            </span>
          </h2>
          <p className="mt-5 max-w-xl leading-relaxed text-zinc-300">
            Toque no seu ramo e veja uma página de verdade. A sua sai com as fotos e as informações do seu negócio, e você
            só decide depois de ver pronta.
          </p>
        </div>

        <div className="order-3 min-w-0 lg:order-none lg:col-start-1 lg:row-start-2">
          <div className="mb-7 flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label="Escolha o seu ramo">
            {ramos.map((x, i) => (
              <button
                key={x.slug}
                type="button"
                onClick={() => escolher(i)}
                aria-pressed={i === atual}
                className={`min-h-[40px] rounded-full border px-3 text-[13px] transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.97] sm:px-3.5 sm:text-sm ${
                  i === atual
                    ? "border-primary-color bg-primary-color text-zinc-900"
                    : "border-white/[0.16] text-zinc-300 hover:border-white/40 hover:text-white"
                }`}
              >
                {/* o botão tem sempre a largura do nome em negrito: escolher um ramo não empurra os vizinhos */}
                <span className="grid">
                  <span aria-hidden className="invisible col-start-1 row-start-1 font-semibold">
                    {x.nome}
                  </span>
                  <span className={`col-start-1 row-start-1 ${i === atual ? "font-semibold" : ""}`}>{x.nome}</span>
                </span>
              </button>
            ))}
          </div>

          {/* a mensagem pronta e o botão que a envia, como a caixa de texto do WhatsApp */}
          <div className="max-w-xl">
            <p className="mb-2 text-xs uppercase tracking-widest text-zinc-400">A mensagem já vai escrita</p>
            <div className="flex flex-col gap-2 rounded-2xl bg-white/[0.05] p-2 ring-1 ring-white/10 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-start gap-2.5 rounded-xl bg-black/40 px-3.5 py-3">
                <BiLogoWhatsapp aria-hidden className="mt-px shrink-0 text-xl text-[#25D366]" />
                <p className="grid min-w-0 text-[15px] leading-snug text-zinc-100">
                  {/* todas as mensagens, invisíveis, na mesma célula: a caixa já nasce do tamanho da maior e nada pula ao trocar */}
                  {ramos.map((x) => (
                    <span key={x.slug} aria-hidden className="invisible col-start-1 row-start-1">
                      {mensagem(x)}
                    </span>
                  ))}
                  <span className="col-start-1 row-start-1">
                    <span className="sr-only" aria-live={manual ? "polite" : "off"}>
                      {mensagem(r)}
                    </span>
                    <span aria-hidden>
                      {digitado}
                      <span className="relative inline-block h-[1em] w-0 align-[-2px]">
                        <span className={`absolute inset-y-0 left-0.5 w-[2px] bg-current ${digitado.length < mensagem(r).length ? "opacity-70" : "opacity-0"}`} />
                      </span>
                    </span>
                  </span>
                </p>
              </div>
              <a
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-x-2 whitespace-nowrap rounded-xl bg-primary-color px-3 font-semibold min-[360px]:px-5 text-zinc-900 transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[0.98] sm:mr-1"
              >
                Pedir meu exemplo
                <BiSend aria-hidden className="text-lg" />
              </a>
            </div>
          </div>

          <a href="#exemplos" className="mt-6 inline-flex items-center gap-x-2 text-sm font-medium text-zinc-300 hover:text-white hover:underline">
            Ver todas as páginas <BiDownArrowAlt aria-hidden />
          </a>
        </div>

        {/* o celular: um aparelho só; o que troca é a página aberta nele */}
        <div className="order-2 min-w-0 self-center lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="relative mx-auto w-[212px] sm:w-[240px] lg:w-[292px]">
            {/* anéis finos em volta do aparelho, como o sinal que sai da página; ficam atrás de tudo e somem com a distância */}
            <div aria-hidden className="convite-aneis pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[330%] max-w-none -translate-x-1/2 -translate-y-1/2">
              <span className="absolute inset-[27.5%] rounded-full border border-primary-color/[0.22]" />
              <span className="absolute inset-[18.5%] rounded-full border border-primary-color/[0.16]" />
              <span className="absolute inset-[9.5%] rounded-full border border-primary-color/[0.11]" />
              <span className="absolute inset-0 rounded-full border border-primary-color/[0.07]" />
            </div>
          <div className="animate-flutua motion-reduce:animate-none [overflow-anchor:none]">
            <PhoneReal host={paginas[atual].host} topo={r.topo} claro={r.claro} className="w-full">
              {ramos.map(
                (x, i) =>
                  vistos.includes(i) && (
                    <div
                      key={x.slug}
                      className={`absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${i === atual ? "opacity-100" : "opacity-0"}`}
                      style={{ backgroundColor: x.topo }}
                    >
                      <Image
                        src={`/projects/locais/${x.slug}-r.jpg`}
                        alt=""
                        width={585}
                        height={3798}
                        sizes="(min-width: 1024px) 270px, 220px"
                        className="block h-auto w-full animate-rolar motion-reduce:animate-none"
                        style={{ animationPlayState: i === atual && naTela ? "running" : "paused" }}
                      />
                    </div>
                  )
              )}
            </PhoneReal>
          </div>
          </div>
          {/* todas as legendas, invisíveis, na mesma célula: a maior define a altura e o bloco não pula ao trocar de ramo */}
          <p className="mx-auto mt-7 grid max-w-[320px] text-center text-sm leading-snug text-zinc-300">
            {ramos.map((x, i) => (
              <span key={x.slug} aria-hidden className="invisible col-start-1 row-start-1">
                <Legenda i={i} />
              </span>
            ))}
            <span className="col-start-1 row-start-1">
              <Legenda i={atual} />
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
