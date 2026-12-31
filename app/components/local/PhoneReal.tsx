import type { CSSProperties, ReactNode } from "react";

/**
 * Celular desenhado em CSS com os detalhes de um aparelho de verdade: aro de titânio com as linhas de antena,
 * botões laterais, moldura preta, ilha com a lente da câmera, barra de status, a barra de endereço do navegador
 * com o domínio e a barra de início. As medidas são as de um aparelho de 6,1 polegadas, todas em cqw (porcentagem
 * da largura do aparelho), então ele serve em qualquer tamanho: a largura vem de `className`.
 *
 * `children` é o que aparece na tela, abaixo da barra de status: a página. `topo` é a cor do alto da página
 * (a barra de status a continua, como no navegador do celular) e `claro` diz se ela é clara.
 * `mini` tira só o desfoque do vidro, que não se vê em aparelho pequeno e pesa na rolagem. O resto do desenho é igual em
 * todos os tamanhos: o aro e as linhas de antena têm um mínimo em pixels, para não sumirem nos aparelhos pequenos.
 * Os botões laterais saem 0,7cqw para fora da borda escura do aro (a proporção de um aparelho de verdade), nunca menos
 * de 1 px, e têm a cor do metal com um brilho no meio: aparecem discretos tanto em fundo claro quanto em fundo escuro.
 * `chao` é a sombra no chão embaixo do aparelho. `camada` dá camada própria à tela: precisa quando o que
 * está dentro se move; num aparelho parado (os dos cartões) fica desligada, para não pesar na rolagem.
 * O aparelho é decorativo (aria-hidden).
 */
