const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const app = express();
const PORT = 3000;
const router = require('../src/routes/routes');
const openapiSpec = require('./docs/openapi');
const { sequelize, inicializarBanco } = require('./instances/mysql');

app.use(cors());
app.use(express.json());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec, {
    customSiteTitle: 'Web III API — Swagger',
}));
app.use(router);

app.get('/api/mensagem', (req, res) => {
    res.json({ texto: 'Ola do servidor!' });
});

const iniciarServidor = async () => {
    await inicializarBanco();
    app.listen(PORT, () => console.log('Servidor rodando na porta ' + PORT));
};

iniciarServidor().catch(async (error) => {
    console.error('Erro ao iniciar o servidor:', error.message);
    await sequelize.close();
    process.exitCode = 1;
});
