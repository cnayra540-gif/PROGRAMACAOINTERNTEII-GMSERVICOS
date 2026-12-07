/**
 * DASHBOARD ADMINISTRATIVO — GM SERVIÇOS
 * O frontend consome a API REST por meio de fetch().
 */
const API_URL = "http://localhost:3000/api";

if (sessionStorage.getItem("gmAdminDemo") !== "true") {
    window.location.href = "index.html";
}

let categorias = [];
let empresas = [];
let vagas = [];

async function api(endpoint, metodo = "GET", dados = null) {
    const config = {
        method: metodo,
        headers: { "Content-Type": "application/json" }
    };

    if (dados !== null) config.body = JSON.stringify(dados);

    const resposta = await fetch(`${API_URL}/${endpoint}`, config);
    const resultado = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Não foi possível concluir a operação.");
    }
    return resultado;
}

function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[caractere]);
}

function feedback(mensagem, tipo = "success") {
    const elemento = document.getElementById("global-feedback");
    elemento.textContent = mensagem;
    elemento.className = `feedback ${tipo}`;
    elemento.style.display = mensagem ? "block" : "none";
}

async function carregarDados() {
    try {
        [categorias, empresas, vagas] = await Promise.all([
            api("categorias"),
            api("empresas"),
            api("vagas")
        ]);
        renderizarCategorias();
        renderizarEmpresas();
        renderizarVagas();
        atualizarSelects();
        atualizarEstatisticas();
    } catch (erro) {
        feedback(`${erro.message} Verifique se o MySQL e a API estão funcionando.`, "error");
    }
}

function atualizarEstatisticas() {
    document.getElementById("stat-vagas").textContent = vagas.length;
    document.getElementById("stat-categorias").textContent = categorias.length;
    document.getElementById("stat-empresas").textContent = empresas.length;
}

function atualizarContagem(id, quantidade) {
    document.getElementById(id).textContent = `${quantidade} ${quantidade === 1 ? "registro" : "registros"}`;
}

function atualizarSelects() {
    const cat = document.getElementById("vaga-categoria");
    const emp = document.getElementById("vaga-empresa");
    const catAtual = cat.value;
    const empAtual = emp.value;

    cat.innerHTML = '<option value="">Selecione uma categoria</option>' +
        categorias.map(item => `<option value="${item.id}">${escapar(item.nome)}</option>`).join("");
    emp.innerHTML = '<option value="">Selecione uma empresa</option>' +
        empresas.map(item => `<option value="${item.id}">${escapar(item.nome)}</option>`).join("");

    cat.value = catAtual;
    emp.value = empAtual;
}

function renderizarCategorias() {
    const tbody = document.getElementById("tbody-categorias");
    atualizarContagem("count-categorias", categorias.length);

    tbody.innerHTML = categorias.length ? categorias.map(item => `
        <tr>
            <td>#${item.id}</td>
            <td><strong>${escapar(item.nome)}</strong></td>
            <td class="actions">
                <button class="action-btn edit" data-acao="editar-categoria" data-id="${item.id}" title="Editar"><i class="ph ph-pencil-simple"></i></button>
                <button class="action-btn delete" data-acao="excluir-categoria" data-id="${item.id}" title="Excluir"><i class="ph ph-trash"></i></button>
            </td>
        </tr>
    `).join("") : '<tr><td colspan="3" class="empty">Nenhuma categoria cadastrada.</td></tr>';
}

function renderizarEmpresas() {
    const tbody = document.getElementById("tbody-empresas");
    atualizarContagem("count-empresas", empresas.length);

    tbody.innerHTML = empresas.length ? empresas.map(item => `
        <tr>
            <td>#${item.id}</td>
            <td><strong>${escapar(item.nome)}</strong></td>
            <td>${escapar(item.cidade || "—")}</td>
            <td>${escapar(item.email || "—")}</td>
            <td class="actions">
                <button class="action-btn edit" data-acao="editar-empresa" data-id="${item.id}" title="Editar"><i class="ph ph-pencil-simple"></i></button>
                <button class="action-btn delete" data-acao="excluir-empresa" data-id="${item.id}" title="Excluir"><i class="ph ph-trash"></i></button>
            </td>
        </tr>
    `).join("") : '<tr><td colspan="5" class="empty">Nenhuma empresa cadastrada.</td></tr>';
}

