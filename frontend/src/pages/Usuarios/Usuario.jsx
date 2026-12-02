import { useState, useEffect } from 'react';
import { Eye, Mail, Pencil, Plus, Search, Trash2, UserRound, UsersRound, X } from 'lucide-react';
import { getUsuarios, getUsuario, createUsuario, updateUsuario, deleteUsuario } from '../../services/usuarioService';

const formularioVazio = () => ({ nome: '', email: '', senha: '' });

function Usuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [form, setForm] = useState(formularioVazio);
    const [modalAberto, setModalAberto] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [visualizandoUsuario, setVisualizandoUsuario] = useState(null);
    const [busca, setBusca] = useState('');

    const fetchUsuarios = async () => {
        try {
            const response = await getUsuarios();
            setUsuarios(response.data);
        } catch (err) {
            console.log(err);
            alert(err.response?.data?.err || err.response?.data?.error || 'Não foi possível carregar os usuários.');
        }
    };

    useEffect(() => {
        fetchUsuarios();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleVerPorId = async (id) => {
        try {
            const response = await getUsuario(id);
            const usuario = response.data;
            setVisualizandoUsuario(usuario);
        } catch (err) {
            console.log(err);
            alert(err.response?.data?.err || err.response?.data?.error || 'Não foi possível consultar este usuário.');
        }
    };

    const abrirModalNovo = () => {
        setForm(formularioVazio());
        setEditandoId(null);
        setModalAberto(true);
    };

    const abrirModalEditar = (usuario) => {
        setForm({ ...formularioVazio(), ...usuario, senha: '' });
        setEditandoId(usuario.id);
        setModalAberto(true);
    };

    const fecharModal = () => {
        setModalAberto(false);
        setForm(formularioVazio());
        setEditandoId(null);
    };

    const handleSalvar = async (e) => {
        e.preventDefault();

        try {
            if (editandoId) {
                await updateUsuario(editandoId, form);
            } else {
                await createUsuario(form);
            }
            fecharModal();
            await fetchUsuarios();
        } catch (err) {
            console.log(err);
            alert(err.response?.data?.err || err.response?.data?.error || 'Não foi possível salvar o usuário.');
        }
    };

    const handleExcluir = async (id) => {
        const confirmar = window.confirm('Tem certeza que deseja excluir este usuário?');
        if (!confirmar) return;

        try {
            await deleteUsuario(id);
            
            // ATUALIZA A TELA NA HORA: Remove o usuário excluído do state local
            setUsuarios((prevUsuarios) => prevUsuarios.filter((u) => String(u.id) !== String(id)));
            
        } catch (err) {
            console.log("Erro ao excluir:", err);
            alert(err.response?.data?.err || err.response?.data?.error || 'Erro ao tentar excluir o usuário.');
        }
    };

    const usuariosFiltrados = usuarios.filter((usuario) =>
        `${usuario.nome} ${usuario.email}`.toLowerCase().includes(busca.trim().toLowerCase())
    );

    return (
        <div className="usuarios-page">
            <div className="usuarios-header">
                <div>
                    <span className="section-kicker">GERENCIAMENTO</span>
                    <h1>Usuários</h1>
                    <p>Cadastre e gerencie as contas de acesso ao sistema.</p>
                </div>
                <button className="users-primary-button" onClick={abrirModalNovo}><Plus size={18} /> Novo usuário</button>
            </div>

            <div className="users-summary-card">
                <span className="users-summary-icon"><UsersRound size={20} /></span>
                <span><strong>{usuarios.length}</strong><small>{usuarios.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados'}</small></span>
            </div>

            <div className="users-toolbar">
                <label className="users-search">
                    <Search size={18} />
                    <input value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar por nome ou e-mail" />
                </label>
                <span className="users-result-count">{usuariosFiltrados.length} {usuariosFiltrados.length === 1 ? 'resultado' : 'resultados'}</span>
            </div>

            <div className="users-table-card">
            <table className="usuarios-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nome</th>
                        <th>Email</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    {usuariosFiltrados.map((usuario) => (
                        <tr key={usuario.id}>
                            <td>{usuario.id}</td>
                            <td><div className="user-name-cell"><span className="user-avatar">{usuario.nome?.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('').toUpperCase() || <UserRound size={16} />}</span><strong>{usuario.nome}</strong></div></td>
                            <td><span className="user-email-cell"><Mail size={15} />{usuario.email}</span></td>
                            <td>
                                <div className="user-actions">
                                <button className="user-action-button user-action-view" onClick={() => handleVerPorId(usuario.id)} title="Ver usuário" aria-label={`Ver ${usuario.nome}`}>
                                    <Eye size={16} /><span>Ver</span>
                                </button>
                                <button className="user-action-button user-action-edit" onClick={() => abrirModalEditar(usuario)} title="Editar usuário" aria-label={`Editar ${usuario.nome}`}>
                                    <Pencil size={15} /><span>Editar</span>
                                </button>
                                <button className="user-action-button user-action-delete" onClick={() => handleExcluir(usuario.id)} title="Excluir usuário" aria-label={`Excluir ${usuario.nome}`}>
                                    <Trash2 size={15} /><span>Excluir</span>
                                </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {usuariosFiltrados.length === 0 && <tr><td colSpan="4"><div className="users-empty"><span className="users-empty-icon"><UsersRound size={22} /></span><strong>{busca ? 'Nenhum usuário encontrado' : 'Ainda não há usuários'}</strong><small>{busca ? 'Tente buscar por outro nome ou e-mail.' : 'Cadastre o primeiro usuário para começar.'}</small></div></td></tr>}
                </tbody>
            </table>
            </div>

            {modalAberto && (
                <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) fecharModal(); }}>
                    <div className="modal-content users-modal" role="dialog" aria-modal="true" aria-labelledby="user-modal-title">
                        <div className="users-modal-heading"><span className="users-modal-icon"><UserRound size={20} /></span><button type="button" className="modal-close-button" onClick={fecharModal} aria-label="Fechar"><X size={19} /></button><span className="section-kicker">CONTA DE ACESSO</span><h2 id="user-modal-title">{editandoId ? 'Editar usuário' : 'Novo usuário'}</h2><p>Preencha os dados para {editandoId ? 'atualizar a conta' : 'criar uma nova conta'}.</p></div>

                        <form onSubmit={handleSalvar}>
                            <label className="form-field">
                                <span>Nome</span>
                                <input
                                    type="text"
                                    name="nome"
                                    value={form.nome}
                                    onChange={handleChange}
                                    autoFocus
                                    required
                                />
                            </label>

                            <label className="form-field">
                                <span>E-mail</span>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label className="form-field">
                                <span>Senha</span>
                                <input
                                    type="password"
                                    name="senha"
                                    value={form.senha}
                                    onChange={handleChange}
                                    placeholder={editandoId ? 'Deixe em branco para manter a atual' : ''}
                                    required={!editandoId}
                                />
                            </label>

                            <div className="modal-actions users-modal-actions">
                                <button className="users-secondary-button" type="button" onClick={fecharModal}>Cancelar</button>
                                <button className="users-primary-button" type="submit">Salvar usuário</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {visualizandoUsuario && <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setVisualizandoUsuario(null); }}>
                <div className="modal-content user-details-modal" role="dialog" aria-modal="true" aria-labelledby="user-details-title">
                    <button type="button" className="modal-close-button" onClick={() => setVisualizandoUsuario(null)} aria-label="Fechar"><X size={19} /></button>
                    <span className="user-details-avatar">{visualizandoUsuario.nome?.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('').toUpperCase() || <UserRound size={24} />}</span>
                    <span className="section-kicker">PERFIL DO USUÁRIO</span>
                    <h2 id="user-details-title">{visualizandoUsuario.nome}</h2>
                    <p className="user-details-email"><Mail size={16} />{visualizandoUsuario.email}</p>
                    <div className="user-details-id"><span>ID da conta</span><strong>#{visualizandoUsuario.id}</strong></div>
                    <button className="users-secondary-button user-details-close" type="button" onClick={() => setVisualizandoUsuario(null)}>Fechar</button>
                </div>
            </div>}
        </div>
    );
}

export default Usuarios;
