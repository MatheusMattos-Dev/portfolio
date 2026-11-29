"use client";

import { useEffect, useRef, useState } from "react";
import { BiLogoWhatsapp, BiDownArrowAlt, BiCheckDouble } from "react-icons/bi";
import PhoneFrame from "./PhoneFrame";
import { whatsappNumber } from "@/app/data/local";

/**
 * Convite final: a pessoa escolhe o ramo do negócio, o celular mostra uma página de verdade
 * desse ramo e a mensagem do WhatsApp já sai com o ramo escrito.
 * Sozinho, ele passa pelos ramos devagar (só na tela e sem "reduzir movimento"); um toque para.
 * Sem JS, aparece o primeiro ramo e o botão leva a mensagem dele.
 */
type Ramo = { nome: string; slug: string; quem: string; tipo: "Cliente" | "Exemplo"; frase: string };

const ramos: Ramo[] = [
  { nome: "Oficina", slug: "trn", quem: "TRN Autocar, Alegrete", tipo: "Cliente", frase: "uma oficina" },
  { nome: "Salão de beleza", slug: "val", quem: "Val Mega Hair, São Borja", tipo: "Cliente", frase: "um salão de beleza" },
  { nome: "Odontologia", slug: "luvie", quem: "Luvie Odontologia, Caçapava do Sul", tipo: "Cliente", frase: "uma clínica odontológica" },
  { nome: "Massoterapia", slug: "marta", quem: "Marta Massoterapia, Santa Maria", tipo: "Cliente", frase: "um espaço de massoterapia" },
  { nome: "Contabilidade", slug: "eficaz", quem: "Eficaz Contabilidade, São Borja", tipo: "Cliente", frase: "um escritório de contabilidade" },
  { nome: "Energia solar", slug: "ecosolar", quem: "Eco Engenharia Solar, São Luiz Gonzaga", tipo: "Cliente", frase: "uma empresa de energia solar" },
  { nome: "Unhas", slug: "aline", quem: "Aline Nail Designer, São Borja", tipo: "Exemplo", frase: "um espaço de unhas" },
  { nome: "Pet shop", slug: "mundopet", quem: "Mundo Pet, Alegrete", tipo: "Exemplo", frase: "um pet shop" },
  { nome: "Climatização", slug: "tecnofrio", quem: "Tecnofrio, Santa Maria", tipo: "Exemplo", frase: "uma empresa de climatização" },
  { nome: "Advocacia", slug: "maise", quem: "Maíse Rodrigues Coelho, Alegrete", tipo: "Exemplo", frase: "um escritório de advocacia" },
  { nome: "Tatuagem", slug: "natalia", quem: "Natália Righi, Santa Maria", tipo: "Exemplo", frase: "um estúdio de tatuagem" },
  { nome: "Vidraçaria", slug: "simao", quem: "Simão Vidros, São Borja", tipo: "Exemplo", frase: "uma vidraçaria" },
];

const mensagem = (r: Ramo) => `Oi, Matheus! Tenho ${r.frase} e quero ver um exemplo da página do meu negócio.`;

function Legenda({ r }: { r: Ramo }) {
  return (
    <>
      <span
        className={`mr-2 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${
          r.tipo === "Cliente" ? "bg-primary-color text-zinc-900" : "dark:bg-zinc-800 bg-zinc-200 dark:text-zinc-300 text-zinc-700"
        }`}
      >
        {r.tipo}
      </span>
      {r.quem}
    </>
  );
}

