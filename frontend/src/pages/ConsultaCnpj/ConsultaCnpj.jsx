import { useState } from 'react';
import { Search } from 'lucide-react';
import { consultarCnpj } from '../../services/usuarioService';

const campos = [
    ['CNPJ', 'cnpj'],
    ['Razão social', 'razaoSocial'],
    ['Nome fantasia', 'nomeFantasia'],
    ['Situação cadastral', 'situacaoCadastral'],
    ['Endereço', 'logradouro'],
    ['Número', 'numero'],
    ['Complemento', 'complemento'],
    ['Bairro', 'bairro'],
    ['Município', 'municipio'],
    ['UF', 'uf'],
    ['CEP', 'cep'],
];

function ConsultaCnpj() {
    const [cnpj, setCnpj] = useState('');
    const [empresa, setEmpresa] = useState(null);
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErro('');
        setEmpresa(null);
        setCarregando(true);
        try {
            const dados = await consultarCnpj(cnpj);
            setEmpresa(dados);
        } catch (error) {
            setErro(error.response?.data?.err || 'Não foi possível consultar este CNPJ. Tente novamente.');
        } finally {
            setCarregando(false);
        }
    };

    return (
        <section style={styles.page}>
            <div style={styles.heading}>
                <span style={styles.icon}><Search size={22} /></span>
                <div>
                    <h1 style={styles.title}>Consulta de CNPJ</h1>
                    <p style={styles.subtitle}>Busque os dados cadastrais de uma empresa pela BrasilAPI.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
                <label htmlFor="cnpj-consulta" style={styles.label}>CNPJ da empresa</label>
                <div style={styles.controls}>
                    <input
                        id="cnpj-consulta"
                        value={cnpj}
                        onChange={(event) => setCnpj(event.target.value)}
                        placeholder="00.000.000/0000-00"
                        maxLength={18}
                        required
                        style={styles.input}
                    />
                    <button type="submit" disabled={carregando} style={styles.button}>
                        <Search size={17} /> {carregando ? 'Consultando...' : 'Consultar'}
                    </button>
                </div>
                <small style={styles.hint}>Digite o CNPJ e clique em Consultar. Não é necessário informar o endereço da API.</small>
            </form>

            {erro && <div role="alert" style={styles.error}>{erro}</div>}

            {empresa && <div style={styles.result}>
                <h2 style={styles.resultTitle}>Dados encontrados</h2>
                <div style={styles.grid}>
                    {campos.map(([label, key]) => (
                        <div key={key} style={styles.field}>
                            <span style={styles.fieldLabel}>{label}</span>
                            <strong style={styles.fieldValue}>{empresa[key] || '—'}</strong>
                        </div>
                    ))}
                </div>
                <p style={styles.source}>Dados consultados pela BrasilAPI e salvos automaticamente na tabela de empresas.</p>
            </div>}
        </section>
    );
}

const styles = {
    page: { maxWidth: 900, margin: '0 auto', color: 'var(--text-primary)' },
    heading: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 26 },
    icon: { display: 'grid', placeItems: 'center', width: 48, height: 48, borderRadius: 14, color: '#1683d8', background: 'var(--badge-bg)' },
    title: { margin: 0, fontSize: 28 },
    subtitle: { margin: '5px 0 0', color: 'var(--text-secondary)' },
    form: { padding: 22, borderRadius: 14, background: 'var(--card-bg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' },
    label: { display: 'block', fontWeight: 600, marginBottom: 8 },
    controls: { display: 'flex', gap: 10 },
    input: { flex: 1, minWidth: 0, padding: '12px 14px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-sidebar)', color: 'var(--text-primary)', font: 'inherit' },
    button: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '0 18px', border: 0, borderRadius: 8, background: '#1683d8', color: '#fff', font: 'inherit', fontWeight: 600, cursor: 'pointer' },
    hint: { display: 'block', marginTop: 9, color: 'var(--text-secondary)' },
    error: { marginTop: 18, padding: 14, borderRadius: 8, color: '#9f2525', background: '#fde8e8' },
    result: { marginTop: 22, padding: 22, borderRadius: 14, background: 'var(--card-bg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' },
    resultTitle: { margin: '0 0 18px', fontSize: 20 },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 },
    field: { minWidth: 0, padding: 13, borderRadius: 9, background: 'var(--hover-bg)' },
    fieldLabel: { display: 'block', marginBottom: 5, color: 'var(--text-secondary)', fontSize: 13 },
    fieldValue: { display: 'block', overflowWrap: 'anywhere', fontSize: 14 },
    source: { margin: '16px 0 0', color: 'var(--text-secondary)', fontSize: 12 },
};

export default ConsultaCnpj;
