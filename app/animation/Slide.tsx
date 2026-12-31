"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

interface SlideProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

// useLayoutEffect avisa no SSR; no servidor cai para useEffect (que nem roda).
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Se a pessoa já mexeu na página (roda do mouse, toque, tecla, clique) desde que ela abriu.
let mexeu = false;
if (typeof window !== "undefined") {
  const marca = () => {
    mexeu = true;
  };
  for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(ev, marca, { once: true, passive: true });
}

/**
 * Revela o conteúdo ao entrar na viewport.
 *
 * Regra central: o HTML servido sai VISÍVEL. Só escondemos depois que o JS
 * assumiu o controle — assim, se o script falhar, demorar ou estiver
 * desligado, o conteúdo continua na tela em vez de sumir.
 *
 * Quem já está na viewport no primeiro paint não é escondido nem animado:
 * evita o piscar de conteúdo acima da dobra.
 *
 * Ao recarregar parado no meio da página (o iPhone recarrega abas sozinho), o
 * navegador só devolve a rolagem depois deste efeito: o bloco foi escondido como
 * se estivesse abaixo da dobra e piscava ao reaparecer. Se ele entra na tela sem
 * a pessoa ter mexido e com a página já rolada, aparece na hora, sem a entrada.
 */
export const Slide = ({ children, className, delay = 0 }: SlideProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [instant, setInstant] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight && rect.bottom > 0;
    if (alreadyVisible) return;

    setArmed(true);

    // Revela quando o topo do bloco passa de 10% da tela, seja qual for a altura dele.
    // Com "15% do bloco visível", um bloco mais alto que umas 6 telas nunca era
    // revelado: no celular, a grade de exemplos (15 cards empilhados) ficava invisível.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!mexeu && window.scrollY > 0) setInstant(true);
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -10% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hidden = armed && !revealed;

  return (
    <div
      ref={ref}
      style={{
        opacity: hidden ? 0 : 1,
        transform: hidden ? "translateY(10px)" : "none",
        transition: instant ? "none" : `opacity 0.4s ease-out ${delay}s, transform 0.4s ease-out ${delay}s`,
      }}
    >
      <div className={className}>{children}</div>
    </div>
  );
};
