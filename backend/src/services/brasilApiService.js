const Empresa = require('../models/Empresa');

const consultarCnpj = async (cnpjInformado) => {
    const cnpj = String(cnpjInformado || '').replace(/[^a-z\d]/gi, '').toUpperCase();
    if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj)) {
        const error = new Error('Informe um CNPJ válido com 14 caracteres.');
        error.status = 400;
        throw error;
    }

    let response;
    try {
        response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`, {
            headers: {
                Accept: 'application/json',
                'User-Agent': 'Web-III/1.0 (consulta de CNPJ)',
            },
            signal: AbortSignal.timeout(8000),
        });
    } catch (cause) {
        const error = new Error('Não foi possível conectar à BrasilAPI. Tente novamente.');
        error.status = 502;
        error.cause = cause;
        throw error;
    }

    if (!response.ok) {
        console.error(`BrasilAPI respondeu com status ${response.status} na consulta de CNPJ.`);
        const error = new Error(response.status === 404
            ? 'CNPJ não encontrado na BrasilAPI.'
            : response.status === 400
                ? 'A BrasilAPI considerou o CNPJ inválido.'
                : 'A BrasilAPI está indisponível no momento. Tente novamente.');
        error.status = response.status === 404 ? 404 : response.status === 400 ? 400 : 502;
        throw error;
    }

    const empresa = await response.json();
    const dadosEmpresa = {
        cnpj,
        razaoSocial: empresa.razao_social || null,
        nomeFantasia: empresa.nome_fantasia || null,
        situacaoCadastral: empresa.descricao_situacao_cadastral || null,
        logradouro: empresa.logradouro || null,
        numero: empresa.numero || null,
        complemento: empresa.complemento || null,
        bairro: empresa.bairro || null,
        municipio: empresa.municipio || null,
        uf: empresa.uf || null,
        cep: empresa.cep ? String(empresa.cep).replace(/\D/g, '') : null,
    };
    await Empresa.upsert(dadosEmpresa);
    return dadosEmpresa;
};

module.exports = { consultarCnpj };
