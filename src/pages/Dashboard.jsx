import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { auth, signOut, db } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { LayoutDashboard, Settings, LogOut, Code, CheckCircle, Clock, Info, Package, Globe, Smartphone, CreditCard } from 'lucide-react';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [proyectos, setProyectos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        if (currentUser.email === 'agenciamkimpulsa@gmail.com') {
          navigate('/admin');
        } else {
          setUser(currentUser);
        }
      } else {
        navigate('/');
      }
      setLoading(false);
    });
    return () => unsubscribeAuth();
  }, [navigate]);

  useEffect(() => {
    if (user && user.email !== 'agenciamkimpulsa@gmail.com') {
      const q = query(
        collection(db, 'proyectos'), 
        where('clienteEmail', '==', user.email)
      );
      
      const unsubscribeProyectos = onSnapshot(q, (snapshot) => {
        const proyectosData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        proyectosData.sort((a, b) => {
          const dateA = a.ultimaActualizacion?.toMillis() || 0;
          const dateB = b.ultimaActualizacion?.toMillis() || 0;
          return dateB - dateA;
        });

        setProyectos(proyectosData);
      });

      return () => unsubscribeProyectos();
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg">
      <div className="w-12 h-12 rounded-full border-4 border-brand-violet/20 border-t-brand-violet animate-spin"></div>
    </div>
  );

  if (!user) return null;

  const proyectosActivos = proyectos.filter(p => p.estado !== 'Completado').length;
  const proyectosCompletados = proyectos.filter(p => p.estado === 'Completado').length;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col md:flex-row cyber-grid">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 glass-card md:min-h-screen border-r border-brand-text/5 flex flex-col z-20">
        <div className="p-6 border-b border-brand-text/5 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-electric to-brand-violet flex items-center justify-center font-display font-bold text-lg text-white shadow-lg shadow-brand-violet/20">
            MK
          </div>
          <span className="font-display font-bold text-lg text-brand-text tracking-tight">Panel Cliente</span>
        </div>
        
        <div className="p-6 flex-1">
          <ul className="space-y-2">
            <li>
              <button className="w-full flex items-center space-x-3 px-4 py-3 bg-brand-violet/10 text-brand-violet border border-brand-violet/20 rounded-xl font-semibold transition-all">
                <LayoutDashboard size={18} /><span>Mis Proyectos</span>
              </button>
            </li>
            <li>
              <button className="w-full flex items-center space-x-3 px-4 py-3 text-brand-text-muted hover:text-brand-text hover:bg-brand-text/5 rounded-xl font-semibold transition-all">
                <Settings size={18} /><span>Configuración</span>
              </button>
            </li>
          </ul>
        </div>

        <div className="p-6 border-t border-brand-text/5">
          <div className="flex items-center space-x-3 mb-6">
            <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}&background=8b5cf6&color=fff`} alt="Profile" className="w-10 h-10 rounded-full border border-brand-text/10" />
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-brand-text truncate">{user.displayName || 'Cliente'}</p>
              <p className="text-xs text-brand-text-muted truncate">{user.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 text-sm font-semibold text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/10 transition-colors">
            <LogOut size={16} /><span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 z-10 overflow-y-auto">
        
        {/* Header */}
        <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-brand-text mb-2">¡Hola, {user.displayName?.split(' ')[0] || 'Cliente'}! 👋</h1>
            <p className="text-brand-text-muted">Acá podés ver el avance y estado de todos tus proyectos contratados.</p>
          </div>
          <a href="https://wa.me/5491112345678" target="_blank" rel="noreferrer" className="px-5 py-2.5 rounded-xl bg-brand-text/5 border border-brand-text/10 text-brand-text text-sm font-semibold hover:bg-brand-text/10 transition-colors flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            <span>Contactar Soporte</span>
          </a>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 rounded-2xl">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-brand-electric/10 flex items-center justify-center text-brand-electric"><LayoutDashboard size={24} /></div>
              <div>
                <p className="text-brand-text-muted text-sm font-medium">Proyectos Activos</p>
                <h3 className="text-2xl font-bold text-brand-text">{proyectosActivos}</h3>
              </div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 rounded-2xl">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400"><CheckCircle size={24} /></div>
              <div>
                <p className="text-brand-text-muted text-sm font-medium">Completados</p>
                <h3 className="text-2xl font-bold text-brand-text">{proyectosCompletados}</h3>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Project List */}
        <h2 className="font-display font-bold text-2xl text-brand-text mb-6">Mis Proyectos</h2>
        {proyectos.length === 0 ? (
          <div className="glass-card p-10 rounded-3xl text-center border border-brand-text/5">
            <LayoutDashboard size={48} className="mx-auto text-brand-text/10 mb-4" />
            <h3 className="text-xl font-bold text-brand-text mb-2">Aún no tienes proyectos asignados</h3>
            <p className="text-brand-text-muted">Pronto el equipo de MK Impulsa vinculará tus proyectos a esta cuenta.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {proyectos.map((project, idx) => {
              const isCompleted = project.estado === 'Completado';
              return (
                <motion.div 
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + (idx * 0.1) }}
                  className="glass-card rounded-3xl border border-brand-text/5 hover:border-brand-violet/30 transition-all duration-300 group relative overflow-hidden flex flex-col"
                >
                  {/* Top Image Banner if exists */}
                  {project.imagen && (
                    <div className="h-48 w-full relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                      <img src={project.imagen} alt={project.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute bottom-4 left-6 z-20 flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md ${isCompleted ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50' : 'bg-brand-violet/30 text-white border border-brand-violet/50'}`}>
                          {project.estado}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="p-6 md:p-8 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="font-display font-bold text-2xl text-brand-text mb-1">{project.nombre}</h3>
                        <p className="text-brand-electric font-semibold text-sm flex items-center space-x-2">
                          <Package size={14} /><span>{project.tipoProyecto || 'General'}</span>
                        </p>
                      </div>
                      {!project.imagen && (
                        <span className={`px-3 py-1 border rounded-full text-xs font-bold ${isCompleted ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-brand-text/5 border-brand-text/10 text-brand-text-muted'}`}>
                          {project.estado}
                        </span>
                      )}
                    </div>

                    {/* Meta info grid */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      {project.producto && (
                        <div className="flex items-center space-x-2 text-sm text-gray-400">
                          <Package size={16} className="text-brand-text-muted"/>
                          <span className="truncate" title={project.producto}>{project.producto}</span>
                        </div>
                      )}
                      {project.precio > 0 && (
                        <div className="flex items-center space-x-2 text-sm text-gray-400">
                          <CreditCard size={16} className="text-emerald-400/70"/>
                          <span>${project.precio} USD</span>
                        </div>
                      )}
                      {project.pais && (
                        <div className="flex items-center space-x-2 text-sm text-gray-400">
                          <Globe size={16} className="text-brand-text-muted"/>
                          <span>{project.pais}</span>
                        </div>
                      )}
                      {project.celular && (
                        <div className="flex items-center space-x-2 text-sm text-gray-400">
                          <Smartphone size={16} className="text-brand-text-muted"/>
                          <span>{project.celular}</span>
                        </div>
                      )}
                    </div>

                    {/* Details box */}
                    {project.detalles && (
                      <div className="mb-6 bg-brand-card/30 p-4 rounded-2xl border border-brand-text/5 text-sm text-brand-text-muted leading-relaxed flex-1">
                        <Info size={16} className="text-brand-violet mb-2" />
                        <p className="whitespace-pre-wrap">{project.detalles}</p>
                      </div>
                    )}

                    {/* Progress Bar - Always at bottom */}
                    <div className="mt-auto pt-6 border-t border-brand-text/5">
                      <div className="flex justify-between items-end mb-2">
                        <div>
                          <p className="text-xs text-brand-text-muted uppercase tracking-wider font-bold mb-1">Progreso</p>
                          <p className="text-xs text-brand-text-muted flex items-center space-x-1.5">
                            <Clock size={12} />
                            <span>Actualizado: {project.ultimaActualizacion ? new Date(project.ultimaActualizacion.toDate()).toLocaleDateString() : 'Reciente'}</span>
                          </p>
                        </div>
                        <span className={`text-2xl font-bold font-mono ${isCompleted ? "text-emerald-500" : "text-brand-violet"}`}>{project.progreso}%</span>
                      </div>
                      <div className="w-full h-3 bg-brand-card rounded-full overflow-hidden border border-brand-text/10 shadow-inner">
                        <motion.div 
                          initial={{ width: 0 }} animate={{ width: `${project.progreso}%` }} transition={{ duration: 1, delay: 0.5 }}
                          className={`h-full rounded-full relative overflow-hidden ${isCompleted ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-gradient-to-r from-brand-electric to-brand-violet shadow-[0_0_15px_rgba(139,92,246,0.5)]'}`}
                        >
                          <div className="absolute inset-0 bg-brand-text/20 w-full h-full transform -skew-x-12 -translate-x-full animate-[shimmer_2s_infinite]"></div>
                        </motion.div>
                      </div>
                    </div>

                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
