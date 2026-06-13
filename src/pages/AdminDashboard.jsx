import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { auth, signOut, db } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { 
  LayoutDashboard, Users, FolderKanban, DollarSign, 
  LogOut, TrendingUp, TrendingDown, Plus, Search, Mail
} from 'lucide-react';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resumen');
  const [consultas, setConsultas] = useState([]);
  const navigate = useNavigate();

  const ADMIN_EMAIL = "agenciamkimpulsa@gmail.com";

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        if (currentUser.email === ADMIN_EMAIL) {
          setUser(currentUser);
        } else {
          navigate('/dashboard'); 
        }
      } else {
        navigate('/');
      }
      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  useEffect(() => {
    if (user && user.email === ADMIN_EMAIL) {
      const q = query(collection(db, 'consultas'), orderBy('fecha', 'desc'));
      const unsubscribeConsultas = onSnapshot(q, (snapshot) => {
        const consultasData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setConsultas(consultasData);
      });
      return () => unsubscribeConsultas();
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
      
      {/* Sidebar Admin */}
      <aside className="w-full md:w-64 glass-card md:min-h-screen border-r border-white/5 flex flex-col z-20">
        <div className="p-6 border-b border-white/5 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-orange-500 flex items-center justify-center font-display font-bold text-lg text-white shadow-lg shadow-rose-500/20">
            A
          </div>
          <span className="font-display font-bold text-lg text-white tracking-tight">Admin MK</span>
        </div>
        
        <div className="p-4 flex-1">
          <ul className="space-y-1">
            <li>
              <button 
                onClick={() => setActiveTab('resumen')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'resumen' ? 'bg-white/10 text-white border border-white/10' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}
              >
                <LayoutDashboard size={18} />
                <span>Resumen</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('consultas')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'consultas' ? 'bg-brand-electric/10 text-brand-electric border border-brand-electric/20' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}
              >
                <Mail size={18} />
                <span>Consultas ({consultas.length})</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('proyectos')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'proyectos' ? 'bg-brand-violet/10 text-brand-violet border border-brand-violet/20' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}
              >
                <FolderKanban size={18} />
                <span>Proyectos</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('finanzas')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'finanzas' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}
              >
                <DollarSign size={18} />
                <span>Finanzas</span>
              </button>
            </li>
          </ul>
        </div>

        <div className="p-6 border-t border-white/5">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 text-sm font-semibold text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={16} />
            <span>Salir del Panel</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 z-10 overflow-y-auto">
        
        {/* TAB: RESUMEN */}
        {activeTab === 'resumen' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display font-bold text-3xl text-white mb-8">Panel de Control (Modo Dios)</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <div className="glass-card p-6 rounded-2xl border border-white/5">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-electric/10 text-brand-electric flex items-center justify-center"><Mail size={24} /></div>
                </div>
                <p className="text-brand-text-muted text-sm font-medium">Consultas Totales</p>
                <h3 className="text-3xl font-bold text-white">{consultas.length}</h3>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-white/5">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-violet/10 text-brand-violet flex items-center justify-center"><FolderKanban size={24} /></div>
                </div>
                <p className="text-brand-text-muted text-sm font-medium">Proyectos Activos</p>
                <h3 className="text-3xl font-bold text-white">0</h3>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB: CONSULTAS */}
        {activeTab === 'consultas' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="font-display font-bold text-3xl text-white">Consultas Recibidas</h1>
            </div>
            
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
              <div className="p-4 border-b border-white/5 flex items-center space-x-2">
                <Search size={18} className="text-gray-500" />
                <input type="text" placeholder="Buscar consulta..." className="bg-transparent border-none outline-none text-white w-full text-sm" />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 text-xs uppercase tracking-wider text-brand-text-muted">
                      <th className="p-4 font-semibold">Fecha</th>
                      <th className="p-4 font-semibold">Nombre</th>
                      <th className="p-4 font-semibold">Contacto</th>
                      <th className="p-4 font-semibold">Proyecto</th>
                      <th className="p-4 font-semibold">Mensaje</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {consultas.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-8 text-center text-brand-text-muted">No hay consultas todavía.</td>
                      </tr>
                    ) : (
                      consultas.map(consulta => (
                        <tr key={consulta.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-4 text-xs text-gray-400">
                            {consulta.fecha ? new Date(consulta.fecha.toDate()).toLocaleDateString() : 'Reciente'}
                          </td>
                          <td className="p-4 text-sm font-bold text-white">
                            {consulta.nombre}
                          </td>
                          <td className="p-4 text-sm">
                            <div className="flex flex-col">
                              <span className="text-white">{consulta.email}</span>
                              <span className="text-emerald-400 text-xs">{consulta.whatsapp}</span>
                            </div>
                          </td>
                          <td className="p-4 text-sm text-brand-electric font-semibold">
                            {consulta.tipoProyecto}
                          </td>
                          <td className="p-4 text-sm text-gray-300 max-w-xs truncate" title={consulta.mensaje}>
                            {consulta.mensaje}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB: PROYECTOS Y FINANZAS (Mockups for now) */}
        {(activeTab === 'proyectos' || activeTab === 'finanzas') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-[60vh] text-center">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6 border border-white/10">
              {activeTab === 'proyectos' ? <FolderKanban size={32} className="text-brand-violet"/> : <DollarSign size={32} className="text-emerald-400"/>}
            </div>
            <h2 className="font-display font-bold text-2xl text-white mb-2">Módulo de {activeTab === 'proyectos' ? 'Proyectos' : 'Finanzas'}</h2>
            <p className="text-brand-text-muted max-w-sm">
              Esta sección requiere configuración adicional de Firestore para almacenar la información. (Próximamente)
            </p>
          </motion.div>
        )}

      </main>
    </div>
  );
}
