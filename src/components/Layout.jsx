/**
 * Layout principal de l'application
 * Sidebar dynamique selon le rôle de l'utilisateur
 * Responsive : sidebar overlay sur mobile, fixe sur desktop
 */

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { MENU_CONFIG, ROLE_LABELS, ROUTES } from '../utils/constants';
import logo from '../assets/logo_anstat.png';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 1024);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Fermer le menu mobile quand on navigue
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Gérer le resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Récupérer les items de menu selon le rôle
  const menuItems = user ? (MENU_CONFIG[user.role] || []) : [];

  // Gérer la déconnexion
  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN);
  };

  // Vérifier si un item de menu est actif
  const isActive = (path) => {
    return location.pathname === path;
  };

  // Trouver le label de la page active
  const getActivePageLabel = () => {
    const activeItem = menuItems.find(item => isActive(item.path));
    return activeItem?.label || 'Tableau de bord';
  };

  // Contenu de la sidebar (partagé entre desktop et mobile)
  const sidebarContent = (showLabels) => (
    <>
      {/* Logo */}
      <div className="px-4 py-4 border-b border-gray-200 bg-white flex items-center justify-center h-[57px]">
        <img
          src={logo}
          alt="DRHAJS Pointage"
          className={`${showLabels ? 'max-h-12' : 'max-h-8'} w-auto transition-all duration-300`}
        />
      </div>

      {/* Infos utilisateur */}
      {showLabels && user && (
        <div className="px-4 py-3 border-b border-white/20">
          <p className="font-medium text-white truncate">
            {user.prenom} {user.nom}
          </p>
          <p className="text-sm text-white/70">
            {ROLE_LABELS[user.role] || user.role}
          </p>
          {user.direction && (
            <p className="text-xs text-white/50 mt-1 truncate">
              {user.direction.nom}
            </p>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive(item.path)
                    ? 'text-white'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
                style={{
                  backgroundColor: isActive(item.path) ? '#f39323' : 'transparent'
                }}
              >
                <span className="text-xl">{getIcon(item.icon)}</span>
                {showLabels && <span>{item.label}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer sidebar */}
      <div className="p-4 border-t border-white/20 space-y-2">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <span>🚪</span>
          {showLabels && <span>Déconnexion</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="h-screen flex overflow-hidden">
      {/* Overlay mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar mobile (overlay) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 text-white flex flex-col transform transition-transform duration-300 lg:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ backgroundColor: '#49655a' }}
      >
        {/* Bouton fermer */}
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white z-10"
        >
          ✕
        </button>
        {sidebarContent(true)}
      </aside>

      {/* Sidebar desktop (fixe) */}
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-20'} text-white transition-all duration-300 flex-col shrink-0 hidden lg:flex`}
        style={{ backgroundColor: '#49655a' }}
      >
        {sidebarContent(sidebarOpen)}
      </aside>

      {/* Toggle sidebar desktop - languette */}
      <div className="relative shrink-0 w-0 hidden lg:block">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute top-[72px] -left-0.5 w-4 h-10 flex items-center justify-center hover:w-5 transition-all duration-200 cursor-pointer"
          style={{
            backgroundColor: '#3d564d',
            borderRadius: '0 6px 6px 0',
          }}
        >
          <svg
            className={`w-3 h-3 text-white/80 transition-transform duration-300 ${sidebarOpen ? '' : 'rotate-180'}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col bg-gray-50 min-h-0 min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 shrink-0">
          <div className="flex items-center justify-between gap-3">
            {/* Bouton hamburger mobile */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-gray-100"
            >
              <svg className="w-6 h-6" style={{ color: '#49655a' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <h2 className="text-lg sm:text-xl font-semibold truncate" style={{ color: '#49655a' }}>
              {getActivePageLabel()}
            </h2>
            <div className="flex items-center gap-4 shrink-0">
              <span className="text-xs sm:text-sm text-gray-500 hidden sm:inline">
                {new Date().toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
              <span className="text-xs text-gray-500 sm:hidden">
                {new Date().toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: '2-digit'
                })}
              </span>
            </div>
          </div>
        </header>

        {/* Page content - Scrollable */}
        <div className="flex-1 overflow-auto p-3 sm:p-4 md:p-6 min-h-0">
          {children}
        </div>
      </main>
    </div>
  );
}

/**
 * Convertir le nom d'icône en emoji
 */
function getIcon(iconName) {
  const icons = {
    'LayoutDashboard': '📊',
    'Users': '👥',
    'Building2': '🏢',
    'FileText': '📋',
    'Tablet': '📱',
    'BarChart3': '📈',
    'Clock': '🕐',
    'UserX': '❌',
    'AlarmClock': '⏰',
    'Briefcase': '💼',
    'FileCheck': '✅',
    'MapPin': '📍',
    'Shield': '🛡️',
    'Settings': '⚙️',
    'Calendar': '📅',
    'Eye': '👁️'
  };
  return icons[iconName] || '📄';
}
