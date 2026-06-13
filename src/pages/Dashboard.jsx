import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { auth, signOut } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { LayoutDashboard, FileText, Settings, LogOut, Code, CheckCircle, Clock } from 'lucide-react';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        if (currentUser.email === 'agenciamkimpulsa@gmail.com') {
          navigate('/admin');
        } else {
          setUser(currentUser);
        }
      } else {
        navigate('/'); // Redirect to home if not logged in
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error(error);
    }
  };

  // Mock data for projects
  const mockProjects = [
    {
      id: 1,
      name: "Página Web Institucional",
      status: "En Desarrollo",
      progress: 65,
      lastUpdate: "Hace 2 días",
      icon: Code,
      color: "text-brand-electric",
      bg: "bg-brand-electric/10"
    },
    {
      id: 2,
      name: "Panel Administrativo",
      status: "Análisis de Requisitos",
      progress: 15,
      lastUpdate: "Ayer",
      icon: FileText,
      color: "text-brand-violet",
      bg: "bg-brand-violet/10"
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <div className="w-12 h-12 rounded-full border-4 border-brand-violet/20 border-t-brand-violet animate-spin"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col md:flex-row cyber-grid">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 glass-card md:min-h-screen border-r border-white/5 flex flex-col z-20">
        <div className="p-6 border-b border-white/5 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-electric to-brand-violet flex items-center justify-center font-display font-bold text-lg text-white shadow-lg shadow-brand-violet/20">
            MK
          </div>
          <span className="font-display font-bold text-lg text-white tracking-tight">Panel Cliente</span>
        </div>
        
        <div className="p-6 flex-1">
          <ul className="space-y-2">
            <li>
              <button className="w-full flex items-center space-x-3 px-4 py-3 bg-brand-violet/10 text-brand-violet border border-brand-violet/20 rounded-xl font-semibold transition-all">
                <LayoutDashboard size={18} />
                <span>Mis Proyectos</span>
              </button>
            </li>
            <li>
              <button className="w-full flex items-center space-x-3 px-4 py-3 text-brand-text-muted hover:text-white hover:bg-white/5 rounded-xl font-semibold transition-all">
                <Settings size={18} />
                <span>Configuración</span>
              </button>
            </li>
          </ul>
        </div>

        <div className="p-6 border-t border-white/5">
          <div className="flex items-center space-x-3 mb-6">
            <img 
              src={user.photoURL || "https://ui-avatars.com/api/?name=" + (user.displayName || "C") + "&background=8b5cf6&color=fff"} 
              alt="Profile" 
              className="w-10 h-10 rounded-full border border-white/10"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white truncate">{user.displayName || 'Cliente'}</p>
              <p className="text-xs text-brand-text-muted truncate">{user.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 text-sm font-semibold text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={16} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 z-10 overflow-y-auto">
        
        {/* Header */}
        <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-white mb-2">¡Hola, {user.displayName?.split(' ')[0] || 'Cliente'}! 👋</h1>
            <p className="text-brand-text-muted">Acá podés ver el avance y estado de todos tus proyectos contratados.</p>
          </div>
          <button className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-semibold hover:bg-white/10 transition-colors flex items-center space-x-2">
            <MessageSquareIcon />
            <span>Contactar Soporte</span>
          </button>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 rounded-2xl">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-brand-electric/10 flex items-center justify-center text-brand-electric">
                <LayoutDashboard size={24} />
              </div>
              <div>
                <p className="text-brand-text-muted text-sm font-medium">Proyectos Activos</p>
                <h3 className="text-2xl font-bold text-white">2</h3>
              </div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 rounded-2xl">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-brand-text-muted text-sm font-medium">Completados</p>
                <h3 className="text-2xl font-bold text-white">0</h3>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Project List */}
        <h2 className="font-display font-bold text-xl text-white mb-6">Mis Proyectos</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {mockProjects.map((project, idx) => {
            const Icon = project.icon;
            return (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + (idx * 0.1) }}
                className="glass-card p-6 rounded-2xl border border-white/5 hover:border-brand-violet/30 transition-colors group relative overflow-hidden"
              >
                {/* Progress bar background indicator */}
                <div 
                  className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-brand-electric to-brand-violet transition-all duration-1000"
                  style={{ width: `${project.progress}%` }}
                ></div>

                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${project.bg} ${project.color} group-hover:scale-110 transition-transform`}>
                      <Icon size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-white">{project.name}</h3>
                      <p className="text-sm text-brand-text-muted flex items-center space-x-1.5 mt-0.5">
                        <Clock size={12} />
                        <span>Actualizado {project.lastUpdate}</span>
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-gray-300">
                    {project.status}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-brand-text-muted">Progreso actual</span>
                    <span className="text-brand-violet">{project.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-brand-electric to-brand-violet rounded-full"
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

// Simple icon component for contact button
function MessageSquareIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  );
}
