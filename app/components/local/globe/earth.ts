/*
 * A Terra de verdade por baixo do globo da seção "Captação".
 *
 * Um canvas WebGL2 do tamanho do disco, entre o corpo do disco (CSS) e o canvas 2D do motor.
 * Ele não tem câmera própria: a cada quadro recebe do motor a mesma base (X, Y, Z) e o mesmo zoom
 * que posicionam os pinos, então a imagem e o desenho ficam sempre um em cima do outro.
 *
 * Três texturas da NASA (Blue Marble, geradas por scripts/build_terra.js), da mais larga à mais fina:
 * o planeta, a América do Sul e o Rio Grande do Sul com os vizinhos. A mais fina vale onde existe;
 * como todas vêm da mesma imagem, a emenda não aparece. O planeta chega primeiro e já entra; as outras
 * duas chegam depois e só deixam o mergulho mais nítido.
 *
 * Sem WebGL2, com a textura ainda baixando ou se o contexto cair, mix() devolve 0 e o motor continua
 * desenhando o globo de pontos, como antes.
 */

/** Caixas das texturas regionais: [lon oeste, lon leste, lat norte, lat sul]. As mesmas de scripts/build_terra.js. */
const SUL = [-78, -30, 0, -54];
const RS = [-61.5, -46.5, -24, -36.5];

/** O meio da caixa do RS como direção no mundo (x, y, z): o céu fica limpo em volta do destino do mergulho. */
const ALVO = (() => {
  const lon = ((RS[0] + RS[1]) / 2) * (Math.PI / 180);
  const lat = ((RS[2] + RS[3]) / 2) * (Math.PI / 180);
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)].map((v) => v.toFixed(4)).join(", ");
})();

const VERSAO = "1"; // muda quando as texturas mudarem (elas são servidas com cache longo)

export type Earth = {
  /** A textura do planeta já chegou e o contexto está de pé. */
  ready(): boolean;
  /** 0 enquanto a Terra não pode aparecer; sobe até 1 depois que a primeira textura chega. */
  mix(): number;
  /** Lado do disco em px de CSS e a densidade da tela. */
  resize(size: number, dpr: number): void;
  /** Desenha com a base da câmera do motor (Xx, Xy, Xz, Yx, Yy, Yz, Zx, Zy, Zz), o zoom e o relógio. */
  draw(base: ArrayLike<number>, s: number, T: number): void;
  /** Chamado quando algo muda fora do relógio (uma textura chegou, o contexto caiu): peça um novo quadro. */
  onChange: (() => void) | null;
  destroy(): void;
};

const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;      // tamanho do canvas, em px
uniform float uS;       // zoom: o raio da esfera é uRes.x / 2 * uS
uniform vec3 uX, uY, uZ; // base da câmera, em coordenadas do mundo
uniform sampler2D uW, uM, uG; // planeta, América do Sul, RS
uniform vec4 uMB, uGB;  // caixas: lon oeste, lat norte, 1 / largura, 1 / altura (graus)
uniform float uHasM, uHasG;
uniform float uFar;     // 1 com o planeta inteiro no disco, 0 de perto
uniform float uCloud;   // quanto de nuvem (some no mergulho)
uniform float uTime;
out vec4 o;
const float PI = 3.141592653589793;
const vec3 SOL = vec3(-0.46, 0.52, 0.72); // de cima, à esquerda, um pouco de frente (espaço da tela)
const vec3 ALVO = vec3(${ALVO}); // o meio do RS, no mundo

