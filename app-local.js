const STORAGE_KEY = "psiagenda-local";

// ---------------------------
// ESTADO / LOCALSTORAGE
// ---------------------------

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {
      usuarios: [],
      consultas: [],
      notificacoes: [],
      gamificacao: [],
      exercicios: [],
      gamificacaoPaciente: [] // <<< adiciona
    };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed.exercicios) parsed.exercicios = [];
    if (!parsed.gamificacaoPaciente) parsed.gamificacaoPaciente = []; // <<< adiciona
    return parsed;
  } catch (e) {
    return {
      usuarios: [],
      consultas: [],
      notificacoes: [],
      gamificacao: [],
      exercicios: [],
      gamificacaoPaciente: [] // <<< adiciona
    };
  }
}
function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function gerarId() {
  return Date.now().toString() + Math.random().toString(16).slice(2);
}

// ---------------------------
// SESSÃO
// ---------------------------

function setUsuarioLogado(id) {
  localStorage.setItem("psiagenda-usuario-logado", id);
}

function getUsuarioLogado() {
  const id = localStorage.getItem("psiagenda-usuario-logado");
  if (!id) return null;
  const state = loadState();
  return state.usuarios.find(u => u.id === id) || null;
}

function logout() {
  localStorage.removeItem("psiagenda-usuario-logado");
}

// Dia selecionado (para agenda)
function setDiaSelecionado(dataISO) {
  localStorage.setItem("psiagenda-dia-selecionado", dataISO);
}

function getDiaSelecionado() {
  return localStorage.getItem("psiagenda-dia-selecionado");
}

// ---------------------------
// CRUD DE USUÁRIOS
// ---------------------------

function createUsuario(usuario) {
  const state = loadState();
  const id = gerarId();
  const novo = { id, ...usuario };
  state.usuarios.push(novo);
  saveState(state);
  return novo;
}

function findUsuarioByEmail(email) {
  const state = loadState();
  return state.usuarios.find(u => u.email === email) || null;
}

function findUsuarioById(id) {
  const state = loadState();
  return state.usuarios.find(u => u.id === id) || null;
}

// ---------------------------
// CRUD DE CONSULTAS
// ---------------------------

function createConsulta(consulta) {
  const state = loadState();
  const id = gerarId();
  const nova = { id, status: "pendente", ...consulta };
  state.consultas.push(nova);
  saveState(state);
  return nova;
}

function listConsultasByUsuarioAndDia(usuarioId, tipoUsuario, dataISO) {
  const state = loadState();
  if (tipoUsuario === "paciente") {
    return state.consultas.filter(c => c.pacienteId === usuarioId && c.data === dataISO);
  }
  if (tipoUsuario === "psicologo") {
    return state.consultas.filter(c => c.psicologoId === usuarioId && c.data === dataISO);
  }
  return [];
}

// ---------------------------
// NOTIFICAÇÕES
// ---------------------------

function addNotificacao(usuarioId, texto) {
  const state = loadState();
  state.notificacoes.push({ id: gerarId(), usuarioId, texto, lida: false });
  saveState(state);
}

function listNotificacoes(usuarioId) {
  const state = loadState();
  return state.notificacoes.filter(n => n.usuarioId === usuarioId);
}

// ---------------------------
// GAMIFICAÇÃO
// ---------------------------

function getGamificacaoPaciente(pacienteId) {
  const state = loadState();
  let g = state.gamificacaoPaciente.find(x => x.pacienteId === pacienteId);
  if (!g) {
    g = {
      pacienteId,
      exercicios: [
        { id: "respiracao-4-4", titulo: "Respiração 4-4", feitos: 0, lastDone: null },
        { id: "diario-humor",   titulo: "Diário de humor",  feitos: 0, lastDone: null }
      ]
    };
    state.gamificacaoPaciente.push(g);
    saveState(state);
  }
  return g;
}

function incrementarExercicioPaciente(pacienteId, exercicioId) {
  const state = loadState();
  const g = state.gamificacaoPaciente.find(x => x.pacienteId === pacienteId);
  if (!g) return;
  const ex = g.exercicios.find(e => e.id === exercicioId);
  if (!ex) return;

  const agora = Date.now();
  const UM_MINUTO = 60 * 1000;

  if (ex.lastDone && agora - ex.lastDone < UM_MINUTO) {
    alert("Você só pode marcar este exercício como feito novamente após 1 minuto.");
    return;
  }

  ex.feitos += 1;
  ex.lastDone = agora;
  saveState(state);
}

function incrementarExercicioPaciente(pacienteId, exercicioId) {
  const state = loadState();
  const g = state.gamificacaoPaciente.find(x => x.pacienteId === pacienteId);
  if (!g) return;
  const ex = g.exercicios.find(e => e.id === exercicioId);
  if (!ex) return;
  ex.feitos += 1;
  saveState(state);
}


function addPontos(usuarioId, pontos) {
  const state = loadState();
  let item = state.gamificacao.find(g => g.usuarioId === usuarioId);
  if (!item) {
    item = { usuarioId, pontos: 0, nivel: 1 };
    state.gamificacao.push(item);
  }
  item.pontos += pontos;
  if (item.pontos >= 100 && item.pontos < 200) {
    item.nivel = 2;
  } else if (item.pontos >= 200) {
    item.nivel = 3;
  }
  saveState(state);
}

function getGamificacao(usuarioId) {
  const state = loadState();
  return state.gamificacao.find(g => g.usuarioId === usuarioId) || { usuarioId, pontos: 0, nivel: 1 };
}

// ---------------------------
// DADOS DE EXEMPLO (SEED)
// ---------------------------

function seedDemo() {
  const state = loadState();
  if (state.usuarios.length > 0) return; // já tem dados

  const paciente = createUsuario({
    tipo: "paciente",
    nome: "João Paciente",
    email: "paciente@demo.com",
    senha: "123456",
    telefone: "(11) 99999-0000"
  });

  const psicologo = createUsuario({
    tipo: "psicologo",
    nome: "Dra. Ana Psicóloga",
    email: "psicologo@demo.com",
    senha: "123456",
    telefone: "(11) 98888-0000",
    crp: "12/345678",
    especialidade: "clinica"
  });

  const hoje = "2025-01-15";

  createConsulta({
    pacienteId: paciente.id,
    psicologoId: psicologo.id,
    data: hoje,
    hora: "10:00"
  });

  addNotificacao(paciente.id, "Sua consulta de hoje às 10:00 está confirmada.");
  addNotificacao(paciente.id, "Lembrete: registre seu humor diariamente.");
  addNotificacao(psicologo.id, "Nova consulta agendada com João Paciente.");
  addNotificacao(psicologo.id, "Você recebeu 10 pontos na gamificação.");
  addNotificacao(psicologo.id,"Nova consulta marcada: João Paciente em 15/01 às 10:00.");

  addPontos(paciente.id, 80);
  addPontos(psicologo.id, 130);
}

