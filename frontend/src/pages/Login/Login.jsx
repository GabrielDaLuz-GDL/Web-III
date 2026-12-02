import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, loginGoogle, salvarSessão } from '../../services/usuarioService';

function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const googleButton = useRef(null);
    
    const navigate = useNavigate();
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    const handleGoogleCredential = async (response) => {
        setErro('');
        setCarregando(true);
        try {
            const dados = await loginGoogle(response.credential);
            if (!dados?.token || !dados?.usuario) throw new Error('Resposta de login inválida');
            salvarSessão(dados.token, dados.usuario);
            navigate('/usuarios');
        } catch (err) {
            setErro(err.response?.data?.error || 'Não foi possível entrar com o Google. Tente novamente.');
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => {
        if (!googleClientId) return undefined;
        let ativo = true;

        const renderGoogleButton = () => {
            if (!ativo || !window.google?.accounts?.id || !googleButton.current) return;
            window.google.accounts.id.initialize({
                client_id: googleClientId,
                callback: handleGoogleCredential,
            });
            window.google.accounts.id.renderButton(googleButton.current, {
                theme: 'outline',
                size: 'large',
                shape: 'rectangular',
                text: 'signin_with',
                width: 340,
                locale: 'pt-BR',
            });
        };

        let script = document.getElementById('google-identity-services');
        if (window.google?.accounts?.id) {
            renderGoogleButton();
        } else {
            if (!script) {
                script = document.createElement('script');
                script.id = 'google-identity-services';
                script.src = 'https://accounts.google.com/gsi/client';
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
            }
            script.addEventListener('load', renderGoogleButton);
        }

        return () => {
            ativo = false;
            script?.removeEventListener('load', renderGoogleButton);
        };
    }, [googleClientId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErro('');
        setCarregando(true);

        try {
            const dados = await login(email, senha);
            if (!dados?.token || !dados?.usuario) throw new Error('Resposta de login inválida');
            salvarSessão(dados.token, dados.usuario);
            navigate('/usuarios');
        } catch (err) {
            console.error(err);
            setErro(err.response?.data?.error || 'Não foi possível autenticar. Verifique seus dados e tente novamente.');
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2>Entrar no Sistema</h2>
                
                {erro && <div style={styles.erro}>{erro}</div>}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label>E-mail:</label>
                        <input 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            required 
                            style={styles.input}
                            placeholder="seu@email.com"
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label>Senha:</label>
                        <input 
                            type="password" 
                            value={senha} 
                            onChange={(e) => setSenha(e.target.value)} 
                            required 
                            style={styles.input}
                            placeholder="Sua senha"
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={carregando} 
                        style={styles.button}
                    >
                        {carregando ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>
                <div style={styles.divider}><span>ou</span></div>
                {googleClientId ? (
                    <div ref={googleButton} style={styles.googleButton} />
                ) : (
                    <p style={styles.configAviso}>Configure VITE_GOOGLE_CLIENT_ID para habilitar o botão Google.</p>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f5f6fa',
    },
    card: {
        width: '100%',
        maxWidth: '400px',
        padding: '30px',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
    },
    inputGroup: {
        marginBottom: '15px',
        display: 'flex',
        flexDirection: 'column',
    },
    input: {
        padding: '10px',
        marginTop: '5px',
        borderRadius: '4px',
        border: '1px solid #dcdde1',
        fontSize: '14px',
    },
    button: {
        padding: '12px',
        backgroundColor: '#3498db',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '16px',
        cursor: 'pointer',
        marginTop: '10px',
    },
    erro: {
        backgroundColor: '#ff7675',
        color: 'white',
        padding: '10px',
        borderRadius: '4px',
        marginBottom: '15px',
        fontSize: '14px',
        textAlign: 'center',
    },
    divider: { display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0', color: '#7b8190', fontSize: '13px' },
    googleButton: { display: 'flex', justifyContent: 'center', minHeight: '40px' },
    configAviso: { textAlign: 'center', color: '#7b8190', fontSize: '12px' },
};

export default Login;
