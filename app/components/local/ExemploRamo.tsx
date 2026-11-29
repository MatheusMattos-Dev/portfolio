"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BiLogoWhatsapp, BiDownArrowAlt, BiCheckDouble } from "react-icons/bi";
import PhoneFrame from "./PhoneFrame";
import { whatsappNumber } from "@/app/data/local";

/**
 * Convite final. Um bloco escuro (nos dois temas) com uma parede de páginas de verdade andando
 * ao fundo, o título grande que troca com o ramo ("…a da sua oficina."), o celular com uma página
 * desse ramo e a mensagem do WhatsApp já escrita com ele.
 *
 * Sozinho, passa pelos ramos devagar (só na tela e sem "reduzir movimento"); o primeiro toque para.
 * A parede só é montada quando o bloco chega perto da tela e para de andar fora dela.
 * Sem JS, aparece o primeiro ramo e o botão leva a mensagem dele.
 */
type Ramo = {
  nome: string;
  slug: string;
  quem: string;
  tipo: "Cliente" | "Exemplo";
  /** Dentro da mensagem: "Tenho ___ e quero ver…". */
  frase: string;
  /** Última linha do título: "A próxima página pode ser a ___". */
  titulo: string;
};

const ramos: Ramo[] = [
  { nome: "Oficina", slug: "trn", quem: "TRN Autocar, Alegrete", tipo: "Cliente", frase: "uma oficina", titulo: "da sua oficina." },
  { nome: "Salão de beleza", slug: "val", quem: "Val Mega Hair, São Borja", tipo: "Cliente", frase: "um salão de beleza", titulo: "do seu salão." },
  { nome: "Odontologia", slug: "luvie", quem: "Luvie Odontologia, Caçapava do Sul", tipo: "Cliente", frase: "uma clínica odontológica", titulo: "da sua clínica." },
  { nome: "Massoterapia", slug: "marta", quem: "Marta Massoterapia, Santa Maria", tipo: "Cliente", frase: "um espaço de massoterapia", titulo: "do seu espaço." },
  { nome: "Contabilidade", slug: "eficaz", quem: "Eficaz Contabilidade, São Borja", tipo: "Cliente", frase: "um escritório de contabilidade", titulo: "do seu escritório." },
  { nome: "Energia solar", slug: "ecosolar", quem: "Eco Engenharia Solar, São Luiz Gonzaga", tipo: "Cliente", frase: "uma empresa de energia solar", titulo: "da sua empresa." },
  { nome: "Unhas", slug: "aline", quem: "Aline Nail Designer, São Borja", tipo: "Exemplo", frase: "um espaço de unhas", titulo: "do seu espaço." },
  { nome: "Pet shop", slug: "mundopet", quem: "Mundo Pet, Alegrete", tipo: "Exemplo", frase: "um pet shop", titulo: "do seu pet shop." },
  { nome: "Climatização", slug: "tecnofrio", quem: "Tecnofrio, Santa Maria", tipo: "Exemplo", frase: "uma empresa de climatização", titulo: "da sua empresa." },
  { nome: "Advocacia", slug: "maise", quem: "Maíse Rodrigues Coelho, Alegrete", tipo: "Exemplo", frase: "um escritório de advocacia", titulo: "do seu escritório." },
  { nome: "Tatuagem", slug: "natalia", quem: "Natália Righi, Santa Maria", tipo: "Exemplo", frase: "um estúdio de tatuagem", titulo: "do seu estúdio." },
  { nome: "Vidraçaria", slug: "simao", quem: "Simão Vidros, São Borja", tipo: "Exemplo", frase: "uma vidraçaria", titulo: "da sua vidraçaria." },
];
const titulos = Array.from(new Set(ramos.map((r) => r.titulo)));

/** As páginas da parede: clientes e exemplos que estão no ar (os mesmos prints dos cartões). */
const PAREDE = [
  "trn", "luvie", "aline", "eficaz", "natalia", "val", "mundopet", "marta", "simao", "ecosolar", "maise",
  "fagundes", "tecnofrio", "thais", "optica", "encruza", "koltermann", "danubia", "flores", "mccardoso", "simone", "cesar",
];
const COLUNAS = 5;
const colunas = Array.from({ length: COLUNAS }, (_, c) => PAREDE.filter((_, i) => i % COLUNAS === c));

const mensagem = (r: Ramo) => `Oi, Matheus! Tenho ${r.frase} e quero ver um exemplo da página do meu negócio.`;