// ---------------------------
// CONTROLE DE ACESSO POR PÁGINA
// ---------------------------

const PAGE_ACCESS = {
  // público (login)
  "index.html": { publico: true },

  // cadastro
  "cadastro-paciente.html": { publico: true },
  "cadastro-psicologo.html": { publico: true },

  // seleção de perfil (pública, NÃO precisa estar logado)
  "selecionar-perfil.html": { publico: true },

  // psicólogo
  "psicologo-agenda-mes.html": { tipos: ["psicologo"] },
  "psicologo-agenda-dia.html": { tipos: ["psicologo"] },
  "psicologo-agenda-dia-vazio.html": { tipos: ["psicologo"] },
  "psicologo-agenda-dia-consultas.html": { tipos: ["psicologo"] },
  "psicologo-pacientes.html": { tipos: ["psicologo"] },
  "psicologo-paciente-detalhe.html": { tipos: ["psicologo"] },
  "psicologo-perfil.html": { tipos: ["psicologo"] },
  "psicologo-gamificacao.html": { tipos: ["psicologo"] },
  "psicologo-notificacoes.html": { tipos: ["psicologo"] },

  // paciente
  "paciente-agenda-mes.html": { tipos: ["paciente", "psicologo"] },
  "paciente-agenda-dia.html": { tipos: ["paciente", "psicologo"] },
  "paciente-agenda-confirmada.html": { tipos: ["paciente", "psicologo"] },
  "paciente-perfil.html": { tipos: ["paciente"] },
  "paciente-lista-psicologos.html": { tipos: ["paciente", "psicologo"] },
  "paciente-detalhe-psicologo.html": { tipos: ["paciente", "psicologo"] },
  "paciente-detalhe-consulta.html": { tipos: ["paciente", "psicologo"] },
  "paciente-gamificacao.html": { tipos: ["paciente"] },
  "paciente-notificacoes.html": { tipos: ["paciente"] }
};

const EXERCICIOS_BASE = [
  {
    id: "respiracao-4-4",
    titulo: "Respiração 4-4",
    descricao: "Inspire pelo nariz por 4 segundos e expire pela boca por 4 segundos, repetindo por cerca de 2 minutos."
  },
  {
    id: "diario-gratidao",
    titulo: "Diário de gratidão",
    descricao: "Anote 3 coisas pelas quais você se sente grato hoje e releia em voz baixa, focando nas sensações positivas."
  },
  {
    id: "pausa-mindfulness",
    titulo: "Pausa de mindfulness",
    descricao: "Por 3 minutos, foque apenas na sua respiração e nas sensações do corpo, deixando os pensamentos passarem sem julgamento."
  }
];


function redirectNaoAutorizado() {
  alert("Acesso não autorizado para este tipo de usuário.");
  window.location.href = "index.html";
}

function checkPageAccess() {
  const path = window.location.pathname;
  const file = path.split("/").pop() || "index.html";
  console.log("checkPageAccess file =", file);

  const regra = PAGE_ACCESS[file];
  console.log("regra =", regra);

  if (!regra) return;

  if (regra.publico) {
    console.log("pagina publica, liberado");
    return;
  }

  const user = getUsuarioLogado();
  console.log("usuario logado =", user);

  if (!user) {
    console.log("sem usuario, voltando pro index");
    window.location.href = "index.html";
    return;
  }

  if (regra.tipos && !regra.tipos.includes(user.tipo)) {
    redirectNaoAutorizado();
  }
}

// ---------------------------
// INICIALIZAÇÃO POR PÁGINA
// ---------------------------

document.addEventListener("DOMContentLoaded", () => {
  seedDemo();
  checkPageAccess();

  const path = window.location.pathname;
  const file = path.split("/").pop() || "index.html";

  if (file === "index.html" || path === "/" || path === "") {
    setupLoginIndex();
  } else if (file === "selecionar-perfil.html") {
    setupSelecionarPerfil();
  } else if (file === "cadastro-paciente.html") {
    setupCadastroPaciente();
  } else if (file === "cadastro-psicologo.html") {
    setupCadastroPsicologo();
  } else if (file === "psicologo-agenda-mes.html") {
    setupPsicologoAgendaMes();
  } else if (
    file === "psicologo-agenda-dia.html" ||
    file === "psicologo-agenda-dia-vazio.html" ||
    file === "psicologo-agenda-dia-consultas.html"
  ) {
    setupPsicologoAgendaDia();
  } else if (file === "psicologo-pacientes.html") {
    setupPsicologoPacientes();
  } else if (file === "psicologo-paciente-detalhe.html") {
    setupPsicologoPacienteDetalhe();
  } else if (file === "psicologo-perfil.html") {
    setupPsicologoPerfil();
  } else if (file === "psicologo-gamificacao.html") {
    setupPsicologoGamificacao();
  } else if (file === "psicologo-notificacoes.html") {
    setupPsicologoNotificacoes();
  } else if (file === "paciente-lista-psicologos.html") {
    setupPacienteListaPsicologos();
  } else if (file === "paciente-detalhe-psicologo.html") {
    setupPacienteDetalhePsicologo();
  } else if (file === "paciente-perfil.html") {
    setupPacientePerfil();
  } else if (file === "paciente-agenda-mes.html") {
    setupPacienteAgendaMes();
  } else if (
    file === "paciente-agenda-dia.html" ||
    file === "paciente-agenda-confirmada.html"
  ) {
    setupPacienteAgendaDia();
  } else if (file === "paciente-notificacoes.html") {
    setupPacienteNotificacoes();
  } else if (file === "paciente-gamificacao.html") {
    setupPacienteGamificacao();
  }

   const btnsSair = document.querySelectorAll(".btn-sair, #btn-sair");
  btnsSair.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
      window.location.href = "index.html";
    });
  });
});

