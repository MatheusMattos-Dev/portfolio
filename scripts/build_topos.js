/*
 * A cor do alto de cada página no celular.
 *
 * O aparelho desenhado (app/components/local/PhoneReal.tsx) pinta a barra de status com a cor do alto da
 * página, como o navegador do celular faz. Este script lê os prints public/projects/locais/<slug>-m.jpg e
 * escreve app/data/topos.ts com a cor (a mediana das primeiras linhas, para um ícone ou logo no canto não
 * puxar a conta) e se ela é clara (aí a hora e os ícones saem escuros).
 *
 * Rode depois de criar ou trocar um print:  node scripts/build_topos.js
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const DIR = path.join(__dirname, "..", "public", "projects", "locais");
const SAIDA = path.join(__dirname, "..", "app", "data", "topos.ts");
const LINHAS = 6;

const mediana = (v) => {
  const o = Array.from(v).sort((a, b) => a - b);
  return o[o.length >> 1];
};
const hex = (n) => n.toString(16).padStart(2, "0");

(async () => {
  const arquivos = fs.readdirSync(DIR).filter((f) => f.endsWith("-m.jpg")).sort();
  const linhas = [];
  for (const f of arquivos) {
    const slug = f.slice(0, -"-m.jpg".length);
    const img = sharp(path.join(DIR, f));
    const { width } = await img.metadata();
    const { data, info } = await img.extract({ left: 0, top: 0, width, height: LINHAS }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const canais = [[], [], []];
    for (let i = 0; i < data.length; i += info.channels) for (let c = 0; c < 3; c++) canais[c].push(data[i + c]);
    const [r, g, b] = canais.map(mediana);
    const claro = 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
    linhas.push(`  ${JSON.stringify(slug)}: { topo: "#${hex(r)}${hex(g)}${hex(b)}", claro: ${claro} },`);
  }
  const texto = [
    "/* Gerado por scripts/build_topos.js a partir dos prints <slug>-m.jpg. Não edite à mão: rode o script. */",
    "",
    "/** A cor do alto de cada página no celular e se ela é clara. */",
    "export const topos: Record<string, { topo: string; claro: boolean }> = {",
    ...linhas,
    "};",
    "",
  ].join("\n");
  fs.writeFileSync(SAIDA, texto);
  console.log(`${arquivos.length} páginas -> ${path.relative(path.join(__dirname, ".."), SAIDA)}`);
})();
