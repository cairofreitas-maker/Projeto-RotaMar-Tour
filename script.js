const $ = id => document.getElementById(id);

// ===== LocalStorage (mesmo padrão dos slides: armazenar, recuperar, remover, verificar, limpar) =====
// Prefixo "rotamar_" nas chaves para não misturar com outros dados do mesmo endereço
const CHAVES = {
  busca: 'rotamar_ultima_busca',
  embarque: 'rotamar_embarque',
  contato: 'rotamar_contato',
  mensagens: 'rotamar_mensagens',
  exclusive: 'rotamar_exclusive'
};

// Armazenar dados: setItem só guarda texto, então objetos viram JSON
// O try/catch evita erro se o navegador bloquear o armazenamento (modo privado, por exemplo)
function armazenarDados(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (erro) {
    console.warn('Não foi possível salvar no LocalStorage:', erro);
    return false;
  }
}

// Recuperar dados: getItem devolve texto (ou null se a chave não existir)
function recuperarDados(chave) {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto === null ? null : JSON.parse(bruto);
  } catch (erro) {
    return null;
  }
}

// Remover dados de uma chave
function removerDados(chave) {
  try { localStorage.removeItem(chave); } catch (erro) { /* sem acesso ao armazenamento */ }
}

// Verificar se existe algo salvo em uma chave
function verificarDados(chave) {
  return recuperarDados(chave) !== null;
}

// Limpar dados: remove só as chaves do RotaMar&Tour (localStorage.clear() apagaria tudo do endereço)
function limparLocalStorage() {
  Object.values(CHAVES).forEach(removerDados);
}

// Menu mobile
const menu = $('menu'), menuBtn = $('menuBtn');
menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); } });

// Busca de viagens
const origin = $('origin'), dest = $('destination'), date = $('date'), result = $('result');
const today = new Date().toLocaleDateString('en-CA');
date.min = today;
date.value = today;

// Restaura a última busca (a data só volta se ainda não passou)
const buscaSalva = recuperarDados(CHAVES.busca);
if (buscaSalva) {
  origin.value = buscaSalva.origem || '';
  dest.value = buscaSalva.destino || '';
  if (buscaSalva.data && buscaSalva.data >= today) date.value = buscaSalva.data;
}

// Tarifas oficiais: Resolução Agerba nº 11/2026 (vigência a partir de 06/03/2026)
// [categoria, dias úteis, sáb./dom./feriados]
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
const GRUPOS = { 'Passageiro normal': 'Pessoas', 'Bicicleta': 'Veículos' };
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
// Feriados de data fixa (nacionais, da Bahia e de Salvador); feriados móveis podem ter a tarifa de fim de semana
const FERIADOS_FIXOS = ['01-01', '04-21', '05-01', '07-02', '09-07', '10-12', '11-02', '11-15', '11-20', '12-08', '12-25'];
function fimDeSemanaOuFeriado(iso) {
  const dia = new Date(iso + 'T12:00:00').getDay();
  return dia === 0 || dia === 6 || FERIADOS_FIXOS.includes(iso.slice(5));
}
$('tarifaTabela').innerHTML = TARIFAS.map(([nome, util, fds]) => {
  const cab = GRUPOS[nome] ? `<tr><th colspan="3" scope="colgroup">${GRUPOS[nome]}</th></tr>` : '';
  return `${cab}<tr><td>${nome}${nome === 'Tarifa estudantil' ? '*' : ''}</td><td>${brl(util)}</td><td>${brl(fds)}</td></tr>`;
}).join('');

function showResult(html, isError) {
  result.className = 'result' + (isError ? ' error' : '');
  result.style.display = 'block';
  result.innerHTML = html;
}

$('swap').addEventListener('click', () => { [origin.value, dest.value] = [dest.value, origin.value]; });

