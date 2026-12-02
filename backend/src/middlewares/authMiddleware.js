const jwt = require('jsonwebtoken');

const autenticar = (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({error: 'Token não enviado'});
    }

    const token = header.slice(7).trim();
    if (!token || !process.env.JWT_SECRET) {
        return res.status(401).json({error: 'Token inválido ou configuração de autenticação ausente'});
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = payload;
        next();
    } catch (error) {
        return res.status(401).json({error: 'Token inválido ou expirado'});
    }

};

const autorizar = (...perfisPermitidos) => {
    return (req, res, next) => {
        if (!perfisPermitidos.includes(req.usuario.perfil)) {
            return res.status(403).json({error: 'Acesso Negado'});
        }
        next();
    };
};

module.exports = { autenticar, autorizar };