// ---------------------------
// SETUPS ESPECÍFICOS
// ---------------------------

// 1) index.html – login por email
function setupLoginIndex() {
  const form = document.querySelector("#form-login-index");
  if (!form) return;

  // clique em "Criar conta"
  const btnCadastro = document.getElementById("btn-ir-cadastro");
  if (btnCadastro) {
    btnCadastro.addEventListener("click", () => {
      window.location.href = "selecionar-perfil.html";
    });
  }

  // submit do login
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const emailInput = form.querySelector("input[name='email']");
    const senhaInput = form.querySelector("input[name='senha']");
    const email = emailInput ? emailInput.value.trim() : "";
    const senha = senhaInput ? senhaInput.value.trim() : "";

    if (!email) {
      alert("Informe o e-mail.");
      return;
    }

    const usuario = findUsuarioByEmail(email);
    if (!usuario) {
      alert("Usuário não encontrado. Cadastre-se primeiro.");
      return;
    }

    setUsuarioLogado(usuario.id);

    if (usuario.tipo === "paciente") {
      window.location.href = "paciente-agenda-dia.html";
    } else if (usuario.tipo === "psicologo") {
      window.location.href = "psicologo-agenda-dia.html";
    } else {
      window.location.href = "selecionar-perfil.html";
    }
  });
}


// 2) selecionar-perfil.html
function setupSelecionarPerfil() {
  const user = getUsuarioLogado();
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  const btnPaciente = document.getElementById("btnPerfilPaciente");
  const btnPsicologo = document.getElementById("btnPerfilPsicologo");

  if (btnPaciente) {
    btnPaciente.addEventListener("click", () => {
      window.location.href = "paciente-agenda-mes.html";
    });
  }

  if (btnPsicologo) {
    btnPsicologo.addEventListener("click", () => {
      if (user.tipo !== "psicologo") {
        alert("Você não é psicólogo, não pode acessar esse perfil.");
        return;
      }
      window.location.href = "psicologo-agenda-mes.html";
    });
  }
}

// 3) cadastro-paciente.html
function setupCadastroPaciente() {
  const form = document.querySelector("#form-cadastro-paciente");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nome = form.querySelector("input[name='nome_completo']");
    const email = form.querySelector("input[name='email']");
    const senha = form.querySelector("input[name='senha']");
    const telefone = form.querySelector("input[name='telefone']");

    const usuario = createUsuario({
      tipo: "paciente",
      nome: nome ? nome.value.trim() : "",
      email: email ? email.value.trim() : "",
      senha: senha ? senha.value.trim() : "",
      telefone: telefone ? telefone.value.trim() : ""
    });

    setUsuarioLogado(usuario.id);
    alert("Paciente cadastrado com sucesso!");
    window.location.href = "paciente-agenda-dia.html";
  });
}

// 4) cadastro-psicologo.html
function setupCadastroPsicologo() {
  const form = document.querySelector("#form-cadastro-psicologo");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nome = form.querySelector("input[name='nome_completo']");
    const email = form.querySelector("input[name='email']");
    const senha = form.querySelector("input[name='senha']");
    const telefone = form.querySelector("input[name='telefone']");
    const crp = form.querySelector("input[name='crp']");
    const especialidade = form.querySelector("select[name='especialidade']");

    const usuario = createUsuario({
      tipo: "psicologo",
      nome: nome ? nome.value.trim() : "",
      email: email ? email.value.trim() : "",
      senha: senha ? senha.value.trim() : "",
      telefone: telefone ? telefone.value.trim() : "",
      crp: crp ? crp.value.trim() : "",
      especialidade: especialidade ? especialidade.value : ""
    });

    setUsuarioLogado(usuario.id);
    alert("Psicólogo(a) cadastrado(a) com sucesso!");
    window.location.href = "psicologo-agenda-dia.html";
  });
}

// 5) psicologo-agenda-mes.html
function setupPsicologoAgendaMes() {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "psicologo") return;

  const year = 2025;
  const monthIndex = 0; // janeiro

  const state = loadState();

  // dias (número) que têm consulta para esse psicólogo em janeiro/2025
  const diasComConsulta = new Set(
    state.consultas
      .filter(c => c.psicologoId === user.id)
      .map(c => {
        const [y, m, d] = c.data.split("-");
        if (Number(y) === year && Number(m) === monthIndex + 1) {
          return Number(d); // ex: 15
        }
        return null;
      })
      .filter(d => d !== null)
  );

  const cells = document.querySelectorAll(".calendar tbody td");
  cells.forEach((cell) => {
    const diaStr = cell.textContent.trim();
    if (!diaStr || isNaN(Number(diaStr))) return;

    const dia = Number(diaStr);

    // limpa classes antigas
    cell.classList.remove(
      "calendar-day-trabalho",
      "calendar-day-ferias",
      "calendar-day-consulta",
      "calendar-consulta",
      "calendar-feriado",
      "calendar-fimsemana"
    );

   // pinta só os dias que têm consulta
if (diasComConsulta.has(dia)) {
  cell.classList.add("calendar-day-consulta");
}

    const diaISO = String(dia).padStart(2, "0");
    const dataISO = `${year}-01-${diaISO}`;

    cell.style.cursor = "pointer";
    cell.addEventListener("click", () => {
      setDiaSelecionado(dataISO);

      const temConsulta = diasComConsulta.has(dia);

      if (temConsulta) {
        window.location.href = "psicologo-agenda-dia-consultas.html";
      } else {
        window.location.href = "psicologo-agenda-dia-vazio.html";
      }
    });
  });
}



// 6) psicologo-agenda-dia*.html
function setupPsicologoAgendaDia() {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "psicologo") return;
  const dataISO = getDiaSelecionado() || "2025-01-15";

  let consultas = listConsultasByUsuarioAndDia(user.id, "psicologo", dataISO);
  const containerLista = document.querySelector(".lista-consultas, .consultas, tbody");
  if (!containerLista) return;

  // se estiver vazio, cria uma fake
  if (consultas.length === 0) {
    const pacienteDemo = loadState().usuarios.find(u => u.tipo === "paciente");
    if (pacienteDemo) {
      createConsulta({
        pacienteId: pacienteDemo.id,
        psicologoId: user.id,
        data: dataISO,
        hora: "14:00"
      });
      consultas = listConsultasByUsuarioAndDia(user.id, "psicologo", dataISO);
    }
  }

  containerLista.innerHTML = "";
  consultas.forEach((c) => {
    const paciente = findUsuarioById(c.pacienteId);
    const div = document.createElement("div");
    div.textContent = `${c.hora} - ${paciente ? paciente.nome : "Paciente"} (${c.status})`;
    containerLista.appendChild(div);
  });
}

