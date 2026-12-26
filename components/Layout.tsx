import React, { useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Camera, Search, User, BookOpen, Calendar, ChevronLeft, Bookmark, Crown } from 'lucide-react';
import Mascot from './Mascot';
import BotanicalBackground from './BotanicalBackground';
import ScanHerbLogo from './ScanHerbLogo';

interface LayoutProps {
  children: React.ReactNode;
  isDark?: boolean;
  showHeader?: boolean;
  hideNav?: boolean;
  onShowPricing?: () => void;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  showHeader = true,
  hideNav = false,
  onShowPricing,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const mainRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const navItems = [
    { id: 'home', path: '/home', icon: Camera, label: t('nav.scanner', 'Escáner') },
    { id: 'search', path: '/search', icon: Search, label: t('nav.search', 'Explorar') },
    { id: 'library', path: '/library', icon: BookOpen, label: t('nav.codex', 'Codex') },
    { id: 'calendar', path: '/calendar', icon: Calendar, label: t('nav.alchemy', 'Alquimia') },
    { id: 'cabinet', path: '/cabinet', icon: Bookmark, label: t('nav.lab', 'Favoritos') },
  ];

  const currentPath = location.pathname;
  const isHome = currentPath === '/home' || currentPath === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1D1D1F] relative">
      <BotanicalBackground />

      {showHeader && (
        <header className="fixed top-0 left-0 right-0 h-16 apple-glass border-b z-[200] flex items-center">
          <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
            {/* Left: Back + Brand */}
            <div className="flex items-center gap-2.5 min-w-0 shrink-0">
              {!isHome && (
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="w-9 h-9 rounded-full bg-black/[0.04] hover:bg-black/[0.08] text-[#1D1D1F] flex items-center justify-center shrink-0"
                  aria-label="Volver"
                >
                  <ChevronLeft size={19} strokeWidth={2} />
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/home')}
                className="flex flex-col items-start text-left group shrink-0"
              >
                <ScanHerbLogo variant="horizontal" size={26} colorMode="light" />
                <span className="text-[9px] font-semibold tracking-[0.12em] uppercase text-[#A67C2E] pl-8 -mt-1 leading-none">
                  Inteligencia Botánica
                </span>
              </button>
            </div>

            {/* Center: Desktop Segmented Pill Nav */}
            {!hideNav && (
              <nav className="hidden md:flex items-center apple-segmented gap-0.5" aria-label="Navegación principal">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPath === item.path || (currentPath === '/' && item.id === 'home');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.path)}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                        isActive
                          ? 'bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                          : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                      }`}
                    >
                      <Icon size={15} strokeWidth={isActive ? 2.2 : 1.75} className={isActive ? 'text-[#1F6F4A]' : ''} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Right: Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {onShowPricing && (
                <button
                  type="button"
                  onClick={onShowPricing}
                  className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#FBF6EB] border border-[#A67C2E]/25 text-[#8A651F] text-[12px] font-semibold hover:bg-[#F5EBD4]"
                >
                  <Crown size={14} />
                  <span>Pro</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/companion')}
                className="w-9 h-9 rounded-full bg-[#EAF4EE] border border-[#1F6F4A]/15 flex items-center justify-center overflow-hidden hover:bg-[#DDECE3]"
                aria-label="Asistente Herbi"
                title="Para ti • Herbi"
              >
                <Mascot size={28} variant="happy" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${
                  currentPath === '/profile'
                    ? 'bg-[#1F6F4A] border-[#1F6F4A] text-white'
                    : 'bg-white border-black/[0.08] text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
                aria-label="Perfil"
                title="Perfil"
              >
                <User size={17} strokeWidth={2} />
              </button>
            </div>
          </div>
        </header>
      )}

      <main
        ref={mainRef}
        className={`flex-1 w-full relative z-10 ${showHeader ? 'pt-20' : 'pt-0'} ${!hideNav ? 'pb-28 md:pb-12' : 'pb-6'}`}
      >
        <div className="max-w-3xl mx-auto w-full px-4 sm:px-6">
          {children}
        </div>
      </main>

      {/* Mobile iOS Frosted Tab Bar */}
      {!hideNav && (
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 apple-glass border-t px-2 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] flex justify-around items-center z-[250]"
          aria-label="Navegación móvil"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path || (currentPath === '/' && item.id === 'home');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-1 flex-1 py-1 rounded-xl transition-all ${
                  isActive ? 'text-[#1F6F4A]' : 'text-[#86868B]'
                }`}
              >
                <Icon size={21} strokeWidth={isActive ? 2.2 : 1.7} />
                <span className="text-[10px] font-medium leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};

export default Layout;