float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * ruido(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
/** 1 dentro da caixa da textura, caindo a 0 perto da borda. */
float caixa(vec2 uv) { vec2 d = min(uv, 1.0 - uv); return smoothstep(0.0, 0.04, d.x) * smoothstep(0.0, 0.04, d.y); }

void main() {
  float raio = 0.5 * uRes.x * uS;
  vec2 q = (gl_FragCoord.xy - 0.5 * uRes) / raio;
  float q2 = dot(q, q);
  float z = sqrt(max(0.0, 1.0 - q2));
  vec3 n = normalize(q.x * uX + q.y * uY + z * uZ);
  float lat = asin(clamp(n.z, -1.0, 1.0));
  float lon = atan(n.y, n.x);

  // planeta: a emenda em 180 graus some com o gradiente tirado da parametrização que não salta ali
  vec2 uvA = vec2(lon / (2.0 * PI) + 0.5, 0.5 - lat / PI);
  vec2 uvB = vec2(fract(uvA.x + 0.5) - 0.5, uvA.y);
  bool a = fwidth(uvA.x) <= fwidth(uvB.x);
  vec3 cor = textureGrad(uW, uvA, a ? dFdx(uvA) : dFdx(uvB), a ? dFdy(uvA) : dFdy(uvB)).rgb;

  vec2 ll = vec2(degrees(lon), degrees(lat));
  vec2 uvM = vec2((ll.x - uMB.x) * uMB.z, (uMB.y - ll.y) * uMB.w);
  vec2 uvG = vec2((ll.x - uGB.x) * uGB.z, (uGB.y - ll.y) * uGB.w);
  vec3 cM = texture(uM, uvM).rgb;
  vec3 cG = texture(uG, uvG).rgb;
  cor = mix(cor, cM, uHasM * caixa(uvM));
  cor = mix(cor, cG, uHasG * caixa(uvG));

  // o oceano é o que tem mais azul que o resto: é onde o sol brilha
  float mar = smoothstep(0.03, 0.14, cor.b - max(cor.r, cor.g));

  // nuvens só de longe: um ruído em camadas que anda devagar em volta do planeta
  if (uCloud > 0.003) {
    // dois ruídos em camadas (um entorta o outro): barato o bastante para qualquer celular
    vec3 pn = n * 2.6 + vec3(uTime * 0.012, 0.0, uTime * 0.007);
    float w = fbm(pn * 1.6 + 3.1);
    float d = fbm(pn + 1.7 * vec3(w, 0.7 * w + 0.15, 0.0));
    float faixa = 0.75 + 0.25 * cos(lat * 4.0); // mais nuvem no equador e nas latitudes médias
    float nuvem = smoothstep(0.5, 0.72, d * faixa + 0.03);
    // céu limpo em volta do destino: sem nuvem em cima do Brasil na hora do mergulho (limpo até 28 graus do RS, cheio a partir de 46)
    nuvem *= 1.0 - smoothstep(0.695, 0.883, dot(n, ALVO));
    cor = mix(cor, vec3(0.97, 0.98, 1.0), nuvem * uCloud);
    mar *= 1.0 - nuvem * uCloud;
  }

  // luz: de longe o disco é uma bola iluminada de um lado; de perto o chão é plano e a luz é uma só
  vec3 nv = vec3(q, z);
  float luz = clamp(dot(nv, SOL), 0.0, 1.0);
  cor *= mix(1.0, 0.36 + 0.82 * luz, uFar);
  vec3 h = normalize(SOL + vec3(0.0, 0.0, 1.0));
  cor += vec3(1.0, 0.96, 0.88) * pow(max(dot(nv, h), 0.0), 48.0) * mar * 0.42 * uFar;
  // atmosfera: um azul claro que cresce na borda do planeta
  float borda = pow(1.0 - z, 2.4);
  cor = mix(cor, vec3(0.5, 0.74, 1.0), borda * 0.62 * uFar * (0.35 + 0.65 * luz));
  // de perto, um pouco mais de luz para o relevo aparecer por baixo dos nomes
  cor = mix(cor, pow(cor, vec3(0.84)) * 1.08, 1.0 - uFar);

  float dentro = 1.0 - smoothstep(1.0 - 2.0 / raio, 1.0, sqrt(q2));
  o = vec4(cor * dentro, dentro);
}`;

export function createEarth(canvas: HTMLCanvasElement, opts: { small: boolean }): Earth | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false });
  if (!gl) return null;

  const compila = (tipo: number, fonte: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = compila(gl.VERTEX_SHADER, VERT);
  const fs = compila(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  // um triângulo que cobre a tela inteira
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = (nome: string) => gl.getUniformLocation(prog, nome);
  const u = {
    res: U("uRes"), s: U("uS"), x: U("uX"), y: U("uY"), z: U("uZ"),
    mb: U("uMB"), gb: U("uGB"), hasM: U("uHasM"), hasG: U("uHasG"),
    far: U("uFar"), cloud: U("uCloud"), time: U("uTime"),
  };
  gl.uniform1i(U("uW"), 0);
  gl.uniform1i(U("uM"), 1);
  gl.uniform1i(U("uG"), 2);
  gl.uniform4f(u.mb, SUL[0], SUL[2], 1 / (SUL[1] - SUL[0]), 1 / (SUL[2] - SUL[3]));
  gl.uniform4f(u.gb, RS[0], RS[2], 1 / (RS[1] - RS[0]), 1 / (RS[2] - RS[3]));

  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const texturas = [0, 1, 2].map((unidade) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unidade);
    gl.bindTexture(gl.TEXTURE_2D, t);
    // um pixel de oceano até a imagem chegar: a unidade nunca fica sem textura
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([6, 18, 44, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, unidade === 0 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  });

  let vivo = true;
  let caiu = false;
  let pronta = 0; // quando a textura do planeta entrou (performance.now)
  const tem = [false, false, false];
  let opacidade = -1;

  const envia = (unidade: number, img: ImageBitmap | HTMLImageElement) => {
    if (!vivo || caiu) return;
    gl.activeTexture(gl.TEXTURE0 + unidade);
    gl.bindTexture(gl.TEXTURE_2D, texturas[unidade]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    if ("close" in img) img.close();
    tem[unidade] = true;
    if (unidade === 0) {
      // um instante atrás, para mix() já sair de zero neste mesmo quadro mesmo com relógio de 1 ms
      pronta = performance.now() - 1;
      canvas.dataset.terra = "on";
    }
    api.onChange?.();
  };
  const carrega = async (url: string): Promise<ImageBitmap | HTMLImageElement> => {
    if (typeof createImageBitmap === "function") {
      try {
        const r = await fetch(url);
        if (r.ok) return await createImageBitmap(await r.blob());
      } catch {}
    }
    return new Promise((ok, erro) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => ok(im);
      im.onerror = erro;
      im.src = url;
    });
  };
  const grande = !opts.small && (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) >= 4096;
  const arquivo = (nome: string) => `/globe/${nome}.webp?v=${VERSAO}`;
  carrega(arquivo(grande ? "terra-mundo" : "terra-mundo-2k"))
    .then((img) => {
      envia(0, img);
      // as regionais só melhoram o mergulho: vêm depois do planeta
      carrega(arquivo(grande ? "terra-sul" : "terra-sul-1k")).then((i) => envia(1, i)).catch(() => {});
      carrega(arquivo("terra-rs")).then((i) => envia(2, i)).catch(() => {});
    })
    .catch(() => {});

  const perdeu = (e: Event) => {
    e.preventDefault();
    caiu = true;
    canvas.dataset.terra = "off";
    api.onChange?.();
  };
  canvas.addEventListener("webglcontextlost", perdeu);

  const sstep = (x: number, a: number, b: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  const api: Earth = {
    onChange: null,
    ready() {
      return vivo && !caiu && pronta > 0;
    },
    mix() {
      return api.ready() ? sstep(performance.now() - pronta, 0, 800) : 0;
    },
    resize(size, dpr) {
      const px = Math.max(1, Math.round(size * dpr));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }
    },
    draw(b, s, T) {
      const m = api.mix();
      if (m !== opacidade) {
        opacidade = m;
        canvas.style.opacity = String(m);
      }
      if (m <= 0) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.s, s);
      gl.uniform3f(u.x, b[0], b[1], b[2]);
      gl.uniform3f(u.y, b[3], b[4], b[5]);
      gl.uniform3f(u.z, b[6], b[7], b[8]);
      gl.uniform1f(u.hasM, tem[1] ? 1 : 0);
      gl.uniform1f(u.hasG, tem[2] ? 1 : 0);
      gl.uniform1f(u.far, 1 - sstep(s, 1.6, 4));
      gl.uniform1f(u.cloud, (1 - sstep(s, 1.03, 1.6)) * 0.62); // as nuvens somem logo no começo do mergulho
      gl.uniform1f(u.time, T);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      vivo = false;
      canvas.removeEventListener("webglcontextlost", perdeu);
      canvas.dataset.terra = "off";
      // O contexto fica de pé (o navegador o solta junto com o canvas): se o componente remontar no mesmo
      // canvas, getContext devolve este mesmo contexto, e um contexto perdido não compilaria o shader de novo.
      canvas.style.opacity = "0";
      texturas.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
  return api;
}