$('searchForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!origin.value || !dest.value || !date.value) {
    return showResult('Preencha origem, destino e data para buscar.', true);
  }
  if (origin.value === dest.value) {
    return showResult('Origem e destino precisam ser diferentes.', true);
  }
  // Salva a busca válida para preencher o formulário na próxima visita
  armazenarDados(CHAVES.busca, { origem: origin.value, destino: dest.value, data: date.value });
  const par = [origin.value, dest.value].sort().join('|');
  if (par !== 'Itaparica|Salvador') {
    return showResult('O Sistema Ferry-Boat opera apenas entre Salvador e Itaparica. Esta rota (' + origin.value + ' → ' + dest.value + ') não é atendida por ele; consulte as operadoras que fazem esse trajeto.', true);
  }
  const fds = fimDeSemanaOuFeriado(date.value);
  const col = fds ? 1 : 0;
  const when = new Date(date.value + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  const term = origin.value === 'Salvador' ? 'Terminal de São Joaquim (Salvador)' : 'Terminal de Bom Despacho (Itaparica)';
  const pick = n => TARIFAS.find(t => t[0] === n)[1 + col];
  showResult(`
    <h3>${origin.value} → ${dest.value}</h3>
    <p>${when} · tarifa de ${fds ? 'sábado, domingo ou feriado' : 'dia útil'}<br>Embarque: ${term}</p>
    <div class="fares">
      <div><strong>${brl(pick('Passageiro normal'))}</strong>Passageiro</div>
      <div><strong>${brl(pick('Auto pequeno'))}</strong>Auto pequeno</div>
      <div><strong>${brl(pick('Motocicleta/Lambreta'))}</strong>Motocicleta</div>
    </div>
    <small>Valores oficiais da Agerba (Res. 11/2026). <a href="#tarifas">Ver tabela completa</a>. Os horários de saída não estão incluídos: confirme com a operadora (Internacional Travessias Salvador).</small>
  `);
});

// Botões de destino em destaque preenchem a busca
document.querySelectorAll('[data-dest]').forEach(btn => btn.addEventListener('click', () => {
  dest.value = btn.dataset.dest;
  if (origin.value === dest.value) origin.value = '';
  $('viagens').scrollIntoView({ behavior: 'smooth', block: 'center' });
  origin.focus({ preventScroll: true });
}));

// GPS do aparelho (a permissão é pedida só quando a pessoa toca no botão)
const TERMINAL = { lat: -12.9458, lng: -38.5085 };
const GPS_LABEL = 'Minha localização atual';
let coords = null;
const pickupInput = $('uberPickup'), uberMsg = $('uberMessage'), gpsBtn = $('gpsBtn');

// Restaura o último ponto de embarque digitado (a posição do GPS nunca é guardada)
const embarqueSalvo = recuperarDados(CHAVES.embarque);
if (typeof embarqueSalvo === 'string') pickupInput.value = embarqueSalvo;

