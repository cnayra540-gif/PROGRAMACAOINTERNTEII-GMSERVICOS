const Empresa = require("../models/empresaModel");

function erroBanco(res, erro) {
    if (erro.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(400).json({
            mensagem: "Não é possível excluir uma empresa que possui vagas cadastradas."
        });
    }
    console.error(erro);
    return res.status(500).json({ mensagem: "Erro interno do servidor." });
}

function validar(body) {
    const nome = String(body.nome || "").trim();
    if (!nome) return null;
    return {
        nome,
        cidade: String(body.cidade || "").trim(),
        email: String(body.email || "").trim()
    };
}

module.exports = {
    async listar(req, res) {
        try { return res.status(200).json(await Empresa.listar()); }
        catch (erro) { return erroBanco(res, erro); }
    },

    async buscar(req, res) {
        try {
            const item = await Empresa.buscarPorId(req.params.id);
            if (!item) return res.status(404).json({ mensagem: "Empresa não encontrada." });
            return res.status(200).json(item);
        } catch (erro) { return erroBanco(res, erro); }
    },

    async criar(req, res) {
        try {
            const dados = validar(req.body);
            if (!dados) return res.status(400).json({ mensagem: "Informe o nome da empresa." });
            return res.status(201).json(await Empresa.criar(dados));
        } catch (erro) { return erroBanco(res, erro); }
    },

    async atualizar(req, res) {
        try {
            const dados = validar(req.body);
            if (!dados) return res.status(400).json({ mensagem: "Informe o nome da empresa." });
            const item = await Empresa.atualizar(req.params.id, dados);
            if (!item) return res.status(404).json({ mensagem: "Empresa não encontrada." });
            return res.status(200).json(item);
        } catch (erro) { return erroBanco(res, erro); }
    },

    async excluir(req, res) {
        try {
            const removido = await Empresa.excluir(req.params.id);
            if (!removido) return res.status(404).json({ mensagem: "Empresa não encontrada." });
            return res.status(200).json({ mensagem: "Empresa excluída com sucesso." });
        } catch (erro) { return erroBanco(res, erro); }
    }
};
