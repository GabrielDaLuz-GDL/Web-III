const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');

class Empresa extends Model {}

Empresa.init({
    cnpj: { type: DataTypes.STRING(14), primaryKey: true, allowNull: false },
    razaoSocial: { type: DataTypes.STRING, allowNull: true },
    nomeFantasia: { type: DataTypes.STRING, allowNull: true },
    situacaoCadastral: { type: DataTypes.STRING, allowNull: true },
    logradouro: { type: DataTypes.STRING, allowNull: true },
    numero: { type: DataTypes.STRING, allowNull: true },
    complemento: { type: DataTypes.STRING, allowNull: true },
    bairro: { type: DataTypes.STRING, allowNull: true },
    municipio: { type: DataTypes.STRING, allowNull: true },
    uf: { type: DataTypes.STRING(2), allowNull: true },
    cep: { type: DataTypes.STRING(8), allowNull: true },
}, {
    sequelize,
    modelName: 'Empresa',
    tableName: 'empresas',
    timestamps: true,
});

module.exports = Empresa;
