# RotaMar&Tour

> Conectando destinos, aproximando pessoas.

O **RotaMar&Tour** é uma proposta de plataforma digital de mobilidade e turismo: reúne em um só lugar a consulta de travessias de ferry boat, o caminho até o terminal e a descoberta de destinos na Bahia.

Este repositório contém o **site do projeto** (HTML, CSS e JavaScript puros, sem frameworks e sem etapa de build). É um **projeto acadêmico**.

## Funcionalidades

- **Busca de viagens**: escolha origem, destino e data e veja as tarifas oficiais do Ferry Boat Salvador–Itaparica. O site diferencia dia útil de sábado, domingo e feriado.
- **Tabela de tarifas**: valores oficiais da Agerba, em vigor desde 6 de março de 2026 ([Resolução nº 11/2026](https://www.ba.gov.br/agerba/sites/site-agerba/files/2026-03/Res112026_0.pdf)).
- **Destinos em destaque**: Ilha de Itaparica, Morro de São Paulo e Salvador. Um clique preenche a busca.
- **Chegada ao terminal**: mapa do Terminal Marítimo de São Joaquim e botão que abre o Uber já com o destino definido. O ponto de embarque pode ser digitado ou captado pelo GPS.
- **Plano Exclusive**: página do plano mensal (R$ 19,90/mês) com cadastro de interesse por e-mail.
- **Cadastro e login** para **usuário** e **administrador**, com contas de exemplo.
- **Painel do administrador**: lista de usuários (com remoção) e mensagens recebidas pelo formulário de contato.
- **Fale conosco**: formulário de contato (demonstração).
- **Acessibilidade e responsividade**: link para pular ao conteúdo, foco visível, rótulos ARIA, menu para celular e respeito à preferência por menos animações.

## Tecnologias

- HTML5, CSS3 (variáveis, Grid e Flexbox) e JavaScript (ES6+)
- **LocalStorage** para guardar dados no navegador
- Web Crypto API (SHA-256) para o hash das senhas
- Geolocalização do navegador (GPS)
- Google Maps (mapa incorporado), Google Fonts (Sora e Nunito Sans) e imagens do Unsplash

## Estrutura do projeto

```
.
├── index.html   # páginas e seções do site
├── style.css    # estilos (inclui login e painéis)
├── script.js    # busca, tarifas, GPS/Uber, LocalStorage e login
└── README.md
```

## Como executar

Não é preciso instalar nada.

1. Baixe ou clone o repositório:
   ```bash
   git clone https://github.com/SEU-USUARIO/rotamar-tour.git
   ```
2. Abra o `index.html` no navegador (dois cliques no arquivo).

> **GPS:** o navegador só libera a localização em páginas seguras (`https`) ou em `localhost`. Para testar o GPS, publique o site (veja abaixo) ou rode um servidor local, por exemplo `python -m http.server`.

### Publicar no GitHub Pages

1. No repositório, abra **Settings → Pages**.
2. Em **Branch**, escolha `main` e a pasta `/ (root)`.
3. Salve. O site fica disponível em `https://SEU-USUARIO.github.io/rotamar-tour/`, já com `https`.

## Contas de exemplo

Criadas automaticamente na primeira vez que a página abre:

| Tipo | E-mail | Senha |
|---|---|---|
| Administrador | `admin@rotamar.com` | `admin123` |
| Usuário | `usuario@rotamar.com` | `usuario123` |

Na janela **Entrar**, o botão "Preencher com a conta de exemplo" coloca os dados nos campos. Também é possível criar novas contas em **Cadastrar**, escolhendo o tipo (usuário ou administrador).

## Dados salvos no navegador (LocalStorage)

Nada é enviado a um servidor. Para ver os dados: **F12 → Application → Local Storage**.

| Chave | O que guarda |
|---|---|
| `rotamar_ultima_busca` | Última busca de viagem (origem, destino e data) |
| `rotamar_embarque` | Último ponto de embarque digitado (a posição do GPS não é guardada) |
| `rotamar_contato` | Nome e e-mail do último contato enviado |
| `rotamar_mensagens` | Últimas 20 mensagens do formulário de contato |
| `rotamar_exclusive` | E-mail da lista de interesse do plano Exclusive |
| `rotamar_usuarios` | Contas cadastradas (senha apenas como hash com "sal") |
| `rotamar_sessao` | Usuário conectado |
| `rotamar_exemplos_criados` | Marca de que as contas de exemplo já foram criadas |

O botão **"Limpar dados salvos neste navegador"**, no rodapé, apaga as chaves de busca, embarque, contato, mensagens e Exclusive. Contas e sessão não são apagadas por ele.

## Limitações

Este é um protótipo para fins de estudo:

- O login é uma **demonstração**. As contas ficam apenas no navegador de quem usa, podem ser editadas pelo DevTools e não são compartilhadas entre aparelhos. Um sistema real precisa de um servidor para validar login, sessão e permissões.
- O cadastro de administrador está aberto, sem código de convite.
- O site **não vende passagens** nem mostra horários de saída. Para horários, consulte a operadora da travessia.
- As tarifas mudam todo ano. Confirme o valor atual na [Agerba](https://www.ba.gov.br/agerba/noticias) antes de viajar.
- Os feriados considerados são só os de data fixa. Feriados móveis podem ter a tarifa de fim de semana.

## Próximos passos

- App Android com compra de passagens de ferry boat (com agendamento após o pagamento)
- Sugestões de lugares (restaurantes, bares e lojas) com a API do Google Maps
- Outros transportes no mesmo lugar, como Uber e ônibus
- Login com servidor e banco de dados

## Autoria

Projeto acadêmico desenvolvido por **[Cairo/ Equipe Senai]**.

---

© 2026 RotaMar&Tour · Projeto acadêmico
