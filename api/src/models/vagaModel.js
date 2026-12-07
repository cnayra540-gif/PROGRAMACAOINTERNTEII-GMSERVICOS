const db = require("../config/database");

const consultaBase = `
    SELECT
        v.id,
        v.titulo,
        v.descricao,
        v.requisitos,
        v.tipo_contrato,
        v.pcd,
        v.status,
        v.data_cadastro,
        v.id_categoria,
        c.nome AS categoria,
        v.id_empresa,
        e.nome AS empresa,
        e.cidade
    FROM vagas v
    INNER JOIN categorias c ON c.id = v.id_categoria
    INNER JOIN empresas e ON e.id = v.id_empresa
`;

async function listar() {
    const [dados] = await db.query(
        `${consultaBase} ORDER BY v.data_cadastro DESC`
    );
    return dados;
}

async function buscarPorId(id) {
    const [dados] = await db.query(
        `${consultaBase} WHERE v.id = ?`,
        [id]
    );
    return dados[0];
}

async function criar(dados) {
    const conexao = await db.getConnection();
    try {
        await conexao.beginTransaction();

        const [relacionamentos] = await conexao.query(
            `SELECT c.id AS id_categoria, c.nome AS categoria,
                    e.id AS id_empresa, COALESCE(e.cidade, '') AS cidade
             FROM categorias c
             CROSS JOIN empresas e
             WHERE c.id = ? AND e.id = ?`,
            [dados.id_categoria, dados.id_empresa]
        );

        if (!relacionamentos.length) {
            await conexao.rollback();
            return null;
        }

        const rel = relacionamentos[0];
        const [resultado] = await conexao.query(
            `INSERT INTO vagas
             (titulo, categoria, cidade, tipo_contrato, descricao, requisitos,
              pcd, status, id_categoria, id_empresa)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'Ativa', ?, ?)`,
            [
                dados.titulo, rel.categoria, rel.cidade, dados.tipo_contrato,
                dados.descricao, dados.requisitos, dados.pcd ? 1 : 0,
                rel.id_categoria, rel.id_empresa
            ]
        );

        await conexao.commit();
        return resultado.insertId;
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}

async function atualizar(id, dados) {
    const conexao = await db.getConnection();
    try {
        await conexao.beginTransaction();

        const [relacionamentos] = await conexao.query(
            `SELECT c.id AS id_categoria, c.nome AS categoria,
                    e.id AS id_empresa, COALESCE(e.cidade, '') AS cidade
             FROM categorias c
             CROSS JOIN empresas e
             WHERE c.id = ? AND e.id = ?`,
            [dados.id_categoria, dados.id_empresa]
        );

        if (!relacionamentos.length) {
            await conexao.rollback();
            return null;
        }

        const rel = relacionamentos[0];
        const [resultado] = await conexao.query(
            `UPDATE vagas
             SET titulo = ?, categoria = ?, cidade = ?, tipo_contrato = ?,
                 descricao = ?, requisitos = ?, pcd = ?,
                 id_categoria = ?, id_empresa = ?
             WHERE id = ?`,
            [
                dados.titulo, rel.categoria, rel.cidade, dados.tipo_contrato,
                dados.descricao, dados.requisitos, dados.pcd ? 1 : 0,
                rel.id_categoria, rel.id_empresa, id
            ]
        );

        await conexao.commit();
        if (!resultado.affectedRows) {
            const existente = await buscarPorId(id);
            return existente ? id : null;
        }
        return id;
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}

async function excluir(id) {
    const [resultado] = await db.query(
        "DELETE FROM vagas WHERE id = ?",
        [id]
    );
    return resultado.affectedRows > 0;
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
