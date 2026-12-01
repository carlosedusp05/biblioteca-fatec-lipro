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

    carregarDashboardInicio();
    carregarTelaPedidos();
    configurarNovoPedido();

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

const API_URL = "http://localhost:8080/api";

async function requisicaoApi(rota, opcoes = {}) {
    const resposta = await fetch(`${API_URL}${rota}`, {
        headers: {
            "Content-Type": "application/json",
            ...(opcoes.headers || {}),
        },
        ...opcoes,
    });

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        throw new Error(dados.erro || `Erro HTTP ${resposta.status}`);
    }

    return dados;
}

async function carregarLivros() {
    return await requisicaoApi("/livros");
}

async function cadastrarLivro(payload) {
    return await requisicaoApi("/livros", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

async function excluirLivro(idLivro) {
    return await requisicaoApi(`/livros/${idLivro}`, {
        method: "DELETE",
    });
}

async function carregarPedidos() {
    return await requisicaoApi("/pedidos");
}

async function criarPedido(payload) {
    return await requisicaoApi("/pedidos", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

async function carregarDashboardInicio() {
    const valoresCards = document.querySelectorAll(".cards-metricas .card-metrica h3");
    const listaUltimosPedidos = document.querySelector(".caixa-pedidos .lista-pedidos");

    // Só executa na tela inicial
    if (valoresCards.length === 0 && !listaUltimosPedidos) return;

    try {
        const [livros, pedidos] = await Promise.all([
            carregarLivros(),
            carregarPedidos(),
        ]);

        const totalLivros = livros.length;
        const totalEstoque = livros.reduce((acc, item) => acc + Number(item.qtd_estoque || 0), 0);
        const totalDisponiveis = livros.reduce((acc, item) => acc + Number(item.qtd_disponivel || 0), 0);
        const totalPedidos = pedidos.length;

        if (valoresCards.length >= 4) {
            valoresCards[0].textContent = totalLivros;
            valoresCards[1].textContent = totalEstoque;
            valoresCards[2].textContent = totalDisponiveis;
            valoresCards[3].textContent = totalPedidos;
        }

        if (listaUltimosPedidos) {
            const ultimos = pedidos.slice(0, 4);
            listaUltimosPedidos.innerHTML = ultimos.map((p) => `
                <div class="item-pedido">
                    <span><strong>${p.nome_cliente}</strong> — ${p.nome_livro}</span>
                </div>
            `).join("");
        }
    } catch (erro) {
        console.error("Erro ao carregar dados do início:", erro);
    }
}

function criarCelulaSpan(texto) {
    const td = document.createElement("td");
    const span = document.createElement("span");
    span.textContent = texto ?? "";
    td.appendChild(span);
    return td;
}

function formatarDataBR(dataIso) {
    if (!dataIso) return "";
    const parteData = String(dataIso).slice(0, 10);
    const [ano, mes, dia] = parteData.split("-");
    return dia && mes && ano ? `${dia}/${mes}/${ano}` : parteData;
}

async function carregarTelaPedidos() {
    const tbody = document.getElementById("corpo-tabela-pedidos");
    const inputBusca = document.getElementById("buscar-pedido");

    if (!tbody) return;

    let pedidosCache = [];

    function renderizarLinhas(lista) {
        tbody.replaceChildren();

        if (lista.length === 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 6;
            const span = document.createElement("span");
            span.textContent = "Nenhum pedido encontrado.";
            td.appendChild(span);
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        lista.forEach((p) => {
            const tr = document.createElement("tr");

            const btnExcluir = document.createElement("button");
            btnExcluir.type = "button";
            btnExcluir.className = "btn-excluir";
            btnExcluir.textContent = "Excluir";

            btnExcluir.addEventListener("click", async () => {
                try {
                    await excluirPedido(p.id_pedido);
                    pedidosCache = await carregarPedidos();
                    aplicarFiltro();
                } catch (erro) {
                    alert(erro.message || "Erro ao excluir pedido.");
                }
            });

            const tdAcoes = document.createElement("td");
            tdAcoes.appendChild(btnExcluir);

            tr.append(
                criarCelulaSpan(p.nome_cliente),
                criarCelulaSpan(p.nome_livro),
                criarCelulaSpan(p.autor_livro),
                criarCelulaSpan(p.quantidade ?? 1),
                criarCelulaSpan(formatarDataBR(p.data_pedido)),
                tdAcoes
            );

            tbody.appendChild(tr);
        });
    }

    function aplicarFiltro() {
        const termo = (inputBusca?.value || "").trim().toLowerCase();
        if (!termo) {
            renderizarLinhas(pedidosCache);
            return;
        }

        const filtrados = pedidosCache.filter((p) => {
            const cliente = String(p.nome_cliente || "").toLowerCase();
            const livro = String(p.nome_livro || "").toLowerCase();
            const autor = String(p.autor_livro || "").toLowerCase();
            return cliente.includes(termo) || livro.includes(termo) || autor.includes(termo);
        });

        renderizarLinhas(filtrados);
    }

    if (inputBusca) {
        inputBusca.addEventListener("input", aplicarFiltro);
    }

    try {
        pedidosCache = await carregarPedidos();
        renderizarLinhas(pedidosCache);
    } catch (erro) {
        console.error("Erro ao carregar pedidos:", erro);
        tbody.replaceChildren();
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 6;
        const span = document.createElement("span");
        span.textContent = "Erro ao carregar pedidos da API.";
        td.appendChild(span);
        tr.appendChild(td);
        tbody.appendChild(tr);
    }
}

async function configurarNovoPedido() {
    const inputNomeCliente = document.getElementById("nome-cliente");
    const inputTelefoneCliente = document.getElementById("telefone-cliente");
    const inputLivroSolicitado = document.getElementById("livro-solicitado");
    const inputAutorLivro = document.getElementById("autor-livro");
    const inputQtdExemplares = document.getElementById("qtd-exemplares");
    const inputDataPedido = document.getElementById("data-pedido");
    const inputDataPrevista = document.getElementById("data-prevista");
    const btnRegistrar = document.getElementById("btn-registrar-pedido") || document.querySelector(".btn-registrar");

    if (!btnRegistrar || !inputNomeCliente) return;

    btnRegistrar.addEventListener("click", async () => {
        const payload = {
            nome_cliente: inputNomeCliente.value.trim(),
            telefone_cliente: inputTelefoneCliente ? inputTelefoneCliente.value.trim() : "",
            nome_livro: inputLivroSolicitado ? inputLivroSolicitado.value.trim() : "",
            autor_livro: inputAutorLivro ? inputAutorLivro.value.trim() : "",
            quantidade: inputQtdExemplares ? Number(inputQtdExemplares.value) : 1,
            data_pedido: inputDataPedido ? inputDataPedido.value : "",
            data_devolucao: inputDataPrevista ? inputDataPrevista.value : "",
        };

        try {
            await requisicaoApi("/pedidos/formulario", {
                method: "POST",
                body: JSON.stringify(payload),
            });
            alert("Pedido registrado com sucesso!");
            window.location.href = "pedidos.html";
        } catch (erro) {
            alert(erro.message || "Erro ao registrar pedido.");
        }
    });
}