// 7) psicologo-pacientes.html
function setupPsicologoPacientes() {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "psicologo") return;

  const state = loadState();
  const consultas = state.consultas.filter(c => c.psicologoId === user.id);
  const pacienteIds = [...new Set(consultas.map(c => c.pacienteId))];
  let pacientes = state.usuarios.filter(u => pacienteIds.includes(u.id));

  // se vazio, mostra pelo menos um paciente demo
  if (pacientes.length === 0) {
    pacientes = state.usuarios.filter(u => u.tipo === "paciente");
  }

  const container = document.querySelector(".lista-pacientes, tbody, .cards");
  if (!container) return;

  container.innerHTML = "";

  pacientes.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card";
    card.style.cursor = "pointer";

    const h2 = document.createElement("h2");
    h2.className = "card-title";
    h2.textContent = p.nome || "Paciente";

    const tag = document.createElement("div");
    tag.className = "card-tag";
    tag.textContent = p.motivo || "Em acompanhamento";

    const meta1 = document.createElement("p");
    meta1.className = "card-meta";
    meta1.textContent = p.email ? `E-mail: ${p.email}` : "E-mail não informado";

    const meta2 = document.createElement("p");
    meta2.className = "card-meta";
    meta2.textContent = p.telefone ? `Telefone: ${p.telefone}` : "Telefone não informado";

    const metaLink = document.createElement("p");
    metaLink.className = "card-meta";
    metaLink.innerHTML = '<span class="link">Ver mais detalhes</span>';

    card.appendChild(h2);
    card.appendChild(tag);
    card.appendChild(meta1);
    card.appendChild(meta2);
    card.appendChild(metaLink);

    card.addEventListener("click", () => {
      localStorage.setItem("psiagenda-paciente-selecionado", p.id);
      window.location.href = "psicologo-paciente-detalhe.html";
    });

    container.appendChild(card);
  });
}

// 8) psicologo-paciente-detalhe.html
function setupPsicologoPacienteDetalhe() {
  const id = localStorage.getItem("psiagenda-paciente-selecionado");
  if (!id) return;
  const paciente = findUsuarioById(id);
  if (!paciente) return;

  // Cabeçalho
  const nomeEl = document.querySelector(".paciente-nome");
  if (nomeEl) nomeEl.textContent = paciente.nome || "Paciente";

  // Dados de contato completos
  const telEl = document.querySelector(".paciente-telefone");
  if (telEl) telEl.textContent = paciente.telefone || "(não informado)";

  const emailEl = document.querySelector(".paciente-email");
  if (emailEl) emailEl.textContent = paciente.email || "(não informado)";

  const docEl = document.querySelector(".paciente-documento");
  if (docEl) docEl.textContent = paciente.documento || paciente.cpf || "(não informado)";

  const nascEl = document.querySelector(".paciente-nascimento");
  if (nascEl) nascEl.textContent = paciente.nascimento || "(não informada)";

  // Como o paciente está se sentindo (emoji + texto + data)
 // Como o paciente está se sentindo (emoji + texto + data)
const humorEl = document.querySelector(".paciente-humor-visual");
if (humorEl) {
  if (paciente.humorEmoji || paciente.humorTexto) {
    const partes = [];
    if (paciente.humorEmoji) partes.push(`Humor: ${paciente.humorEmoji}`);
    if (paciente.humorTexto) partes.push(`Descrição: ${paciente.humorTexto}`);
    if (paciente.humorDataISO) {
      const data = new Date(paciente.humorDataISO);
      const textoData = data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
      partes.push(`Registrado em: ${textoData}`);
    }
    humorEl.textContent = partes.join(" | ");
  } else {
    humorEl.textContent = "O paciente ainda não preencheu como está se sentindo.";
  }
}

  // listar anotações, se existir um container
  const anotacoesContainer = document.querySelector(".paciente-anotacoes");
  if (anotacoesContainer) {
    anotacoesContainer.innerHTML = "";
    const lista = Array.isArray(paciente.anotacoes) ? paciente.anotacoes : [];
    if (lista.length === 0) {
      const p = document.createElement("p");
      p.className = "helper-text";
      p.textContent = "Nenhuma anotação registrada ainda.";
      anotacoesContainer.appendChild(p);
    } else {
      lista.forEach(a => {
        const div = document.createElement("div");
        div.className = "profile-block";
        div.style.marginBottom = "8px";

        const data = a.dataISO ? new Date(a.dataISO) : null;
        const textoData = data
          ? data.toLocaleString("pt-BR", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            })
          : "";

        const pTexto = document.createElement("p");
        pTexto.textContent = a.texto;

        const pData = document.createElement("p");
        pData.className = "helper-text";
        pData.textContent = textoData ? `Registrado em: ${textoData}` : "";

        div.appendChild(pTexto);
        if (textoData) div.appendChild(pData);

        anotacoesContainer.appendChild(div);
      });
    }
  }

  // botão "Registrar nova anotação"
  const btnNova = document.querySelector(".btn-nova-anotacao");
  if (btnNova) {
    btnNova.addEventListener("click", () => {
      const texto = window.prompt("Digite a nova anotação sobre o paciente:");
      if (!texto || !texto.trim()) return;
      addAnotacaoPaciente(paciente.id, texto.trim());
      window.location.reload();
    });
  }
}



// 9.1 
function addAnotacaoPaciente(pacienteId, texto) {
  const state = loadState();
  const paciente = state.usuarios.find(
    u => u.id === pacienteId && u.tipo === "paciente"
  );
  if (!paciente) return;

  if (!Array.isArray(paciente.anotacoes)) {
    paciente.anotacoes = [];
  }

  paciente.anotacoes.push({
    id: gerarId(),
    texto,
    dataISO: new Date().toISOString()
  });

  saveState(state);
}

