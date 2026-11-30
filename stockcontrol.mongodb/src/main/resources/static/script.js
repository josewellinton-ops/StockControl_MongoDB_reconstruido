
const API = "/api";


let produtos = [];
let historico = [];
let codigoEmEdicao = null;


const paginas = document.querySelectorAll(".page");
const botoesMenu = document.querySelectorAll(".menu-item");


botoesMenu.forEach(botao => {
    botao.addEventListener("click", () => {
        abrirPagina(botao.dataset.page);
    });
});

function abrirPagina(nome) {

    paginas.forEach(pagina => pagina.classList.remove("active"));
    botoesMenu.forEach(botao => botao.classList.remove("active"));

    const pagina = document.getElementById(nome);

    if (!pagina) return;

    pagina.classList.add("active");

    const botao = document.querySelector(`[data-page="${nome}"]`);

    if (botao) botao.classList.add("active");

    const titulos = {
        dashboard: "Painel inicial",
        produtos: "Produtos",
        movimentacoes: "Movimentações",
        historico: "Histórico"
    };

    document.getElementById("page-title").textContent = titulos[nome];
    document.getElementById("page-breadcrumb").textContent =
        titulos[nome].toUpperCase();

    if (nome === "dashboard") carregarDados();
    if (nome === "produtos") carregarProdutos();
    if (nome === "movimentacoes") atualizarSeletores();
    if (nome === "historico") carregarHistorico();
}


async function requisicao(url, opcoes = {}) {

    const resposta = await fetch(API + url, {
        ...opcoes,
        credentials: "same-origin",
        headers: {
            "Content-Type": "application/json",
            ...(opcoes.headers || {})
        }
    });

    const texto = await resposta.text();

    let dados = null;

    if (texto) {
        try {
            dados = JSON.parse(texto);
        } catch {
            dados = texto;
        }
    }

    if (resposta.status === 401) {
        window.location.replace("/login.html");
        throw new Error("Sessão encerrada. Faça login novamente.");
    }

    if (!resposta.ok) {

        const mensagem = dados?.mensagem ||
            dados?.message ||
            dados?.error ||
            dados ||
            "Não foi possível realizar a operação.";

        throw new Error(mensagem);
    }

    return dados;
}


function mostrarMensagem(mensagem, erro = false) {

    const toast = document.getElementById("mensagem");

    if (!toast) {
        alert(mensagem);
        return;
    }

    toast.textContent = mensagem;
    toast.classList.add("show");
    toast.classList.toggle("error", erro);

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}

async function sairDoSistema() {

    const confirmar = confirm("Deseja realmente sair do sistema?");

    if (!confirmar) return;

    try {

        await requisicao("/auth/logout", {
            method: "POST"
        });

        window.location.replace("/login.html");

    } catch (erro) {

        mostrarMensagem(erro.message, true);

    }
}


async function excluirHistorico() {

    const confirmar = confirm(
        "Tem certeza que deseja excluir todo o histórico?\n\n" +
        "Os produtos cadastrados e suas quantidades serão preservados."
    );

    if (!confirmar) return;

    try {

        const resposta = await requisicao("/estoque/historico", {
            method: "DELETE"
        });

        mostrarMensagem(
            typeof resposta === "string"
                ? resposta
                : "Histórico excluído com sucesso!"
        );

        // Atualiza os dados e o histórico.
        await carregarDados();

    } catch (erro) {

        mostrarMensagem(erro.message, true);

    }
}


async function carregarDados() {

    try {

        await Promise.all([
            carregarProdutos(),
            carregarHistorico()
        ]);

        const estoqueBaixo = await requisicao("/estoque/baixo");

        const totalItens = produtos.reduce(
            (total, produto) => total + Number(produto.quantidade || 0),
            0
        );

        document.getElementById("total-produtos").textContent =
            produtos.length;

        document.getElementById("total-itens").textContent =
            totalItens;

        document.getElementById("total-baixo").textContent =
            estoqueBaixo.length;

        document.getElementById("total-movimentacoes").textContent =
            historico.length;

        renderizarEstoqueBaixo(estoqueBaixo);
        renderizarUltimasMovimentacoes();

    } catch (erro) {

        mostrarMensagem(erro.message, true);

    }
}


async function carregarProdutos() {

    produtos = await requisicao("/produtos");

    renderizarProdutos();
    atualizarSeletores();
}

