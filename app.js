function atualizarDataHora() {
    const elementoData = document.querySelector(".horario .data h3");
    const elementoHora = document.querySelector(".horario .hora h3");

    if (!elementoData || !elementoHora) return;

    const agora = new Date();

    const dia = String(agora.getDate()).padStart(2, "0");
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const ano = agora.getFullYear();

    const horas = String(agora.getHours()).padStart(2, "0");
    const minutos = String(agora.getMinutes()).padStart(2, "0");

    elementoData.textContent = `${dia}/${mes}/${ano}`;
    elementoHora.textContent = `${horas}:${minutos}`;
}

document.addEventListener("DOMContentLoaded", () => {
    // Atualiza data e hora imediatamente ao carregar e a cada 1 segundo
    atualizarDataHora();
    setInterval(atualizarDataHora, 1000);

    // Botão "Ver todos os pedidos"
    const btnVerPedidos = document.querySelector(".btn-ver-pedidos");
    if (btnVerPedidos) {
        btnVerPedidos.addEventListener("click", () => {
            window.location.href = "pedidos.html";
        });
    }

    // Botões de Atalhos (Pedidos, Cadastrar livro, Ver livros, Perfil)
    const botoesAtalho = document.querySelectorAll(".btn-atalho");
    botoesAtalho.forEach((botao) => {
        botao.addEventListener("click", () => {
            const texto = botao.textContent.trim();

            if (texto === "Pedidos") {
                window.location.href = "pedidos.html";
            } else if (texto === "Cadastrar livro") {
                window.location.href = "cadastro_livro.html";
            } else if (texto === "Ver livros") {
                window.location.href = "ver_livros.html";
            } else if (texto === "Perfil") {
                window.location.href = "perfil.html";
            }
        });
    });

    // Botão "Cancelar" (novo_pedidos.html)
    const btnCancelar = document.querySelector(".btn-cancelar");
    if (btnCancelar) {
        btnCancelar.addEventListener("click", () => {
            if (window.history.length > 1) {
                window.history.back();
            } else {
                window.location.href = "pedidos.html";
            }
        });
    }

    // Botão "Cadastrar livro" no topo de ver_livros.html
    const btnCadastrarLivroTopo = document.querySelector(".btn-cadastrar-livro");
    if (btnCadastrarLivroTopo) {
        btnCadastrarLivroTopo.addEventListener("click", () => {
            window.location.href = "cadastro_livro.html";
        });
    }

    // Botões "Pedir" nos cards de ver_livros.html
    const botoesPedir = document.querySelectorAll(".btn-pedir");
    botoesPedir.forEach((botao) => {
        botao.addEventListener("click", () => {
            const card = botao.closest(".card-livro");
            const livro = card.querySelector(".topo-card-livro h3").textContent.trim();
            const autor = card.querySelector(".autor-livro span").textContent.trim();

            window.location.href = `novo_pedidos.html?livro=${encodeURIComponent(livro)}&autor=${encodeURIComponent(autor)}`;
        });
    });

    // Preenche automaticamente livro e autor em novo_pedidos.html quando vier de "Ver livros"
    const params = new URLSearchParams(window.location.search);
    const inputLivro = document.getElementById("livro-solicitado");
    const inputAutor = document.getElementById("autor-livro");

    if (inputLivro && params.get("livro")) {
        inputLivro.value = params.get("livro");
    }

    if (inputAutor && params.get("autor")) {
        inputAutor.value = params.get("autor");
    }

    // Botão "Limpar formulário" (cadastro_livro.html)
    const btnLimpar = document.querySelector(".btn-limpar");
    if (btnLimpar) {
        btnLimpar.addEventListener("click", () => {
            const campos = document.querySelectorAll(".conteudo input, .conteudo select");
            campos.forEach((campo) => {
                campo.value = "";
            });

            const inputNomeLivro = document.getElementById("nome-livro");
            if (inputNomeLivro) {
                inputNomeLivro.focus();
            }
        });
    }

    // Botão "Ver senha" (perfil.html)
    const spanSenha = document.getElementById("valor-senha");
    const btnVerSenha = document.querySelector(".btn-ver-senha");
    if (spanSenha && btnVerSenha) {
        const senhaReal = spanSenha.textContent.trim();
        const senhaOculta = "*".repeat(senhaReal.length || 6);
        let senhaVisivel = false;

        spanSenha.textContent = senhaOculta;

        btnVerSenha.addEventListener("click", () => {
            senhaVisivel = !senhaVisivel;
            spanSenha.textContent = senhaVisivel ? senhaReal : senhaOculta;
            btnVerSenha.textContent = senhaVisivel ? "Ocultar senha" : "Ver senha";
        });
    }
});