//9.2
function renderExerciciosGamificacao() {
  const container = document.querySelector(".dynamics-list");
  if (!container) return;

  container.innerHTML = "";

  EXERCICIOS_BASE.forEach((ex) => {
    const item = document.createElement("article");
    item.className = "dynamic-item";

    const titulo = document.createElement("p");
    titulo.innerHTML = `<strong>${ex.titulo}</strong>`;

    const desc = document.createElement("p");
    desc.textContent = ex.descricao;

    item.appendChild(titulo);
    item.appendChild(desc);

    container.appendChild(item);
  });
}

// auxiliar: salva alterações no usuário logado
function updateUsuarioLogado(partial) {
  const user = getUsuarioLogado();
  if (!user) return;

  const state = loadState();
  const idx = state.usuarios.findIndex(u => u.id === user.id);
  if (idx === -1) return;

  const atualizado = { ...state.usuarios[idx], ...partial };
  state.usuarios[idx] = atualizado;
  saveState(state);
  setUsuarioLogado(atualizado.id); // mantém sessão com dados novos
  return atualizado;
}

function updateUsuarioLogado(partial) {
  const userAtual = getUsuarioLogado();
  if (!userAtual) return null;

  const state = loadState();
  const idx = state.usuarios.findIndex(u => u.id === userAtual.id);
  if (idx === -1) return null;

  const atualizado = { ...state.usuarios[idx], ...partial };
  state.usuarios[idx] = atualizado;
  saveState(state);
  setUsuarioLogado(atualizado.id);
  return atualizado;
}


// 9) psicologo-perfil.html
function setupPsicologoPerfil() {
  let user = getUsuarioLogado();
  if (!user || user.tipo !== "psicologo") return;

  // render inicial
  const nomeEl  = document.querySelector(".perfil-nome");
  const telEl   = document.querySelector(".perfil-telefone");
  const crmEl   = document.querySelector(".perfil-crm");
  const espEl   = document.querySelector(".perfil-especialidade");
  const locEl   = document.querySelector(".perfil-localizacao");
  const bioEl   = document.querySelector(".perfil-bio");
  const valorEl = document.querySelector(".perfil-valor");

  if (nomeEl)  nomeEl.textContent  = user.nome || "Sem nome";
  if (telEl)   telEl.textContent   = user.telefone || "(telefone não informado)";
  if (crmEl)   crmEl.textContent   = user.crp || user.crm || "CRP não informado";
  if (espEl)   espEl.textContent   = user.especialidade || "Especialidade não informada";
  if (locEl)   locEl.textContent   = user.localizacao || "Localização não informada";
  if (bioEl)   bioEl.textContent   = user.bio || "Descreva brevemente sua formação e experiência.";
  if (valorEl) valorEl.textContent = user.valorConsulta || "Valor da consulta não informado";

  // função para transformar span em input inline
  function ativarEdicao(elTexto, campo) {
    if (!elTexto) return;

    const valorAtual = elTexto.textContent.trim();
    const input = document.createElement("input");
    input.type = "text";
    input.value = valorAtual;
    input.className = "form-input";
    input.style.maxWidth = "100%";

    // troca o elemento pelo input
    elTexto.replaceWith(input);
    input.focus();
    input.select();

    function salvar(valorNovo) {
      // volta para o elemento de texto
      const spanNovo = elTexto; // reutiliza o nó antigo
      spanNovo.textContent = valorNovo || "";

      input.replaceWith(spanNovo);

      user = updateUsuarioLogado({ [campo]: valorNovo || "" }) || user;
    }

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        salvar(input.value.trim());
      } else if (e.key === "Escape") {
        // cancelar: volta ao valor antigo
        input.replaceWith(elTexto);
      }
    });

    input.addEventListener("blur", () => {
      salvar(input.value.trim());
    });
  }

  // associa todos os botões de lápis
  const botoes = document.querySelectorAll(".inline-edit");
  botoes.forEach((btn) => {
    const campo = btn.getAttribute("data-campo");
    btn.addEventListener("click", () => {
      let elTexto = null;

      if (campo === "nome") {
        elTexto = document.querySelector(".perfil-nome");
      } else if (campo === "telefone") {
        elTexto = document.querySelector(".perfil-telefone");
      } else if (campo === "crp") {
        elTexto = document.querySelector(".perfil-crm");
      } else if (campo === "especialidade") {
        elTexto = document.querySelector(".perfil-especialidade");
      } else if (campo === "localizacao") {
        elTexto = document.querySelector(".perfil-localizacao");
      } else if (campo === "bio") {
        elTexto = document.querySelector(".perfil-bio");
      } else if (campo === "valorConsulta") {
        elTexto = document.querySelector(".perfil-valor");
      }

      ativarEdicao(elTexto, campo);
    });
  });
}



function renderExerciciosGamificacao(psicologoId) {
  const container = document.querySelector(".dynamics-list");
  if (!container) return;

  const exercicios = listExerciciosDoPsicologo(psicologoId);
  container.innerHTML = "";

  if (exercicios.length === 0) {
    const p = document.createElement("p");
    p.className = "helper-text";
    p.textContent = "Nenhuma dinâmica cadastrada ainda. Clique no botão + para criar a primeira.";
    container.appendChild(p);
    return;
  }

  exercicios.forEach((ex) => {
    const item = document.createElement("article");
    item.className = "dynamic-item";

    const titulo = document.createElement("p");
    titulo.innerHTML = `<strong>${ex.titulo}</strong>`;

    const desc = document.createElement("p");
    desc.textContent = ex.descricao;

    item.appendChild(titulo);
    item.appendChild(desc);

    container.appendChild(item);
  });
}

// 10) psicologo-gamificacao.html
function setupPsicologoGamificacao() {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "psicologo") return;

  const g = getGamificacao(user.id);

  const pontosEl = document.querySelector(".gamificacao-pontos");
  const nivelEl = document.querySelector(".gamificacao-nivel");
  if (pontosEl) pontosEl.textContent = g.pontos;
  if (nivelEl) nivelEl.textContent = g.nivel;

  // mostra as dinâmicas já cadastradas
  renderExerciciosGamificacao(user.id);

  const btnAdd = document.getElementById("btn-add-dinamica");
  if (btnAdd) {
    btnAdd.addEventListener("click", () => {
      const titulo = window.prompt("Título da dinâmica (ex: Respiração 4-4):");
      if (!titulo || !titulo.trim()) return;

      const descricao = window.prompt(
        "Descrição da dinâmica (como o paciente deve realizar):"
      );
      if (!descricao || !descricao.trim()) return;

      createExercicio(user.id, titulo.trim(), descricao.trim());
      renderExerciciosGamificacao(user.id);
    });
  }
}

