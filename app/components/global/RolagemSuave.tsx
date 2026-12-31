"use client";

import { useEffect } from "react";

const GESTOS = ["pointerdown", "keydown", "wheel", "touchstart"] as const;

/**
 * Liga a rolagem suave (classe "rolagem-suave" no <html>) só no primeiro gesto
 * da pessoa: toque, clique, tecla ou roda do mouse.
 *
 * Com "scroll-behavior: smooth" desde o carregamento, recarregar a página parada
 * no meio fazia o navegador devolver a posição rolando desde o topo: os blocos
 * passavam pela tela no caminho e as fotos "sumiam e voltavam" (o iPhone recarrega
 * abas sozinho). O mesmo valia para quem abre um link com #âncora. Sem a classe,
 * essa volta é instantânea; depois do primeiro gesto, os links do menu e as
 * âncoras continuam rolando suave. "Reduzir movimento" segue sem suavidade
 * (globals.css).
 */
export default function RolagemSuave() {
  useEffect(() => {
    const ligar = () => {
      document.documentElement.classList.add("rolagem-suave");
      for (const ev of GESTOS) removeEventListener(ev, ligar);
    };
    for (const ev of GESTOS) addEventListener(ev, ligar, { passive: true });
    return () => {
      for (const ev of GESTOS) removeEventListener(ev, ligar);
    };
  }, []);
  return null;
}