function Legenda({ r }: { r: Ramo }) {
  return (
    <>
      <span
        className={`mr-2 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${
          r.tipo === "Cliente" ? "bg-primary-color text-zinc-900" : "bg-white/[0.15] text-zinc-200"
        }`}
      >
        {r.tipo}
      </span>
      {r.quem}
    </>
  );
}

/**
 * Colunas de páginas subindo e descendo, inclinadas. Cada coluna traz a lista duas vezes e anda metade da altura.
 * `overflow-anchor: none` é obrigatório: no WebKit a ancoragem de rolagem escolhia uma página da parede como âncora
 * e, como ela se move o tempo todo, o navegador ia "corrigindo" a rolagem e a página subia sozinha (29/11).
 */
function Parede({ viva }: { viva: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden [overflow-anchor:none]">
      <div className="absolute left-1/2 top-1/2 flex w-[760px] gap-3 opacity-80 [transform:translate(-50%,-50%)_perspective(1400px)_rotateX(22deg)_rotateZ(-12deg)] sm:w-[980px] sm:gap-4 lg:left-[64%] lg:w-[1080px]">
        {colunas.map((col, c) => (
          <div key={c} className="min-w-0 flex-1">
            <div
              className="animate-parede motion-reduce:animate-none"
              style={{
                animationDuration: `${54 + c * 9}s`,
                animationDirection: c % 2 ? "reverse" : "normal",
                animationPlayState: viva ? "running" : "paused",
              }}
            >
              {[...col, ...col].map((slug, i) => (
                <div key={`${slug}-${i}`} className="pb-3 sm:pb-4">
                  <div className="relative aspect-[390/844] overflow-hidden rounded-xl bg-zinc-900 ring-1 ring-white/10 sm:rounded-2xl">
                    <Image src={`/projects/locais/${slug}-m.jpg`} alt="" fill sizes="200px" loading="eager" className="object-cover object-top" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ExemploRamo() {
  const [atual, setAtual] = useState(0);
  const [digitado, setDigitado] = useState(mensagem(ramos[0]));
  // só depois que a pessoa escolhe um ramo o leitor de tela passa a anunciar a mensagem (a troca sozinha não fala)
  const [manual, setManual] = useState(false);
  const [perto, setPerto] = useState(false); // monta a parede (22 imagens) só quando o bloco se aproxima
  const [naTela, setNaTela] = useState(false);
  // celulares já mostrados (e o próximo): os outros nem carregam a imagem
  const [vistos, setVistos] = useState<number[]>([0, 1]);
  const parou = useRef(false);
  const visivel = useRef(false);
  const caixa = useRef<HTMLDivElement>(null);
  const r = ramos[atual];

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const chegando = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPerto(true);
          chegando.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    chegando.observe(el);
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
      }, 3800);
    }
    return () => {
      chegando.disconnect();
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
    const base = "Oi, Matheus! Tenho ";
    let n = base.length;
    setDigitado(base);
    const t = window.setInterval(() => {
      n += 2;
      setDigitado(alvo.slice(0, n));
      if (n >= alvo.length) clearInterval(t);
    }, 24);
    return () => clearInterval(t);
  }, [atual]);

  const escolher = (i: number) => {
    parou.current = true;
    setManual(true);
    setAtual(i);
  };
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(mensagem(r))}`;

  return (
    <div ref={caixa} className="relative isolate overflow-hidden rounded-3xl bg-zinc-950 text-white ring-1 ring-white/10">
      {perto && <Parede viva={naTela} />}
      {/* véus: o texto fica sobre o escuro e a parede aparece do lado do celular (em cima, no celular) */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,9,11,.9)_0%,rgba(9,9,11,.82)_17%,rgba(9,9,11,.42)_26%,rgba(9,9,11,.42)_50%,rgba(9,9,11,.95)_58%,#09090b_100%)] lg:bg-[linear-gradient(90deg,#09090b_0%,rgba(9,9,11,.96)_42%,rgba(9,9,11,.7)_57%,rgba(9,9,11,.16)_100%)]"
      />
      <div aria-hidden className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-zinc-950 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-zinc-950 to-transparent" />
      <div aria-hidden className="absolute -bottom-40 -left-40 h-[30rem] w-[30rem] rounded-full bg-primary-color/[0.15] blur-3xl" />

      <div className="relative grid grid-cols-1 gap-x-10 gap-y-8 p-6 sm:p-10 lg:grid-cols-[1.65fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-y-7 lg:p-14">
        {/* no celular a ordem é: título, celular, ramos e mensagem (quem toca no ramo vê a página trocar) */}
        <div className="order-1 min-w-0 [container-type:inline-size] lg:order-none lg:col-start-1 lg:row-start-1">
          <p className="mb-5 text-xs uppercase tracking-[0.2em] text-primary-color">Sem compromisso</p>
          <h2 className="font-incognito font-bold leading-[1.02] tracking-tight text-[min(11.2cqi,4.6rem)]">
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
          <p className="mt-5 max-w-xl leading-relaxed text-zinc-300 sm:text-lg">
            Toque no seu ramo. Eu monto um exemplo com as fotos e as informações do seu negócio, e você só decide depois de
            ver pronto.
          </p>
        </div>

        <div className="order-3 min-w-0 lg:order-none lg:col-start-1 lg:row-start-2">
          <div className="mb-6 flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label="Escolha o seu ramo">
            {ramos.map((x, i) => (
              <button
                key={x.slug}
                type="button"
                onClick={() => escolher(i)}
                aria-pressed={i === atual}
                className={`min-h-[40px] rounded-full border px-3 text-[13px] transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.97] sm:min-h-[44px] sm:px-4 sm:text-[15px] ${
                  i === atual
                    ? "border-primary-color bg-primary-color text-zinc-900"
                    : "border-white/20 bg-white/5 text-zinc-200 hover:border-white/40 hover:bg-white/10"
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

          {/* a mensagem que vai para o WhatsApp do Matheus, como ela vai chegar */}
          <div className="mb-7 max-w-xl rounded-2xl bg-[#0b141a]/90 p-3 ring-1 ring-white/10 sm:p-4">
            <p className="mb-2 text-xs uppercase tracking-widest text-zinc-400">Mensagem que vai para o meu WhatsApp</p>
            <div className="relative ml-auto w-fit max-w-[92%] rounded-lg rounded-tr-none bg-[#005c4b] px-3.5 pb-1.5 pt-2.5 shadow-sm">
              <svg aria-hidden viewBox="0 0 8 13" className="absolute -right-2 top-0 h-[13px] w-2 fill-[#005c4b]">
                <path d="M0 0h8L0 13z" />
              </svg>
              <p className="grid text-[15px] leading-snug text-zinc-100">
                {/* todas as mensagens, invisíveis, na mesma célula: o balão já nasce do tamanho da maior e nada pula ao trocar */}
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
              <span className="mt-0.5 flex items-center justify-end gap-1 text-xs text-zinc-300/80">
                agora <BiCheckDouble className="text-sm text-sky-400" aria-hidden />
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-[56px] items-center gap-x-2.5 rounded-xl bg-primary-color px-7 text-lg font-semibold text-zinc-900 shadow-[0_18px_40px_-14px_rgba(51,224,146,0.65)] transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[0.98]"
            >
              <BiLogoWhatsapp className="text-2xl" aria-hidden />
              Pedir meu exemplo
            </a>
            <a href="#exemplos" className="inline-flex items-center gap-x-2 font-medium text-zinc-200 hover:underline">
              Ver todas as páginas <BiDownArrowAlt aria-hidden />
            </a>
          </div>
        </div>

        {/* o celular grande mostra a página do ramo escolhido, na frente da parede */}
        <div className="order-2 min-w-0 self-center lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="relative mx-auto w-[200px] sm:w-[240px] lg:w-[270px]" aria-hidden>
            <div className="absolute -inset-10 rounded-full bg-primary-color/25 blur-3xl" />
            <div className="relative grid animate-float motion-reduce:animate-none [overflow-anchor:none]">
              {ramos.map((x, i) => (
                <div
                  key={x.slug}
                  className={`col-start-1 row-start-1 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none ${
                    i === atual ? "opacity-100 [transform:none]" : "opacity-0 [transform:translateY(20px)_scale(.95)]"
                  }`}
                >
                  {vistos.includes(i) ? (
                    <PhoneFrame src={`/projects/locais/${x.slug}-m.jpg`} alt="" sizes="270px" />
                  ) : (
                    <div className="aspect-[390/844]" />
                  )}
                </div>
              ))}
            </div>
          </div>
          {/* todas as legendas, invisíveis, na mesma célula: a maior define a altura e o bloco não pula ao trocar de ramo */}
          <p className="mt-5 grid text-center text-sm text-zinc-300">
            {ramos.map((x) => (
              <span key={x.slug} aria-hidden className="invisible col-start-1 row-start-1">
                <Legenda r={x} />
              </span>
            ))}
            <span className="col-start-1 row-start-1">
              <Legenda r={r} />
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
