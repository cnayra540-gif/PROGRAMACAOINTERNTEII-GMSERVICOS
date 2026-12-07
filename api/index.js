/**
 * PONTO DE ENTRADA DA API — GM SERVIÇOS
 * Inicia o Express, configura middlewares e registra as rotas.
 */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./src/config/database");

const categoriaRoutes = require("./src/routes/categoriaRoutes");
const empresaRoutes = require("./src/routes/empresaRoutes");
const vagaRoutes = require("./src/routes/vagaRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api", (req, res) => {
    res.status(200).json({ mensagem: "API GM Serviços funcionando." });
});

app.use("/api/categorias", categoriaRoutes);
app.use("/api/empresas", empresaRoutes);
app.use("/api/vagas", vagaRoutes);

app.use((req, res) => {
    res.status(404).json({ mensagem: "Rota não encontrada." });
});

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
    try {
        const conexao = await db.getConnection();
        await conexao.ping();
        conexao.release();

        app.listen(PORT, () => {
            console.log("Banco de dados conectado com sucesso.");
            console.log(`API rodando em http://localhost:${PORT}`);
        });
    } catch (erro) {
        console.error("Erro ao conectar ao MySQL:", erro.message);
        process.exit(1);
    }
}

iniciarServidor();
