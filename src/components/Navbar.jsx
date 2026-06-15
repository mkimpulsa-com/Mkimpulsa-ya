import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight, LogIn, LogOut, User, Sun, Moon } from 'lucide-react';
import { auth, signOut } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ onOpenChat, onOpenAuth }) {
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);

    // Listen to Firebase auth changes
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      unsubscribe();
    };
  }, []);

  const handleLogin = () => {
    onOpenAuth();
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Signout Error:", error);
    }
  };

  const menuItems = [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Servicios', href: '#servicios' },
    { label: 'Proceso', href: '#proceso' },
    { label: 'Proyectos', href: '#proyectos' },
    { label: 'Planes', href: '#planes' },
    { label: 'Contacto', href: '#contacto' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'glass py-3 shadow-lg shadow-black/20' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        {/* Logo */}
        <a href="#inicio" className="flex items-center space-x-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-electric to-brand-violet flex items-center justify-center font-display font-bold text-xl text-white shadow-lg shadow-brand-violet/20 group-hover:scale-105 transition-transform duration-300">
            MK
          </div>
          <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-brand-text via-gray-400 to-gray-500 bg-clip-text text-transparent group-hover:text-brand-text transition-colors duration-300">
            MK <span className="text-brand-violet">Impulsa</span>
          </span>
        </a>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-8">
          {menuItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-brand-text-muted hover:text-brand-text transition-colors duration-200 relative group"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-brand-electric to-brand-violet group-hover:w-full transition-all duration-300"></span>
            </a>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center space-x-4">
          <button 
            onClick={onOpenChat}
            className="px-4 py-2 text-sm font-semibold text-brand-text-muted hover:text-brand-text transition-colors duration-200"
          >
            Preguntar a Masha
          </button>
          
          <button 
            onClick={toggleTheme}
            className="p-2 text-brand-text-muted hover:text-brand-text transition-colors duration-200"
            aria-label="Alternar tema"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          {user ? (
            <div className="flex items-center space-x-3 bg-white/5 border border-white/10 rounded-full pl-2 pr-2 py-1">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName} className="w-7 h-7 rounded-full border border-brand-violet/30" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-brand-violet/20 flex items-center justify-center"><User size={14} className="text-brand-violet" /></div>
              )}
              <span className="text-xs font-semibold max-w-[80px] truncate">{user.displayName || 'Cliente'}</span>
              <Link 
                to={user.email === 'agenciamkimpulsa@gmail.com' ? "/admin" : "/dashboard"}
                className="bg-brand-violet hover:bg-brand-violet/80 text-white text-xs font-bold px-3 py-1.5 rounded-full transition-colors"
              >
                {user.email === 'agenciamkimpulsa@gmail.com' ? 'Panel Admin' : 'Mi Panel'}
              </Link>
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="flex items-center space-x-1.5 px-4 py-2 text-sm font-semibold rounded-full border border-white/10 hover:border-brand-violet/40 hover:bg-white/5 transition-all duration-300 active:scale-95"
            >
              <LogIn size={15} className="text-brand-violet" />
              <span>Cliente</span>
            </button>
          )}

          <a
            href="#contacto"
            className="flex items-center space-x-1 px-5 py-2.5 rounded-full bg-gradient-to-r from-brand-electric to-brand-violet font-semibold text-sm hover:shadow-lg hover:shadow-brand-violet/20 hover:scale-[1.02] active:scale-95 transition-all duration-300"
          >
            <span>Empezar</span>
            <ArrowUpRight size={15} />
          </a>
        </div>

        {/* Mobile menu toggle */}
        <div className="md:hidden flex items-center space-x-4">
          {user && (
            <img src={user.photoURL} alt={user.displayName} className="w-8 h-8 rounded-full border border-brand-violet/30" />
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-brand-text-muted hover:text-brand-text transition-colors"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden glass border-t border-white/5 absolute top-full left-0 right-0 py-6 px-6 flex flex-col space-y-4 shadow-2xl animate-in fade-in slide-in-from-top-5 duration-300">
          {menuItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="text-lg font-medium text-brand-text-muted hover:text-brand-text transition-colors py-2 border-b border-brand-text/5"
            >
              {item.label}
            </a>
          ))}
          <div className="flex flex-col space-y-3 pt-4">
            <button 
              onClick={() => { setIsOpen(false); onOpenChat(); }}
              className="w-full text-center py-2.5 rounded-xl border border-white/10 text-sm font-semibold hover:bg-white/5"
            >
              Preguntar a Masha
            </button>
            {user ? (
              <Link
                to={user.email === 'agenciamkimpulsa@gmail.com' ? "/admin" : "/dashboard"}
                onClick={() => setIsOpen(false)}
                className="w-full py-2.5 rounded-xl bg-brand-violet/20 text-white text-sm font-semibold hover:bg-brand-violet/30 flex justify-center items-center"
              >
                {user.email === 'agenciamkimpulsa@gmail.com' ? 'Ir al Panel Admin' : 'Ir a mi Panel'}
              </Link>
            ) : (
              <button
                onClick={() => { setIsOpen(false); handleLogin(); }}
                className="w-full py-2.5 rounded-xl border border-brand-violet/20 text-white text-sm font-semibold hover:bg-brand-violet/5 flex items-center justify-center space-x-2"
              >
                <LogIn size={16} className="text-brand-violet" />
                <span>Login Cliente</span>
              </button>
            )}
            <a
              href="#contacto"
              onClick={() => setIsOpen(false)}
              className="w-full text-center py-3 rounded-xl bg-gradient-to-r from-brand-electric to-brand-violet text-sm font-semibold text-white flex items-center justify-center space-x-1"
            >
              <span>Empezar Proyecto</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