function renderizarProdutos() {

    const tabela = document.getElementById("tabela-produtos");

    const pesquisa = document.getElementById("pesquisa-produto")
        ?.value.toLowerCase() || "";

    const filtrados = produtos.filter(produto =>
        (produto.codigo || "").toLowerCase().includes(pesquisa) ||
        (produto.nome || "").toLowerCase().includes(pesquisa) ||
        (produto.marca || "").toLowerCase().includes(pesquisa)
    );

    if (filtrados.length === 0) {

        tabela.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    Nenhum produto encontrado.
                </td>
            </tr>`;

        return;
    }

    tabela.innerHTML = filtrados.map(produto => {

        const baixo = produto.quantidade <= produto.estoqueMinimo;

        return `
            <tr>
                <td>${escapar(produto.codigo)}</td>
                <td>${escapar(produto.nome)}</td>
                <td>${escapar(produto.categoria || "-")}</td>
                <td>${formatarMoeda(produto.precoVenda)}</td>
                <td>${produto.quantidade}</td>
                <td>
                    <span class="status ${baixo ? "baixo" : "normal"}">
                        ${baixo ? "ESTOQUE BAIXO" : "NORMAL"}
                    </span>
                </td>
                <td>
                    <button class="action-button"
                        onclick="editarProduto('${escapar(produto.codigo)}')">
                        Editar
                    </button>

                    <button class="action-button delete"
                        onclick="excluirProduto('${escapar(produto.codigo)}')">
                        Excluir
                    </button>
                </td>
            </tr>`;
    }).join("");
}


function abrirFormulario() {

    codigoEmEdicao = null;

    document.getElementById("form-produto").reset();
    document.getElementById("produto-codigo").disabled = false;
    document.getElementById("modal-titulo").textContent = "Novo produto";

    document.getElementById("modal-produto").classList.add("open");
}

function fecharFormulario() {

    document.getElementById("modal-produto").classList.remove("open");
}

function editarProduto(codigo) {

    const produto = produtos.find(item => item.codigo === codigo);

    if (!produto) return;

    codigoEmEdicao = codigo;

    document.getElementById("modal-titulo").textContent = "Editar produto";
    document.getElementById("produto-codigo").value = produto.codigo;
    document.getElementById("produto-codigo").disabled = true;
    document.getElementById("produto-nome").value = produto.nome;
    document.getElementById("produto-marca").value = produto.marca || "";
    document.getElementById("produto-categoria").value = produto.categoria || "";
    document.getElementById("produto-descricao").value = produto.descricao || "";
    document.getElementById("produto-compra").value = produto.precoCompra;
    document.getElementById("produto-venda").value = produto.precoVenda;
    document.getElementById("produto-quantidade").value = produto.quantidade;
    document.getElementById("produto-minimo").value = produto.estoqueMinimo;

    document.getElementById("modal-produto").classList.add("open");
}

document.getElementById("form-produto").addEventListener("submit", async evento => {

    evento.preventDefault();

    const produto = {
        codigo: document.getElementById("produto-codigo").value.trim(),
        nome: document.getElementById("produto-nome").value.trim(),
        marca: document.getElementById("produto-marca").value.trim(),
        categoria: document.getElementById("produto-categoria").value.trim(),
        descricao: document.getElementById("produto-descricao").value.trim(),
        precoCompra: Number(document.getElementById("produto-compra").value),
        precoVenda: Number(document.getElementById("produto-venda").value),
        quantidade: Number(document.getElementById("produto-quantidade").value),
        estoqueMinimo: Number(document.getElementById("produto-minimo").value)
    };

    try {

        if (codigoEmEdicao) {

            await requisicao("/produtos/" + encodeURIComponent(codigoEmEdicao), {
                method: "PUT",
                body: JSON.stringify(produto)
            });

            mostrarMensagem("Produto atualizado com sucesso!");

        } else {

            await requisicao("/produtos", {
                method: "POST",
                body: JSON.stringify(produto)
            });

            mostrarMensagem("Produto cadastrado com sucesso!");
        }

        fecharFormulario();
        await carregarDados();

    } catch (erro) {

        mostrarMensagem(erro.message, true);

    }
});


async function excluirProduto(codigo) {

    const confirmar = confirm(
        "Tem certeza que deseja excluir o produto " + codigo + "?"
    );

    if (!confirmar) return;

    try {

        await requisicao("/produtos/" + encodeURIComponent(codigo), {
            method: "DELETE"
        });

        mostrarMensagem("Produto excluído com sucesso!");

        await carregarDados();

    } catch (erro) {

        mostrarMensagem(erro.message, true);

    }
}


function atualizarSeletores() {

    const seletores = [
        document.getElementById("entrada-codigo"),
        document.getElementById("saida-codigo")
    ];

    seletores.forEach(seletor => {

        if (!seletor) return;

        const valorAtual = seletor.value;

        seletor.innerHTML = `
            <option value="">Selecione um produto</option>

            ${produtos.map(produto => `
                <option value="${escapar(produto.codigo)}">
                    ${escapar(produto.codigo)} - ${escapar(produto.nome)}
                    (Estoque: ${produto.quantidade})
                </option>
            `).join("")}
        `;

        seletor.value = valorAtual;
    });
}


document.getElementById("form-entrada").addEventListener("submit", async evento => {

    evento.preventDefault();

    const codigo = document.getElementById("entrada-codigo").value;
    const quantidade = document.getElementById("entrada-quantidade").value;

    try {

        await requisicao(
            `/estoque/entrada/${encodeURIComponent(codigo)}?quantidade=${quantidade}`,
            { method: "POST" }
        );

        mostrarMensagem("Entrada registrada com sucesso!");

        evento.target.reset();

        await carregarDados();

    } catch (erro) {

        mostrarMensagem(erro.message, true);

    }
});


document.getElementById("form-saida").addEventListener("submit", async evento => {

    evento.preventDefault();

    const codigo = document.getElementById("saida-codigo").value;
    const quantidade = document.getElementById("saida-quantidade").value;

    try {

        await requisicao(
            `/estoque/saida/${encodeURIComponent(codigo)}?quantidade=${quantidade}`,
            { method: "POST" }
        );

        mostrarMensagem("Saída registrada com sucesso!");

        evento.target.reset();

        await carregarDados();

    } catch (erro) {

        mostrarMensagem(erro.message, true);

    }
});


async function carregarHistorico() {

    historico = await requisicao("/estoque/historico");

    const tabela = document.getElementById("tabela-historico");

    if (historico.length === 0) {

        tabela.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    Nenhuma movimentação registrada.
                </td>
            </tr>`;

        return;
    }

    const ordenado = [...historico].sort(
        (a, b) => new Date(b.dataHora) - new Date(a.dataHora)
    );

    tabela.innerHTML = ordenado.map(item => `
        <tr>
            <td>${escapar((item.id || "").substring(0, 8))}</td>
            <td>${escapar(item.codigoProduto)}</td>
            <td>
                <span class="status ${item.tipo === "ENTRADA" ? "normal" : "baixo"}">
                    ${escapar(item.tipo)}
                </span>
            </td>
            <td>${item.quantidade}</td>
            <td>${formatarData(item.dataHora)}</td>
        </tr>
    `).join("");
}


