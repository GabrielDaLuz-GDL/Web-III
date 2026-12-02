const authService = require('../services/authService');

const login = async (req, res) => {
    try {
        const { email, senha } = req.body || {};
        if (!email || !senha) return res.status(400).json({ error: 'Email e senha obrigatórios' });
        const dados = await authService.login(email.trim(), senha);
        return res.status(200).json(dados);
    } catch (error) {
        if (error.message === 'CREDENCIAIS_INVALIDAS') return res.status(401).json({ error: 'Email ou senha inválidos' });
        console.error('Erro no login:', error);
        return res.status(500).json({ error: 'Erro interno no login' });
    }
};

const loginGoogle = async (req, res) => {
    try {
        const { credential } = req.body || {};
        const dados = await authService.loginGoogle(credential);
        return res.status(200).json(dados);
    } catch (error) {
        if (error.message === 'GOOGLE_CREDENCIAL_INVALIDA') {
            return res.status(401).json({ error: 'Não foi possível validar sua conta Google. Tente novamente.' });
        }
        if (error.message === 'GOOGLE_EMAIL_JA_CADASTRADO') {
            return res.status(409).json({ error: 'Este e-mail já está associado a uma conta. Entre com sua senha primeiro.' });
        }
        if (error.message === 'GOOGLE_CLIENT_ID_NAO_CONFIGURADO') {
            return res.status(503).json({ error: 'Login com Google ainda não está configurado no servidor.' });
        }
        console.error('Erro no login Google:', error);
        return res.status(500).json({ error: 'Erro interno no login com Google.' });
    }
};

module.exports = { login, loginGoogle };
