// Gera os SVGs do perfil (sem dependências, Node 20+).
//   node scripts/cards.mjs projetos  -> assets/projeto-*.svg, trajetoria.svg e stack-*.svg (rode ao editar as listas abaixo)
//   node scripts/cards.mjs destaque  -> dist/destaque.svg (a Action roda sozinha)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const USER = "Martinstein7";
const FUSO = "America/Sao_Paulo";
// Repositório privado: só saem daqui totais, datas e linguagens. A descrição é escrita à mão de propósito.
const DESTAQUE = {
  repo: "projeto-dprh", nome: "Ktalents",
  texto: ["Plataforma de recrutamento com site de vagas para o candidato e sistema interno", "para o RH: pipeline por vaga, banco de talentos e análise com IA."],
};

const PROJETOS = [
  {
    // Repositório privado: sem link no README e sem "ver projeto" no card.
    arquivo: "projeto-ktalents", area: "RECRUTAMENTO & IA", nome: "Ktalents", cena: "quadro", privado: true,
    frase: "Plataforma de recrutamento de ponta a ponta.",
    texto: ["Site de vagas para o candidato e sistema interno para o RH,", "com pipeline por vaga, banco de talentos e análise com IA."],
    stack: "TypeScript · React · Node.js · SQLite", icone: "estrela",
  },
  {
    arquivo: "projeto-trilho", area: "ESTUDO & IA", nome: "Trilho", cena: "metro",
    frase: "Estude qualquer tema em um lugar só.",
    texto: ["App desktop em que a IA monta a trilha de aulas, com", "sessões cronometradas, flashcards e revisão espaçada."],
    stack: "JavaScript · Electron · SQLite · Gemini", icone: "trem",
  },
  {
    arquivo: "projeto-portal-ativos", area: "GESTÃO DE TI", nome: "Portal de Ativos",
    frase: "Inventário de TI com histórico.",
    texto: ["Notebooks, celulares e monitores", "locados: contratos e vencimentos."],
    stack: "TypeScript · Vite · Supabase", icone: "monitor",
  },
  {
    arquivo: "projeto-atmus", area: "IA & MÚSICA", nome: "Atmus",
    frase: "Do clima em texto à playlist.",
    texto: ["App desktop que cria playlists no", "Spotify. Player de música a caminho."],
    stack: "React · Tauri · Node.js · Spotify", icone: "ondas",
  },
];

// Do mais recente para o mais antigo. "ramo" desenha a linha paralela (faculdade).
const TRAJETORIA = [
  { quando: "até dez/2028", onde: "UNIP", oque: "Ciência da Computação", marca: "em paralelo", ramo: true },
  { quando: "ago/2026", onde: "Klubi", oque: "Desenvolvimento de sistemas internos (Aprendiz de TI)", marca: "HEAD" },
  { quando: "out/2025", onde: "DXC Technology", oque: "Analista de Infraestrutura" },
  { quando: "2023", onde: "Correia Revestimentos", oque: "Assistente Administrativo" },
];

// Os desenhos vêm de logos.json (Simple Icons, CC0).
const STACK = [
  ["TypeScript", "typescript", "#2f8bff"], ["React", "react", "#5fd4ff"], ["Node.js", "nodedotjs", "#2f8bff"],
  ["Java", "openjdk", "#5fd4ff"], ["Python", "python", "#2f8bff"], ["HTML5", "html5", "#5fd4ff"], ["Git", "git", "#ff2e88"],
];

const LOGOS = JSON.parse(readFileSync(new URL("./logos.json", import.meta.url), "utf8"));

// Mesma paleta do banner.svg
const C = {
  azul: "#2f8bff", ciano: "#5fd4ff", rosa: "#ff2e88", claro: "#e8f3ff",
  texto: "#a9c0e4", fraco: "#7d98c4", linha: "#1e3a6e", caixa: "#0b1a3a",
};
const MONO = "font-family=\"'JetBrains Mono','Fira Code',Consolas,'Courier New',monospace\"";
const SANS = "font-family=\"'Segoe UI',system-ui,-apple-system,Helvetica,Arial,sans-serif\"";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const corta = (s, n) => ([...s].length > n ? [...s].slice(0, n - 1).join("").trimEnd() + "…" : s);