function renderizarEstoqueBaixo(lista) {

    const elemento = document.getElementById("dashboard-baixo");

    if (lista.length === 0) {

        elemento.innerHTML = "Nenhum produto com estoque baixo.";

        return;
    }

    elemento.innerHTML = lista.map(produto => `
        <div class="list-row">
            <div>
                <strong>${escapar(produto.nome)}</strong>
                <small>${escapar(produto.codigo)}</small>
            </div>

            <span class="status baixo">
                ${produto.quantidade} / mínimo ${produto.estoqueMinimo}
            </span>
        </div>
    `).join("");
}

function renderizarUltimasMovimentacoes() {

    const elemento = document.getElementById("dashboard-historico");

    const ultimas = [...historico]
        .sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora))
        .slice(0, 5);

    if (ultimas.length === 0) {

        elemento.innerHTML = "Nenhuma movimentação registrada.";

        return;
    }

    elemento.innerHTML = ultimas.map(item => `
        <div class="list-row">
            <div>
                <strong>${escapar(item.codigoProduto)}</strong>
                <small>${formatarData(item.dataHora)}</small>
            </div>

            <span class="status ${item.tipo === "ENTRADA" ? "normal" : "baixo"}">
                ${escapar(item.tipo)} · ${item.quantidade}
            </span>
        </div>
    `).join("");
}

function formatarMoeda(valor) {

    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(data) {

    return new Date(data).toLocaleString("pt-BR");
}


function escapar(valor) {

    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}


document.addEventListener("DOMContentLoaded", () => {

    carregarDados();

});