export default function PhoneReal({
  host = "",
  topo,
  claro,
  mini = false,
  chao = true,
  camada = true,
  className = "",
  children,
}: {
  host?: string;
  topo: string;
  claro: boolean;
  mini?: boolean;
  chao?: boolean;
  camada?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const antena = "absolute bg-black/55";
  // o quanto do botão aparece para fora e a borda escura em volta do aro (o primeiro box-shadow do aro), que cobre a base dele
  const fora = "max(0.7cqw,1px)";
  const borda = "0.3cqw";
  const botao = (lado: "left" | "right"): CSSProperties => ({
    [lado]: `calc((${fora} + ${borda}) * -1)`,
    width: `calc(${fora} + ${borda} + 2cqw)`,
    backgroundImage: `linear-gradient(${lado === "left" ? 90 : 270}deg, #45474c 0, #a7a9ae calc(${fora} * 0.55), #6e7075 ${fora}, #2c2d31 calc(${fora} + ${borda}))`,
  });
  const vidro =
    (mini ? "" : "backdrop-blur-md backdrop-saturate-150 ") +
    (claro
      ? "bg-white/70 text-zinc-900 shadow-[0_1cqw_3cqw_rgba(0,0,0,0.16),inset_0_0_0_0.2cqw_rgba(255,255,255,0.65)]"
      : "bg-zinc-900/60 text-zinc-50 shadow-[0_1cqw_3cqw_rgba(0,0,0,0.42),inset_0_0_0_0.2cqw_rgba(255,255,255,0.13)]");

  return (
    // [overflow-anchor:none]: a página rola aqui dentro o tempo todo; sem isso o WebKit a usa como âncora e a página do site sobe sozinha
    <div aria-hidden className={`relative [container-type:inline-size] [overflow-anchor:none] ${className}`}>
      {/* sombra no chão */}
      {chao && <span className="sombra-chao absolute inset-x-[1%] -bottom-[12cqw] h-[25cqw]" />}

      {/* botões: ação e volume à esquerda, liga à direita (saem por baixo do aro) */}
      <span className="absolute top-[37cqw] h-[7.6cqw] rounded-l-[max(0.8cqw,1px)]" style={botao("left")} />
      <span className="absolute top-[51cqw] h-[14.5cqw] rounded-l-[max(0.8cqw,1px)]" style={botao("left")} />
      <span className="absolute top-[69cqw] h-[14.5cqw] rounded-l-[max(0.8cqw,1px)]" style={botao("left")} />
      <span className="absolute top-[58cqw] h-[23cqw] rounded-r-[max(0.8cqw,1px)]" style={botao("right")} />

      {/* aro de titânio */}
      <div className="relative rounded-[17.2cqw] bg-[linear-gradient(145deg,#c3c5ca_0%,#74767b_8%,#303135_22%,#505257_45%,#232427_66%,#5f6166_86%,#cfd1d6_100%)] p-[max(1.2cqw,1.5px)] shadow-[0_0_0_0.3cqw_#09090a,inset_0_0_0_0.28cqw_rgba(255,255,255,0.24),0_7cqw_14cqw_-4cqw_rgba(0,0,0,0.65),0_2.4cqw_5cqw_-1.2cqw_rgba(0,0,0,0.5)]">
        {/* linhas de antena, que cortam o aro */}
        <span className={`${antena} left-0 top-[22cqw] h-[max(0.6cqw,1px)] w-[max(1.2cqw,1.5px)]`} />
        <span className={`${antena} right-0 top-[22cqw] h-[max(0.6cqw,1px)] w-[max(1.2cqw,1.5px)]`} />
        <span className={`${antena} bottom-[22cqw] left-0 h-[max(0.6cqw,1px)] w-[max(1.2cqw,1.5px)]`} />
        <span className={`${antena} bottom-[22cqw] right-0 h-[max(0.6cqw,1px)] w-[max(1.2cqw,1.5px)]`} />
        <span className={`${antena} right-[24cqw] top-0 h-[max(1.2cqw,1.5px)] w-[max(0.6cqw,1px)]`} />
        <span className={`${antena} bottom-0 left-[24cqw] h-[max(1.2cqw,1.5px)] w-[max(0.6cqw,1px)]`} />

        {/* moldura preta em volta da tela */}
        <div className="relative rounded-[16cqw] bg-[#050506] p-[3.1cqw] shadow-[inset_0_0_0_0.35cqw_#17181b,inset_0_0_1.6cqw_rgba(255,255,255,0.07)]">
          {/* tela (translateZ e isolate: no WebKit, sem isso o que se move por dentro escapa dos cantos arredondados) */}
          <div
            className={`relative isolate aspect-[390/844] overflow-hidden rounded-[12.9cqw] transition-colors duration-500 ${camada ? "[transform:translateZ(0)]" : ""}`}
            style={{ backgroundColor: topo }}
          >
            {/* barra de status */}
            <div className={`absolute inset-x-0 top-0 z-20 h-[13.7cqw] transition-colors duration-500 ${claro ? "text-zinc-950" : "text-white"}`}>
              <span className="absolute left-[7.6cqw] top-[4.4cqw] text-[4.1cqw] font-semibold leading-none tracking-tight">9:41</span>
              <span className="absolute right-[6.4cqw] top-[4.5cqw] flex items-center gap-[1.3cqw]">
                <svg viewBox="0 0 18 12" className="h-[2.9cqw] w-auto fill-current">
                  <rect x="0" y="8" width="3" height="4" rx="1" />
                  <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                  <rect x="10" y="3" width="3" height="9" rx="1" />
                  <rect x="15" y="0" width="3" height="12" rx="1" />
                </svg>
                <svg viewBox="0 0 16 12" className="h-[2.9cqw] w-auto fill-current">
                  <path d="M8 2.3c2.2 0 4.2.8 5.8 2.2.2.2.5.2.7 0l.6-.7c.2-.2.2-.5 0-.7C13.200 1.300 10.700.300 8 .300S2.800 1.300.900 3.100c-.2.200-.2.500 0 .700l.600.700c.200.200.500.200.700 0C3.800 3.100 5.800 2.300 8 2.300z" />
                  <path d="M8 5.800c1.300 0 2.400.400 3.300 1.200.200.200.500.200.700 0l.600-.700c.200-.200.200-.500 0-.700C11.400 4.500 9.800 3.900 8 3.900s-3.400.600-4.600 1.700c-.200.200-.200.500 0 .700l.600.700c.200.200.500.200.700 0 .900-.800 2-1.200 3.300-1.200z" />
                  <path d="M10.200 9.300c.200-.200.200-.500 0-.700C9.600 8.100 8.800 7.800 8 7.800s-1.600.300-2.200.800c-.200.200-.200.500 0 .700l1.800 2c.200.300.600.300.800 0l1.800-2z" />
                </svg>
                <svg viewBox="0 0 27 13" className="h-[3.1cqw] w-auto">
                  <rect x="0.5" y="0.5" width="22" height="12" rx="3.6" fill="none" stroke="currentColor" strokeOpacity="0.4" />
                  <rect x="2" y="2" width="19" height="9" rx="2.3" fill="currentColor" />
                  <path d="M24.300 4.500v4c.900-.300 1.600-1.100 1.600-2s-.700-1.700-1.600-2z" fill="currentColor" fillOpacity="0.45" />
                </svg>
              </span>
            </div>

            {/* ilha, com a lente da câmera */}
            <span className="absolute left-1/2 top-[2.6cqw] z-30 h-[8.4cqw] w-[28.5cqw] -translate-x-1/2 rounded-full bg-black shadow-[0_0_0_0.15cqw_rgba(255,255,255,0.05)]">
              <span className="absolute right-[2.4cqw] top-1/2 h-[3.1cqw] w-[3.1cqw] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_38%_34%,#4a5c96_0%,#1b2244_38%,#07090f_70%)] shadow-[inset_0_0_0_0.3cqw_#0d0e12]">
                <span className="absolute left-[26%] top-[22%] h-[20%] w-[20%] rounded-full bg-white/60" />
              </span>
            </span>

            {/* a página */}
            <div className="absolute inset-x-0 bottom-0 top-[13.7cqw] z-10 overflow-hidden">{children}</div>
            {/* a página some suave por baixo da barra de status, em vez de ser cortada numa linha */}
            <span
              className="pointer-events-none absolute inset-x-0 top-[13.6cqw] z-20 h-[4cqw] transition-colors duration-500"
              style={{ backgroundImage: `linear-gradient(${topo}, ${topo}00)` }}
            />

            {/* barra de endereço do navegador, flutuando sobre a página */}
            <span
              className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[27cqw] bg-gradient-to-t to-transparent transition-colors duration-500 ${
                claro ? "from-white/55" : "from-black/45"
              }`}
            />
            <div className="absolute inset-x-[4.4cqw] bottom-[6.4cqw] z-20 flex items-center gap-[2.2cqw]">
              <span className={`grid h-[10.4cqw] w-[10.4cqw] shrink-0 place-items-center rounded-full transition-colors duration-500 ${vidro}`}>
                <svg viewBox="0 0 10 16" className="h-[4cqw] w-auto fill-none stroke-current" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 2 2 8l6 6" />
                </svg>
              </span>
              <span className={`flex h-[10.4cqw] min-w-0 flex-1 items-center justify-center gap-[1.5cqw] rounded-full px-[3.4cqw] transition-colors duration-500 ${vidro}`}>
                <svg viewBox="0 0 12 14" className="h-[3.3cqw] w-auto shrink-0 fill-current opacity-70">
                  <path d="M6 0a3.600 3.600 0 0 0-3.600 3.600V6H2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-.400V3.600A3.600 3.600 0 0 0 6 0zm2 6H4V3.600a2 2 0 1 1 4 0V6z" />
                </svg>
                {host && <span className="truncate text-[3.6cqw] font-medium leading-none">{host}</span>}
              </span>
              <span className={`grid h-[10.4cqw] w-[10.4cqw] shrink-0 place-items-center rounded-full transition-colors duration-500 ${vidro}`}>
                <svg viewBox="0 0 16 4" className="h-[1cqw] w-auto fill-current">
                  <circle cx="2" cy="2" r="2" />
                  <circle cx="8" cy="2" r="2" />
                  <circle cx="14" cy="2" r="2" />
                </svg>
              </span>
            </div>
            {/* barra de início: escura sobre página clara, branca sobre página escura */}
            <span
              className={`absolute bottom-[2cqw] left-1/2 z-20 h-[1.2cqw] w-[32cqw] -translate-x-1/2 rounded-full transition-colors duration-500 ${claro ? "bg-zinc-950/85" : "bg-white/90"}`}
            />

            {/* reflexo do vidro e o fio de luz na borda da tela */}
            <span className="pointer-events-none absolute inset-0 z-40 rounded-[12.9cqw] bg-[linear-gradient(120deg,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0.03)_20%,transparent_36%)] shadow-[inset_0_0_0_0.2cqw_rgba(255,255,255,0.06)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
