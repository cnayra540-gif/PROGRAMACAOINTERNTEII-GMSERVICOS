const Vaga = require("../models/vagaModel");

function erroBanco(res, erro) {
    console.error(erro);
    return res.status(500).json({ mensagem: "Erro interno do servidor." });
}

function validar(body) {
    const dados = {
        titulo: String(body.titulo || "").trim(),
        descricao: String(body.descricao || "").trim(),
        requisitos: String(body.requisitos || "").trim(),
        tipo_contrato: String(body.tipo_contrato || "").trim(),
        id_categoria: Number(body.id_categoria),
        id_empresa: Number(body.id_empresa),
        pcd: Boolean(body.pcd)
    };

    if (
        !dados.titulo ||
        !dados.descricao ||
        !dados.requisitos ||
        !dados.tipo_contrato ||
        !Number.isInteger(dados.id_categoria) || dados.id_categoria < 1 ||
        !Number.isInteger(dados.id_empresa) || dados.id_empresa < 1
    ) return null;

    return dados;
}

module.exports = {
    async listar(req, res) {
        try { return res.status(200).json(await Vaga.listar()); }
        catch (erro) { return erroBanco(res, erro); }
    },

    async buscar(req, res) {
        try {
            const item = await Vaga.buscarPorId(req.params.id);
            if (!item) return res.status(404).json({ mensagem: "Vaga não encontrada." });
            return res.status(200).json(item);
        } catch (erro) { return erroBanco(res, erro); }
    },

    async criar(req, res) {
        try {
            const dados = validar(req.body);
            if (!dados) return res.status(400).json({ mensagem: "Preencha todos os campos obrigatórios da vaga." });
            const id = await Vaga.criar(dados);
            if (!id) return res.status(400).json({ mensagem: "Selecione uma categoria e uma empresa válidas." });
            return res.status(201).json(await Vaga.buscarPorId(id));
        } catch (erro) { return erroBanco(res, erro); }
    },

    async atualizar(req, res) {
        try {
            const dados = validar(req.body);
            if (!dados) return res.status(400).json({ mensagem: "Preencha todos os campos obrigatórios da vaga." });
            const id = await Vaga.atualizar(req.params.id, dados);
            if (!id) return res.status(404).json({ mensagem: "Vaga ou relacionamento não encontrado." });
            return res.status(200).json(await Vaga.buscarPorId(id));
        } catch (erro) { return erroBanco(res, erro); }
    },

    async excluir(req, res) {
        try {
            const removida = await Vaga.excluir(req.params.id);
            if (!removida) return res.status(404).json({ mensagem: "Vaga não encontrada." });
            return res.status(200).json({ mensagem: "Vaga excluída com sucesso." });
        } catch (erro) { return erroBanco(res, erro); }
    }
};
