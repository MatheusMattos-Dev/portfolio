/**
 * Páginas para negócios locais: clientes, exemplos e números.
 *
 * Regra: só entra o que é verdade e foi conferido. Clientes são quem pagou.
 * Exemplos são páginas montadas para apresentar a ideia ao negócio, ainda sem
 * contrato — por isso aparecem com o selo "Exemplo", nunca como cliente.
 * Só entram as páginas mais fortes (pedido do Matheus em 31/12: "sempre exiba as melhores páginas"), de quem já
 * recebeu a página e sem regra de "não mostrar" a concorrente que receba o portfólio.
 * Capturas em public/projects/locais/<slug>.jpg (1440x900) e <slug>-m.jpg
 * (celular, 390x844 em 2x), geradas a partir das páginas no ar.
 * Depois de criar ou trocar um print de celular, rode `node scripts/build_topos.js`: ele atualiza
 * app/data/topos.ts, a cor do alto de cada página, usada pelo celular desenhado nos cartões.
 */

export type LocalSite = {
  slug: string;
  name: string;
  niche: string;
  city: string;
  url: string;
  /** Uma frase sobre o que a página faz de diferente. */
  summary: string;
  /** Recursos que o dono de negócio entende de cara. */
  highlights: string[];
};

export type Client = LocalSite & {
  /** O que o pacote entregou além da página. */
  delivered: string[];
};

/** WhatsApp do Matheus, com mensagem pronta para quem chega pelo portfólio. */
export const whatsappNumber = "5555991693698";

export const whatsappLink =
  `https://wa.me/${whatsappNumber}?text=` +
  encodeURIComponent(
    "Oi, Matheus! Vi teu portfólio e quero uma página pro meu negócio."
  );

