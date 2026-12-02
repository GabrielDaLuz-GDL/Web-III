import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, LogOut, Sun, Moon, Activity, Search } from 'lucide-react';
import Usuario from './pages/Usuarios/Usuario';
import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import ConsultaCnpj from './pages/ConsultaCnpj/ConsultaCnpj';

// Componente interno para gerenciar o layout com ou sem sidebar
function MainLayout() {
  const [theme, setTheme] = useState('light');
  const location = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Se a rota atual for exatamente '/login', esconde a sidebar e o menu superior
  const isLoginPage = location.pathname === '/login';

  if (isLoginPage) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
      </Routes>
    );
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={24} color="var(--primary-color)" />
            WEB III
          </div>
        </div>
        <Link to="/" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <LayoutDashboard size={20} />
          Dashboard
        </Link>
        <Link to="/usuarios" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Users size={20} />
          Usuários
        </Link>
        <Link to="/consulta-cnpj" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Search size={20} />
          Consulta CNPJ
        </Link>
        <a href="/login" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'auto', marginBottom: '1rem' }}>
          <LogOut size={20} />
          Sair
        </a>
      </aside>

      <div className="right-area">
        <nav className="top-navbar">
          <div className="navbar-right">
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <div className="user-profile">Administrador</div>
          </div>
        </nav>

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/usuarios" element={<Usuario />} />
            <Route path="/consulta-cnpj" element={<ConsultaCnpj />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={<MainLayout />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
