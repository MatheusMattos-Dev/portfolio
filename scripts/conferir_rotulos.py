"""
Confere a folga entre os nomes das cidades no globo da seção "Captação".

Cidades vizinhas (30 km) ficam com os nomes grudados se os dois caírem do mesmo lado do pino. Este script
refaz a conta do motor (app/components/local/globe/engine.ts: zoom das cidades, tamanho da letra, distância
do nome ao pino) para seis larguras de tela e com a câmera em cada cidade que tem caminho, e mostra os pares
mais apertados: nome contra nome e nome contra pino. Folga negativa é um nome em cima do outro.

Uso, com a página no ar em algum endereço (ele só é aberto para medir a letra de verdade):

  python scripts/conferir_rotulos.py [url]                      confere os lados que estão em app/data/story.ts
  python scripts/conferir_rotulos.py [url] --busca 6,9          testa todos os lados para as cidades de índice 6 e 9
  python scripts/conferir_rotulos.py [url] --troca '{"6":"br"}' confere como ficaria com um lado trocado

Sai com erro se alguma folga ficar abaixo de 4 px. Se o motor mudar o zoom, a letra ou a distância do nome,
os números de "telas" e de "caixa" aqui embaixo precisam acompanhar. Depois de mudar um lado, olhe também
as fotos em 1440, 390, 360 e 320 px: o nome da cidade em destaque muda de lado sozinho.
"""
import json
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

args = [a for a in sys.argv[1:]]
U = args[0] if args and not args[0].startswith("--") else "http://127.0.0.1:3000/"
RAIZ = Path(__file__).resolve().parent.parent
fonte = (RAIZ / "app/data/story.ts").read_text(encoding="utf-8")
cidades = [
    {"name": m.group(1), "lat": float(m.group(2)), "lon": float(m.group(3)), "label": m.group(4)}
    for m in re.finditer(r'\{ name: "([^"]+)", lat: (-?[\d.]+), lon: (-?[\d.]+), label: "(\w+)" \}', fonte)
]
assert len(cidades) >= 2, "não achei as cidades em app/data/story.ts"
trecho = fonte[fonte.index("export const journeys"):]
centros = sorted(set(int(x) for x in re.findall(r"city: (\d+)", trecho)))
busca = [int(x) for x in sys.argv[sys.argv.index("--busca") + 1].split(",")] if "--busca" in sys.argv else []
troca = json.loads(sys.argv[sys.argv.index("--troca") + 1]) if "--troca" in sys.argv else {}
for k, v in troca.items():
    cidades[int(k)]["label"] = v