export const clients: Client[] = [
  {
    slug: "eficaz",
    name: "Eficaz Contabilidade",
    niche: "Contabilidade",
    city: "São Borja",
    url: "https://www.eficazcontabilidadesb.com.br/",
    summary:
      "Contabilidade rural e empresarial: a página separa produtor rural, Lucro Real, Lucro Presumido, Simples Nacional e MEI, e cada caminho termina numa conversa no WhatsApp.",
    highlights: ["Domínio próprio", "Já aparece no Google", "Botões por perfil de cliente"],
    delivered: [
      "Domínio .com.br próprio",
      "Google Search Console e sitemap",
      "Google Analytics contando cada clique no WhatsApp",
      "Site no perfil do Google e link de avaliação",
      "Um caminho para cada cliente: produtor rural, empresas e MEI",
    ],
  },
  {
    slug: "ecosolar",
    name: "Eco Engenharia Solar",
    niche: "Energia solar",
    city: "São Luiz Gonzaga",
    url: "https://www.ecoengenhariasolar-rs.com.br/",
    summary:
      "Energia solar para casa, empresa e propriedade rural nas Missões. Fotos de drone das obras, mapa das cidades atendidas e um pedido de análise que já leva o valor da conta de luz para o WhatsApp.",
    highlights: ["Domínio próprio", "Mapa das obras nas Missões", "Análise da conta de luz"],
    delivered: [
      "Domínio .com.br próprio",
      "Google Search Console e sitemap",
      "Google Analytics contando cada clique no WhatsApp",
      "Site no perfil do Google e botão de avaliação",
      "Fotos de drone das obras e mapa das cidades atendidas",
    ],
  },
  {
    slug: "trn",
    name: "TRN Autocar",
    niche: "Oficina mecânica",
    city: "Alegrete",
    url: "https://www.trnautocar.com.br/",
    summary:
      "Oficina multimarcas especialista em Nissan, Renault e Peugeot. O cliente marca o que o carro está fazendo e já chega no WhatsApp com o recado pronto.",
    highlights: ["Domínio próprio", "\"O que o meu carro tem?\"", "Contador da correia dentada"],
    delivered: [
      "Domínio .com.br próprio",
      "Google Search Console e sitemap",
      "Google Analytics contando cada clique no WhatsApp",
      "Página com fotos e vídeos reais da oficina",
      "Artes de divulgação para Instagram e status",
    ],
  },
  {
    slug: "fagundes",
    name: "Fagundes Manutenção",
    niche: "Elétrica e caça-vazamentos",
    city: "Alegrete",
    url: "https://www.fagundesmanutencao.com.br/",
    summary:
      "Acha vazamento dentro da parede sem quebra-quebra. A página mostra a foto real da câmera térmica e monta o pedido de orçamento com o serviço e a urgência.",
    highlights: ["Domínio próprio", "Imagem térmica real", "Checklist de sinais de vazamento"],
    delivered: [
      "Domínio .com.br próprio",
      "Google Search Console e sitemap",
      "Google Analytics contando cada clique no WhatsApp",
      "Página com as fotos reais dos serviços",
      "Pedido de orçamento direto no WhatsApp",
    ],
  },
  {
    slug: "val",
    name: "Val Mega Hair",
    niche: "Salão de beleza",
    city: "São Borja",
    url: "https://www.valmegahairsb.com.br/",
    summary:
      "Especialista em mega hair e cor. As transformações reais das clientes aparecem numa galeria interativa, e a avaliação do cabelo é marcada direto no WhatsApp.",
    highlights: ["Galeria de transformações", "Avaliação pelo WhatsApp"],
    delivered: [
      "Domínio .com.br próprio",
      "Google Search Console e Google Analytics",
      "Página com as transformações reais das clientes",
      "Avaliação do cabelo marcada direto no WhatsApp",
      "Link na bio do Instagram",
    ],
  },
  {
    slug: "luvie",
    name: "Luvie Odontologia & Saúde",
    niche: "Odontologia",
    city: "Caçapava do Sul",
    url: "https://www.luvieodontologia.com.br/",
    summary:
      "Clínica da Dra. Charllene Messias, com 20 anos de odontologia. Os 10 procedimentos da clínica levam ao WhatsApp com a pergunta pronta, e o pedido de avaliação já sai com o melhor horário.",
    highlights: ["Domínio próprio", "Fotos do ensaio da clínica", "Avaliação pelo WhatsApp"],
    delivered: [
      "Domínio .com.br próprio",
      "Google Search Console e sitemap",
      "Google Analytics contando cada clique no WhatsApp",
      "Logo, fontes, cores e fotos do ensaio da clínica",
      "Os 10 procedimentos, cada um com a pergunta pronta no WhatsApp",
    ],
  },
  {
    slug: "gps",
    name: "GPS Auto Socorro",
    niche: "Guincho 24h",
    city: "Santa Rosa",
    url: "https://www.guinchogps.com.br/",
    summary:
      "Guincho 24 horas com plataforma em Santa Rosa. Quem está com o carro parado chama pelo WhatsApp com a mensagem pronta, e a ficha de chamado já manda o serviço, o veículo e a localização.",
    highlights: ["Domínio próprio", "Ficha de chamado", "Mapa das rotas"],
    delivered: [
      "Domínio .com.br próprio",
      "Google Search Console e sitemap",
      "Google Analytics contando cada clique no WhatsApp",
      "Ficha de socorro e de transporte direto no WhatsApp",
      "Fotos reais dos atendimentos, com as placas desfocadas",
    ],
  },
  {
    slug: "henrique",
    name: "HM Eletricista",
    niche: "Eletricista",
    city: "Santa Maria",
    url: "https://www.hmeletricista.com.br/",
    summary:
      "A parte elétrica de casas, prédios, comércios e indústrias, em Santa Maria e na Região Central. Na abertura, as casas que o Henrique iluminou apagam e acendem uma a uma, e o orçamento já sai pronto no WhatsApp.",
    highlights: ["Domínio próprio", "Casas que apagam e acendem", "Orçamento pelo WhatsApp"],
    delivered: [
      "Domínio .com.br próprio",
      "Google Search Console e sitemap",
      "Google Analytics contando cada clique no WhatsApp",
      "Abertura com as casas que ele iluminou, apagando e acendendo",
      "Botão de orçamento direto no WhatsApp, com a mensagem pronta",
    ],
  },
  {
    slug: "jp",
    name: "JP Guinchos",
    niche: "Guincho 24h",
    city: "Santa Maria",
    url: "https://www.jpguinchossm.com.br/",
    summary:
      "Guincho 24 horas com plataforma em Santa Maria, com base no Km Três. Quem está com o carro parado na rua, muitas vezes com pouca bateria, abre o chamado já na primeira tela: toca no veículo, diz onde ele está e a mensagem sai pronta no WhatsApp.",
    highlights: ["Domínio próprio", "Chamado na primeira tela", "WhatsApp ou ligação"],
    delivered: [
      "Domínio .com.br próprio",
      "Google Search Console e sitemap",
      "Google Analytics contando cada chamado no WhatsApp e cada ligação",
      "Site no perfil do Google",
      "Chamado pelo WhatsApp no topo, com o veículo e o local",
    ],
  },
];