// 11) psicologo-notificacoes.html
function setupPsicologoNotificacoes() {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "psicologo") return;

  let notif = listNotificacoes(user.id);
  const container = document.querySelector(".lista-notificacoes, .notificacoes");
  if (!container) return;

  // Notificações demo, sempre com paciente + data + hora
  if (notif.length === 0) {
    addNotificacao(
      user.id,
      "Nova consulta marcada: João Paciente em 15/01 às 10:00."
    );
    addNotificacao(
      user.id,
      "Consulta cancelada: Maria Silva em 20/01 às 14:30."
    );
    addNotificacao(
      user.id,
      "Consulta remarcada: Carlos Souza para 22/01 às 09:00."
    );
    notif = listNotificacoes(user.id);
  }

  container.innerHTML = "";

  notif.forEach((n) => {
    const div = document.createElement("div");
    div.className = "notification-item";
    div.style.cursor = "pointer";

   const textoLower = n.texto.toLowerCase();


if (textoLower.includes("nova consulta marcada") || textoLower.includes("marcou uma consulta")) {
  div.classList.add("notif-marcada");
} else if (textoLower.includes("cancelada") || textoLower.includes("cancelou")) {
  div.classList.add("notif-desmarcada");
} else if (textoLower.includes("lembrete") || textoLower.includes("remarcada")) {
  div.classList.add("notif-aviso");
}

    // título principal
    const pTitulo = document.createElement("p");
    pTitulo.textContent = n.texto;

    // texto de apoio específico
    const pHint = document.createElement("p");
    pHint.className = "helper-text";

    if (textoLower.includes("cancel")) {
      pHint.textContent = "Clique para revisar o cancelamento desta consulta.";
    } else if (textoLower.includes("marcada") || textoLower.includes("confirm")) {
      pHint.textContent = "Clique para ver o dia e o horário marcados.";
    } else if (textoLower.includes("remarcada") || textoLower.includes("alterada")) {
      pHint.textContent = "Clique para ver a nova data e horário.";
    } else {
      pHint.textContent = "Clique para ver detalhes desta notificação.";
    }

    div.appendChild(pTitulo);
    div.appendChild(pHint);

    // clique: extrai paciente + data e abre o dia correto
    div.addEventListener("click", () => {
      const state = loadState();

      // paciente pelo nome contido na mensagem
      const pacienteEncontrado = state.usuarios.find(
        (u) =>
          u.tipo === "paciente" &&
          n.texto.toLowerCase().includes(u.nome.toLowerCase())
      );

      // extrair data dd/mm (ex: 15/01)
      const matchData = n.texto.match(/(\d{2})\/(\d{2})/);
      let dataISO = null;
      if (matchData) {
        const dia = matchData[1];
        const mes = matchData[2];
        dataISO = `2025-${mes}-${dia}`; // ano fixo para demo
        setDiaSelecionado(dataISO);
      }

      if (dataISO) {
        // vai direto para a agenda do dia selecionado
        window.location.href = "psicologo-agenda-dia.html";
      } else if (pacienteEncontrado) {
        // fallback: abre o paciente, se achado
        localStorage.setItem(
          "psiagenda-paciente-selecionado",
          pacienteEncontrado.id
        );
        window.location.href = "psicologo-paciente-detalhe.html";
      } else {
        // fallback geral
        window.location.href = "psicologo-agenda-mes.html";
      }
    });

    container.appendChild(div);
  });
}


// 12) paciente-agenda-mes.html
function setupPacienteAgendaMes() {
  const user = getUsuarioLogado();
  if (!user) return;

  const cells = document.querySelectorAll("table td, table th");
  cells.forEach((cell) => {
    const dia = cell.textContent.trim();
    if (!dia || isNaN(Number(dia))) return;
    cell.style.cursor = "pointer";
    cell.addEventListener("click", () => {
      const dataISO = `2025-01-${String(dia).padStart(2, "0")}`;
      setDiaSelecionado(dataISO);
      window.location.href = "paciente-agenda-dia.html";
    });
  });
}

// 13) paciente-agenda-dia.html / paciente-agenda-confirmada.html
function setupPacienteAgendaDia() {
  const user = getUsuarioLogado();
  if (!user) return;

  const state = loadState();
  const consultaId = localStorage.getItem("psiagenda-consulta-selecionada");
  const consulta = state.consultas.find(c => c.id === consultaId);
  if (!consulta) return;

  const psi = findUsuarioById(consulta.psicologoId);
const nomePsi = psi ? psi.nome : "Psicólogo";

  const diaHeader = document.querySelector(".day-header");
  if (diaHeader) {
    const data = new Date(consulta.data + "T00:00:00");
    const tituloDia = diaHeader.querySelector("#titulo-dia");
    const spanNum = diaHeader.querySelector(".day-number");
    if (tituloDia) tituloDia.textContent = data.toLocaleDateString("pt-BR", { weekday: "long" });
    if (spanNum) spanNum.textContent = String(data.getDate());
  }

  const detalhes = document.querySelector(".appointment-details");
  if (detalhes) {
    detalhes.innerHTML = `
      <h3>Consulta marcada</h3>
      <p>Horário: ${consulta.hora}</p>
      <p>Psicólogo: ${nomePsi}</p>
    `;
  }
}



