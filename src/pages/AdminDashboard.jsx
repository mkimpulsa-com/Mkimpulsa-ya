import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { auth, signOut, db } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { 
  LayoutDashboard, Users, FolderKanban, DollarSign, 
  LogOut, Plus, Search, Mail, X, Save, Edit, ExternalLink
} from 'lucide-react';

const defaultProjectState = {
  nombre: '',
  clienteNombre: '',
  clienteEmail: '',
  tipoProyecto: 'Desarrollo Web',
  producto: '',
  precio: '',
  detalles: '',
  estado: 'En Análisis',
  progreso: 0,
  imagen: '',
  pais: '',
  celular: ''
};

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('proyectos'); // Defaulting to proyectos for ease of use
  const [consultas, setConsultas] = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const navigate = useNavigate();

  // Unified Project Modal State
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState(defaultProjectState);
  const [isEditing, setIsEditing] = useState(false); // true if updating, false if creating
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      const qConsultas = query(collection(db, 'consultas'), orderBy('fecha', 'desc'));
      const unsubConsultas = onSnapshot(qConsultas, (snap) => setConsultas(snap.docs.map(d => ({id: d.id, ...d.data()}))));

      const qProyectos = query(collection(db, 'proyectos'), orderBy('fechaCreacion', 'desc'));
      const unsubProyectos = onSnapshot(qProyectos, (snap) => setProyectos(snap.docs.map(d => ({id: d.id, ...d.data()}))));

      const qUsuarios = query(collection(db, 'usuarios'), orderBy('ultimoAcceso', 'desc'));
      const unsubUsuarios = onSnapshot(qUsuarios, (snap) => setUsuarios(snap.docs.map(d => ({id: d.id, ...d.data()}))));

      return () => {
        unsubConsultas();
        unsubProyectos();
        unsubUsuarios();
      };
    }
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const handleOpenCreateModal = () => {
    setCurrentProject(defaultProjectState);
    setIsEditing(false);
    setIsProjectModalOpen(true);
  };

  const handleOpenEditModal = (project) => {
    setCurrentProject({
      ...defaultProjectState,
      ...project // Override defaults with existing data
    });
    setIsEditing(true);
    setIsProjectModalOpen(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const projectData = {
        ...currentProject,
        progreso: Number(currentProject.progreso),
        precio: Number(currentProject.precio) || 0,
        ultimaActualizacion: serverTimestamp()
      };

      if (isEditing && currentProject.id) {
        const docRef = doc(db, 'proyectos', currentProject.id);
        await updateDoc(docRef, projectData);
      } else {
        projectData.fechaCreacion = serverTimestamp();
        await addDoc(collection(db, 'proyectos'), projectData);
      }
      
      setIsProjectModalOpen(false);
    } catch (error) {
      console.error("Error guardando proyecto:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg">
      <div className="w-12 h-12 rounded-full border-4 border-brand-violet/20 border-t-brand-violet animate-spin"></div>
    </div>
  );

  if (!user) return null;

  const activeProjectsCount = proyectos.filter(p => p.estado !== 'Completado').length;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col md:flex-row cyber-grid">
      
      {/* Sidebar */}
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
              <button onClick={() => setActiveTab('resumen')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'resumen' ? 'bg-white/10 text-white border border-white/10' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}>
                <LayoutDashboard size={18} /><span>Resumen</span>
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('proyectos')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'proyectos' ? 'bg-brand-violet/10 text-brand-violet border border-brand-violet/20' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}>
                <FolderKanban size={18} /><span>Proyectos ({proyectos.length})</span>
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('cuentas')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'cuentas' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}>
                <Users size={18} /><span>Cuentas ({usuarios.length})</span>
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('consultas')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'consultas' ? 'bg-brand-electric/10 text-brand-electric border border-brand-electric/20' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}>
                <Mail size={18} /><span>Consultas ({consultas.length})</span>
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('finanzas')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'finanzas' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}>
                <DollarSign size={18} /><span>Finanzas</span>
              </button>
            </li>
          </ul>
        </div>
        <div className="p-6 border-t border-white/5">
          <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 text-sm font-semibold text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/10 transition-colors">
            <LogOut size={16} /><span>Salir del Panel</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 z-10 overflow-y-auto">
        
        {/* RESUMEN */}
        {activeTab === 'resumen' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display font-bold text-3xl text-white mb-8">Panel de Control (Modo Dios)</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <div className="glass-card p-6 rounded-2xl border border-white/5">
                <div className="flex justify-between items-start mb-4"><div className="w-12 h-12 rounded-xl bg-brand-violet/10 text-brand-violet flex items-center justify-center"><FolderKanban size={24} /></div></div>
                <p className="text-brand-text-muted text-sm font-medium">Proyectos Activos</p>
                <h3 className="text-3xl font-bold text-white">{activeProjectsCount}</h3>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-white/5">
                <div className="flex justify-between items-start mb-4"><div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center"><Users size={24} /></div></div>
                <p className="text-brand-text-muted text-sm font-medium">Cuentas Registradas</p>
                <h3 className="text-3xl font-bold text-white">{usuarios.length}</h3>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-white/5">
                <div className="flex justify-between items-start mb-4"><div className="w-12 h-12 rounded-xl bg-brand-electric/10 text-brand-electric flex items-center justify-center"><Mail size={24} /></div></div>
                <p className="text-brand-text-muted text-sm font-medium">Consultas Totales</p>
                <h3 className="text-3xl font-bold text-white">{consultas.length}</h3>
              </div>
            </div>
          </motion.div>
        )}

        {/* PROYECTOS */}
        {activeTab === 'proyectos' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <h1 className="font-display font-bold text-3xl text-white">Gestión de Proyectos</h1>
              <button onClick={handleOpenCreateModal} className="flex items-center space-x-2 px-4 py-2.5 bg-brand-violet text-white font-bold rounded-xl hover:bg-brand-violet/80 transition-colors shadow-lg shadow-brand-violet/20">
                <Plus size={18} /><span>Nuevo Proyecto</span>
              </button>
            </div>
            
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 text-xs uppercase tracking-wider text-brand-text-muted">
                      <th className="p-4 font-semibold">Proyecto</th>
                      <th className="p-4 font-semibold">Cliente</th>
                      <th className="p-4 font-semibold">Estado</th>
                      <th className="p-4 font-semibold">Progreso</th>
                      <th className="p-4 font-semibold text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {proyectos.length === 0 ? (
                      <tr><td colSpan="5" className="p-8 text-center text-brand-text-muted">No hay proyectos. ¡Crea uno nuevo!</td></tr>
                    ) : (
                      proyectos.map(project => (
                        <tr key={project.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-4">
                            <p className="text-white font-bold text-sm">{project.nombre}</p>
                            <p className="text-xs text-brand-electric">{project.tipoProyecto || 'General'}</p>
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
                            }`}>{project.estado}</span>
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
                            <button onClick={() => handleOpenEditModal(project)} className="text-xs font-semibold text-white px-3 py-1.5 bg-white/10 rounded-lg hover:bg-white/20 transition-colors flex items-center space-x-1.5 ml-auto">
                              <Edit size={14} /><span>Editar</span>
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

        {/* CUENTAS, CONSULTAS, FINANZAS... */}
        {/* Skipping the full markup for brevity, keeping same as before */}
        {activeTab === 'cuentas' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display font-bold text-3xl text-white mb-8">Cuentas Registradas</h1>
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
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
                    {usuarios.map(u => (
                      <tr key={u.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-4"><img src={u.foto || `https://ui-avatars.com/api/?name=${u.nombre}`} alt="" className="w-10 h-10 rounded-full" /></td>
                        <td className="p-4 text-sm font-bold text-white">{u.nombre}</td>
                        <td className="p-4 text-sm text-brand-text-muted">{u.email}</td>
                        <td className="p-4 text-xs text-gray-400">{u.ultimoAcceso ? new Date(u.ultimoAcceso.toDate()).toLocaleString() : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'consultas' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display font-bold text-3xl text-white mb-8">Consultas Recibidas</h1>
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 text-xs uppercase tracking-wider text-brand-text-muted">
                      <th className="p-4">Fecha</th><th className="p-4">Nombre</th><th className="p-4">Contacto</th><th className="p-4">Proyecto</th><th className="p-4">Mensaje</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {consultas.map(c => (
                      <tr key={c.id} className="hover:bg-white/5 text-sm text-gray-300">
                        <td className="p-4">{c.fecha ? new Date(c.fecha.toDate()).toLocaleDateString() : ''}</td>
                        <td className="p-4 text-white font-bold">{c.nombre}</td>
                        <td className="p-4">{c.email}<br/><span className="text-emerald-400 text-xs">{c.whatsapp}</span></td>
                        <td className="p-4 text-brand-electric">{c.tipoProyecto}</td>
                        <td className="p-4 max-w-xs truncate" title={c.mensaje}>{c.mensaje}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'finanzas' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-[60vh] text-center">
            <DollarSign size={48} className="text-emerald-400 mb-4"/>
            <h2 className="font-display font-bold text-2xl text-white">Módulo de Finanzas</h2>
            <p className="text-brand-text-muted">Próximamente...</p>
          </motion.div>
        )}
      </main>

      {/* UNIFIED PROJECT MODAL */}
      <AnimatePresence>
        {isProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#0f111a] border border-white/10 p-6 md:p-8 rounded-3xl w-full max-w-4xl shadow-2xl relative my-8"
            >
              <button onClick={() => setIsProjectModalOpen(false)} className="absolute top-6 right-6 text-brand-text-muted hover:text-white bg-white/5 p-2 rounded-full transition-colors"><X size={20} /></button>
              
              <h2 className="font-display font-bold text-3xl text-white mb-2">
                {isEditing ? 'Editar Proyecto' : 'Crear Nuevo Proyecto'}
              </h2>
              <p className="text-brand-text-muted mb-8">
                {isEditing ? 'Modifica los detalles, progreso y estado del proyecto.' : 'Ingresa la información completa para dar de alta el proyecto.'}
              </p>
              
              <form onSubmit={handleSaveProject} className="space-y-6">
                
                {/* Datalist for user emails */}
                <datalist id="userEmails">
                  {usuarios.map(u => <option key={u.id} value={u.email}>{u.nombre}</option>)}
                </datalist>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-5">
                    <h3 className="text-white font-bold border-b border-white/10 pb-2 flex items-center space-x-2">
                      <FolderKanban size={16} className="text-brand-violet"/><span>Datos Principales</span>
                    </h3>
                    
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Nombre del Proyecto</label>
                      <input type="text" required value={currentProject.nombre} onChange={e => setCurrentProject({...currentProject, nombre: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 transition-colors" placeholder="Ej: E-commerce Premium" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Tipo de Proyecto</label>
                        <select value={currentProject.tipoProyecto} onChange={e => setCurrentProject({...currentProject, tipoProyecto: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 appearance-none">
                          <option>Desarrollo Web</option>
                          <option>Tienda Online</option>
                          <option>Marketing Digital</option>
                          <option>Diseño Gráfico</option>
                          <option>Gestión de Redes</option>
                          <option>Otro</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Estado</label>
                        <select value={currentProject.estado} onChange={e => setCurrentProject({...currentProject, estado: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 appearance-none font-bold">
                          <option>En Análisis</option>
                          <option>En Desarrollo</option>
                          <option>Testing</option>
                          <option>Completado</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Progreso ({currentProject.progreso}%)</label>
                      <input type="range" min="0" max="100" value={currentProject.progreso} onChange={e => setCurrentProject({...currentProject, progreso: e.target.value})} className="w-full accent-brand-violet" />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Imagen Representativa (URL)</label>
                      <input type="url" value={currentProject.imagen} onChange={e => setCurrentProject({...currentProject, imagen: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50" placeholder="https://ejemplo.com/imagen.jpg" />
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-5">
                    <h3 className="text-white font-bold border-b border-white/10 pb-2 flex items-center space-x-2">
                      <Users size={16} className="text-brand-electric"/><span>Datos del Cliente & Finanzas</span>
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Correo del Cliente</label>
                        <input type="email" required list="userEmails" value={currentProject.clienteEmail} onChange={e => setCurrentProject({...currentProject, clienteEmail: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50" placeholder="Selecciona o escribe el correo..." />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Nombre del Cliente</label>
                        <input type="text" required value={currentProject.clienteNombre} onChange={e => setCurrentProject({...currentProject, clienteNombre: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50" placeholder="Nombre completo" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Celular</label>
                        <input type="tel" value={currentProject.celular} onChange={e => setCurrentProject({...currentProject, celular: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50" placeholder="+54 9 11..." />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">País</label>
                        <input type="text" value={currentProject.pais} onChange={e => setCurrentProject({...currentProject, pais: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50" placeholder="Ej: Argentina" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Precio Total (USD)</label>
                        <input type="number" min="0" value={currentProject.precio} onChange={e => setCurrentProject({...currentProject, precio: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 font-mono" placeholder="0.00" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Producto Contratado</label>
                      <input type="text" value={currentProject.producto} onChange={e => setCurrentProject({...currentProject, producto: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50" placeholder="Ej: Landing Page Premium" />
                    </div>
                  </div>
                </div>

                {/* Full Width */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-text-muted mb-2">Detalles Adicionales del Proyecto</label>
                  <textarea rows="3" value={currentProject.detalles} onChange={e => setCurrentProject({...currentProject, detalles: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 resize-none" placeholder="Especificaciones, accesos, notas internas..."></textarea>
                </div>

                {/* Submit */}
                <div className="flex justify-end pt-4 border-t border-white/10 mt-6">
                  <button type="button" onClick={() => setIsProjectModalOpen(false)} className="px-6 py-3 font-bold text-brand-text-muted hover:text-white transition-colors mr-4">
                    Cancelar
                  </button>
                  <button type="submit" disabled={isSubmitting} className="px-8 py-3 rounded-xl bg-gradient-to-r from-brand-electric to-brand-violet font-bold text-white hover:scale-[1.02] active:scale-95 transition-all flex items-center space-x-2 shadow-lg shadow-brand-violet/20 disabled:opacity-70 disabled:hover:scale-100">
                    <Save size={18} />
                    <span>{isSubmitting ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Crear Proyecto')}</span>
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