export const examples: LocalSite[] = [
  {
    slug: "sabor",
    name: "Sabor de La Mamma",
    niche: "Cantina italiana",
    city: "Santiago",
    url: "https://sabor-de-la-mamma-demo.vercel.app/",
    summary: "Massa feita na casa e rodízio de massas no Centro de Santiago. O prato gira na abertura, o cliente monta o prato dele e a reserva da mesa chega pronta no WhatsApp.",
    highlights: ["Prato em 3D", "Monta teu prato"],
  },
  {
    slug: "tiana",
    name: "Psicóloga Tiana Freitas",
    niche: "Psicologia",
    city: "Santa Maria",
    url: "https://tiana-freitas-demo.vercel.app/",
    summary: "Terapia Cognitivo-Comportamental no Centro de Santa Maria e online. A página explica a TCC em poucas palavras, e a pessoa monta a primeira mensagem antes de mandar no WhatsApp.",
    highlights: ["Presencial e online", "Mensagem pronta"],
  },
  {
    slug: "essenza",
    name: "ESSENZA by Michel Siqueira",
    niche: "Penteado e maquiagem",
    city: "São Borja",
    url: "https://essenza-michel-demo.vercel.app/",
    summary: "Penteado, maquiagem e mechas para noivas, debutantes e formandas. As produções da equipe em galeria, e a produção montada na página chega pronta no WhatsApp.",
    highlights: ["Noivas e debutantes", "Monte a sua produção"],
  },
  {
    slug: "simone",
    name: "Simone Moreira Podologia",
    niche: "Podologia",
    city: "Santa Maria",
    url: "https://simone-moreira-demo.vercel.app/",
    summary: "15 anos tratando unha encravada, verruga plantar e os pezinhos de bebês e crianças. O pedido de horário é montado na página e chega pronto no WhatsApp.",
    highlights: ["Podopediatria", "Pedido de horário"],
  },
  {
    slug: "ritualite",
    name: "Bioma Ritualité",
    niche: "Hair spa e terapia capilar",
    city: "Cerro Largo",
    url: "https://bioma-ritualite-demo.vercel.app/",
    summary: "Hair spa que começa pela avaliação do couro cabeludo. A cliente marca o que o cabelo está pedindo e monta o ritual dela, e ainda pode dar a experiência de presente.",
    highlights: ["Monte seu ritual", "Cartão presente"],
  },
  {
    slug: "natalia",
    name: "Natália Righi · Darma Estúdio",
    niche: "Tatuagem fineline",
    city: "Santa Maria",
    url: "https://natalia-righi-demo.vercel.app/",
    summary: "Tatuagem autoral em traço fino: a cliente toca no lugar do corpo, conta a ideia e o tamanho, e o pedido de orçamento chega completo no WhatsApp.",
    highlights: ["Orçamento pelo corpo", "Galeria por tema"],
  },
  {
    slug: "gabriel",
    name: "Gabriel Opitz Música",
    niche: "Aulas de música",
    city: "Santa Maria",
    url: "https://gabriel-opitz-demo.vercel.app/",
    summary: "Aulas de guitarra, violão, baixo e outras cordas, no Bonfim ou online. O aluno escolhe o instrumento, conhece a trajetória do professor e marca a primeira aula grátis.",
    highlights: ["Primeira aula grátis", "Trajetória do professor"],
  },
  {
    slug: "suelen",
    name: "Dra. Suelen Abdallah",
    niche: "Biomedicina estética",
    city: "Ibirubá",
    url: "https://suelen-abdallah-demo.vercel.app/",
    summary: "Harmonização facial, tricologia e gerenciamento de pele. Tudo começa por uma avaliação: a paciente escolhe a área e o melhor período, e o pedido chega no WhatsApp.",
    highlights: ["Rosto, pele e fios", "Escolha da área"],
  },
  {
    slug: "mccardoso",
    name: "MC Metalúrgica Cardoso",
    niche: "Serralheria",
    city: "Santa Maria",
    url: "https://mc-cardoso-demo.vercel.app/",
    summary: "Portões, coberturas e estruturas em aço com as fotos reais das obras, e um montador de orçamento que manda o pedido pronto para o WhatsApp.",
    highlights: ["Obras reais", "Montador de orçamento"],
  },
  {
    slug: "devargas",
    name: "De Vargas Refrigeração",
    niche: "Climatização",
    city: "Uruguaiana",
    url: "https://devargas-refrigeracao-demo.vercel.app/",
    summary: "Ar-condicionado na cidade e no campo, desde 2012. O cliente toca na peça para ver o que a equipe faz nela, vê as fotos dos serviços e monta o pedido para o WhatsApp.",
    highlights: ["Toque na peça", "Atendimento rural"],
  },
  {
    slug: "encruza",
    name: "Encruza Bar",
    niche: "Bar",
    city: "Santa Maria",
    url: "https://encruza-bar-demo.vercel.app/",
    summary: "O bar do povo no Centro: a programação de cada noite da semana, a galeria das festas e a reserva de mesa para a galera pelo WhatsApp.",
    highlights: ["Agenda da semana", "Reserva de mesa"],
  },
  {
    slug: "flores",
    name: "Desentupidora Flores e Trindade",
    niche: "Desentupidora",
    city: "Santa Maria",
    url: "https://flores-trindade-demo.vercel.app/",
    summary: "Há 25 anos em Santa Maria, 24 horas por dia. O cliente marca o que entupiu e se é urgente, e o pedido chega pronto no WhatsApp.",
    highlights: ["24 horas", "Pedido por sintoma"],
  },
];

