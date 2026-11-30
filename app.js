// Atalho conciso para buscar elementos do DOM por ID
const $ = id => document.getElementById(id);

// Chaves centralizadas para evitar erros de digitação no localStorage
const STORAGE_KEYS = {
  LAST_SEARCH: 'rotamar_last_search',
  SEARCH_HISTORY: 'rotamar_search_history',
  UBER_PICKUP: 'rotamar_uber_pickup',
  EXCLUSIVE_EMAIL: 'rotamar_exclusive_email',
  CONTACT_MESSAGES: 'rotamar_contact_messages'
};

// Funções seguras para ler, gravar e remover itens no localStorage
function loadStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Falha silenciosa se o armazenamento estiver indisponível ou cheio
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignora erro caso o storage esteja bloqueado
  }
}

// --- Menu mobile ---
const menu = $('menu');
const menuBtn = $('menuBtn');

menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});

menu.addEventListener('click', e => {
  if (e.target.tagName === 'A') {
    menu.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', false);
  }
});

// --- Busca de viagens e tarifas oficiais ---
const origin = $('origin');
const dest = $('destination');
const date = $('date');
const result = $('result');
const historyBox = $('historyBox');
const historyList = $('historyList');
const clearHistoryBtn = $('clearHistoryBtn');

// Data local no formato YYYY-MM-DD para definir valor inicial e mínimo do campo date
const today = new Date().toLocaleDateString('en-CA');
date.min = today;
date.value = today;

// Tarifas oficiais: Resolução Agerba nº 11/2026 (vigência a partir de 06/03/2026)
// Estrutura: [categoria, dias úteis, sáb./dom./feriados]
const TARIFAS = [
  ['Passageiro normal', 7.20, 9.50],
  ['Tarifa estudantil', 3.60, 4.80],
  ['Bicicleta', 10.60, 14.90],
  ['Carro de mão', 22.70, 39.70],
  ['Motocicleta/Lambreta', 27.00, 37.80],
  ['Auto pequeno', 64.70, 91.70],
  ['Auto grande', 82.70, 116.90],
  ['Reboque', 62.90, 88.10],
  ['Utilitário/Micro-ônibus', 118.70, 167.30],
  ['Caminhão simples', 196.00, 275.20],
  ['Ônibus', 264.40, 372.30],
  ['Caminhão trucado', 264.40, 372.30],
  ['Jamanta', 383.10, 539.50]
];

// Subcabeçalhos inseridos antes de categorias específicas na tabela
const GRUPOS = {
  'Passageiro normal': 'Pessoas',
  'Bicicleta': 'Veículos'
};

// Formata números no padrão monetário brasileiro (R$)
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Feriados de data fixa (nacionais, da Bahia e de Salvador)
const FERIADOS_FIXOS = [
  '01-01', '04-21', '05-01', '07-02', '09-07',
  '10-12', '11-02', '11-15', '11-20', '12-08', '12-25'
];

// Verifica se uma data ISO (YYYY-MM-DD) cai em fim de semana ou feriado fixo
function fimDeSemanaOuFeriado(iso) {
  const dia = new Date(iso + 'T12:00:00').getDay();
  return dia === 0 || dia === 6 || FERIADOS_FIXOS.includes(iso.slice(5));
}

// Renderiza todas as linhas da tabela de tarifas na carga da página
$('tarifaTabela').innerHTML = TARIFAS.map(([nome, util, fds]) => {
  const cab = GRUPOS[nome] ? `<tr><th colspan="3" scope="colgroup">${GRUPOS[nome]}</th></tr>` : '';
  return `${cab}<tr><td>${nome}${nome === 'Tarifa estudantil' ? '*' : ''}</td><td>${brl(util)}</td><td>${brl(fds)}</td></tr>`;
}).join('');

// Exibe o cartão de resultado (informativo ou de erro)
function showResult(html, isError) {
  result.className = 'result' + (isError ? ' error' : '');
  result.style.display = 'block';
  result.innerHTML = html;
}

// Monta o HTML de resultado válido para o trecho Salvador <-> Itaparica
function buildRouteResultHtml(orig, destino, dataIso) {
  const fds = fimDeSemanaOuFeriado(dataIso);
  const col = fds ? 1 : 0;
  const when = new Date(dataIso + 'T12:00:00').toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  });
  const term = orig === 'Salvador'
    ? 'Terminal de São Joaquim (Salvador)'
    : 'Terminal de Bom Despacho (Itaparica)';
  const pick = n => TARIFAS.find(t => t[0] === n)[1 + col];

  return `
    <h3>${orig} → ${destino}</h3>
    <p>${when} · tarifa de ${fds ? 'sábado, domingo ou feriado' : 'dia útil'}<br>Embarque: ${term}</p>
    <div class="fares">
      <div><strong>${brl(pick('Passageiro normal'))}</strong>Passageiro</div>
      <div><strong>${brl(pick('Auto pequeno'))}</strong>Auto pequeno</div>
      <div><strong>${brl(pick('Motocicleta/Lambreta'))}</strong>Motocicleta</div>
    </div>
    <small>Valores oficiais da Agerba (Res. 11/2026). <a href="#tarifas">Ver tabela completa</a>. Os horários de saída não estão incluídos: confirme com a operadora (Internacional Travessias Salvador).</small>
  `;
}

// Renderiza a lista de buscas recentes guardadas no localStorage
function renderSearchHistory() {
  const items = loadStorage(STORAGE_KEYS.SEARCH_HISTORY, []);
  if (!items.length) {
    historyBox.hidden = true;
    historyList.innerHTML = '';
    return;
  }

  historyBox.hidden = false;
  historyList.innerHTML = items.map((item, idx) => `
    <li>
      <button type="button" class="history-item" data-history-index="${idx}">
        ${item.origin} → ${item.destination} (${item.date})
      </button>
    </li>
  `).join('');
}

// Salva a busca no histórico (sem duplicar a mesma combinação seguida, limitando a 5)
function pushSearchHistory(entry) {
  const current = loadStorage(STORAGE_KEYS.SEARCH_HISTORY, []);
  const filtered = current.filter(
    item => !(item.origin === entry.origin && item.destination === entry.destination && item.date === entry.date)
  );
  const updated = [entry, ...filtered].slice(0, 5);
  saveStorage(STORAGE_KEYS.SEARCH_HISTORY, updated);
  renderSearchHistory();
}

// Botão para inverter origem e destino
$('swap').addEventListener('click', () => {
  [origin.value, dest.value] = [dest.value, origin.value];
});

// Envio do formulário de busca de viagens
$('searchForm').addEventListener('submit', e => {
  e.preventDefault();

  if (!origin.value || !dest.value || !date.value) {
    return showResult('Preencha origem, destino e data para buscar.', true);
  }
  if (origin.value === dest.value) {
    return showResult('Origem e destino precisam ser diferentes.', true);
  }

  const par = [origin.value, dest.value].sort().join('|');
  if (par !== 'Itaparica|Salvador') {
    return showResult(
      'O Sistema Ferry-Boat opera apenas entre Salvador e Itaparica. Esta rota (' +
      origin.value + ' → ' + dest.value +
      ') não é atendida por ele; consulte as operadoras que fazem esse trajeto.',
      true
    );
  }

  const html = buildRouteResultHtml(origin.value, dest.value, date.value);
  showResult(html, false);

  // Persiste última busca válida e atualiza o histórico no localStorage
  const payload = { origin: origin.value, destination: dest.value, date: date.value };
  saveStorage(STORAGE_KEYS.LAST_