const moldura = (w, h, titulo, miolo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(titulo)}">
  <defs>
    <linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040a1a"/><stop offset="1" stop-color="#081838"/></linearGradient>
    <pattern id="s" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="${C.ciano}" fill-opacity=".035"/></pattern>
    <style>
      /* Entradas tocam uma vez; o que é contínuo fica discreto. Sem animação, tudo aparece no estado final. */
      .digita { animation: digita .9s steps(16) .3s both } @keyframes digita { from { clip-path: inset(-10% 100% -10% 0) } to { clip-path: inset(-10% 0 -10% 0) } }
      .sobe { animation: sobe .5s cubic-bezier(.2,.8,.2,1) both } @keyframes sobe { from { opacity: 0; transform: translateY(8px) } }
      .risca { animation: risca .8s cubic-bezier(.2,.8,.2,1) .9s both; transform-box: fill-box } @keyframes risca { from { transform: scaleX(0) } }
      .volta { animation: volta 9s linear infinite } @keyframes volta { to { stroke-dashoffset: -100 } }
      .cursor { animation: pisca 1.1s steps(1) infinite } @keyframes pisca { 50% { opacity: 0 } }
      .seta { animation: seta 2.4s ease-in-out infinite } @keyframes seta { 0%,55%,100% { transform: none } 75% { transform: translateX(6px) } }
      .onda { animation: onda 1.1s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center } @keyframes onda { from { transform: scaleY(.35) } to { transform: scaleY(1.1) } }
      .linha { animation: linha 4s ease-in-out infinite; transform-box: fill-box } @keyframes linha { 0%,100% { transform: scaleX(.25) } 40%,80% { transform: none } }
      .brilha { animation: brilha 3s ease-in-out infinite; transform-box: fill-box; transform-origin: center } @keyframes brilha { 0%,100% { transform: scale(.75) rotate(0) } 50% { transform: scale(1.15) rotate(45deg) } }
      .trem { animation: trem 11s ease-in-out infinite }
      @keyframes trem { 0% { transform: none; opacity: 0 } 4%,10% { transform: none; opacity: 1 } 20%,26% { transform: translate(64px,0) } 36%,42% { transform: translate(106px,-42px) } 54%,60% { transform: translate(188px,-42px) } 70%,76% { transform: translate(228px,-2px) } 84%,94% { transform: translate(262px,-2px); opacity: 1 } 98%,100% { transform: translate(262px,-2px); opacity: 0 } }
      .traca { stroke-dasharray: 1; animation: traca 1.2s ease-out 1.1s both } @keyframes traca { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
      .pulsa { animation: pulsa 2.2s ease-out infinite; transform-box: fill-box; transform-origin: center } @keyframes pulsa { from { transform: scale(.8); opacity: .9 } 80%,100% { transform: scale(2); opacity: 0 } }
      .etapa { animation: etapa 9s cubic-bezier(.65,0,.35,1) infinite }
      @keyframes etapa { 0% { transform: none; opacity: 0 } 5%,18% { transform: none; opacity: 1 } 26%,40% { transform: translate(72px,0) } 48%,62% { transform: translate(144px,0) } 70%,92% { transform: translate(216px,0); opacity: 1 } 98%,100% { transform: translate(216px,0); opacity: 0 } }
      .reflexo { animation: reflexo 5s ease-in-out infinite } @keyframes reflexo { 0%,45% { transform: translateX(-50px) } 85%,100% { transform: translateX(240px) } }
      @media (prefers-reduced-motion: reduce) { * { animation: none !important } .volta, .reflexo { display: none } }
    </style>
  </defs>
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="6" fill="url(#f)" stroke="${C.linha}"/>
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="6" fill="url(#s)"/>
  <path d="M2 34 V8 a6 6 0 0 1 6 -6 H${Math.round(w * 0.3)}" fill="none" stroke="${C.ciano}" stroke-width="2.5"/>
  <path d="M${w - 2} ${h - 34} V${h - 8} a6 6 0 0 1 -6 6 H${Math.round(w * 0.7)}" fill="none" stroke="${C.rosa}" stroke-width="2.5"/>
  <rect class="volta" x="2" y="2" width="${w - 4}" height="${h - 4}" rx="6" fill="none" stroke="${C.claro}" stroke-opacity=".9" stroke-width="2" stroke-linecap="round" pathLength="100" stroke-dasharray="5 95"/>
${miolo}
</svg>
`;

const seta = (x, y) => `<path class="seta" d="M${x} ${y} h28 m-8 -7 l8 7 l-8 7" fill="none" stroke="${C.rosa}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

const cadeado = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="${C.fraco}" stroke-width="2"><rect x="0" y="7" width="15" height="11" rx="2"/><path d="M3.5 7 V4.5 a4 4 0 0 1 8 0 V7"/></g>`;

const atraso = (s) => `style="animation-delay:${s.toFixed(2)}s"`;

const ICONES = {
  monitor: `<rect x="1" y="3" width="42" height="28" rx="3"/><path d="M15 40 h14 M22 31 v9"/><g stroke="${C.rosa}"><path class="linha" d="M9 12 h12"/><path class="linha" ${atraso(0.5)} d="M9 18 h20"/><path class="linha" ${atraso(1)} d="M9 24 h16"/></g>`,
  // retângulos, e não traços: caixa de largura zero não aceita transform-origin
  ondas: [[2, 17, 10], [11, 9, 26], [20, 2, 40], [29, 9, 26], [38, 17, 10]].map(([x, y, h], i) =>
    `<rect class="onda" ${atraso(-[0.2, 0.9, 0.5, 1.4, 0.7][i])} x="${x}" y="${y}" width="3" height="${h}" rx="1.5" stroke="none" fill="${i === 2 ? C.rosa : C.ciano}"/>`).join(""),
  trem: `<rect x="8" y="2" width="28" height="31" rx="7"/><path d="M8 19 h28 M15 33 l-6 8 M29 33 l6 8"/><path d="M15 26 h.01 M29 26 h.01" stroke="${C.rosa}" stroke-width="4"/>`,
  estrela: `<circle cx="17" cy="14" r="9"/><path d="M2 41 c0 -10 6 -15 15 -15 c4 0 7 1 9 3"/><path class="brilha" d="M35 22 l2.6 6.4 l6.4 2.6 l-6.4 2.6 l-2.6 6.4 l-2.6 -6.4 l-6.4 -2.6 l6.4 -2.6 z" stroke="${C.rosa}"/>`,
};

// Um candidato (rosa) andando pelas etapas do quadro da vaga.
const quadro = (x, y) => `<g transform="translate(${x} ${y})" aria-hidden="true">
  ${[2, 1, 2, 0].map((n, c) => `<rect x="${c * 72}" y="0" width="62" height="126" rx="4" fill="${C.caixa}" fill-opacity=".6" stroke="${C.linha}"/><path d="M${c * 72 + 9} 11 h${[26, 34, 22, 30][c]}" stroke="${C.fraco}" stroke-width="3" stroke-linecap="round"/>
  ${[...Array(n)].map((_, k) => `<rect x="${c * 72 + 7}" y="${54 + k * 34}" width="48" height="27" rx="3" fill="#0f2650" stroke="${C.linha}"/><path d="M${c * 72 + 14} ${63 + k * 34} h22 m-22 9 h32" stroke="${C.azul}" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"/>`).join("")}`).join("\n  ")}
  <g class="etapa"><rect x="7" y="21" width="48" height="27" rx="3" fill="#2a1040" stroke="${C.rosa}" stroke-width="1.5"/><circle cx="17" cy="34.5" r="4.5" fill="${C.rosa}"/><path d="M27 31 h20 m-20 8 h13" stroke="${C.claro}" stroke-width="2.5" stroke-linecap="round"/></g>
</g>`;

// Mapa de metrô do Trilho: o trem (rosa) para de estação em estação.
const metro = (x, y) => {
  const paradas = [[8, 92], [72, 92], [114, 50], [196, 50], [236, 90], [270, 90]];
  const caminho = paradas.map((p) => p.join(" ")).join(" L");
  return `<g transform="translate(${x} ${y})" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M8 22 H84 L114 50 V118" stroke="${C.linha}" stroke-width="5"/><path d="M150 8 H224 L236 20 V118" stroke="#7a5cff" stroke-opacity=".55" stroke-width="5"/>
  <path d="M${caminho}" stroke="${C.azul}" stroke-width="5"/>
  ${[[8, 22], [60, 22], [114, 118], [150, 8], [200, 8], [236, 118]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.5" fill="#061433" stroke="${C.fraco}" stroke-width="2"/>`).join("")}
  ${paradas.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6.5" fill="#061433" stroke="${C.claro}" stroke-width="2.5"/>`).join("")}
  <g class="trem"><circle cx="8" cy="92" r="11" fill="${C.rosa}" fill-opacity=".25"/><circle cx="8" cy="92" r="5.5" fill="${C.rosa}"/></g>
</g>`;
};

const CENAS = { quadro, metro };

function cardTrajetoria() {
  const y = (i) => 116 + i * 42;
  const fim = y(TRAJETORIA.length - 1);
  const rotulo = "Trajetória: " + TRAJETORIA.map((t) => `${t.quando}, ${t.onde}, ${t.oque}`).join("; ");
  return moldura(860, fim + 34, rotulo, `
  <circle cx="28" cy="25" r="5" fill="${C.rosa}"/><circle cx="46" cy="25" r="5" fill="#7a5cff"/><circle cx="64" cy="25" r="5" fill="${C.azul}"/>
  <text x="430" y="30" text-anchor="middle" ${MONO} font-size="13" fill="${C.fraco}">martins@bludhaven: ~</text>
  <path d="M3 46 H857" stroke="${C.linha}"/>
  <text class="digita" x="28" y="80" ${MONO} font-size="17" fill="${C.claro}"><tspan fill="${C.ciano}">❯</tspan> git log --graph trajetoria<tspan class="cursor" fill="${C.ciano}">_</tspan></text>
  <g fill="none" stroke-width="2.5" stroke-linecap="round">
    <path class="traca" pathLength="1" d="M36 ${fim} V${y(1)}" stroke="${C.azul}"/>
    <path class="traca" ${atraso(1.5)} pathLength="1" d="M36 ${fim - 14} C36 ${fim - 32} 60 ${fim - 26} 60 ${fim - 46} V${y(0)}" stroke="${C.rosa}"/>
  </g>
  ${TRAJETORIA.map((t, i) => {
    const cor = t.ramo ? C.rosa : C.ciano;
    const x = t.ramo ? 60 : 36;
    return `<g class="sobe" ${atraso(1.1 + (TRAJETORIA.length - 1 - i) * 0.3)}>
    ${t.marca === "HEAD" ? `<circle class="pulsa" cx="${x}" cy="${y(i)}" r="7" fill="none" stroke="${cor}" stroke-width="2"/>` : ""}<circle cx="${x}" cy="${y(i)}" r="6" fill="${cor}" stroke="#040a1a" stroke-width="2"/>
    <text x="84" y="${y(i) + 5}" ${MONO} font-size="14.5" fill="${C.fraco}">${esc(t.quando)}</text>
    <text x="204" y="${y(i) + 5}" ${SANS} font-size="17" fill="${C.texto}"><tspan font-weight="700" fill="${C.claro}">${esc(t.onde)}</tspan>  ${esc(t.oque)}</text>
    ${t.marca ? `<text x="832" y="${y(i) + 5}" text-anchor="end" ${MONO} font-size="14" fill="${cor}">(${esc(t.marca)})</text>` : ""}</g>`;
  }).join("\n  ")}`);
}

function badge([nome, logo, cor], i) {
  const w = Math.round(48 + nome.length * 9.6);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 32" width="${w}" height="32" role="img" aria-label="${esc(nome)}">
  <defs><linearGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="c"><rect width="${w}" height="32" rx="3"/></clipPath></defs>
  <style>
    .entra { animation: entra .5s cubic-bezier(.2,.8,.2,1) ${(i * 0.12).toFixed(2)}s both } @keyframes entra { from { opacity: 0; transform: translateY(10px) } }
    .logo { animation: logo 7s ease-in-out ${(1 + i * 0.25).toFixed(2)}s infinite; transform-box: fill-box; transform-origin: center } @keyframes logo { 0%,16%,100% { transform: none } 8% { transform: translateY(-2px) scale(1.2) } }
    .luz { animation: luz 7s ease-in-out ${(1 + i * 0.25).toFixed(2)}s infinite both } @keyframes luz { 0% { transform: translateX(-50px) } 16%,100% { transform: translateX(${w + 10}px) } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important } .luz { display: none } }
  </style>
  <g class="entra" clip-path="url(#c)">
    <rect width="${w}" height="32" fill="#0b1630"/><rect y="30" width="${w}" height="2" fill="${cor}"/>
    <g transform="translate(11 8) scale(.667)"><path class="logo" fill="${cor}" d="${LOGOS[logo]}"/></g>
    <text x="36" y="20.5" ${MONO} font-size="13" font-weight="700" textLength="${w - 48}" fill="${C.claro}">${esc(nome)}</text>
    <rect class="luz" width="40" height="32" fill="url(#g)"/>
  </g>
</svg>
`;
}

function cardProjeto(p, i) {
  const w = p.cena ? 860 : 420; // card com cena ocupa a linha inteira
  const rodape = p.privado
    ? cadeado(w - 42, 219)
    : seta(w - 54, 230);
  return moldura(w, 256, `${p.nome}: ${p.frase} ${p.texto.join(" ")}`, `
  <text x="26" y="38" ${MONO} font-size="12.5" letter-spacing="1" fill="${C.fraco}">0${i + 1} / ${esc(p.area)}</text>
  <g transform="translate(${w - 70} 24)" fill="none" stroke="${C.ciano}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONES[p.icone]}</g>
  <text class="digita" x="25" y="84" ${MONO} font-size="${p.cena ? 34 : 28}" font-weight="700" fill="${C.claro}">${esc(p.nome)}</text>
  ${p.cena ? CENAS[p.cena](488, 30) : ""}
  <text class="sobe" ${atraso(0.6)} x="26" y="112" ${SANS} font-size="16.5" font-weight="600" fill="${C.ciano}">${esc(p.frase)}</text>
  ${p.texto.map((t, n) => `<text class="sobe" ${atraso(0.75 + n * 0.12)} x="26" y="${139 + n * 21}" ${SANS} font-size="15.5" fill="${C.texto}">${esc(t)}</text>`).join("\n  ")}
  <path class="risca" d="M26 178 H${w - 26}" stroke="${C.linha}"/>
  <text class="sobe" ${atraso(1.2)} x="26" y="202" ${MONO} font-size="13.5" font-weight="600" fill="${C.claro}">${esc(p.stack)}</text>
  <text x="26" y="234" ${MONO} font-size="12.5" letter-spacing="1" fill="${C.fraco}">${p.privado ? "REPOSITÓRIO PRIVADO" : "VER PROJETO"}</text>
  ${rodape}`);
}

async function api(caminho) {
  const r = await fetch(`https://api.github.com${caminho}`, {
    headers: {
      Accept: "application/vnd.github+json", "User-Agent": "perfil-cards",
      ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (!r.ok) throw new Error(`GitHub respondeu ${r.status} em ${caminho}`);
  return r.json();
}

const diaISO = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(d); // AAAA-MM-DD

async function todosCommits(repo) {
  const lista = [];
  for (let pagina = 1; ; pagina++) {
    const lote = await api(`/repos/${USER}/${repo}/commits?author=${USER}&per_page=100&page=${pagina}`);
    lista.push(...lote);
    if (lote.length < 100) return lista;
  }
}

async function cardDestaque() {
  const base = `/repos/${USER}/${DESTAQUE.repo}`;
  const [linguagens, commits] = await Promise.all([api(`${base}/languages`), todosCommits(DESTAQUE.repo)]);

  // Merges não contam: repetem o trabalho dos commits que juntam.
  const porDia = {};
  for (const c of commits.filter((c) => c.parents.length < 2)) {
    const d = diaISO(new Date(c.commit.author.date));
    porDia[d] = (porDia[d] ?? 0) + 1;
  }
  const dias = Object.keys(porDia).sort();
  if (!dias.length) throw new Error("Nenhum commit encontrado no projeto em destaque");
  const total = Object.values(porDia).reduce((a, b) => a + b, 0);
  const pico = dias.reduce((a, b) => (porDia[b] > porDia[a] ? b : a));
  const media = (total / dias.length).toFixed(1).replace(".", ",");
  const br = (d) => d.split("-").reverse().join("/");
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  const bytes = Object.values(linguagens).reduce((a, b) => a + b, 0) || 1;
  const langs = Object.entries(linguagens).filter(([, n]) => n / bytes >= 0.0005).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const pct = (n) => ((n / bytes) * 100).toFixed(1).replace(".", ",") + "%";
  const cores = [C.azul, C.ciano, C.rosa, "#7a5cff", C.fraco];

  const etiqueta = (x, w, rotulo, valor) => `<rect x="${x}" y="156" width="${w}" height="32" rx="4" fill="${C.caixa}" stroke="${C.linha}"/>
  <text x="${x + w / 2}" y="177" text-anchor="middle" ${MONO} font-size="14" fill="${C.claro}">${rotulo} <tspan font-weight="700" fill="${C.rosa}">${valor}</tspan></text>`;
  const linhas = [
    ["DIA DE PICO", br(pico)],
    ["COMMITS NO PICO", porDia[pico]],
    ["DIAS COM COMMIT", dias.length],
    ["PRIMEIRO COMMIT", br(dias[0])],
  ];

  return moldura(860, 366, `Projeto em destaque: ${DESTAQUE.nome}. ${plural(total, "commit", "commits")} em ${plural(dias.length, "dia", "dias")}.`, `
  <text x="28" y="39" ${MONO} font-size="14" letter-spacing="1" fill="${C.fraco}">RELATÓRIO GERAL</text>
  <text x="800" y="39" text-anchor="end" ${MONO} font-size="14" letter-spacing="1" fill="${C.fraco}">REPOSITÓRIO PRIVADO</text>
  ${cadeado(813, 23)}
  <text class="digita" x="28" y="82" ${MONO} font-size="30" font-weight="700" fill="${C.claro}"><tspan fill="${C.azul}">❯</tspan> ${esc(DESTAQUE.nome)}<tspan class="cursor" fill="${C.ciano}">_</tspan></text>
  ${DESTAQUE.texto.map((t, i) => `<text class="sobe" ${atraso(0.6 + i * 0.12)} x="28" y="${112 + i * 23}" ${SANS} font-size="17" fill="${C.texto}">${esc(t)}</text>`).join("\n  ")}

  <text x="28" y="177" ${MONO} font-size="14" letter-spacing="1" fill="${C.ciano}">LINGUAGENS DO PROJETO</text>
  ${etiqueta(488, 154, "TOTAL:", plural(total, "commit", "commits"))}
  ${etiqueta(654, 178, "MÉDIA:", `${media} por dia`)}
  ${langs.map(([nome, n], i) => {
    const y = 222 + i * 28;
    const larg = Math.max(8, (230 * n) / bytes).toFixed(1);
    const espera = 1 + i * 0.15;
    return `<text x="28" y="${y}" ${MONO} font-size="14.5" fill="${C.claro}">${esc(corta(nome, 13))}</text>
  <rect x="152" y="${y - 9}" width="230" height="8" rx="4" fill="${C.caixa}"/><clipPath id="b${i}"><rect x="152" y="${y - 9}" width="${larg}" height="8" rx="4"/></clipPath>
  <g clip-path="url(#b${i})"><rect class="risca" ${atraso(espera)} x="152" y="${y - 9}" width="${larg}" height="8" rx="4" fill="${cores[i]}"/><rect class="reflexo" ${atraso(espera + 1)} x="152" y="${y - 9}" width="36" height="8" fill="#fff" fill-opacity=".45"/></g>
  <text class="sobe" ${atraso(espera)} x="456" y="${y}" text-anchor="end" ${MONO} font-size="14.5" fill="${C.texto}">${pct(n)}</text>`;
  }).join("\n  ")}

  <rect x="488" y="200" width="344" height="140" rx="4" fill="${C.caixa}" stroke="${C.linha}"/>
  ${linhas.map(([rotulo, valor], i) => `<g class="sobe" ${atraso(1.1 + i * 0.15)}><text x="506" y="${226 + i * 33}" ${MONO} font-size="13.5" letter-spacing=".5" fill="${C.fraco}">${rotulo}</text><text x="814" y="${226 + i * 33}" text-anchor="end" ${MONO} font-size="14.5" font-weight="700" fill="${i === 0 ? C.ciano : C.claro}">${valor}</text></g>`).join("\n  ")}`);
}

const modo = process.argv[2];
if (modo === "projetos") {
  mkdirSync("assets", { recursive: true });
  PROJETOS.forEach((p, i) => writeFileSync(`assets/${p.arquivo}.svg`, cardProjeto(p, i)));
  writeFileSync("assets/trajetoria.svg", cardTrajetoria());
  STACK.forEach((t, i) => writeFileSync(`assets/stack-${t[1]}.svg`, badge(t, i)));
} else if (modo === "destaque") {
  let svg;
  try {
    svg = await cardDestaque();
  } catch (erro) {
    // Token vencido ou API fora: mantém o último card publicado e deixa a cobrinha seguir.
    console.log(`::warning::Card em destaque não atualizado (${erro.message}). Confira o secret KTALENTS_TOKEN.`);
    const r = await fetch(`https://raw.githubusercontent.com/${USER}/${USER}/output/destaque.svg`, { signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error("Também não há card anterior para reaproveitar");
    svg = await r.text();
  }
  mkdirSync("dist", { recursive: true });
  writeFileSync("dist/destaque.svg", svg);
} else {
  console.error("Uso: node scripts/cards.mjs projetos|destaque");
  process.exit(1);
}