export default function ExemploRamo() {
  const [atual, setAtual] = useState(0);
  const [digitado, setDigitado] = useState(mensagem(ramos[0]));
  const parou = useRef(false);
  // só depois que a pessoa escolhe um ramo o leitor de tela passa a anunciar a mensagem (a troca sozinha não fala)
  const [manual, setManual] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const r = ramos[atual];

  // passa pelos ramos sozinho enquanto ninguém mexe, só com a seção na tela
  useEffect(() => {
    const el = caixa.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visivel = false;
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0 });
    io.observe(el);
    const t = window.setInterval(() => {
      if (visivel && !parou.current && document.visibilityState === "visible") setAtual((i) => (i + 1) % ramos.length);
    }, 3800);
    return () => { io.disconnect(); clearInterval(t); };
  }, []);

  // a mensagem se escreve de novo a cada ramo (o texto inteiro já está no link desde o início)
  useEffect(() => {
    const alvo = mensagem(ramos[atual]);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setDigitado(alvo); return; }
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

  const escolher = (i: number) => { parou.current = true; setManual(true); setAtual(i); };
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(mensagem(r))}`;

  return (
    <div ref={caixa} className="relative grid lg:grid-cols-[1.2fr_1fr] grid-cols-1 lg:grid-rows-[auto_1fr] gap-x-10 gap-y-8 p-8 sm:p-12">
      {/* no celular a ordem é: título, celular, ramos e mensagem (quem toca no ramo vê a página trocar) */}
      <div className="min-w-0 order-1 lg:order-none lg:col-start-1 lg:row-start-1">
        <p className="text-xs uppercase tracking-[0.2em] dark:text-primary-color text-secondary-color mb-4">Sem compromisso</p>
        <h2 className="font-incognito text-3xl sm:text-5xl font-bold tracking-tight mb-5 leading-[1.1]">
          Qual é o seu ramo? Eu monto o exemplo com o seu negócio.
        </h2>
        <p className="dark:text-zinc-400 text-zinc-600 max-w-xl leading-relaxed">
          Toque no seu ramo para ver uma página de verdade. O seu exemplo sai com as fotos e as informações do seu
          negócio, e você só decide depois de ver pronto.
        </p>
      </div>

      <div className="min-w-0 order-3 lg:order-none lg:col-start-1 lg:row-start-2">
        <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-7" role="group" aria-label="Escolha o seu ramo">
          {ramos.map((x, i) => (
            <button
              key={x.slug}
              type="button"
              onClick={() => escolher(i)}
              aria-pressed={i === atual}
              className={`min-h-[38px] sm:min-h-[40px] rounded-full border px-3 sm:px-3.5 text-[13px] sm:text-sm duration-200 active:scale-[0.97] ${
                i === atual
                  ? "border-primary-color/70 bg-primary-color text-zinc-900 font-medium"
                  : "dark:border-zinc-700 border-zinc-300 dark:text-zinc-300 text-zinc-700 hover:dark:border-zinc-500 hover:border-zinc-400"
              }`}
            >
              {x.nome}
            </button>
          ))}
        </div>

        {/* a mensagem que vai para o WhatsApp do Matheus, como ela vai chegar */}
        <div className="mb-7 max-w-xl rounded-xl dark:bg-[#0b141a] bg-[#efeae2] p-3 sm:p-4">
          <p className="mb-2 text-xs uppercase tracking-widest text-zinc-500">Mensagem que vai para o meu WhatsApp</p>
          <div className="relative ml-auto w-fit max-w-[92%] rounded-lg rounded-tr-none px-3.5 pt-2.5 pb-1.5 dark:bg-[#005c4b] bg-[#d9fdd3] shadow-sm">
            <svg aria-hidden viewBox="0 0 8 13" className="absolute -right-2 top-0 h-[13px] w-2 dark:fill-[#005c4b] fill-[#d9fdd3]">
              <path d="M0 0h8L0 13z" />
            </svg>
            <p className="grid text-[15px] leading-snug dark:text-zinc-100 text-zinc-900">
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
                  <span className={`inline-block w-[2px] h-[1em] align-[-2px] ml-0.5 bg-current ${digitado.length < mensagem(r).length ? "opacity-70" : "opacity-0"}`} />
                </span>
              </span>
            </p>
            <span className="mt-0.5 flex items-center justify-end gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              agora <BiCheckDouble className="text-sm text-sky-400" aria-hidden />
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-x-2 rounded-md px-5 py-3 font-medium bg-primary-color text-zinc-900 hover:brightness-110 duration-200"
          >
            <BiLogoWhatsapp className="text-xl" aria-hidden />
            Pedir meu exemplo
          </a>
          <a href="#exemplos" className="inline-flex items-center gap-x-2 font-medium hover:underline">
            Ver todas as páginas <BiDownArrowAlt aria-hidden />
          </a>
        </div>
      </div>

      {/* o celular mostra a página do ramo escolhido; os vizinhos ficam em leque atrás */}
      <div className="min-w-0 order-2 lg:order-none self-center lg:col-start-2 lg:row-start-1 lg:row-span-2">
        <div className="relative mx-auto w-full max-w-[250px] sm:max-w-[420px] aspect-[100/106]" aria-hidden>
          <div className="absolute inset-x-[12%] bottom-[2%] h-[10%] rounded-[50%] bg-black/50 blur-2xl" />
          {ramos.map((x, i) => {
            const n = ramos.length;
            let d = (i - atual + n) % n;
            if (d > n / 2) d -= n;
            const lado = d === -1 ? "esq" : d === 1 ? "dir" : d === 0 ? "meio" : "fora";
            const pos =
              lado === "meio"
                ? "left-[27.5%] top-0 z-20 opacity-100 [transform:none]"
                : lado === "esq"
                ? "left-0 top-[9%] z-10 opacity-90 [transform:rotate(-10deg)]"
                : lado === "dir"
                ? "left-[55%] top-[9%] z-10 opacity-90 [transform:rotate(10deg)]"
                : "left-[27.5%] top-[6%] z-0 opacity-0 [transform:scale(.9)]";
            return (
              <div key={x.slug} className={`absolute w-[45%] transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none ${pos}`}>
                <PhoneFrame src={`/projects/locais/${x.slug}-m.jpg`} alt="" sizes="200px" />
              </div>
            );
          })}
        </div>
        {/* todas as legendas, invisíveis, na mesma célula: a maior define a altura e o bloco não pula ao trocar de ramo */}
        <p className="mt-4 grid text-center text-sm dark:text-zinc-400 text-zinc-600">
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
  );
}
