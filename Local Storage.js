
// =====================================
// ROTAMAR&TOUR - LOCAL STORAGE
// =====================================

// Salvar pesquisa de travessia
function salvarPesquisa(origem, destino) {

    let pesquisas = JSON.parse(
        localStorage.getItem("pesquisasRotaMar")
    ) || [];

    const novaPesquisa = {
        origem: origem,
        destino: destino,
        data: new Date().toLocaleString("pt-BR")
    };

    pesquisas.unshift(novaPesquisa);

    // Manter somente as 10 pesquisas mais recentes
    pesquisas = pesquisas.slice(0, 10);

    localStorage.setItem(
        "pesquisasRotaMar",
        JSON.stringify(pesquisas)
    );
}

// Recuperar pesquisas
function consultarPesquisas() {

    return JSON.parse(
        localStorage.getItem("pesquisasRotaMar")
    ) || [];

}

// Salvar rota favorita
function adicionarFavorito(rota) {

    let favoritos = JSON.parse(
        localStorage.getItem("favoritosRotaMar")
    ) || [];

    const existe = favoritos.some(
        item => item.id === rota.id
    );

    if (!existe) {
        favoritos.push(rota);

        localStorage.setItem(
            "favoritosRotaMar",
            JSON.stringify(favoritos)
        );

        return "Rota adicionada aos favoritos!";
    }

    return "Essa rota já está nos favoritos.";
}

// Consultar favoritos
function consultarFavoritos() {

    return JSON.parse(
        localStorage.getItem("favoritosRotaMar")
    ) || [];

}

// Remover favorito
function removerFavorito(id) {

    let favoritos = consultarFavoritos();

    favoritos = favoritos.filter(
        item => item.id !== id
    );

    localStorage.setItem(
        "favoritosRotaMar",
        JSON.stringify(favoritos)
    );
}

// Salvar preferência do visitante
function salvarPreferencia(chave, valor) {

    localStorage.setItem(
        "rotamar_" + chave,
        valor
    );

}

// Recuperar preferência
function consultarPreferencia(chave) {

    return localStorage.getItem(
        "rotamar_" + chave
    );

}
