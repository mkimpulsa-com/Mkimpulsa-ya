import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { auth, signOut, db } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { 
  LayoutDashboard, Users, FolderKanban, DollarSign, 
  LogOut, TrendingUp, TrendingDown, Plus, Search, Mail, X, Save
} from 'lucide-react';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resumen');
  const [consultas, setConsultas] = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const navigate = useNavigate();

  // Project Modal State
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    nombre: '',
    clienteNombre: '',
    clienteEmail: '',
    estado: 'Análisis',
    progreso: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update Project Modal State
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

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
      // Fetch consultas
      const qConsultas = query(collection(db, 'consultas'), orderBy('fecha', 'desc'));
      const unsubscribeConsultas = onSnapshot(qConsultas, (snapshot) => {
        const consultasData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setConsultas(consultasData);
      });

      // Fetch proyectos
      const qProyectos = query(collection(db, 'proyectos'), orderBy('fechaCreacion', 'desc'));
      const unsubscribeProyectos = onSnapshot(qProyectos, (snapshot) => {
        const proyectosData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProyectos(proyectosData);
      });

      // Fetch usuarios
      const qUsuarios = query(collection(db, 'usuarios'), orderBy('ultimoAcceso', 'desc'));
      const unsubscribeUsuarios = onSnapshot(qUsuarios, (snapshot) => {
        const usuariosData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setUsuarios(usuariosData);
      });

      return () => {
        unsubscribeConsultas();
        unsubscribeProyectos();
        unsubscribeUsuarios();
      };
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

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'proyectos'), {
        ...newProject,
        progreso: Number(newProject.progreso),
        fechaCreacion: serverTimestamp(),
        ultimaActualizacion: serverTimestamp()
      });
      setIsProjectModalOpen(false);
      setNewProject({ nombre: '', clienteNombre: '', clienteEmail: '', estado: 'Análisis', progreso: 0 });
    } catch (error) {
      console.error("Error creando proyecto:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    if (!editingProject) return;
    setIsSubmitting(true);
    try {
      const projectRef = doc(db, 'proyectos', editingProject.id);
      await updateDoc(projectRef, {
        estado: editingProject.estado,
        progreso: Number(editingProject.progreso),
        ultimaActualizacion: serverTimestamp()
      });
      setUpdateModalOpen(false);
      setEditingProject(null);
    } catch (error) {
      console.error("Error actualizando proyecto:", error);
    } finally {
      setIsSubmitting(false);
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

  const activeProjectsCount = proyectos.filter(p => p.estado !== 'Completado').length;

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
                onClick={() => setActiveTab('cuentas')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'cuentas' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}
              >
                <Users size={18} />
                <span>Cuentas ({usuarios.length})</span>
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
                <span>Proyectos ({proyectos.length})</span>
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
                  <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center"><Users size={24} /></div>
                </div>
                <p className="text-brand-text-muted text-sm font-medium">Cuentas Registradas</p>
                <h3 className="text-3xl font-bold text-white">{usuarios.length}</h3>
              </div>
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
                <h3 className="text-3xl font-bold text-white">{activeProjectsCount}</h3>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB: CUENTAS */}
        {activeTab === 'cuentas' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="font-display font-bold text-3xl text-white">Cuentas Registradas</h1>
            </div>
            
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
              <div className="p-4 border-b border-white/5 flex items-center space-x-2">
                <Search size={18} className="text-gray-500" />
                <input type="text" placeholder="Buscar cuenta..." className="bg-transparent border-none outline-none text-white w-full text-sm" />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 text-xs uppercase tracking-wider text-brand-text-muted">
                      <th className="p-4 font-semibold">Perfil</th>
                      <th className="p-4 font-semibold">Nombre</th>
                      <th className="p-4 font-semibold">Correo Electrónico</th>
                      <th className="p-4 font-semibold">Último Acceso</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {usuarios.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="p-8 text-center text-brand-text-muted">No hay cuentas registradas.</td>
                      </tr>
                    ) : (
                      usuarios.map(u => (
                        <tr key={u.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-4">
                            <img src={u.foto || `https://ui-avatars.com/api/?name=${u.nombre}&background=8b5cf6&color=fff`} alt={u.nombre} className="w-10 h-10 rounded-full border border-white/10" />
                          </td>
                          <td className="p-4 text-sm font-bold text-white">
                            {u.nombre}
                          </td>
                          <td className="p-4 text-sm text-brand-text-muted">
                            {u.email}
                          </td>
                          <td className="p-4 text-xs text-gray-400">
                            {u.ultimoAcceso ? new Date(u.ultimoAcceso.toDate()).toLocaleString() : 'Desconocido'}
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

        {/* TAB: PROYECTOS */}
        {activeTab === 'proyectos' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <h1 className="font-display font-bold text-3xl text-white">Gestión de Proyectos</h1>
              <button 
                onClick={() => setIsProjectModalOpen(true)}
                className="flex items-center space-x-2 px-4 py-2.5 bg-brand-violet text-white font-bold rounded-xl hover:bg-brand-violet/80 transition-colors"
              >
                <Plus size={18} />
                <span>Nuevo Proyecto</span>
              </button>
            </div>
            
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 text-xs uppercase tracking-wider text-brand-text-muted">
                      <th className="p-4 font-semibold">Proyecto</th>
                      <th className="p-4 font-semibold">Cliente</th>
                      <th className="p-4 font-semibold">Fase</th>
                      <th className="p-4 font-semibold">Progreso</th>
                      <th className="p-4 font-semibold text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {proyectos.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-8 text-center text-brand-text-muted">No hay proyectos. ¡Crea uno nuevo!</td>
                      </tr>
                    ) : (
                      proyectos.map(project => (
                        <tr key={project.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-4">
                            <p className="text-white font-bold text-sm">{project.nombre}</p>
                            <p className="text-xs text-gray-500">Actualizado: {project.ultimaActualizacion ? new Date(project.ultimaActualizacion.toDate()).toLocaleDateString() : 'Reciente'}</p>
                          </td>
                          <td className="p-4 text-sm">
                            <div className="flex flex-col">
                              <span className="text-gray-300 font-semibold">{project.clienteNombre}</span>
                              <span className="text-brand-text-muted text-xs">{project.clienteEmail}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              project.estado === 'Completado' ? 'bg-emerald-500/20 text-emerald-400' :
                              project.estado === 'En Desarrollo' ? 'bg-brand-electric/20 text-brand-electric' :
                              'bg-brand-violet/20 text-brand-violet'
                            }`}>
                              {project.estado}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center space-x-2">
                              <div className="w-24 h-1.5 bg-black/50 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-electric rounded-full" style={{ width: `${project.progreso}%` }}></div>
                              </div>
                              <span className="text-xs text-white">{project.progreso}%</span>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <button 
                              onClick={() => {
                                setEditingProject(project);
                                setUpdateModalOpen(true);
                              }}
                              className="text-xs font-semibold text-brand-violet hover:text-white px-3 py-1.5 bg-brand-violet/10 rounded-lg hover:bg-brand-violet/30 transition-colors"
                            >
                              Actualizar
                            </button>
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

        {/* TAB: FINANZAS (Mockups for now) */}
        {activeTab === 'finanzas' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-[60vh] text-center">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6 border border-white/10">
              <DollarSign size={32} className="text-emerald-400"/>
            </div>
            <h2 className="font-display font-bold text-2xl text-white mb-2">Módulo de Finanzas</h2>
            <p className="text-brand-text-muted max-w-sm">
              Esta sección requiere configuración adicional de Firestore para almacenar la información. (Próximamente)
            </p>
          </motion.div>
        )}

      </main>

      {/* CREATE PROJECT MODAL */}
      <AnimatePresence>
        {isProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-card border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl relative"
            >
              <button 
                onClick={() => setIsProjectModalOpen(false)}
                className="absolute top-4 right-4 text-brand-text-muted hover:text-white"
              >
                <X size={20} />
              </button>
              <h2 className="font-display font-bold text-2xl text-white mb-6">Crear Nuevo Proyecto</h2>
              
              <form onSubmit={handleCreateProject} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-brand-text-muted mb-1">Nombre del Proyecto</label>
                  <input type="text" required value={newProject.nombre} onChange={e => setNewProject({...newProject, nombre: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-violet/50" placeholder="Ej: E-commerce Premium" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-text-muted mb-1">Nombre del Cliente</label>
                  <input type="text" required value={newProject.clienteNombre} onChange={e => setNewProject({...newProject, clienteNombre: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-violet/50" placeholder="Ej: Juan Pérez" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-text-muted mb-1">Correo del Cliente (Importante)</label>
                  <input type="email" required value={newProject.clienteEmail} onChange={e => setNewProject({...newProject, clienteEmail: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-violet/50" placeholder="El correo con el que ingresará" />
                  <p className="text-xs text-gray-500 mt-1">El cliente verá este proyecto solo si entra con este email.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-brand-text-muted mb-1">Estado</label>
                    <select value={newProject.estado} onChange={e => setNewProject({...newProject, estado: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-violet/50">
                      <option>En Análisis</option>
                      <option>En Desarrollo</option>
                      <option>Testing</option>
                      <option>Completado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-brand-text-muted mb-1">Progreso (%)</label>
                    <input type="number" min="0" max="100" required value={newProject.progreso} onChange={e => setNewProject({...newProject, progreso: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-violet/50" />
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 mt-4 rounded-xl bg-gradient-to-r from-brand-electric to-brand-violet font-bold text-white hover:scale-[1.02] active:scale-95 transition-all flex justify-center items-center">
                  {isSubmitting ? 'Guardando...' : 'Crear Proyecto'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* UPDATE PROJECT MODAL */}
      <AnimatePresence>
        {updateModalOpen && editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-card border border-white/10 p-6 rounded-2xl w-full max-w-sm shadow-2xl relative"
            >
              <button 
                onClick={() => setUpdateModalOpen(false)}
                className="absolute top-4 right-4 text-brand-text-muted hover:text-white"
              >
                <X size={20} />
              </button>
              <h2 className="font-display font-bold text-xl text-white mb-2">Actualizar Progreso</h2>
              <p className="text-sm text-brand-text-muted mb-6">{editingProject.nombre}</p>
              
              <form onSubmit={handleUpdateProject} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-brand-text-muted mb-1">Estado</label>
                  <select value={editingProject.estado} onChange={e => setEditingProject({...editingProject, estado: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-violet/50">
                    <option>En Análisis</option>
                    <option>En Desarrollo</option>
                    <option>Testing</option>
                    <option>Completado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-brand-text-muted mb-1">Progreso (%)</label>
                  <input type="number" min="0" max="100" required value={editingProject.progreso} onChange={e => setEditingProject({...editingProject, progreso: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-violet/50" />
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 mt-4 rounded-xl bg-brand-violet font-bold text-white hover:scale-[1.02] active:scale-95 transition-all flex justify-center items-center space-x-2">
                  <Save size={18} />
                  <span>{isSubmitting ? 'Guardando...' : 'Actualizar'}</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