function renderizarVagas() {
    const tbody = document.getElementById("tbody-vagas");
    atualizarContagem("count-vagas", vagas.length);

    tbody.innerHTML = vagas.length ? vagas.map(item => `
        <tr>
            <td><div class="job-cell"><strong>${escapar(item.titulo)}</strong><small>#${item.id} · ${escapar(item.cidade || "Cidade não informada")}</small></div></td>
            <td>${escapar(item.categoria)}</td>
            <td>${escapar(item.empresa)}</td>
            <td>${escapar(item.tipo_contrato)}</td>
            <td><span class="tag ${item.pcd ? "tag-green" : "tag-muted"}">${item.pcd ? "Sim" : "Não"}</span></td>
            <td class="actions">
                <button class="action-btn edit" data-acao="editar-vaga" data-id="${item.id}" title="Editar"><i class="ph ph-pencil-simple"></i></button>
                <button class="action-btn delete" data-acao="excluir-vaga" data-id="${item.id}" title="Excluir"><i class="ph ph-trash"></i></button>
            </td>
        </tr>
    `).join("") : '<tr><td colspan="6" class="empty">Nenhuma vaga cadastrada.</td></tr>';
}

// Navegação entre os painéis
document.querySelectorAll(".menu-item").forEach(item => {
    item.addEventListener("click", evento => {
        evento.preventDefault();
        const painel = item.dataset.panel;

        document.querySelectorAll(".menu-item").forEach(link => link.classList.remove("active"));
        document.querySelectorAll(".panel").forEach(secao => secao.classList.remove("active"));

        item.classList.add("active");
        document.getElementById(`panel-${painel}`).classList.add("active");

        const titulos = {
            vagas: "Gerenciar vagas",
            categorias: "Gerenciar categorias",
            empresas: "Gerenciar empresas"
        };
        document.getElementById("page-title").textContent = titulos[painel];
        feedback("");
    });
});

document.getElementById("logout").addEventListener("click", () => {
    sessionStorage.removeItem("gmAdminDemo");
    window.location.href = "index.html";
});

// CRUD CATEGORIAS
const categoriaForm = document.getElementById("categoria-form");
categoriaForm.addEventListener("submit", async evento => {
    evento.preventDefault();
    const id = document.getElementById("categoria-id").value;
    const dados = { nome: document.getElementById("categoria-nome").value.trim() };

    try {
        await api(id ? `categorias/${id}` : "categorias", id ? "PUT" : "POST", dados);
        limparCategoriaForm();
        await carregarDados();
        feedback("Categoria salva com sucesso.");
    } catch (erro) { feedback(erro.message, "error"); }
});

function limparCategoriaForm() {
    categoriaForm.reset();
    document.getElementById("categoria-id").value = "";
    document.getElementById("categoria-form-title").textContent = "Nova categoria";
    document.getElementById("categoria-submit").textContent = "Cadastrar categoria";
    document.getElementById("categoria-cancel").hidden = true;
}
document.getElementById("categoria-cancel").addEventListener("click", limparCategoriaForm);

// CRUD EMPRESAS
const empresaForm = document.getElementById("empresa-form");
empresaForm.addEventListener("submit", async evento => {
    evento.preventDefault();
    const id = document.getElementById("empresa-id").value;
    const dados = {
        nome: document.getElementById("empresa-nome").value.trim(),
        cidade: document.getElementById("empresa-cidade").value.trim(),
        email: document.getElementById("empresa-email").value.trim()
    };

    try {
        await api(id ? `empresas/${id}` : "empresas", id ? "PUT" : "POST", dados);
        limparEmpresaForm();
        await carregarDados();
        feedback("Empresa salva com sucesso.");
    } catch (erro) { feedback(erro.message, "error"); }
});

function limparEmpresaForm() {
    empresaForm.reset();
    document.getElementById("empresa-id").value = "";
    document.getElementById("empresa-form-title").textContent = "Nova empresa";
    document.getElementById("empresa-submit").innerHTML = '<i class="ph ph-floppy-disk"></i> Cadastrar empresa';
    document.getElementById("empresa-cancel").hidden = true;
}
document.getElementById("empresa-cancel").addEventListener("click", limparEmpresaForm);

