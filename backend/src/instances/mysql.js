const { Sequelize, QueryTypes } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
        logging: false,
    }
);

const camposEmpresa = [
    'razaoSocial', 'nomeFantasia', 'situacaoCadastral', 'logradouro', 'numero',
    'complemento', 'bairro', 'municipio', 'uf', 'cep',
];

const migrarCnpjLegado = async () => {
    const queryInterface = sequelize.getQueryInterface();
    let colunasUsuario;
    try {
        colunasUsuario = await queryInterface.describeTable('usuarios');
    } catch {
        return;
    }
    if (!colunasUsuario.cnpj) return;

    const quote = (identifier) => queryInterface.quoteIdentifier(identifier);
    const colunasDestino = ['cnpj', ...camposEmpresa, 'createdAt', 'updatedAt'];
    const cnpjNormalizado = "REPLACE(REPLACE(REPLACE(REPLACE(" + quote('cnpj') + ", '.', ''), '/', ''), '-', ''), ' ', '')";
    const valores = [cnpjNormalizado, ...camposEmpresa.map((campo) => colunasUsuario[campo] ? quote(campo) : 'NULL'), 'CURRENT_TIMESTAMP', 'CURRENT_TIMESTAMP'];
    const atualizacoes = camposEmpresa.map((campo) => quote(campo) + ' = VALUES(' + quote(campo) + ')');
    const sql = 'INSERT INTO ' + quote('empresas') + ' (' + colunasDestino.map(quote).join(', ') + ') SELECT ' + valores.join(', ')
        + ' FROM ' + quote('usuarios') + ' WHERE ' + quote('cnpj') + " IS NOT NULL AND " + cnpjNormalizado + " <> '' ON DUPLICATE KEY UPDATE " + atualizacoes.join(', ');

    await sequelize.query(sql);
    for (const campo of ['cnpj', ...camposEmpresa]) {
        if (colunasUsuario[campo]) await queryInterface.removeColumn('usuarios', campo);
    }
    console.log('Dados antigos de CNPJ migrados para a tabela empresas.');
};

const removerIndicesDuplicados = async () => {
    const queryInterface = sequelize.getQueryInterface();
    let rows;
    try {
        rows = await sequelize.query('SHOW INDEX FROM ' + queryInterface.quoteIdentifier('usuarios'), { type: QueryTypes.SELECT });
    } catch {
        return;
    }

    const indices = new Map();
    for (const row of rows) {
        if (!indices.has(row.Key_name)) indices.set(row.Key_name, []);
        indices.get(row.Key_name).push(row);
    }

    const grupos = new Map();
    for (const [nome, colunas] of indices) {
        colunas.sort((a, b) => a.Seq_in_index - b.Seq_in_index);
        const assinatura = colunas.map((coluna) => [
            coluna.Non_unique,
            coluna.Index_type,
            coluna.Column_name,
            coluna.Sub_part || '',
            coluna.Collation || '',
        ].join(':')).join('|');
        if (!grupos.has(assinatura)) grupos.set(assinatura, []);
        grupos.get(assinatura).push(nome);
    }

    let removidos = 0;
    for (const nomes of grupos.values()) {
        if (nomes.length < 2) continue;
        nomes.sort((a, b) => {
            if (a === 'PRIMARY') return -1;
            if (b === 'PRIMARY') return 1;
            const aCanonico = a === 'email' || a === 'googleId';
            const bCanonico = b === 'email' || b === 'googleId';
            return Number(bCanonico) - Number(aCanonico);
        });
        for (const nome of nomes.slice(1)) {
            await queryInterface.removeIndex('usuarios', nome);
            removidos += 1;
        }
    }
    if (removidos) console.log('Índices duplicados removidos:', removidos);
};

const inicializarBanco = async () => {
    await sequelize.authenticate();
    console.log('Conexão com o banco estabelecida com sucesso.');
    await sequelize.models.Empresa.sync();
    await migrarCnpjLegado();
    await removerIndicesDuplicados();
    await sequelize.sync();
    console.log('Tabelas sincronizadas com sucesso.');
};

module.exports = { sequelize, inicializarBanco };
