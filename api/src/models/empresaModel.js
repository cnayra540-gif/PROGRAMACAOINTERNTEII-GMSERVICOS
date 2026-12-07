const db = require("../config/database");

async function listar() {
    const [dados] = await db.query(
        "SELECT id, nome, cidade, email FROM empresas ORDER BY nome"
    );
    return dados;
}

async function buscarPorId(id) {
    const [dados] = await db.query(
        "SELECT id, nome, cidade, email FROM empresas WHERE id = ?",
        [id]
    );
    return dados[0];
}

async function criar(dados) {
    const [resultado] = await db.query(
        "INSERT INTO empresas (nome, cidade, email) VALUES (?, ?, ?)",
        [dados.nome, dados.cidade || null, dados.email || null]
    );
    return buscarPorId(resultado.insertId);
}

async function atualizar(id, dados) {
    const [resultado] = await db.query(
        "UPDATE empresas SET nome = ?, cidade = ?, email = ? WHERE id = ?",
        [dados.nome, dados.cidade || null, dados.email || null, id]
    );
    if (!resultado.affectedRows) return null;
    return buscarPorId(id);
}

async function excluir(id) {
    const [resultado] = await db.query(
        "DELETE FROM empresas WHERE id = ?",
        [id]
    );
    return resultado.affectedRows > 0;
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
