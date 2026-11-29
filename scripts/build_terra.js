/*
 * Gera as texturas da Terra do globo da seção "Captação" (public/globe/*.webp) a partir das imagens
 * Blue Marble Next Generation da NASA (dezembro de 2004, com relevo e batimetria; uso livre, crédito à NASA).
 *
 * Uso: node scripts/build_terra.js <mundo.jpg> <tile B2.jpg> public/globe
 *
 *   mundo  world.topo.bathy.200412.3x5400x2700.jpg       (2,4 MB)  o planeta inteiro
 *   B2     world.topo.bathy.200412.3x21600x21600.B2.jpg  (46,6 MB) lon -90..0, lat 0..-90, 500 m por pixel
 *   Fonte: https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/december/
 *   (os originais ficam em .ref/, fora do Git e do site)
 *
 * Saída:
 *   terra-mundo.webp     4096x2048  o planeta: lon -180..180, lat 90..-90
 *   terra-mundo-2k.webp  2048x1024  o mesmo, para telas pequenas
 *   terra-sul.webp       2048x2048  América do Sul: caixa SUL
 *   terra-sul-1k.webp    1024x1024  a mesma, para telas pequenas
 *   terra-rs.webp        2048x2048  Rio Grande do Sul e vizinhos: caixa RS
 * As caixas (lon oeste, lon leste, lat norte, lat sul) têm de ser as mesmas de app/components/local/globe/earth.ts.
 */
const path = require("path");
const sharp = require("sharp");

const [mundo, b2, saida] = process.argv.slice(2);
if (!mundo || !b2 || !saida) {
  console.error("Uso: node scripts/build_terra.js <mundo.jpg> <tile B2.jpg> <pasta de saída>");
  process.exit(1);
}

const SUL = [-78, -30, 0, -54];
const RS = [-61.5, -46.5, -24, -36.5];
const PX = 240; // pixels por grau no tile B2 (21600 px para 90 graus)

/** Recorta uma caixa em graus do tile B2 (canto de cima à esquerda em lon -90, lat 0). */
function recorte([oeste, leste, norte, sul]) {
  return {
    left: Math.round((oeste + 90) * PX),
    top: Math.round(-norte * PX),
    width: Math.round((leste - oeste) * PX),
    height: Math.round((norte - sul) * PX),
  };
}

async function gerar(nome, entrada, caixa, w, h, quality) {
  let img = sharp(entrada, { limitInputPixels: false });
  if (caixa) img = img.extract(recorte(caixa));
  const arq = path.join(saida, nome);
  const info = await img.resize(w, h, { fit: "fill", kernel: "lanczos3" }).webp({ quality, effort: 6 }).toFile(arq);
  console.log(nome.padEnd(22), `${info.width}x${info.height}`, (info.size / 1024).toFixed(0) + " KB");
}

(async () => {
  await gerar("terra-mundo.webp", mundo, null, 4096, 2048, 78);
  await gerar("terra-mundo-2k.webp", mundo, null, 2048, 1024, 78);
  await gerar("terra-sul.webp", b2, SUL, 2048, 2048, 76);
  await gerar("terra-sul-1k.webp", b2, SUL, 1024, 1024, 76);
  await gerar("terra-rs.webp", b2, RS, 2048, 2048, 80);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
