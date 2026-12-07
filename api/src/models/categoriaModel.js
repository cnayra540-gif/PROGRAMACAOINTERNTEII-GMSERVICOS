const db = require("../config/database");

async function listar() {
    const [dados] = await db.query(
        "SELECT id, nome FROM categorias ORDER BY nome"
    );
    return dados;
}

async function buscarPorId(id) {
    const [dados] = await db.query(
        "SELECT id, nome FROM categorias WHERE id = ?",
        [id]
    );
    return dados[0];
}

async function criar(nome) {
    const [resultado] = await db.query(
        "INSERT INTO categorias (nome) VALUES (?)",
        [nome]
    );
    return buscarPorId(resultado.insertId);
}

async function atualizar(id, nome) {
    const [resultado] = await db.query(
        "UPDATE categorias SET nome = ? WHERE id = ?",
        [nome, id]
    );
    if (!resultado.affectedRows) return null;
    return buscarPorId(id);
}

async function excluir(id) {
    const [resultado] = await db.query(
        "DELETE FROM categorias WHERE id = ?",
        [id]
    );
    return resultado.affectedRows > 0;
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
