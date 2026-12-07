const Categoria = require("../models/categoriaModel");

function erroBanco(res, erro) {
    if (erro.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ mensagem: "Essa categoria já está cadastrada." });
    }
    if (erro.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(400).json({
            mensagem: "Não é possível excluir uma categoria vinculada a uma vaga."
        });
    }
    console.error(erro);
    return res.status(500).json({ mensagem: "Erro interno do servidor." });
}

module.exports = {
    async listar(req, res) {
        try {
            return res.status(200).json(await Categoria.listar());
        } catch (erro) { return erroBanco(res, erro); }
    },

    async buscar(req, res) {
        try {
            const item = await Categoria.buscarPorId(req.params.id);
            if (!item) return res.status(404).json({ mensagem: "Categoria não encontrada." });
            return res.status(200).json(item);
        } catch (erro) { return erroBanco(res, erro); }
    },

    async criar(req, res) {
        try {
            const nome = String(req.body.nome || "").trim();
            if (!nome) return res.status(400).json({ mensagem: "Informe o nome da categoria." });
            return res.status(201).json(await Categoria.criar(nome));
        } catch (erro) { return erroBanco(res, erro); }
    },

    async atualizar(req, res) {
        try {
            const nome = String(req.body.nome || "").trim();
            if (!nome) return res.status(400).json({ mensagem: "Informe o nome da categoria." });
            const item = await Categoria.atualizar(req.params.id, nome);
            if (!item) return res.status(404).json({ mensagem: "Categoria não encontrada." });
            return res.status(200).json(item);
        } catch (erro) { return erroBanco(res, erro); }
    },

    async excluir(req, res) {
        try {
            const removido = await Categoria.excluir(req.params.id);
            if (!removido) return res.status(404).json({ mensagem: "Categoria não encontrada." });
            return res.status(200).json({ mensagem: "Categoria excluída com sucesso." });
        } catch (erro) { return erroBanco(res, erro); }
    }
};