// 14) paciente-perfil.html
function setupPacientePerfil() {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "paciente") return;

  // preencher dados básicos
  const nomeEl  = document.querySelector(".paciente-nome");
  const telEl   = document.querySelector(".paciente-telefone");
  const emailEl = document.querySelector(".paciente-email");
  const cpfEl   = document.querySelector(".paciente-cpf");
  const nascEl  = document.querySelector(".paciente-nascimento");

  if (nomeEl)  nomeEl.textContent  = user.nome || "Paciente";
  if (telEl)   telEl.textContent   = user.telefone || "(não informado)";
  if (emailEl) emailEl.textContent = user.email || "(não informado)";
  if (cpfEl)   cpfEl.textContent   = user.cpf || "(não informado)";
  if (nascEl)  nascEl.textContent  = user.nascimento || "(não informada)";

  const emojiHidden = document.getElementById("paciente-humor-emoji");
  const textoArea   = document.getElementById("paciente-humor-texto");
  const btnSalvar   = document.querySelector(".btn-salvar-humor");
  const ultimoEl    = document.querySelector(".paciente-humor-ultimo");
  const moodButtons = document.querySelectorAll(".mood-item");

  // restaurar último humor
  if (emojiHidden && user.humorEmoji) {
    emojiHidden.value = user.humorEmoji;
  }
  if (textoArea && user.humorTexto) {
    textoArea.value = user.humorTexto;
  }
  if (ultimoEl && user.humorDataISO) {
    const data = new Date(user.humorDataISO);
    const textoData = data.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
    ultimoEl.textContent = `Último registro em ${textoData}.`;
  }

  // aplicar seleção visual no emoji salvo
  if (emojiHidden && emojiHidden.value) {
    moodButtons.forEach((btn) => {
      if (btn.getAttribute("data-mood") === emojiHidden.value) {
        btn.classList.add("mood-selected");
      }
    });
  }

  // clique nas carinhas
  moodButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const emoji = btn.getAttribute("data-mood") || "";

      // tira seleção das outras
      moodButtons.forEach(b => b.classList.remove("mood-selected"));
      // marca a atual
      btn.classList.add("mood-selected");

      if (emojiHidden) {
        emojiHidden.value = emoji;
      }
    });
  });

  if (btnSalvar && emojiHidden && textoArea) {
    btnSalvar.addEventListener("click", () => {
      const emoji = emojiHidden.value;
      const texto = textoArea.value.trim();

      if (!emoji && !texto) {
        alert("Selecione um emoji ou escreva algo sobre como você está.");
        return;
      }

      const agoraISO = new Date().toISOString();

      const atualizado = updatePacienteLogado({
        humorEmoji: emoji,
        humorTexto: texto,
        humorDataISO: agoraISO
      });

      if (atualizado && ultimoEl) {
        const data = new Date(agoraISO);
        const textoData = data.toLocaleString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });
        ultimoEl.textContent = `Último registro em ${textoData}.`;
      }

      alert("Seu registro foi salvo.");
    });
  }
}



// 15) paciente-lista-psicologos.html
function setupPacienteListaPsicologos() {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "paciente") return;

  const state = loadState();
  let psicologos = state.usuarios.filter(u => u.tipo === "psicologo");

  const container = document.querySelector(".list-grid, .lista-psicologos");
  const inputBusca = document.querySelector("#busca-psicologos, .paciente-busca-psicologo");
  if (!container) return;

  function renderLista(filtroTexto) {
    const termo = (filtroTexto || "").toLowerCase();
    const listaFiltrada = psicologos.filter((p) => {
      if (!termo) return true;
      return (
        (p.nome || "").toLowerCase().includes(termo) ||
        (p.especialidade || "").toLowerCase().includes(termo) ||
        (p.localizacao || "").toLowerCase().includes(termo)
      );
    });

    container.innerHTML = "";

    if (listaFiltrada.length === 0) {
      const p = document.createElement("p");
      p.className = "helper-text";
      p.textContent = "Nenhum psicólogo encontrado para essa busca.";
      container.appendChild(p);
      return;
    }

    listaFiltrada.forEach((psicologo) => {
      const card = document.createElement("article");
      card.className = "card";

      const h2 = document.createElement("h2");
      h2.className = "card-title";
      h2.textContent = psicologo.nome || "Psicólogo";

      const esp = document.createElement("div");
      esp.className = "card-tag";
      esp.textContent = `Especialidade: ${psicologo.especialidade || "não informada"}`;

      const tel = document.createElement("p");
      tel.className = "card-meta";
      tel.textContent = `Telefone: ${psicologo.telefone || "(não informado)"}`;

      const loc = document.createElement("p");
      loc.className = "card-meta";
      loc.textContent = `Localização: ${psicologo.localizacao || "não informada"}`;

      const crp = document.createElement("p");
      crp.className = "card-meta";
      crp.textContent = `CRP: ${psicologo.crp || psicologo.crm || "não informado"}`;

      const valor = document.createElement("p");
      valor.className = "card-meta";
      valor.textContent = `Valor: ${psicologo.valorConsulta || "R$ xx,xx"}`;

      const linkWrapper = document.createElement("p");
      linkWrapper.className = "card-meta";

      const link = document.createElement("button");
      link.type = "button";
      link.className = "btn btn-primary";
      link.textContent = "Ver detalhes";

      link.addEventListener("click", (e) => {
        e.stopPropagation();
        localStorage.setItem("psiagenda-psicologo-selecionado", psicologo.id);
        window.location.href = "paciente-detalhe-psicologo.html";
      });

      linkWrapper.appendChild(link);

      card.appendChild(h2);
      card.appendChild(esp);
      card.appendChild(tel);
      card.appendChild(loc);
      card.appendChild(crp);
      card.appendChild(valor);
      card.appendChild(linkWrapper);

      container.appendChild(card);
    });
  }

  renderLista("");

  if (inputBusca) {
    inputBusca.addEventListener("input", () => {
      renderLista(inputBusca.value);
    });
  }
}


