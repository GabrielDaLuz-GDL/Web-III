import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Search, Sparkles, UsersRound } from 'lucide-react';
import { getUsuarios } from '../../services/usuarioService';

const nomeAtual = () => {
  try {
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
    return usuario?.nome?.split(' ')[0] || 'bem-vindo';
  } catch {
    return 'bem-vindo';
  }
};

function Home() {
  const [totalUsuarios, setTotalUsuarios] = useState(null);

  useEffect(() => {
    getUsuarios()
      .then((response) => setTotalUsuarios(response.data.length))
      .catch(() => setTotalUsuarios(null));
  }, []);

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <span className="dashboard-eyebrow"><Sparkles size={15} /> PAINEL DE CONTROLE</span>
          <h1>Olá, {nomeAtual()}.</h1>
          <p>Gerencie as contas do sistema e consulte dados de empresas em um só lugar.</p>
          <Link className="hero-button" to="/usuarios">Gerenciar usuários <ArrowRight size={17} /></Link>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-art-ring hero-art-ring-one" />
          <div className="hero-art-ring hero-art-ring-two" />
          <div className="hero-art-icon"><UsersRound size={54} strokeWidth={1.35} /></div>
          <span className="hero-art-dot hero-art-dot-one" />
          <span className="hero-art-dot hero-art-dot-two" />
        </div>
      </section>

      <section className="dashboard-overview" aria-label="Resumo do sistema">
        <article className="overview-card overview-users">
          <div className="overview-icon"><UsersRound size={20} /></div>
          <div>
            <span className="overview-label">Usuários cadastrados</span>
            <strong className="overview-number">{totalUsuarios === null ? '—' : totalUsuarios}</strong>
            <span className="overview-note">{totalUsuarios === null ? 'Resumo indisponível no momento' : 'contas no sistema'}</span>
          </div>
        </article>
        <article className="overview-card overview-company">
          <div className="overview-icon"><Building2 size={20} /></div>
          <div>
            <span className="overview-label">Consulta de empresas</span>
            <strong className="overview-heading">BrasilAPI</strong>
            <span className="overview-note">Dados cadastrais por CNPJ</span>
          </div>
          <Link className="overview-arrow" to="/consulta-cnpj" aria-label="Abrir consulta de CNPJ"><ArrowRight size={18} /></Link>
        </article>
      </section>

      <section className="dashboard-shortcuts">
        <div className="section-heading">
          <div><span className="section-kicker">COMECE POR AQUI</span><h2>Atalhos</h2></div>
          <p>As principais áreas do sistema, a um clique.</p>
        </div>
        <div className="shortcut-grid">
          <Link className="shortcut-card" to="/usuarios">
            <span className="shortcut-icon shortcut-icon-users"><UsersRound size={21} /></span>
            <span className="shortcut-copy"><strong>Usuários</strong><small>Cadastre, edite e gerencie contas</small></span>
            <ArrowRight className="shortcut-arrow" size={18} />
          </Link>
          <Link className="shortcut-card" to="/consulta-cnpj">
            <span className="shortcut-icon shortcut-icon-search"><Search size={21} /></span>
            <span className="shortcut-copy"><strong>Consultar CNPJ</strong><small>Encontre informações de uma empresa</small></span>
            <ArrowRight className="shortcut-arrow" size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
