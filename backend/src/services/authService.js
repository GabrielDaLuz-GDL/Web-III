const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const Usuario = require('../models/Usuario');
const googleClient = new OAuth2Client();

const emitirSessao = (usuario) => {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET_NAO_CONFIGURADO');
    const token = jwt.sign(
        { id: usuario.id, email: usuario.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );
    return {
        token,
        usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, foto: usuario.foto || null },
    };
};

const login = async (email, senha) => {
    const usuario = await Usuario.scope('comSenha').findOne({ where: { email } });
    if (!usuario || !usuario.senha || !await bcrypt.compare(senha, usuario.senha)) {
        throw new Error('CREDENCIAIS_INVALIDAS');
    }
    return emitirSessao(usuario);
};

const loginGoogle = async (credential) => {
    if (!process.env.GOOGLE_CLIENT_ID) throw new Error('GOOGLE_CLIENT_ID_NAO_CONFIGURADO');
    if (!credential || typeof credential !== 'string') throw new Error('GOOGLE_CREDENCIAL_INVALIDA');

    let payload;
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        payload = ticket.getPayload();
    } catch {
        throw new Error('GOOGLE_CREDENCIAL_INVALIDA');
    }

    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
        throw new Error('GOOGLE_CREDENCIAL_INVALIDA');
    }

    let usuario = await Usuario.findOne({ where: { googleId: payload.sub } });
    if (!usuario) {
        usuario = await Usuario.findOne({ where: { email: payload.email } });
        if (usuario) {
            const emailLower = payload.email.toLowerCase();
            const emailConfiavel = emailLower.endsWith('@gmail.com') || Boolean(payload.hd);
            if (!emailConfiavel) throw new Error('GOOGLE_EMAIL_JA_CADASTRADO');
            if (usuario.googleId && usuario.googleId !== payload.sub) {
                throw new Error('GOOGLE_EMAIL_JA_CADASTRADO');
            }
            await usuario.update({ googleId: payload.sub });
        } else {
            usuario = await Usuario.create({
                googleId: payload.sub,
                nome: payload.name || payload.email.split('@')[0],
                email: payload.email,
                foto: payload.picture || null,
                senha: null,
            });
        }
    }

    return emitirSessao(usuario);
};

module.exports = { login, loginGoogle };
