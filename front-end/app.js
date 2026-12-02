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
    configurarCadastroLivro();
    carregarTelaVerLivros();
    carregarTelaPerfil();
    configurarLogin();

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
            listaUltimosPedidos.replaceChildren();
            const ultimos = pedidos.slice(0, 4);

            ultimos.forEach((p) => {
                const divItem = document.createElement("div");
                divItem.className = "item-pedido";

                const span = document.createElement("span");
                const strong = document.createElement("strong");
                strong.textContent = p.nome_cliente ?? "";

                span.append(strong, document.createTextNode(` — ${p.nome_livro ?? ""}`));
                divItem.appendChild(span);
                listaUltimosPedidos.appendChild(divItem);
            });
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

function configurarNovoPedido() {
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
        const idBibliotecariaSalvo = Number(localStorage.getItem("id_bibliotecaria_ativa"));
        const idBibliotecaria = Number.isInteger(idBibliotecariaSalvo) && idBibliotecariaSalvo > 0
            ? idBibliotecariaSalvo
            : 1;

        const payload = {
            nome_cliente: inputNomeCliente.value.trim(),
            telefone_cliente: inputTelefoneCliente ? inputTelefoneCliente.value.trim() : "",
            nome_livro: inputLivroSolicitado ? inputLivroSolicitado.value.trim() : "",
            autor_livro: inputAutorLivro ? inputAutorLivro.value.trim() : "",
            quantidade: inputQtdExemplares ? Number(inputQtdExemplares.value) : 1,
            data_pedido: inputDataPedido ? inputDataPedido.value : "",
            data_devolucao: inputDataPrevista ? inputDataPrevista.value : "",
            id_bibliotecaria: idBibliotecaria,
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

function configurarCadastroLivro() {
    const btnCadastrar =
        document.getElementById("btn-cadastrar-livro") ||
        document.querySelector(".btn-cadastrar");
    if (!btnCadastrar) return;

    btnCadastrar.addEventListener("click", async () => {
        const nome = document.getElementById("nome-livro")?.value.trim() || "";
        const autor = document.getElementById("autor-livro")?.value.trim() || "";
        const ano = Number(document.getElementById("ano-livro")?.value || 0);
        const editora = document.getElementById("editora-livro")?.value.trim() || "";
        const genero = document.getElementById("genero-livro")?.value.trim() || "";
        const qtdEstoque = Number(document.getElementById("qtd-recebida")?.value || 0);
        const qtdDisponivel = Number(document.getElementById("qtd-disponivel")?.value || 0);
        const corredor = document.getElementById("corredor-livro")?.value.trim() || "";
        const estante = document.getElementById("estante-livro")?.value.trim() || "";
        const prateleira = document.getElementById("prateleira-livro")?.value.trim() || "";

        if (!nome || !autor || qtdEstoque <= 0) {
            alert("Preencha pelo menos Nome do livro, Autor e Quantidade recebida.");
            return;
        }

        const payload = {
            nome,
            autor,
            ano,
            editora,
            genero,
            qtd_estoque: qtdEstoque,
            qtd_disponivel: qtdDisponivel,
            corredor,
            estante,
            prateleira,
        };

        try {
            await cadastrarLivro(payload);
            alert("Livro cadastrado com sucesso!");
            window.location.href = "ver_livros.html";
        } catch (erro) {
            alert(erro.message || "Erro ao cadastrar livro.");
        }
    });
}

async function carregarTelaVerLivros() {
    const gradeLivros = document.getElementById("grade-livros");
    const inputBusca = document.getElementById("buscar-livro");

    if (!gradeLivros) return;

    let livrosCache = [];

    function criarLinhaDetalhe(rotulo, valor) {
        const linha = document.createElement("div");
        linha.className = "linha-detalhe";

        const span = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = rotulo;

        span.append(strong, document.createTextNode(` ${valor ?? ""}`));
        linha.appendChild(span);
        return linha;
    }

    function criarItemLocalizacao(prefixo, valor) {
        const span = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = valor || "-";
        span.append(document.createTextNode(`${prefixo} `), strong);
        return span;
    }

    function criarCardLivro(livro) {
        const card = document.createElement("div");
        card.className = "card-livro";

        const qtdDisp = Number(livro.qtd_disponivel ?? 0);
        const qtdEst = Number(livro.qtd_estoque ?? 0);
        const disponivel = qtdDisp > 0;

        const topo = document.createElement("div");
        topo.className = "topo-card-livro";

        const titulo = document.createElement("h3");
        titulo.textContent = livro.nome ?? "";

        const status = document.createElement("span");
        status.className = disponivel ? "status-livro disponivel" : "status-livro indisponivel";
        status.textContent = disponivel ? "Disponível" : "Indisponível";

        topo.append(titulo, status);

        const divAutor = document.createElement("div");
        divAutor.className = "autor-livro";
        const spanAutor = document.createElement("span");
        spanAutor.textContent = livro.autor ?? "";
        divAutor.appendChild(spanAutor);

        const divDetalhes = document.createElement("div");
        divDetalhes.className = "detalhes-livro";
        divDetalhes.append(
            criarLinhaDetalhe("Editora:", livro.editora || "-"),
            criarLinhaDetalhe("Ano:", livro.ano || "-"),
            criarLinhaDetalhe("Disponíveis:", `${qtdDisp} de ${qtdEst} exemplares`)
        );

        const divLocal = document.createElement("div");
        divLocal.className = "box-localizacao";
        divLocal.append(
            criarItemLocalizacao("Corredor", livro.corredor),
            criarItemLocalizacao("Estante", livro.estante),
            criarItemLocalizacao("Prateleira", livro.prateleira)
        );

        const divAcoes = document.createElement("div");
        divAcoes.className = "acoes-card-livro";

        const btnPedir = document.createElement("button");
        btnPedir.type = "button";
        btnPedir.className = "btn-pedir";
        btnPedir.textContent = "Pedir";
        btnPedir.disabled = !disponivel;

        btnPedir.addEventListener("click", () => {
            const nome = encodeURIComponent(livro.nome || "");
            const autor = encodeURIComponent(livro.autor || "");
            window.location.href = `novo_pedidos.html?livro=${nome}&autor=${autor}`;
        });

        const btnExcluir = document.createElement("button");
        btnExcluir.type = "button";
        btnExcluir.className = "btn-excluir";
        btnExcluir.textContent = "Excluir";

        btnExcluir.addEventListener("click", async () => {
            try {
                await excluirLivro(livro.id_livro);
                livrosCache = await carregarLivros();
                aplicarFiltro();
            } catch (erro) {
                alert(erro.message || "Erro ao excluir livro.");
            }
        });

        divAcoes.append(btnPedir, btnExcluir);

        card.append(topo, divAutor, divDetalhes, divLocal, divAcoes);
        return card;
    }

    function renderizarLivros(lista) {
        gradeLivros.replaceChildren();

        if (lista.length === 0) {
            const aviso = document.createElement("p");
            aviso.textContent = "Nenhum livro encontrado.";
            gradeLivros.appendChild(aviso);
            return;
        }

        lista.forEach((livro) => {
            gradeLivros.appendChild(criarCardLivro(livro));
        });
    }

    function aplicarFiltro() {
        const termo = (inputBusca?.value || "").trim().toLowerCase();
        if (!termo) {
            renderizarLivros(livrosCache);
            return;
        }

        const filtrados = livrosCache.filter((livro) => {
            const nome = String(livro.nome || "").toLowerCase();
            const autor = String(livro.autor || "").toLowerCase();
            return nome.includes(termo) || autor.includes(termo);
        });

        renderizarLivros(filtrados);
    }

    if (inputBusca) {
        inputBusca.addEventListener("input", aplicarFiltro);
    }

    try {
        livrosCache = await carregarLivros();
        renderizarLivros(livrosCache);
    } catch (erro) {
        console.error("Erro ao carregar livros:", erro);
        gradeLivros.replaceChildren();
        const aviso = document.createElement("p");
        aviso.textContent = "Erro ao carregar livros da API.";
        gradeLivros.appendChild(aviso);
    }
}

function gerarIniciais(nome) {
    const partes = String(nome || "").trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return "--";
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

async function carregarTelaPerfil() {
    const elNomeCompleto = document.getElementById("perfil-nome");
    const elEmail = document.getElementById("perfil-email");
    const elTelefone = document.getElementById("perfil-telefone");
    const elCpf = document.getElementById("perfil-cpf");
    const elCargo = document.getElementById("perfil-cargo");
    const elSenha = document.getElementById("valor-senha");
    const elAvatar = document.getElementById("avatar-iniciais");
    const elNomeTopo = document.getElementById("nome-exibicao-perfil");
    const btnVerSenha = document.querySelector(".btn-ver-senha");
    const btnSair = document.querySelector(".btn-editar-perfil");

    if (!elNomeCompleto && !elEmail) return;

    let senhaReal = "";
    let senhaVisivel = false;

    function aplicarMascaraSenha() {
        if (!elSenha) return;
        const oculta = "*".repeat(senhaReal.length || 6);
        elSenha.textContent = senhaVisivel ? senhaReal : oculta;
        if (btnVerSenha) {
            btnVerSenha.textContent = senhaVisivel ? "Ocultar senha" : "Ver senha";
        }
    }

    if (btnVerSenha) {
        btnVerSenha.addEventListener("click", () => {
            senhaVisivel = !senhaVisivel;
            aplicarMascaraSenha();
        });
    }

    if (btnSair) {
        btnSair.addEventListener("click", () => {
            localStorage.removeItem("id_bibliotecaria_ativa");
            window.location.href = "tela_login.html";
        });
    }

    try {
        const idSalvo = localStorage.getItem("id_bibliotecaria_ativa");
        const resposta = idSalvo
            ? await requisicaoApi(`/bibliotecarias/${idSalvo}`)
            : await requisicaoApi("/bibliotecarias");

        const bib = Array.isArray(resposta) ? resposta[0] : resposta;
        if (!bib) {
            aplicarMascaraSenha();
            return;
        }

        const nome = bib.nome ?? "";
        const email = bib.email ?? "";
        const telefone = bib.telefone ?? "";
        const cpf = bib.cpf ?? bib.identificacao ?? "";
        const cargo = bib.cargo ?? "Bibliotecária";

        if (elNomeCompleto) elNomeCompleto.textContent = nome;
        if (elNomeTopo) elNomeTopo.textContent = nome;
        if (elAvatar) elAvatar.textContent = gerarIniciais(nome);
        if (elEmail) elEmail.textContent = email;
        if (elTelefone) elTelefone.textContent = telefone;
        if (elCpf) elCpf.textContent = cpf;
        if (elCargo) elCargo.textContent = cargo;

        const senhaApi = bib.senha ?? bib.password;
        if (senhaApi !== undefined && senhaApi !== null && String(senhaApi).trim() !== "") {
            senhaReal = String(senhaApi).trim();
        } else if (elSenha) {
            senhaReal = elSenha.textContent.trim();
        }

        aplicarMascaraSenha();
    } catch (erro) {
        console.error("Erro ao carregar perfil:", erro);
        if (elSenha) {
            senhaReal = elSenha.textContent.trim();
        }
        aplicarMascaraSenha();
    }
}

function configurarLogin() {
    const btnLogin = document.getElementById("btn-login") || document.querySelector(".botao_login button");
    const inputSenha = document.getElementById("login-senha");
    const btnToggleSenha = document.getElementById("btn-toggle-senha");

    if (btnToggleSenha && inputSenha) {
        btnToggleSenha.addEventListener("click", () => {
            const estaVisivel = inputSenha.type === "text";
            inputSenha.type = estaVisivel ? "password" : "text";

            const iconeAtual = document.getElementById("icone-olho-login");
            if (iconeAtual) {
                const novoIcone = document.createElement("i");
                novoIcone.id = "icone-olho-login";
                novoIcone.setAttribute("data-lucide", estaVisivel ? "eye" : "eye-off");
                iconeAtual.replaceWith(novoIcone);

                if (window.lucide && typeof window.lucide.createIcons === "function") {
                    window.lucide.createIcons();
                }
            }
        });
    }

    if (!btnLogin) return;

    btnLogin.addEventListener("click", async () => {
        const inputEmail = document.getElementById("login-email");

        const email = inputEmail ? inputEmail.value.trim() : "";
        const senha = inputSenha ? inputSenha.value.trim() : "";

        if (!email || !senha) {
            alert("Preencha o e-mail e a senha.");
            return;
        }

        try {
            const bib = await requisicaoApi("/bibliotecarias/login", {
                method: "POST",
                body: JSON.stringify({ email, senha }),
            });

            if (bib && bib.id_bibliotecaria !== undefined) {
                localStorage.setItem("id_bibliotecaria_ativa", String(bib.id_bibliotecaria));
            }

            window.location.href = "inicio.html";
        } catch (erro) {
            alert(erro.message || "E-mail ou senha inválidos.");
        }
    });
}