// 16) paciente-detalhe-psicologo.html
function setupPacienteDetalhePsicologo() {
  const id = localStorage.getItem("psiagenda-psicologo-selecionado");
  if (!id) return;
  const p = findUsuarioById(id);
  if (!p || p.tipo !== "psicologo") return;

  // dados na tela
  const nomeEl   = document.querySelector(".psicologo-nome, .psi-nome");
  const telEl    = document.querySelector(".psi-telefone");
  const crpEl    = document.querySelector(".psi-crp");
  const espEl    = document.querySelector(".psi-especialidade");
  const locEl    = document.querySelector(".psi-localizacao");
  const bioEl    = document.querySelector(".psi-bio");
  const valorEl  = document.querySelector(".psi-valor");
  const iniEl    = document.querySelector(".avatar-inicial-psi");

  if (nomeEl)  nomeEl.textContent  = p.nome || "Psicólogo";
  if (telEl)   telEl.textContent   = p.telefone || "(não informado)";
  if (crpEl)   crpEl.textContent   = p.crp || p.crm || "CRP não informado";
  if (espEl)   espEl.textContent   = p.especialidade || "Especialidade não informada";
  if (locEl)   locEl.textContent   = p.localizacao || "Localização não informada";
  if (bioEl)   bioEl.textContent   = p.bio || "Estudei na faculdade X e adquiri experiência em atendimento clínico.";
  if (valorEl) valorEl.textContent = p.valorConsulta || "R$ xx,xx";
  if (iniEl)   iniEl.textContent   = (p.nome || "P").trim().charAt(0).toUpperCase();

  // botão de marcar consulta
  const btnMarcar = document.querySelector(".btn-marcar-consulta, button.marcar-consulta");
  if (btnMarcar) {
    btnMarcar.addEventListener("click", () => {
      const paciente = getUsuarioLogado();
      if (!paciente) {
        alert("Faça login primeiro.");
        return;
      }
      const dataISO = getDiaSelecionado() || "2025-01-15";
      const hora = "10:00";

      const consulta = createConsulta({
        pacienteId: paciente.id,
        psicologoId: p.id,   // psicólogo selecionado
        data: dataISO,
        hora
      });

      addNotificacao(p.id, `Nova consulta marcada com ${paciente.nome}`);
      addPontos(paciente.id, 10);

      localStorage.setItem("psiagenda-consulta-selecionada", consulta.id);
      window.location.href = "paciente-agenda-confirmada.html";
    });
  }
}







function updatePacienteLogado(partial) {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "paciente") return null;

  const state = loadState();
  const idx = state.usuarios.findIndex(u => u.id === user.id);
  if (idx === -1) return null;

  const atualizado = { ...state.usuarios[idx], ...partial };
  state.usuarios[idx] = atualizado;
  saveState(state);
  setUsuarioLogado(atualizado.id);
  return atualizado;
}


// 17) paciente-detalhe-consulta.html
function setupPacienteDetalheConsulta() {
  const id = localStorage.getItem("psiagenda-consulta-selecionada");
  if (!id) return;
  const state = loadState();
  const c = state.consultas.find(con => con.id === id);
  if (!c) return;
  const psicologo = findUsuarioById(c.psicologoId);

  const infoEl = document.querySelector(".consulta-info");
  if (infoEl) {
    infoEl.textContent = `${c.data} ${c.hora} - ${psicologo ? psicologo.nome : "Psicólogo"}`;
  }
}

// 18) paciente-gamificacao.html
// 18) paciente-gamificacao.html
function setupPacienteGamificacao() {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "paciente") return;

  const g = getGamificacaoPaciente(user.id);

  const lista = document.querySelector(".dynamics-list");
  if (!lista) return;

  lista.innerHTML = "";

  g.exercicios.forEach((ex) => {
    const item = document.createElement("article");
    item.className = "dynamic-item";

    const h2 = document.createElement("h2");
    h2.textContent = ex.titulo;

    const desc = document.createElement("p");
    if (ex.id === "respiracao-4-4") {
      desc.textContent =
        "Inspire 4 segundos, segure 4 segundos e expire 4 segundos, repetindo por 2–3 minutos.";
    } else if (ex.id === "diario-humor") {
      desc.textContent =
        "Anote em poucas frases como você se sentiu ao longo do dia.";
    } else {
      desc.textContent = "Exercício indicado pelo seu psicólogo.";
    }

    const meta = document.createElement("p");
    meta.className = "helper-text";
    meta.textContent = `Feito ${ex.feitos} vez(es).`;

    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.type = "button";
    btn.textContent = "Marcar como feito";
    btn.addEventListener("click", () => {
      incrementarExercicioPaciente(user.id, ex.id);
      setupPacienteGamificacao();
    });

    item.appendChild(h2);
    item.appendChild(desc);
    item.appendChild(meta);
    item.appendChild(btn);

    lista.appendChild(item);
  });
}


// 19) paciente-notificacoes.html
function setupPacienteNotificacoes() {
  const user = getUsuarioLogado();
  if (!user || user.tipo !== "paciente") return;

  let notif = listNotificacoes(user.id);
  const container = document.querySelector(".lista-notificacoes, .notificacoes");
  if (!container) return;

  // se ainda não houver nada, cria as 3 notificações de exemplo
  if (notif.length === 0) {
    addNotificacao(
      user.id,
      "Você marcou uma consulta com Antonio no dia 01/06/1990 às 13:00."
    );
    addNotificacao(
      user.id,
      "Antonio cancelou sua consulta do dia 11/06/1990 às 00:00."
    );
    addNotificacao(
      user.id,
      "Lembrete: você tem consulta hoje, 15/06/1990 às 15:00."
    );
    notif = listNotificacoes(user.id);
  }

  container.innerHTML = "";

  notif.forEach((n) => {
    const div = document.createElement("div");
    div.className = "notification-item";

    const textoLower = n.texto.toLowerCase();

    // adiciona a cor certa
    if (
      textoLower.includes("nova consulta marcada") ||
      textoLower.includes("marcou uma consulta")
    ) {
      div.classList.add("notif-marcada");      // verde
    } else if (
      textoLower.includes("cancelada") ||
      textoLower.includes("cancelou")
    ) {
      div.classList.add("notif-desmarcada");   // vermelho
    } else if (
      textoLower.includes("lembrete") ||
      textoLower.includes("remarcada")
    ) {
      div.classList.add("notif-aviso");        // amarelo
    }

    const pTitulo = document.createElement("p");
    pTitulo.textContent = n.texto;

    const pHint = document.createElement("p");
    pHint.className = "helper-text";
    pHint.textContent = "Toque para ver os detalhes na sua agenda.";

    div.appendChild(pTitulo);
    div.appendChild(pHint);

    // clique leva para a agenda do dia, se encontrar uma data dd/mm/aaaa
    div.addEventListener("click", () => {
      const matchData = n.texto.match(/(\d{2})\/(\d{2})\/(\d{4})/);
      if (matchData) {
        const [, dia, mes, ano] = matchData;
        const dataISO = `${ano}-${mes}-${dia}`;
        setDiaSelecionado(dataISO);
        window.location.href = "paciente-agenda-dia.html";
      } else {
        window.location.href = "paciente-agenda-mes.html";
      }
    });

    container.appendChild(div);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // ... todos os seus if/elses de setup de página ...

  const btnSair = document.getElementById("btn-sair");
  if (btnSair) {
    btnSair.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
      window.location.href = "index.html";
    });
  }
});