/**
 * Números conferidos em 31/12/2026 (curl 200 em cada endereço dos 106 projetos da Vercel). Atualize quando mudarem.
 * 105 projetos no ar = 91 páginas para negócios (as da Vercel, com os domínios da Eficaz, da Eco, da TRN, do Fagundes,
 * da Luvie, da Val, da GPS, da HM Eletricista e da JP Guinchos no lugar do endereço da Vercel) + 14 projetos próprios:
 * Solved Scale, Avaliação Preventiva (fora da Vercel), App Master Class (HYROX), HYROX app, oferta HYROX Início de Mês, Take Um,
 * IA no Balcão, Heróis de Crochê, TikTok Shop Studio, Universo Natalino, Passeio 3D, Passeio 3D Munich, a página de
 * venda do Prospect IA e a SOS Ferramenta em Casa. O portfólio não conta, nem o projeto antigo munich-3d (sem página).
 * Entraram em 23–26/11: Gabriel Opitz, Luvie (com domínio), Tiana Freitas, Maria Centro de Beleza,
 * SM Higienizações, Gabriela Tavares, Marta, JP Guinchos e Aline Massoterapeuta.
 * A Marta saiu da lista de clientes em 07/12, a pedido do Matheus; depois a página dela saiu do ar e deixou de contar.
 * Entraram em 29/11–01/12: Desentupidora Real, Gold Service, GPS (com domínio), Dra. Fábia Benetti
 * e J.A Soluções Elétricas. A Val passou para o domínio dela.
 * Entraram em 02/12–08/12: Bioma Ritualité, Elizabet da Silva, Xis Tudo, Mecânica São Pedro, Andreia Martinazzo,
 * Ana Patrícia Beauty, Sabor de La Mamma, Camponogara Odontologia, Essenza Atelier, Espaço Marlisa,
 * Suelen Abdallah e Espaço Dellas. A HM Eletricista (Henrique) passou para o domínio dele.
 * Entraram em 10/12–18/12: Giordana Furini, Carol Decker, Planeja Odonto, Janine Moraes, C&A Beauty Studio,
 * Júlia Borowsky, Santa Lash, Patricia Andrade, Amanda Klimick, Studio Tamara Unhas, Dra. Iguiane Fontana,
 * Miriane Oliveira, Espaço Vitta e Bárbara Cordeiro. A JP Guinchos passou para o domínio dela (17/12) e virou cliente.
 * Entraram em 21/12–28/12: Estecontab, Pit Stop Guinchos, Eretec, Chaveiro Papaléguas, Alessandro Eletricista,
 * Quevedo Soluções, Guincho do Confirmado, Adri Espaço Mulher e Nenicar.
 * Cidades das 91 páginas: São Borja, Alegrete, Uruguaiana, São Luiz Gonzaga, Itaqui, Santo Ângelo,
 * Santa Maria, Santa Rosa, Caçapava do Sul, São Pedro do Sul, Frederico Westphalen, Horizontina,
 * Cerro Largo, Agudo, Faxinal do Soturno, Santiago, Restinga Sêca, Tapera, Ibirubá, Sarandi, Arroio do Tigre,
 * Sobradinho, Cachoeira do Sul, São Gabriel, Santa Cruz do Sul, Mata, Carazinho, Farroupilha, Ijuí, Osório, Erechim,
 * Bento Gonçalves, Guaíba, Sapucaia do Sul, Gravataí, Cachoeirinha e Parobé.
 * O globo mostra as 10 primeiras; as outras 27 ainda não estão nele.
 */
export const stats: { value: number; prefix?: string; label: string; live?: boolean }[] = [
  { value: 105, label: "projetos no ar hoje: sites, apps e páginas de venda", live: true },
  { value: 91, label: "páginas feitas para negócios locais" },
  { value: 37, label: "cidades, de São Borja a Osório" },
  { value: 5, prefix: "+", label: "anos desenvolvendo para a web" },
];

export const steps = [
  {
    title: "Exemplo sem compromisso",
    text: "Eu monto uma página de exemplo com as fotos reais do seu negócio, tiradas do Google e do Instagram, para você ver como fica antes de decidir.",
  },
  {
    title: "Ajustes do teu jeito",
    text: "Você me diz o que trocar: texto, foto, serviço. Eu ajusto até ficar do jeito que você quer mostrar.",
  },
  {
    title: "Domínio próprio e no ar",
    text: "A página ganha o endereço .com.br do seu negócio, e cada botão leva o cliente direto para o seu WhatsApp com a mensagem pronta.",
  },
  {
    title: "No Google",
    text: "Cadastro a página no Google, ligo ao seu perfil no Maps e no Instagram e acompanho os cliques. Ajustes nos 30 primeiros dias por minha conta.",
  },
];