// CRUD VAGAS
const vagaForm = document.getElementById("vaga-form");
vagaForm.addEventListener("submit", async evento => {
    evento.preventDefault();
    const id = document.getElementById("vaga-id").value;
    const dados = {
        titulo: document.getElementById("vaga-titulo").value.trim(),
        id_categoria: Number(document.getElementById("vaga-categoria").value),
        id_empresa: Number(document.getElementById("vaga-empresa").value),
        tipo_contrato: document.getElementById("vaga-tipo").value,
        descricao: document.getElementById("vaga-descricao").value.trim(),
        requisitos: document.getElementById("vaga-requisitos").value.trim(),
        pcd: document.getElementById("vaga-pcd").checked
    };

    try {
        await api(id ? `vagas/${id}` : "vagas", id ? "PUT" : "POST", dados);
        limparVagaForm();
        await carregarDados();
        feedback("Vaga salva com sucesso.");
    } catch (erro) { feedback(erro.message, "error"); }
});

function limparVagaForm() {
    vagaForm.reset();
    document.getElementById("vaga-id").value = "";
    document.getElementById("vaga-form-title").textContent = "Nova vaga";
    document.getElementById("vaga-submit").innerHTML = '<i class="ph ph-floppy-disk"></i> Publicar vaga';
    document.getElementById("vaga-cancel").hidden = true;
}
document.getElementById("vaga-cancel").addEventListener("click", limparVagaForm);

// Botões de edição e exclusão (event delegation)
document.addEventListener("click", async evento => {
    const botao = evento.target.closest("[data-acao]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const acao = botao.dataset.acao;

    try {
        if (acao === "editar-categoria") {
            const item = categorias.find(x => x.id === id);
            document.getElementById("categoria-id").value = item.id;
            document.getElementById("categoria-nome").value = item.nome;
            document.getElementById("categoria-form-title").textContent = "Editar categoria";
            document.getElementById("categoria-submit").textContent = "Salvar alterações";
            document.getElementById("categoria-cancel").hidden = false;
            document.getElementById("categoria-nome").focus();
        }

        if (acao === "excluir-categoria" && confirm("Deseja excluir esta categoria?")) {
            await api(`categorias/${id}`, "DELETE");
            await carregarDados();
            feedback("Categoria excluída.");
        }

        if (acao === "editar-empresa") {
            const item = empresas.find(x => x.id === id);
            document.getElementById("empresa-id").value = item.id;
            document.getElementById("empresa-nome").value = item.nome;
            document.getElementById("empresa-cidade").value = item.cidade || "";
            document.getElementById("empresa-email").value = item.email || "";
            document.getElementById("empresa-form-title").textContent = "Editar empresa";
            document.getElementById("empresa-submit").innerHTML = '<i class="ph ph-floppy-disk"></i> Salvar alterações';
            document.getElementById("empresa-cancel").hidden = false;
            document.getElementById("empresa-nome").focus();
        }

        if (acao === "excluir-empresa" && confirm("Deseja excluir esta empresa?")) {
            await api(`empresas/${id}`, "DELETE");
            await carregarDados();
            feedback("Empresa excluída.");
        }

        if (acao === "editar-vaga") {
            const item = vagas.find(x => x.id === id);
            document.getElementById("vaga-id").value = item.id;
            document.getElementById("vaga-titulo").value = item.titulo;
            document.getElementById("vaga-categoria").value = item.id_categoria;
            document.getElementById("vaga-empresa").value = item.id_empresa;
            document.getElementById("vaga-tipo").value = item.tipo_contrato;
            document.getElementById("vaga-descricao").value = item.descricao;
            document.getElementById("vaga-requisitos").value = item.requisitos;
            document.getElementById("vaga-pcd").checked = Boolean(item.pcd);
            document.getElementById("vaga-form-title").textContent = "Editar vaga";
            document.getElementById("vaga-submit").innerHTML = '<i class="ph ph-floppy-disk"></i> Salvar alterações';
            document.getElementById("vaga-cancel").hidden = false;
            document.getElementById("vaga-titulo").focus();
            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (acao === "excluir-vaga" && confirm("Deseja excluir esta vaga?")) {
            await api(`vagas/${id}`, "DELETE");
            await carregarDados();
            feedback("Vaga excluída.");
        }
    } catch (erro) { feedback(erro.message, "error"); }
});

carregarDados();
