/**
 * Páginas para negócios locais: clientes, exemplos e números.
 *
 * Regra: só entra o que é verdade e foi conferido. Clientes são quem pagou.
 * Exemplos são páginas montadas para apresentar a ideia ao negócio, ainda sem
 * contrato — por isso aparecem com o selo "Exemplo", nunca como cliente.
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
    slug: "mccardoso",
    name: "MC Metalúrgica Cardoso",
    niche: "Serralheria",
    city: "Santa Maria",
    url: "https://mc-cardoso-demo.vercel.app/",
    summary: "Portões, coberturas e estruturas em aço com as fotos reais das obras, e um montador de orçamento que manda o pedido pronto para o WhatsApp.",
    highlights: ["Obras reais", "Montador de orçamento"],
  },
  {
    slug: "tecnofrio",
    name: "Tecnofrio Climatização",
    niche: "Climatização",
    city: "Santa Maria",
    url: "https://tecnofrio-demo.vercel.app/",
    summary: "Instalação, limpeza e conserto de ar-condicionado. Um termômetro mostra o filtro sujando, e as empresas têm uma seção própria para o contrato de PMOC.",
    highlights: ["Termômetro da limpeza", "PMOC para empresas"],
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
    slug: "natalia",
    name: "Natália Righi · Darma Estúdio",
    niche: "Tatuagem fineline",
    city: "Santa Maria",
    url: "https://natalia-righi-demo.vercel.app/",
    summary: "Tatuagem autoral em traço fino: a cliente toca no lugar do corpo, conta a ideia e o tamanho, e o pedido de orçamento chega completo no WhatsApp.",
    highlights: ["Orçamento pelo corpo", "Galeria por tema"],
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
  {
    slug: "thais",
    name: "Studio Thais Soares",
    niche: "Sobrancelhas",
    city: "Uruguaiana",
    url: "https://thais-soares-demo.vercel.app/",
    summary: "Antes e depois para arrastar em cada técnica de sobrancelha e lábios, e o horário montado com o serviço escolhido, direto no WhatsApp.",
    highlights: ["Antes e depois", "Monte seu horário"],
  },
  {
    slug: "optica",
    name: "Óptica Líder",
    niche: "Ótica",
    city: "São Borja",
    url: "https://optica-lider-demo-one.vercel.app/",
    summary: "Vitrine de óculos com filtros por estilo e o botão \"Quero esse\" que leva o modelo direto ao WhatsApp.",
    highlights: ["Vitrine", "Filtros por estilo"],
  },
  {
    slug: "aline",
    name: "Espaço AS — Aline Nail Designer",
    niche: "Unhas",
    city: "São Borja",
    url: "https://aline-nail-demo.vercel.app/",
    summary: "\"Monte suas unhas\": a cliente escolhe formato e acabamento, vê a prévia e manda o pedido com o dia e o período.",
    highlights: ["Prévia da unha", "Antes e depois"],
  },
  {
    slug: "mundopet",
    name: "Mundo Pet",
    niche: "Pet shop e veterinária",
    city: "Alegrete",
    url: "https://mundo-pet-demo.vercel.app/",
    summary: "Banho e tosa com comparativo de antes e depois e a ficha do pet que já chega preenchida no WhatsApp.",
    highlights: ["Antes e depois", "Ficha do pet"],
  },
  {
    slug: "koltermann",
    name: "Koltermann Peças Agrícolas",
    niche: "Peças agrícolas",
    city: "São Borja",
    url: "https://koltermann-demo.vercel.app/",
    summary: "Tour 360° pela loja, montado com as fotos do próprio Google, e catálogo filtrado por lavoura, oficina e dia a dia.",
    highlights: ["Tour 360°", "Catálogo com filtros"],
  },
  {
    slug: "danubia",
    name: "Studio Danúbia Gonçalves",
    niche: "Estética e depilação a laser",
    city: "Itaqui",
    url: "https://danubia-goncalves-demo.vercel.app/",
    summary: "Mapa do corpo para montar a avaliação de depilação a laser: a cliente toca nas áreas e a mensagem chega pronta no WhatsApp.",
    highlights: ["Mapa do corpo", "Laser Hakon 4D"],
  },
  {
    slug: "simao",
    name: "Simão Vidros e Esquadrias",
    niche: "Vidraçaria",
    city: "São Borja",
    url: "https://simao-vidros-demo.vercel.app/",
    summary: "Destaque Melhor Vidraçaria de São Borja: obras reais em galeria e o status de aberto ou fechado na hora.",
    highlights: ["Galeria de obras", "Aberto agora"],
  },
  {
    slug: "maise",
    name: "Maíse Rodrigues Coelho",
    niche: "Advocacia trabalhista",
    city: "Alegrete",
    url: "https://maise-advocacia-demo.vercel.app/",
    summary: "Página dentro das regras da OAB, com um verificador do WhatsApp oficial para o cliente não cair em golpe.",
    highlights: ["Regras da OAB", "Anti-golpe"],
  },
  {
    slug: "cesar",
    name: "Cesar Auto Center",
    niche: "Alinhamento e pneus",
    city: "Uruguaiana",
    url: "https://cesar-auto-center-demo.vercel.app/",
    summary: "Alinhamento 3D, pneus e suspensão, em português e em espanhol para os clientes argentinos.",
    highlights: ["Português e espanhol", "Agendamento"],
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