JS = """({ cidades, busca, centros }) => {
  const RAD = Math.PI / 180;
  const fam = getComputedStyle(document.body).fontFamily;
  const cv = document.createElement('canvas').getContext('2d');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const LADOS = ['left', 'right', 'below', 'above', 'bl', 'br', 'al', 'ar'];
  // nome, raio do disco e modo, como o motor recebe em setLayout
  const telas = [['1440', 250, 'side'], ['1024', 190.8, 'side'], ['768', 191.4, 'stack'], ['390', 155.7, 'stack'], ['360', 142.7, 'stack'], ['320', 125.3, 'stack']];
  const medidas = {};
  const largura = (nome, fs) => { const k = nome + fs; if (!(k in medidas)) { cv.font = `500 ${fs}px ${fam}`; medidas[k] = cv.measureText(nome).width; } return medidas[k]; };
  const caixa = (x, y, lado, gap, half, fs) => {
    const dy = gap + fs * 0.55, diag = gap * 0.8 + half; let sx = x, sy = y;
    if (lado === 'right') sx = x + gap + half; else if (lado === 'left') sx = x - gap - half;
    else if (lado === 'below') sy = y + dy; else if (lado === 'above') sy = y - dy;
    else { sx = lado === 'br' || lado === 'ar' ? x + diag : x - diag; sy = lado === 'br' || lado === 'bl' ? y + dy * 0.9 : y - dy * 0.9; }
    return [sx - half, sy - fs * 0.6, sx + half, sy + fs * 0.6, sx, sy];
  };
  const folga = (a, b) => Math.max(a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3]);
  function avalia(lados, detalhe) {
    let pior = 1e9, onde = '', lista = [], soma = 0;
    const menores = {};
    for (const [nome, r, modo] of telas) {
      const sCity = r < 185 ? 24 : 21, fx = modo === 'side' ? -0.2 : -0.04, fy = modo === 'side' ? 0.02 : 0.06;
      const fs = clamp(r / 20, 11.5, 12.5), unit = clamp(r / 220, 0.75, 1.25), gap = 9 * unit;
      for (const c of centros) for (const drift of [0, 1]) {
        const s = sCity * (1 + 0.035 * drift), K = r * s;
        const lon0 = cidades[c].lon - fx / s / Math.cos(cidades[c].lat * RAD) / RAD, lat0 = cidades[c].lat + fy / s / RAD;
        const pos = cidades.map((q) => {
          const dl = (q.lon - lon0) * RAD, la = q.lat * RAD, l0 = lat0 * RAD;
          return [K * Math.cos(la) * Math.sin(dl), -K * (Math.cos(l0) * Math.sin(la) - Math.sin(l0) * Math.cos(la) * Math.cos(dl))];
        });
        const cx = cidades.map((q, i) => caixa(pos[i][0], pos[i][1], lados[i], gap, largura(q.name, fs) / 2, fs));
        // o nome só conta se aparece inteiro no disco (o motor esconde os que a borda cortaria) e não é o da cidade em destaque
        const visto = cx.map((b, i) => i !== c && Math.hypot(Math.abs(b[4]) + (b[2] - b[0]) / 2, Math.abs(b[5]) + fs * 0.6) < r - 6);
        const pino = pos.map((p) => Math.hypot(p[0], p[1]) < r - 4);
        for (let i = 0; i < cidades.length; i++) {
          if (!visto[i]) continue;
          for (let j = 0; j < cidades.length; j++) {
            if (j === i) continue;
            if (visto[j] && j > i) {
              const f = folga(cx[i], cx[j]);
              const k = i * 100 + j; if (!(k in menores) || f < menores[k]) menores[k] = f;
              if (detalhe) lista.push([f, `${nome} cam ${cidades[c].name}: nome ${cidades[i].name} x nome ${cidades[j].name}`]);
              if (f < pior) { pior = f; if (detalhe) onde = lista[lista.length - 1][1]; }
            }
            if (pino[j]) {
              const pr = 6.4 * unit, p = [pos[j][0] - pr, pos[j][1] - pr, pos[j][0] + pr, pos[j][1] + pr];
              const f = folga(cx[i], p);
              const k = 10000 + i * 100 + j; if (!(k in menores) || f < menores[k]) menores[k] = f;
              if (detalhe) lista.push([f, `${nome} cam ${cidades[c].name}: nome ${cidades[i].name} x pino ${cidades[j].name}`]);
              if (f < pior) { pior = f; if (detalhe) onde = lista[lista.length - 1][1]; }
            }
          }
        }
      }
    }
    // desempate: a média das oito menores folgas (um par cada)
    const v = Object.values(menores).sort((a, b) => a - b).slice(0, 8);
    for (const x of v) soma += x;
    return { pior, onde, lista, media: soma / Math.max(1, v.length) };
  }
  const atual = cidades.map((q) => q.label);
  const base = avalia(atual, true);
  // os casos mais apertados, um por par (o pior de cada)
  const porPar = {};
  for (const [f, t] of base.lista) { const par = t.split(': ')[1]; if (!(par in porPar) || f < porPar[par][0]) porPar[par] = [f, t]; }
  const apertados = Object.values(porPar).sort((a, b) => a[0] - b[0]).slice(0, 12).map(([f, t]) => f.toFixed(1) + ' px | ' + t);
  const out = { fonte: fam.slice(0, 60), atual: atual.join(','), pior: base.pior.toFixed(1), onde: base.onde, apertados, melhores: [] };
  if (busca.length) {
    const res = [];
    const rec = (k, lados) => {
      if (k === busca.length) { const a = avalia(lados, false); res.push([a.pior, busca.map((i) => cidades[i].name + '=' + lados[i]).join(', '), a.media, busca.filter((i) => lados[i] !== atual[i]).length]); return; }
      for (const l of LADOS) { const n = lados.slice(); n[busca[k]] = l; rec(k + 1, n); }
    };
    rec(0, atual);
    res.sort((a, b) => (Math.round(b[0]) - Math.round(a[0])) || (b[2] - a[2]));
    out.melhores = res.slice(0, 14).map(([f, t, m, n]) => f.toFixed(1) + ' px (média das 8 menores ' + m.toFixed(1) + ', ' + n + ' troca(s)) | ' + t);
  }
  return out;
}"""

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto(U, wait_until="networkidle")
    pg.evaluate("document.fonts.ready")
    r = pg.evaluate(JS, {"cidades": cidades, "busca": busca, "centros": centros})
    b.close()
print("fonte:", r["fonte"])
print("câmeras:", [cidades[c]["name"] for c in centros])
print("lados:", r["atual"])
print("menor folga:", r["pior"], "px |", r["onde"])
print("pares mais apertados:")
for l in r["apertados"]:
    print("  ", l)
if r["melhores"]:
    print("melhores arranjos:")
    for l in r["melhores"]:
        print("  ", l)
if float(r["pior"]) < 4:
    sys.exit("folga menor que 4 px: troque o lado de um dos nomes (veja --busca)")
