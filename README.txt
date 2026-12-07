PROJETO GM SERVIÇOS — PAINEL ADMINISTRATIVO DE VAGAS

Este projeto foi organizado para ficar semelhante ao Projeto-CodeSchool enviado:
- api/: backend Node.js + Express, separado em config, models, controllers e routes.
- site/admin/: login, dashboard, CSS e JavaScript.
- api/database.sql: criação do banco para instalação nova.
- api/atualizar-banco-existente.sql: carga de dados iniciais no banco que já foi criado nesta conversa.

REQUISITOS
- Node.js instalado.
- MySQL Server ligado.
- MySQL Workbench para executar/consultar o banco.
- VS Code e Live Server (ou outro servidor HTTP local) para abrir o frontend.

1. BANCO DE DADOS
Se você já criou o banco gm_servicos e as tabelas categorias, empresas e vagas nos passos anteriores:
- Abra api/atualizar-banco-existente.sql no Workbench.
- Execute o script.
- Confira se as três tabelas existem em SCHEMAS > gm_servicos > Tables.

Se ainda não criou o banco:
- Execute api/database.sql no Workbench.

2. CONFIGURAR A API
- Abra a pasta api no VS Code.
- No terminal, execute: npm install
- Copie .env.example e renomeie a cópia para .env.
- Abra .env e informe a senha correta do MySQL em DB_PASSWORD.
- Confira DB_USER, DB_NAME e DB_PORT.
- Inicie com: npm run dev
- A API deve responder em http://localhost:3000/api

3. ABRIR O PAINEL
- Abra a pasta site no VS Code.
- Clique com o botão direito em site/admin/index.html.
- Escolha Open with Live Server.
- Login demonstrativo:
  Usuário: admin
  Senha: gm2026
- Após entrar, o painel abre em dashboard.html.

4. ENDPOINTS REST

CATEGORIAS
GET    /api/categorias
GET    /api/categorias/:id
POST   /api/categorias
PUT    /api/categorias/:id
DELETE /api/categorias/:id

EMPRESAS
GET    /api/empresas
GET    /api/empresas/:id
POST   /api/empresas
PUT    /api/empresas/:id
DELETE /api/empresas/:id

VAGAS
GET    /api/vagas
GET    /api/vagas/:id
POST   /api/vagas
PUT    /api/vagas/:id
DELETE /api/vagas/:id

5. TESTE
- Primeiro inicie a API.
- Abra http://localhost:3000/api no navegador. Deve aparecer uma mensagem JSON.
- Depois abra o painel pelo Live Server.
- Cadastre uma categoria e uma empresa.
- Em seguida cadastre uma vaga selecionando a categoria e a empresa.
- Confira os dados no Workbench com SELECT * FROM categorias;, SELECT * FROM empresas; e SELECT * FROM vagas;.

OBSERVAÇÕES IMPORTANTES
- O login do painel é demonstrativo e validado no JavaScript do navegador. Ele não protege os endpoints da API. Não use este projeto em produção sem autenticação real no backend.
- O painel consulta os dados da API usando fetch(). Não usa localStorage para guardar as vagas.
- A exclusão de categorias e empresas vinculadas a vagas é impedida pelas chaves estrangeiras.
- O código da API usa SQL parametrizado (?) para evitar concatenar os dados recebidos diretamente nas consultas.
- A API espera o banco chamado gm_servicos e as colunas id_categoria e id_empresa na tabela vagas.
