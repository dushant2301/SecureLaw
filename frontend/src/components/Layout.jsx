import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Shield, Key, Lock, Unlock, FileSignature, CheckCircle, HelpCircle, 
  Activity, Menu, X, Bell, LayoutDashboard, ClipboardList, Info, Cpu, Moon, Sun
} from 'lucide-react';
import BackgroundNodes from './BackgroundNodes';

const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('securelaw_theme') || 'dark');
  const location = useLocation();

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.remove('light-mode');
      document.documentElement.classList.add('dark');
    }
    localStorage.setItem('securelaw_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Generate Keys', path: '/generate-keys', icon: Key },
    { name: 'Send File', path: '/send', icon: Lock },
    { name: 'Receive File', path: '/receive', icon: Unlock },
    { name: 'Key Exchange', path: '/key-exchange-demo', icon: Activity },
    { name: 'About', path: '/about', icon: Info },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const handleNavClick = (path) => {
    setIsSidebarOpen(false);
    if (path === '#audit-log') {
      const element = document.getElementById('audit-log-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0B172A] border-r border-[#1E293B] py-6 px-4 soc-sidebar">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="bg-blue-600 p-2 rounded-xl text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-semibold text-slate-100 text-sm tracking-tight leading-none mb-1">
            SecureLaw Exchange
          </h2>
          <span className="text-[10px] text-slate-400 font-medium tracking-wide">
            Secure. Private. Trusted.
          </span>
        </div>
      </div>

      {/* Navigation Links */}
        <div className="flex-1 space-y-2">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-3">
          Security Operations
        </div>
        
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => handleNavClick(item.path)}
              className={`soc-nav-item flex items-center gap-3 px-4 py-3 rounded-full text-xs font-medium transition-all duration-200 ${
                active ? 'soc-nav-active' : ''
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-current' : 'text-slate-400'}`} />
              {item.name}
            </Link>
          );
        })}

        {/* Extra Utility Links */}
        <div className="pt-4 mt-4 border-t border-[#1E293B] space-y-1">
          <button
            onClick={() => {
              handleNavClick('#audit-log');
              if (location.pathname !== '/') {
                window.location.href = '/#audit-log-section';
              }
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-[#111D32]/50 text-left transition-all duration-150"
          >
            <ClipboardList className="w-4 h-4 text-slate-400" />
            Audit Log
          </button>
          
          <Link
            to="/about"
            onClick={() => handleNavClick('/about')}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-[#111D32]/50 transition-all duration-150"
          >
            <HelpCircle className="w-4 h-4 text-slate-400" />
            Help & Docs
          </Link>
        </div>
      </div>

      {/* System Status Footer */}
      <div className="mt-auto px-2 pt-4 border-t border-[#1E293B]">
        <div className="bg-[#111D32] rounded-xl p-3 border border-[#1E293B] flex items-center justify-between soc-card">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-slate-300">SYSTEM ONLINE</span>
          </div>
          <Cpu className="w-3.5 h-3.5 text-sky-400" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#07111F] text-slate-100 flex relative overflow-hidden font-sans select-none">
      {/* Background Nodes Canvas (Dark Mode Only) */}
      {theme === 'dark' && <BackgroundNodes />}

      {/* Desktop Sidebar (Fixed 280px) */}
      <aside className="hidden lg:block w-70 shrink-0 z-20">
        <div className="fixed top-0 bottom-0 left-0 w-70">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-70 transform transition-transform duration-300 ease-in-out lg:hidden ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 z-10">
        {/* Top Navbar */}
        <header className="h-16 bg-[#0B172A] border-b border-[#1E293B] px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 soc-sidebar">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-white rounded-xl hover:bg-[#111D32]"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
              <span className="text-xs font-semibold text-slate-200">Security Operations Center</span>
              <span className="text-slate-600 hidden sm:inline">|</span>
              <span className="text-xs text-sky-400 font-mono hidden sm:inline uppercase">
                {location.pathname === '/' ? 'Dashboard' : location.pathname.substring(1).replace('-', ' ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Interactive Theme Toggle Button */}
            <button 
              onClick={toggleTheme}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-[#111D32] transition-colors"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-sky-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
            </button>

            <button className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-[#111D32] relative transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full"></span>
            </button>

            {/* Profile Avatar Widget */}
            <div className="flex items-center gap-2.5 border-l border-[#1E293B] pl-4">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-[0_0_10px_rgba(59,130,246,0.4)]">
                D
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-slate-100 leading-none mb-0.5">Dushant</p>
                <p className="text-[10px] text-sky-400 font-medium leading-none">Lawyer</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content Panel */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