function distanciaKm(a, b) {
  const rad = x => x * Math.PI / 180, R = 6371;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

gpsBtn.addEventListener('click', () => {
  if (!('geolocation' in navigator)) {
    uberMsg.textContent = 'Este navegador não oferece acesso à localização. Digite o ponto de embarque.';
    return;
  }
  if (!window.isSecureContext) {
    uberMsg.textContent = 'O GPS só funciona em páginas seguras (https). Publique o site em https ou digite o ponto de embarque.';
    return;
  }
  gpsBtn.disabled = true;
  uberMsg.textContent = 'Aguardando sua permissão de localização…';
  navigator.geolocation.getCurrentPosition(pos => {
    coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    pickupInput.value = GPS_LABEL;
    const km = distanciaKm(coords, TERMINAL).toFixed(1).replace('.', ',');
    uberMsg.textContent = `Localização captada (precisão de cerca de ${Math.round(pos.coords.accuracy)} m). Você está a ${km} km do terminal.`;
    gpsBtn.disabled = false;
  }, err => {
    const erros = {
      1: 'Permissão negada. Para usar o GPS, autorize a localização nas configurações do navegador, ou digite o ponto de embarque.',
      2: 'Não foi possível obter sua posição. Confira se o GPS está ligado ou digite o ponto de embarque.',
      3: 'A localização demorou demais. Tente de novo ou digite o ponto de embarque.'
    };
    uberMsg.textContent = erros[err.code] || erros[2];
    gpsBtn.disabled = false;
  }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
});

// Se a pessoa editar o campo, a posição do GPS deixa de valer
pickupInput.addEventListener('input', () => { if (pickupInput.value !== GPS_LABEL) coords = null; });

// Uber: abre o app/site com destino no terminal e o embarque (GPS, digitado ou localização atual)
$('uberBtn').addEventListener('click', () => {
  const pickup = pickupInput.value.trim();
  // Guarda só o endereço digitado; campo vazio apaga o que estava salvo
  if (pickup && pickup !== GPS_LABEL) armazenarDados(CHAVES.embarque, pickup);
  else if (!pickup) removerDados(CHAVES.embarque);
  let embarque = 'pickup=my_location';
  if (coords && pickup === GPS_LABEL) {
    embarque = 'pickup[latitude]=' + coords.lat + '&pickup[longitude]=' + coords.lng + '&pickup[nickname]=' + encodeURIComponent(GPS_LABEL);
  } else if (pickup) {
    embarque = 'pickup[formatted_address]=' + encodeURIComponent(pickup) + '&pickup[nickname]=' + encodeURIComponent(pickup);
  }
  const q = [
    'action=setPickup',
    embarque,
    'dropoff[latitude]=' + TERMINAL.lat,
    'dropoff[longitude]=' + TERMINAL.lng,
    'dropoff[nickname]=' + encodeURIComponent('Terminal Marítimo de São Joaquim'),
    'dropoff[formatted_address]=' + encodeURIComponent('Salvador, Bahia, Brasil')
  ].join('&');
  uberMsg.textContent = 'Abrindo o Uber em uma nova aba…';
  window.open('https://m.uber.com/ul/?' + q, '_blank', 'noopener');
});

// Plano Exclusive
const dlg = $('planDialog');
const planEmail = $('planEmail'), subscriptionMsg = $('subscriptionMessage');

// Se a pessoa já entrou na lista de interesse, mostra isso ao abrir a página
if (verificarDados(CHAVES.exclusive)) {
  subscriptionMsg.textContent = 'Você já está na lista de interesse do Exclusive.';
}

$('planBtn').addEventListener('click', () => {
  const inscricao = recuperarDados(CHAVES.exclusive);
  planEmail.value = (inscricao && inscricao.email) || '';
  dlg.showModal();
});
$('planCancel').addEventListener('click', () => dlg.close());
$('planForm').addEventListener('submit', e => {
  e.preventDefault();
  armazenarDados(CHAVES.exclusive, { email: planEmail.value.trim(), data: new Date().toISOString() });
  dlg.close();
  subscriptionMsg.textContent = 'Pronto! Você está na lista de interesse do Exclusive.';
  e.target.reset();
});

// Contato (demonstração)
const nomeInput = $('name'), emailInput = $('email');

// Preenche nome e e-mail com os dados do último envio
function preencherContato() {
  const contato = recuperarDados(CHAVES.contato);
  if (contato) {
    nomeInput.value = contato.nome || '';
    emailInput.value = contato.email || '';
  }
}
preencherContato();

$('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const nome = nomeInput.value.trim(), email = emailInput.value.trim();
  armazenarDados(CHAVES.contato, { nome, email });
  // Histórico das mensagens enviadas (as 20 mais recentes)
  const salvas = recuperarDados(CHAVES.mensagens);
  const mensagens = Array.isArray(salvas) ? salvas : [];
  mensagens.push({ nome, email, mensagem: $('message').value.trim(), enviadoEm: new Date().toISOString() });
  armazenarDados(CHAVES.mensagens, mensagens.slice(-20));
  $('contactMessage').textContent = 'Mensagem registrada (demonstração). Obrigado pelo contato!';
  e.target.reset();
  preencherContato();
});

// Botão para apagar os dados salvos neste navegador
const rodape = document.querySelector('footer');
const limparBtn = document.createElement('button');
limparBtn.type = 'button';
limparBtn.className = 'btn ghost';
limparBtn.textContent = 'Limpar dados salvos neste navegador';
limparBtn.style.cssText = 'margin-top:14px;padding:8px 16px;font-size:14px;color:#c5dbea;border-color:#c5dbea';
const limparMsg = document.createElement('p');
limparMsg.setAttribute('role', 'status');
limparMsg.style.cssText = 'margin-top:8px;font-size:14px;min-height:20px';
rodape.append(limparBtn, limparMsg);

limparBtn.addEventListener('click', () => {
  limparLocalStorage();
  // Volta os campos ao estado inicial
  origin.value = '';
  dest.value = '';
  date.value = today;
  result.style.display = 'none';
  pickupInput.value = '';
  coords = null;
  nomeInput.value = '';
  emailInput.value = '';
  subscriptionMsg.textContent = '';
  limparMsg.textContent = 'Dados salvos apagados.';
});


// RotaMar&Tour - Cadastro e login (usuário e administrador)
// Carregue DEPOIS do script.js: usa armazenarDados, recuperarDados e removerDados definidas lá.
// ATENÇÃO: é uma demonstração. Tudo fica no LocalStorage do navegador; um sistema real
// valida login, senha e permissões em um servidor.
(() => {
  const CHAVE_USUARIOS = 'rotamar_usuarios';
  const CHAVE_SESSAO = 'rotamar_sessao';
  const CHAVE_MENSAGENS = 'rotamar_mensagens'; // mesma chave usada pelo formulário de contato
  const CHAVE_EXEMPLOS = 'rotamar_exemplos_criados'; // marca que as contas de exemplo já foram criadas

  // Contas de exemplo, criadas na primeira visita para testar o login
  const EXEMPLOS = [
    { perfil: 'admin', nome: 'Admin Exemplo', email: 'admin@rotamar.com', senha: 'admin123' },
    { perfil: 'usuario', nome: 'Usuário Exemplo', email: 'usuario@rotamar.com', senha: 'usuario123' }
  ];

  const el = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const data = iso => new Date(iso).toLocaleDateString('pt-BR');

  // ===== Dados =====
  const listar = () => { const l = recuperarDados(CHAVE_USUARIOS); return Array.isArray(l) ? l : []; };
  const salvar = lista => armazenarDados(CHAVE_USUARIOS, lista);
  const totalAdmins = lista => lista.filter(u => u.perfil === 'admin').length;
  function usuarioAtual() {
    const sessao = recuperarDados(CHAVE_SESSAO);
    return sessao ? listar().find(u => u.id === sessao.id) || null : null;
  }

  // A senha nunca é guardada: só um hash SHA-256 com "sal" aleatório
  const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  const novoSal = () => hex(crypto.getRandomValues(new Uint8Array(8)));
  async function hash(senha, sal) {
    const dados = new TextEncoder().encode(sal + senha);
    if (window.crypto && crypto.subtle) return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', dados)));
    let h = 5381; // alternativa simples caso o navegador bloqueie crypto.subtle (páginas sem https)
    for (const b of dados) h = ((h << 5) + h + b) >>> 0;
    return 'x' + h.toString(16);
  }

  // Cria as contas de exemplo uma única vez (se forem removidas, não voltam sozinhas)
  async function criarContasExemplo() {
    if (verificarDados(CHAVE_EXEMPLOS)) return;
    const novas = [];
    for (const ex of EXEMPLOS) {
      const sal = novoSal();
      novas.push({ id: 'exemplo-' + ex.perfil, nome: ex.nome, email: ex.email, perfil: ex.perfil, sal, hash: await hash(ex.senha, sal), criadoEm: new Date().toISOString() });
    }
    const lista = listar();
    novas.forEach(n => { if (!lista.some(u => u.email === n.email)) lista.push(n); });
    salvar(lista);
    armazenarDados(CHAVE_EXEMPLOS, true);
  }

  // ===== Interface =====
  let modo = 'login', perfil = 'usuario', msgPainel = '';

  const link = document.createElement('a');
  link.href = '#entrar';
  link.className = 'auth-link';
  link.setAttribute('aria-haspopup', 'dialog');
  el('menu').append(link);

  const dlg = document.createElement('dialog');
  dlg.id = 'authDialog';
  dlg.setAttribute('aria-labelledby', 'authTitulo');
  dlg.innerHTML = '<button type="button" class="auth-fechar" id="authFechar" aria-label="Fechar">×</button><div id="authCorpo"></div>';
  document.body.append(dlg);

  const campo = (rotulo, id, tipo, auto) =>
    `<label for="${id}">${rotulo}</label><input id="${id}" type="${tipo}" autocomplete="${auto}" required>`;
  const aba = (atributo, valor, ativo, texto) =>
    `<button type="button" data-${atributo}="${valor}" class="${ativo ? 'on' : ''}" aria-pressed="${ativo}">${texto}</button>`;

  function htmlFormulario() {
    const cad = modo === 'cadastro', adm = perfil === 'admin';
    const exemplo = EXEMPLOS.find(x => x.perfil === perfil);
    return `
      <h3 id="authTitulo">${cad ? 'Criar conta' : 'Entrar'}</h3>
      <div class="auth-tabs" role="group" aria-label="Ação">${aba('modo', 'login', !cad, 'Entrar')}${aba('modo', 'cadastro', cad, 'Cadastrar')}</div>
      <div class="auth-tabs" role="group" aria-label="Tipo de conta">${aba('perfil', 'usuario', !adm, 'Usuário')}${aba('perfil', 'admin', adm, 'Administrador')}</div>
      <form id="authForm" novalidate>
        ${cad ? campo('Nome', 'authNome', 'text', 'name') : ''}
        ${campo('E-mail', 'authEmail', 'email', 'email')}
        ${campo('Senha', 'authSenha', 'password', cad ? 'new-password' : 'current-password')}
        ${cad ? campo('Confirmar senha', 'authSenha2', 'password', 'new-password') : ''}
        ${cad ? '' : `<p class="auth-dica">Conta de exemplo (${adm ? 'administrador' : 'usuário'}): ${exemplo.email} · senha ${exemplo.senha}</p>
        <button type="button" class="btn ghost" data-acao="exemplo">Preencher com a conta de exemplo</button>`}
        <p class="msg" id="authAviso" role="alert"></p>
        <button class="btn" type="submit">${cad ? 'Criar conta' : 'Entrar'}</button>
      </form>`;
  }

  function htmlPainel(u) {
    const adm = u.perfil === 'admin', aviso = msgPainel;
    msgPainel = '';
    let h = `
      <h3 id="authTitulo">${adm ? 'Painel do administrador' : 'Minha conta'}</h3>
      <p class="msg" role="status">${aviso}</p>
      <dl class="auth-dados">
        <dt>Nome</dt><dd>${esc(u.nome)}</dd>
        <dt>E-mail</dt><dd>${esc(u.email)}</dd>
        <dt>Tipo</dt><dd>${adm ? 'Administrador' : 'Usuário'}</dd>
        <dt>Cadastro</dt><dd>${data(u.criadoEm)}</dd>
      </dl>`;
    if (adm) {
      const lista = listar();
      const mensagens = (recuperarDados(CHAVE_MENSAGENS) || []).slice().reverse();
      h += `<h4>Usuários cadastrados (${lista.length})</h4>
        <div class="auth-tabela"><table>
          <thead><tr><th>Nome</th><th>E-mail</th><th>Tipo</th><th>Desde</th><th></th></tr></thead>
          <tbody>${lista.map(x => `<tr><td>${esc(x.nome)}</td><td>${esc(x.email)}</td><td>${x.perfil === 'admin' ? 'Admin' : 'Usuário'}</td><td>${data(x.criadoEm)}</td>
            <td>${x.id === u.id ? 'Você' : `<button type="button" class="auth-rm" data-remover="${x.id}">Remover</button>`}</td></tr>`).join('')}</tbody>
        </table></div>
        <h4>Mensagens de contato (${mensagens.length})</h4>
        ${mensagens.length ? `<ul class="auth-msgs">${mensagens.map(m => `<li><strong>${esc(m.nome)}</strong> · ${esc(m.email)} · ${data(m.enviadoEm)}<br>${esc(m.mensagem)}</li>`).join('')}</ul>` : '<p class="auth-dica">Nenhuma mensagem recebida neste navegador.</p>'}`;
    }
    return h + `<div class="row"><button type="button" class="btn" data-acao="sair">Sair</button><button type="button" class="btn ghost" data-acao="excluir">Excluir minha conta</button></div>`;
  }

  function atualizarLink() {
    const u = usuarioAtual();
    link.textContent = u ? 'Olá, ' + u.nome.split(' ')[0] : 'Entrar';
  }

  function render() {
    const u = usuarioAtual();
    dlg.classList.toggle('wide', !!u && u.perfil === 'admin');
    el('authCorpo').innerHTML = u ? htmlPainel(u) : htmlFormulario();
    atualizarLink();
  }

  // Se a pessoa estiver logada, o formulário de contato já vem com o nome e o e-mail dela
  function preencherContatoComConta() {
    const u = usuarioAtual(), nome = el('name'), email = el('email');
    if (!u || !nome || !email) return;
    if (!nome.value) nome.value = u.nome;
    if (!email.value) email.value = u.email;
  }

  // ===== Ações =====
  const aviso = texto => { el('authAviso').textContent = texto; };

  function entrar(usuario, texto) {
    armazenarDados(CHAVE_SESSAO, { id: usuario.id });
    msgPainel = texto;
    render();
    preencherContatoComConta();
  }

  async function enviar(e) {
    e.preventDefault();
    const valor = id => (el(id) ? el(id).value.trim() : '');
    const email = valor('authEmail').toLowerCase(), senha = el('authSenha').value;
    if (!email || !senha) return aviso('Preencha e-mail e senha.');
    const lista = listar();

    if (modo === 'cadastro') {
      const nome = valor('authNome');
      if (!nome) return aviso('Informe seu nome.');
      if (!el('authEmail').checkValidity()) return aviso('Digite um e-mail válido.');
      if (senha.length < 6) return aviso('A senha precisa ter pelo menos 6 caracteres.');
      if (senha !== el('authSenha2').value) return aviso('As senhas não são iguais.');
      if (lista.some(u => u.email === email)) return aviso('Este e-mail já está cadastrado.');
      const sal = novoSal();
      const usuario = { id: Date.now().toString(36) + novoSal().slice(0, 4), nome, email, perfil, sal, hash: await hash(senha, sal), criadoEm: new Date().toISOString() };
      lista.push(usuario);
      salvar(lista);
      return entrar(usuario, 'Cadastro concluído! Você já está conectado.');
    }

    const usuario = lista.find(u => u.email === email);
    if (!usuario || usuario.hash !== await hash(senha, usuario.sal)) return aviso('E-mail ou senha incorretos.');
    if (usuario.perfil !== perfil) {
      return aviso(usuario.perfil === 'admin' ? 'Esta conta é de administrador. Selecione "Administrador".' : 'Esta conta é de usuário. Selecione "Usuário".');
    }
    entrar(usuario, 'Login realizado com sucesso!');
  }

  function sair() {
    removerDados(CHAVE_SESSAO);
    modo = 'login';
    render();
  }

  function excluirConta(u) {
    if (u.perfil === 'admin' && totalAdmins(listar()) === 1) {
      msgPainel = 'Você é o único administrador. Cadastre outro antes de excluir esta conta.';
      return render();
    }
    if (!confirm('Excluir sua conta? Essa ação não pode ser desfeita.')) return;
    salvar(listar().filter(x => x.id !== u.id));
    sair();
  }

  function removerUsuario(id) {
    const u = usuarioAtual();
    if (!u || u.perfil !== 'admin' || id === u.id) return;
    if (!confirm('Remover este usuário?')) return;
    salvar(listar().filter(x => x.id !== id));
    msgPainel = 'Usuário removido.';
    render();
  }

  // ===== Eventos =====
  link.addEventListener('click', e => { e.preventDefault(); render(); dlg.showModal(); });
  dlg.addEventListener('submit', e => { if (e.target.id === 'authForm') enviar(e); });
  dlg.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'authFechar') dlg.close();
    else if (b.dataset.modo) { modo = b.dataset.modo; render(); }
    else if (b.dataset.perfil) { perfil = b.dataset.perfil; render(); }
    else if (b.dataset.acao === 'exemplo') {
      const ex = EXEMPLOS.find(x => x.perfil === perfil);
      el('authEmail').value = ex.email;
      el('authSenha').value = ex.senha;
    }
    else if (b.dataset.acao === 'sair') sair();
    else if (b.dataset.acao === 'excluir') excluirConta(usuarioAtual());
    else if (b.dataset.remover) removerUsuario(b.dataset.remover);
  });

  criarContasExemplo();
  atualizarLink();
  preencherContatoComConta();
})();
