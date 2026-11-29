"""
Captura a página de um cliente ou de um exemplo do jeito que um celular a vê ao rolar: 390 px de largura
e 3 telas de altura (390x2532). É a imagem que rola dentro do celular do convite final
(app/components/local/ExemploRamo.tsx).

Uso: python scripts/shot_rolagem.py public/projects/locais slug=<url ou pasta> [slug=<url ou pasta> ...]

  - URL: a página no ar (páginas de exemplo, que não contam visitas).
  - Pasta: a cópia local do site de um cliente. Ela é servida só durante a captura, para a visita não
    entrar no Google Analytics dele (a etiqueta só envia no domínio oficial).

Saída: <slug>-r.jpg (585x3798) e, no terminal, a cor do topo de cada página e se ela é clara
(é o que a barra de status do celular usa).

Como captura:
  - "reduzir movimento" ligado: as páginas mostram tudo parado, sem depender da rolagem para aparecer;
  - rola a página antes, para as fotos com carregamento tardio entrarem;
  - barras e botões fixos (WhatsApp, cookies) saem; cabeçalho fixo vira parte do topo da página;
  - o recorte é feito sem mudar a altura da tela, então a abertura de 100svh continua com 844 px.
"""
import base64
import functools
import io
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

LARGURA, TELA, TELAS, ESCALA = 390, 844, 3, 1.5

FIXOS = """() => {
  let n = 0;
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' || cs.display === 'none') continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    // cabeçalho preso no alto: passa a fazer parte do topo da página; o resto (barras, botões flutuantes) sai
    if (r.top <= 4 && r.height <= 170 && r.width >= innerWidth * 0.8) el.style.setProperty('position', 'absolute', 'important');
    else el.style.setProperty('display', 'none', 'important');
    n++;
  }
  return n;
}"""


class Quieto(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def servir(pasta):
    srv = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quieto, directory=str(pasta)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/"


def main():
    saida = Path(sys.argv[1])
    alvos = [a.split("=", 1) for a in sys.argv[2:]]
    with sync_playwright() as p:
        nav = p.chromium.launch()
        for slug, onde in alvos:
            srv = None
            url = onde
            if not onde.startswith("http"):
                srv, url = servir(Path(onde).expanduser())
            ctx = nav.new_context(
                viewport={"width": LARGURA, "height": TELA},
                device_scale_factor=ESCALA,
                is_mobile=True,
                has_touch=True,
                reduced_motion="reduce",
                locale="pt-BR",
            )
            pg = ctx.new_page()
            try:
                pg.goto(url, wait_until="networkidle", timeout=60000)
            except Exception:
                pass  # mapa ou vídeo que não para de carregar: a página já está lá
            pg.wait_for_timeout(1500)
            total = pg.evaluate("document.documentElement.scrollHeight")
            for y in range(0, min(total, TELA * (TELAS + 1)), 420):
                pg.evaluate("(y) => window.scrollTo({top: y, behavior: 'instant'})", y)
                pg.wait_for_timeout(260)
            pg.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
            pg.wait_for_timeout(900)
            fixos = pg.evaluate(FIXOS)
            pg.wait_for_timeout(300)
            altura = min(total, TELA * TELAS)
            cdp = ctx.new_cdp_session(pg)
            r = cdp.send("Page.captureScreenshot", {
                "format": "png",
                "captureBeyondViewport": True,
                "clip": {"x": 0, "y": 0, "width": LARGURA, "height": altura, "scale": ESCALA},
            })
            im = Image.open(io.BytesIO(base64.b64decode(r["data"]))).convert("RGB")
            im.save(saida / f"{slug}-r.jpg", "JPEG", quality=80, optimize=True, progressive=True)
            # cor do topo: mediana das primeiras linhas (o logo do cabeçalho não muda a mediana)
            faixa = im.crop((0, 2, im.width, 12)).resize((64, 4))
            px = sorted((faixa.getpixel((x, y)) for y in range(faixa.height) for x in range(faixa.width)), key=sum)
            cor = px[len(px) // 2]
            lum = (0.2126 * cor[0] + 0.7152 * cor[1] + 0.0722 * cor[2]) / 255
            print(f"{slug:10s} {im.size[0]}x{im.size[1]}  página {total}px  fixos {fixos}  topo #{cor[0]:02x}{cor[1]:02x}{cor[2]:02x}  {'clara' if lum > 0.55 else 'escura'}")
            ctx.close()
            if srv:
                srv.shutdown()
        nav.close()


if __name__ == "__main__":
    main()
