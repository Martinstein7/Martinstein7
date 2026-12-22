// Gera os SVGs do perfil (sem dependências, Node 20+).
//   node scripts/cards.mjs projetos  -> assets/projeto-*.svg (rode ao editar a lista abaixo)
//   node scripts/cards.mjs destaque  -> dist/destaque.svg (a Action roda sozinha)
import { mkdirSync, writeFileSync } from "node:fs";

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
    arquivo: "projeto-ktalents", area: "RECRUTAMENTO & IA", nome: "Ktalents", destaque: true, privado: true,
    frase: "Plataforma de recrutamento de ponta a ponta.",
    texto: ["Site de vagas para o candidato e sistema interno para o RH,", "com pipeline por vaga, banco de talentos e análise com IA."],
    stack: "TypeScript · React · Node.js · SQLite", icone: "estrela",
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
      .pisca { animation: p 1.2s steps(1) infinite } @keyframes p { 50% { opacity: .25 } }
      @media (prefers-reduced-motion: reduce) { .pisca { animation: none } }
    </style>
  </defs>
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="6" fill="url(#f)" stroke="${C.linha}"/>
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="6" fill="url(#s)"/>
  <path d="M2 34 V8 a6 6 0 0 1 6 -6 H${Math.round(w * 0.3)}" fill="none" stroke="${C.ciano}" stroke-width="2.5"/>
  <path d="M${w - 2} ${h - 34} V${h - 8} a6 6 0 0 1 -6 6 H${Math.round(w * 0.7)}" fill="none" stroke="${C.rosa}" stroke-width="2.5"/>
${miolo}
</svg>
`;

const seta = (x, y) => `<path d="M${x} ${y} h28 m-8 -7 l8 7 l-8 7" fill="none" stroke="${C.rosa}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

const cadeado = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="${C.fraco}" stroke-width="2"><rect x="0" y="7" width="15" height="11" rx="2"/><path d="M3.5 7 V4.5 a4 4 0 0 1 8 0 V7"/></g>`;

const ICONES = {
  monitor: `<rect x="1" y="3" width="42" height="28" rx="3"/><path d="M15 40 h14 M22 31 v9"/><path d="M9 12 h12 M9 18 h20" stroke="${C.rosa}"/>`,
  ondas: `<path d="M3 17 v10 M12 9 v26 M31 9 v26 M41 17 v10"/><path d="M21.5 2 v40" stroke="${C.rosa}"/>`,
  estrela: `<circle cx="17" cy="14" r="9"/><path d="M2 41 c0 -10 6 -15 15 -15 c4 0 7 1 9 3"/><path d="M35 22 l2.6 6.4 l6.4 2.6 l-6.4 2.6 l-2.6 6.4 l-2.6 -6.4 l-6.4 -2.6 l6.4 -2.6 z" stroke="${C.rosa}"/>`,
};

function cardProjeto(p, i) {
  const w = p.destaque ? 860 : 420; // o destaque ocupa a linha inteira
  const rodape = p.privado
    ? cadeado(w - 42, 219)
    : seta(w - 54, 230);
  return moldura(w, 256, `${p.nome}: ${p.frase} ${p.texto.join(" ")}`, `
  <text x="26" y="38" ${MONO} font-size="12.5" letter-spacing="1" fill="${C.fraco}">0${i + 1} / ${esc(p.area)}</text>
  <g transform="translate(${w - 70} 24)" fill="none" stroke="${C.ciano}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONES[p.icone]}</g>
  <text x="25" y="84" ${MONO} font-size="${p.destaque ? 34 : 28}" font-weight="700" fill="${C.claro}">${esc(p.nome)}</text>
  <text x="26" y="112" ${SANS} font-size="16.5" font-weight="600" fill="${C.ciano}">${esc(p.frase)}</text>
  ${p.texto.map((t, n) => `<text x="26" y="${139 + n * 21}" ${SANS} font-size="15.5" fill="${C.texto}">${esc(t)}</text>`).join("\n  ")}
  <path d="M26 178 H${w - 26}" stroke="${C.linha}"/>
  <text x="26" y="202" ${MONO} font-size="13.5" font-weight="600" fill="${C.claro}">${esc(p.stack)}</text>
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
  <text x="28" y="82" ${MONO} font-size="30" font-weight="700" fill="${C.claro}"><tspan fill="${C.azul}">❯</tspan> ${esc(DESTAQUE.nome)}</text>
  ${DESTAQUE.texto.map((t, i) => `<text x="28" y="${112 + i * 23}" ${SANS} font-size="17" fill="${C.texto}">${esc(t)}</text>`).join("\n  ")}

  <text x="28" y="177" ${MONO} font-size="14" letter-spacing="1" fill="${C.ciano}">LINGUAGENS DO PROJETO</text>
  ${etiqueta(488, 154, "TOTAL:", plural(total, "commit", "commits"))}
  ${etiqueta(654, 178, "MÉDIA:", `${media} por dia`)}
  ${langs.map(([nome, n], i) => {
    const y = 222 + i * 28;
    return `<text x="28" y="${y}" ${MONO} font-size="14.5" fill="${C.claro}">${esc(corta(nome, 13))}</text>
  <rect x="152" y="${y - 9}" width="230" height="8" rx="4" fill="${C.caixa}"/><rect x="152" y="${y - 9}" width="${Math.max(8, (230 * n) / bytes).toFixed(1)}" height="8" rx="4" fill="${cores[i]}"/>
  <text x="456" y="${y}" text-anchor="end" ${MONO} font-size="14.5" fill="${C.texto}">${pct(n)}</text>`;
  }).join("\n  ")}

  <rect x="488" y="200" width="344" height="140" rx="4" fill="${C.caixa}" stroke="${C.linha}"/>
  ${linhas.map(([rotulo, valor], i) => `<text x="506" y="${226 + i * 33}" ${MONO} font-size="13.5" letter-spacing=".5" fill="${C.fraco}">${rotulo}</text><text x="814" y="${226 + i * 33}" text-anchor="end" ${MONO} font-size="14.5" font-weight="700" fill="${i === 0 ? C.ciano : C.claro}">${valor}</text>`).join("\n  ")}`);
}

const modo = process.argv[2];
if (modo === "projetos") {
  mkdirSync("assets", { recursive: true });
  PROJETOS.forEach((p, i) => writeFileSync(`assets/${p.arquivo}.svg`, cardProjeto(p, i)));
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
