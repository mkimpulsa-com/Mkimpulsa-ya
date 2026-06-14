import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { auth, signOut, db } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { 
  LayoutDashboard, Users, FolderKanban, DollarSign, 
  LogOut, Plus, Mail, X, Save, Edit, Package, Briefcase, 
  TrendingUp, TrendingDown, MapPin, Trash2, CheckCircle
} from 'lucide-react';

// --- Default States ---
const defaultProjectState = { nombre: '', clienteNombre: '', clienteEmail: '', tipoProyecto: 'Desarrollo Web', producto: '', precio: '', detalles: '', estado: 'En Análisis', progreso: 0, imagen: '', pais: '', celular: '' };
const defaultProductoState = { nombre: '', precio: '', tipoPago: 'Único', detalles: '' };
const defaultFinanzaState = { tipo: 'ingreso', monto: '', concepto: '', recurrente: false, fecha: new Date().toISOString().split('T')[0] };
const defaultEquipoState = { nombre: '', cargo: '', email: '', habilidades: '' };

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resumen'); 
  
  // Data States
  const [consultas, setConsultas] = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [productos, setProductos] = useState([]);
  const [finanzas, setFinanzas] = useState([]);
  const [equipo, setEquipo] = useState([]);

  // Modals
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState(defaultProjectState);
  
  const [isProductoModalOpen, setIsProductoModalOpen] = useState(false);
  const [currentProducto, setCurrentProducto] = useState(defaultProductoState);
  
  const [isFinanzaModalOpen, setIsFinanzaModalOpen] = useState(false);
  const [currentFinanza, setCurrentFinanza] = useState(defaultFinanzaState);

  const [isEquipoModalOpen, setIsEquipoModalOpen] = useState(false);
  const [currentEquipo, setCurrentEquipo] = useState(defaultEquipoState);

  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const ADMIN_EMAIL = "agenciamkimpulsa@gmail.com";
  const navigate = useNavigate();

  // --- Auth & Data Fetching ---
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && currentUser.email === ADMIN_EMAIL) {
        setUser(currentUser);
      } else {
        navigate(currentUser ? '/dashboard' : '/'); 
      }
      setLoading(false);
    });
    return () => unsubscribeAuth();
  }, [navigate]);

  useEffect(() => {
    if (user && user.email === ADMIN_EMAIL) {
      const unsubConsultas = onSnapshot(query(collection(db, 'consultas'), orderBy('fecha', 'desc')), (snap) => setConsultas(snap.docs.map(d => ({id: d.id, ...d.data()}))));
      const unsubProyectos = onSnapshot(query(collection(db, 'proyectos'), orderBy('fechaCreacion', 'desc')), (snap) => setProyectos(snap.docs.map(d => ({id: d.id, ...d.data()}))));
      const unsubUsuarios = onSnapshot(query(collection(db, 'usuarios'), orderBy('ultimoAcceso', 'desc')), (snap) => setUsuarios(snap.docs.map(d => ({id: d.id, ...d.data()}))));
      const unsubProductos = onSnapshot(collection(db, 'productos'), (snap) => setProductos(snap.docs.map(d => ({id: d.id, ...d.data()}))));
      const unsubFinanzas = onSnapshot(collection(db, 'finanzas'), (snap) => setFinanzas(snap.docs.map(d => ({id: d.id, ...d.data()}))));
      const unsubEquipo = onSnapshot(collection(db, 'equipo'), (snap) => setEquipo(snap.docs.map(d => ({id: d.id, ...d.data()}))));

      return () => {
        unsubConsultas(); unsubProyectos(); unsubUsuarios(); unsubProductos(); unsubFinanzas(); unsubEquipo();
      };
    }
  }, [user]);

  // --- Calculations ---
  // Clientes
  const clientesData = usuarios.map(u => {
    const userProjects = proyectos.filter(p => p.clienteEmail === u.email);
    if (userProjects.length === 0) return { ...u, categoria: 'Registrado', proyectosCount: 0 };
    const hasActive = userProjects.some(p => p.estado !== 'Completado');
    return { ...u, categoria: hasActive ? 'Activo' : 'Inactivo', proyectosCount: userProjects.length };
  });

  const activos = clientesData.filter(c => c.categoria === 'Activo');
  const inactivos = clientesData.filter(c => c.categoria === 'Inactivo');
  const registrados = clientesData.filter(c => c.categoria === 'Registrado');

  // Finanzas
  const totalIngresos = finanzas.filter(f => f.tipo === 'ingreso').reduce((acc, curr) => acc + Number(curr.monto), 0);
  const totalEgresos = finanzas.filter(f => f.tipo === 'egreso').reduce((acc, curr) => acc + Number(curr.monto), 0);
  const balance = totalIngresos - totalEgresos;
  const mrr = finanzas.filter(f => f.tipo === 'ingreso' && f.recurrente).reduce((acc, curr) => acc + Number(curr.monto), 0);

  // Paises
  const paisesCount = proyectos.reduce((acc, proj) => {
    if (proj.pais) {
      const p = proj.pais.trim().toUpperCase();
      acc[p] = (acc[p] || 0) + 1;
    }
    return acc;
  }, {});

  // --- Handlers ---
  const handleLogout = async () => { await signOut(auth); navigate('/'); };

  const handleSaveDoc = async (e, collectionName, currentData, setModalState) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let dataToSave = { ...currentData };
      if (collectionName === 'proyectos') {
        dataToSave.progreso = Number(dataToSave.progreso);
        dataToSave.precio = Number(dataToSave.precio) || 0;
        dataToSave.ultimaActualizacion = serverTimestamp();
      }
      if (collectionName === 'finanzas') {
        dataToSave.monto = Number(dataToSave.monto) || 0;
      }
      if (collectionName === 'productos') {
        dataToSave.precio = Number(dataToSave.precio) || 0;
      }

      if (isEditing && dataToSave.id) {
        const docRef = doc(db, collectionName, dataToSave.id);
        await updateDoc(docRef, dataToSave);
      } else {
        if (collectionName === 'proyectos') dataToSave.fechaCreacion = serverTimestamp();
        await addDoc(collection(db, collectionName), dataToSave);
      }
      setModalState(false);
    } catch (error) {
      console.error(`Error guardando en ${collectionName}:`, error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDoc = async (collectionName, id) => {
    if(window.confirm('¿Estás seguro de eliminar este registro? Esta acción no se puede deshacer.')) {
      await deleteDoc(doc(db, collectionName, id));
    }
  };

  const openModal = (type, data = null) => {
    setIsEditing(!!data);
    switch(type) {
      case 'proyecto': setCurrentProject(data ? {...defaultProjectState, ...data} : defaultProjectState); setIsProjectModalOpen(true); break;
      case 'producto': setCurrentProducto(data ? {...defaultProductoState, ...data} : defaultProductoState); setIsProductoModalOpen(true); break;
      case 'finanza': setCurrentFinanza(data ? {...defaultFinanzaState, ...data} : defaultFinanzaState); setIsFinanzaModalOpen(true); break;
      case 'equipo': setCurrentEquipo(data ? {...defaultEquipoState, ...data} : defaultEquipoState); setIsEquipoModalOpen(true); break;
      default: break;
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-brand-bg"><div className="w-12 h-12 rounded-full border-4 border-brand-violet/20 border-t-brand-violet animate-spin"></div></div>;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col md:flex-row cyber-grid">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 glass-card md:min-h-screen border-r border-white/5 flex flex-col z-20">
        <div className="p-6 border-b border-white/5 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-orange-500 flex items-center justify-center font-display font-bold text-lg text-white shadow-lg shadow-rose-500/20">A</div>
          <span className="font-display font-bold text-lg text-white tracking-tight">Admin MK</span>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {[
              { id: 'resumen', icon: LayoutDashboard, label: 'Panel de Control', color: 'white' },
              { id: 'proyectos', icon: FolderKanban, label: 'Proyectos', count: proyectos.length, color: 'brand-violet' },
              { id: 'clientes', icon: Users, label: 'Clientes', count: usuarios.length, color: 'orange-400' },
              { id: 'productos', icon: Package, label: 'Productos', count: productos.length, color: 'cyan-400' },
              { id: 'finanzas', icon: DollarSign, label: 'Finanzas', color: 'emerald-400' },
              { id: 'equipo', icon: Briefcase, label: 'Equipo', count: equipo.length, color: 'rose-400' },
              { id: 'consultas', icon: Mail, label: 'Consultas', count: consultas.length, color: 'brand-electric' },
            ].map(item => (
              <li key={item.id}>
                <button 
                  onClick={() => setActiveTab(item.id)} 
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all ${
                    activeTab === item.id 
                      ? `bg-${item.color}/10 text-${item.color} border border-${item.color}/20` 
                      : 'text-brand-text-muted hover:text-white hover:bg-white/5'
                  }`}
                >
                  <item.icon size={18} />
                  <span>{item.label} {item.count !== undefined && `(${item.count})`}</span>
                </button>
              </li>
            ))}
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
        
        {/* PANEL DE CONTROL */}
        {activeTab === 'resumen' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display font-bold text-3xl text-white mb-2">Panel de Control Gerencial</h1>
            <p className="text-brand-text-muted mb-8">Vista general de la empresa y rendimiento en tiempo real.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="glass-card p-6 rounded-2xl border border-white/5 border-t-emerald-500/30">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-brand-text-muted text-sm font-bold uppercase tracking-wider">Ingresos Totales</p>
                  <TrendingUp size={18} className="text-emerald-400"/>
                </div>
                <h3 className="text-3xl font-bold text-white">${totalIngresos.toLocaleString()}</h3>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-white/5 border-t-red-500/30">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-brand-text-muted text-sm font-bold uppercase tracking-wider">Egresos Totales</p>
                  <TrendingDown size={18} className="text-red-400"/>
                </div>
                <h3 className="text-3xl font-bold text-white">${totalEgresos.toLocaleString()}</h3>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-white/5 border-t-brand-violet/30 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><DollarSign size={64}/></div>
                <p className="text-brand-text-muted text-sm font-bold uppercase tracking-wider mb-2">MRR (Asegurado Mensual)</p>
                <h3 className="text-3xl font-bold text-brand-violet">${mrr.toLocaleString()}</h3>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-white/5 border-t-blue-500/30">
                <p className="text-brand-text-muted text-sm font-bold uppercase tracking-wider mb-2">Balance Neto</p>
                <h3 className={`text-3xl font-bold ${balance >= 0 ? 'text-blue-400' : 'text-red-400'}`}>${balance.toLocaleString()}</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="glass-card p-6 rounded-2xl border border-white/5 lg:col-span-2">
                <h3 className="font-display font-bold text-xl text-white mb-6 flex items-center"><Users className="mr-2 text-orange-400" size={20}/> Resumen de Clientes</h3>
                <div className="flex space-x-8">
                  <div>
                    <p className="text-4xl font-bold text-white">{activos.length}</p>
                    <p className="text-sm text-emerald-400 font-semibold">Activos Actualmente</p>
                  </div>
                  <div>
                    <p className="text-4xl font-bold text-gray-300">{inactivos.length}</p>
                    <p className="text-sm text-brand-text-muted">Históricos / Inactivos</p>
                  </div>
                  <div>
                    <p className="text-4xl font-bold text-gray-500">{registrados.length}</p>
                    <p className="text-sm text-brand-text-muted">Solo Registrados</p>
                  </div>
                </div>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-white/5">
                <h3 className="font-display font-bold text-xl text-white mb-4 flex items-center"><MapPin className="mr-2 text-rose-400" size={20}/> Alcance Global</h3>
                <div className="space-y-3">
                  {Object.keys(paisesCount).length === 0 ? <p className="text-brand-text-muted text-sm">No hay datos de países aún.</p> :
                    Object.entries(paisesCount).sort((a,b)=>b[1]-a[1]).map(([pais, count]) => (
                      <div key={pais} className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-lg">
                        <span className="text-sm font-semibold text-white">{pais}</span>
                        <span className="text-xs bg-brand-violet/20 text-brand-violet px-2 py-1 rounded-full font-bold">{count} proy.</span>
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* PROYECTOS */}
        {activeTab === 'proyectos' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="font-display font-bold text-3xl text-white">Gestión de Proyectos</h1>
              <button onClick={() => openModal('proyecto')} className="flex items-center space-x-2 px-4 py-2.5 bg-brand-violet text-white font-bold rounded-xl hover:bg-brand-violet/80 transition-colors shadow-lg shadow-brand-violet/20">
                <Plus size={18} /><span>Nuevo Proyecto</span>
              </button>
            </div>
            
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-white/5 text-xs uppercase tracking-wider text-brand-text-muted"><th className="p-4">Proyecto</th><th className="p-4">Cliente</th><th className="p-4">Estado</th><th className="p-4">Progreso</th><th className="p-4 text-right">Acciones</th></tr></thead>
                <tbody className="divide-y divide-white/5">
                  {proyectos.map(project => (
                    <tr key={project.id} className="hover:bg-white/5">
                      <td className="p-4"><p className="text-white font-bold text-sm">{project.nombre}</p><p className="text-xs text-brand-electric">{project.tipoProyecto}</p></td>
                      <td className="p-4"><p className="text-gray-300 font-semibold text-sm">{project.clienteNombre}</p><p className="text-brand-text-muted text-xs">{project.clienteEmail}</p></td>
                      <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-bold ${project.estado === 'Completado' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-brand-violet/20 text-brand-violet'}`}>{project.estado}</span></td>
                      <td className="p-4"><div className="w-24 h-1.5 bg-black/50 rounded-full"><div className="h-full bg-brand-electric rounded-full" style={{ width: `${project.progreso}%` }}></div></div></td>
                      <td className="p-4 text-right flex justify-end space-x-2">
                        <button onClick={() => openModal('proyecto', project)} className="text-brand-text-muted hover:text-white p-2 bg-white/5 rounded-lg"><Edit size={16} /></button>
                        <button onClick={() => handleDeleteDoc('proyectos', project.id)} className="text-red-400 hover:text-white p-2 bg-white/5 hover:bg-red-500/20 rounded-lg"><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* CLIENTES */}
        {activeTab === 'clientes' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display font-bold text-3xl text-white mb-8">Directorio de Clientes</h1>
            
            <div className="space-y-8">
              {/* Activos */}
              <div>
                <h2 className="text-xl font-bold text-emerald-400 mb-4 flex items-center"><CheckCircle className="mr-2" size={20}/> Clientes MK Activos</h2>
                <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
                  <table className="w-full text-left">
                    <thead><tr className="bg-white/5 text-xs uppercase text-brand-text-muted"><th className="p-4">Perfil</th><th className="p-4">Nombre</th><th className="p-4">Correo</th><th className="p-4">Proyectos Activos</th></tr></thead>
                    <tbody className="divide-y divide-white/5">
                      {activos.map(u => (
                        <tr key={u.id} className="hover:bg-white/5"><td className="p-4"><img src={u.foto || `https://ui-avatars.com/api/?name=${u.nombre}`} className="w-10 h-10 rounded-full"/></td><td className="p-4 font-bold text-white">{u.nombre}</td><td className="p-4 text-brand-text-muted">{u.email}</td><td className="p-4 font-bold text-brand-violet">{u.proyectosCount}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Inactivos */}
              <div>
                <h2 className="text-xl font-bold text-gray-400 mb-4 flex items-center"><Users className="mr-2" size={20}/> Clientes Históricos (Inactivos)</h2>
                <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
                  <table className="w-full text-left">
                    <tbody className="divide-y divide-white/5">
                      {inactivos.map(u => (
                        <tr key={u.id} className="hover:bg-white/5"><td className="p-4 w-16"><img src={u.foto || `https://ui-avatars.com/api/?name=${u.nombre}`} className="w-8 h-8 rounded-full opacity-70"/></td><td className="p-4 font-bold text-gray-300">{u.nombre}</td><td className="p-4 text-gray-500">{u.email}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Registrados */}
              <div>
                <h2 className="text-xl font-bold text-gray-600 mb-4 flex items-center"><Users className="mr-2" size={20}/> Usuarios Solo Registrados</h2>
                <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
                  <table className="w-full text-left">
                    <tbody className="divide-y divide-white/5">
                      {registrados.map(u => (
                        <tr key={u.id} className="hover:bg-white/5"><td className="p-4 w-16"><img src={u.foto || `https://ui-avatars.com/api/?name=${u.nombre}`} className="w-8 h-8 rounded-full opacity-50"/></td><td className="p-4 font-bold text-gray-500">{u.nombre}</td><td className="p-4 text-gray-600">{u.email}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* PRODUCTOS */}
        {activeTab === 'productos' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="font-display font-bold text-3xl text-white">Productos y Servicios</h1>
              <button onClick={() => openModal('producto')} className="flex items-center space-x-2 px-4 py-2.5 bg-cyan-500 text-white font-bold rounded-xl hover:bg-cyan-600 transition-colors shadow-lg shadow-cyan-500/20">
                <Plus size={18} /><span>Nuevo Producto</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {productos.map(prod => (
                <div key={prod.id} className="glass-card p-6 rounded-2xl border border-cyan-500/20">
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-2 py-1 text-xs font-bold rounded-md ${prod.tipoPago === 'Mensual' ? 'bg-brand-violet/20 text-brand-violet' : 'bg-emerald-500/20 text-emerald-400'}`}>{prod.tipoPago}</span>
                    <div className="flex space-x-2">
                      <button onClick={()=>openModal('producto', prod)} className="text-gray-400 hover:text-white"><Edit size={16}/></button>
                      <button onClick={()=>handleDeleteDoc('productos', prod.id)} className="text-red-400 hover:text-white"><Trash2 size={16}/></button>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{prod.nombre}</h3>
                  <p className="text-3xl font-bold text-cyan-400 mb-4">${prod.precio} <span className="text-sm text-gray-500 font-normal">USD</span></p>
                  <p className="text-sm text-gray-400 line-clamp-3">{prod.detalles}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* FINANZAS */}
        {activeTab === 'finanzas' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="font-display font-bold text-3xl text-white">Gestión de Finanzas</h1>
              <button onClick={() => openModal('finanza')} className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20">
                <Plus size={18} /><span>Nuevo Registro</span>
              </button>
            </div>
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-white/5 text-xs uppercase tracking-wider text-brand-text-muted"><th className="p-4">Fecha</th><th className="p-4">Tipo</th><th className="p-4">Concepto</th><th className="p-4">Monto</th><th className="p-4 text-right">Acciones</th></tr></thead>
                <tbody className="divide-y divide-white/5">
                  {finanzas.sort((a,b)=>new Date(b.fecha)-new Date(a.fecha)).map(fin => (
                    <tr key={fin.id} className="hover:bg-white/5">
                      <td className="p-4 text-sm text-gray-400">{fin.fecha}</td>
                      <td className="p-4"><span className={`px-2 py-1 text-xs font-bold rounded-full ${fin.tipo==='ingreso'?'bg-emerald-500/20 text-emerald-400':'bg-red-500/20 text-red-400'}`}>{fin.tipo.toUpperCase()} {fin.recurrente && '(MRR)'}</span></td>
                      <td className="p-4 text-white font-semibold">{fin.concepto}</td>
                      <td className={`p-4 font-bold ${fin.tipo==='ingreso'?'text-emerald-400':'text-red-400'}`}>${fin.monto}</td>
                      <td className="p-4 text-right flex justify-end space-x-2">
                        <button onClick={() => openModal('finanza', fin)} className="text-gray-400 hover:text-white"><Edit size={16}/></button>
                        <button onClick={() => handleDeleteDoc('finanzas', fin.id)} className="text-red-400 hover:text-white"><Trash2 size={16}/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* EQUIPO */}
        {activeTab === 'equipo' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="font-display font-bold text-3xl text-white">Equipo de Trabajo</h1>
              <button onClick={() => openModal('equipo')} className="flex items-center space-x-2 px-4 py-2.5 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20">
                <Plus size={18} /><span>Añadir Miembro</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {equipo.map(miembro => (
                <div key={miembro.id} className="glass-card p-6 rounded-2xl border border-rose-500/20 text-center relative">
                  <div className="absolute top-4 right-4 flex space-x-2">
                    <button onClick={()=>openModal('equipo', miembro)} className="text-gray-400 hover:text-white"><Edit size={14}/></button>
                    <button onClick={()=>handleDeleteDoc('equipo', miembro.id)} className="text-red-400 hover:text-white"><Trash2 size={14}/></button>
                  </div>
                  <img src={`https://ui-avatars.com/api/?name=${miembro.nombre}&background=f43f5e&color=fff`} className="w-20 h-20 rounded-full mx-auto mb-4"/>
                  <h3 className="font-bold text-white text-lg">{miembro.nombre}</h3>
                  <p className="text-rose-400 font-semibold text-sm mb-2">{miembro.cargo}</p>
                  <p className="text-xs text-gray-400 mb-4">{miembro.email}</p>
                  <div className="text-xs bg-white/5 p-2 rounded-lg text-gray-300">{miembro.habilidades}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* CONSULTAS */}
        {activeTab === 'consultas' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display font-bold text-3xl text-white mb-8">Consultas Recibidas</h1>
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
              <table className="w-full text-left">
                <thead><tr className="bg-white/5 text-xs uppercase text-brand-text-muted"><th className="p-4">Fecha</th><th className="p-4">Nombre</th><th className="p-4">Contacto</th><th className="p-4">Proyecto</th><th className="p-4">Mensaje</th></tr></thead>
                <tbody className="divide-y divide-white/5">
                  {consultas.map(c => (
                    <tr key={c.id} className="hover:bg-white/5 text-sm text-gray-300">
                      <td className="p-4">{c.fecha ? new Date(c.fecha.toDate()).toLocaleDateString() : ''}</td><td className="p-4 text-white font-bold">{c.nombre}</td><td className="p-4">{c.email}<br/><span className="text-emerald-400">{c.whatsapp}</span></td><td className="p-4 text-brand-electric">{c.tipoProyecto}</td><td className="p-4 max-w-xs truncate" title={c.mensaje}>{c.mensaje}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

      </main>

      {/* --- MODALS --- */}
      <AnimatePresence>
        
        {/* Proyecto Modal */}
        {isProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0f111a] border border-white/10 p-6 md:p-8 rounded-3xl w-full max-w-4xl shadow-2xl relative my-8">
              <button onClick={() => setIsProjectModalOpen(false)} className="absolute top-6 right-6 text-gray-400 hover:text-white bg-white/5 p-2 rounded-full"><X size={20} /></button>
              <h2 className="font-display font-bold text-2xl text-white mb-6">{isEditing ? 'Editar Proyecto' : 'Crear Proyecto'}</h2>
              <form onSubmit={(e) => handleSaveDoc(e, 'proyectos', currentProject, setIsProjectModalOpen)} className="space-y-6">
                <datalist id="userEmails">{usuarios.map(u => <option key={u.id} value={u.email}>{u.nombre}</option>)}</datalist>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nombre</label><input required value={currentProject.nombre} onChange={e=>setCurrentProject({...currentProject, nombre: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-brand-violet/50" /></div>
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Tipo</label><select value={currentProject.tipoProyecto} onChange={e=>setCurrentProject({...currentProject, tipoProyecto: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white">
                      <option>Desarrollo Web</option><option>Tienda Online</option><option>Marketing Digital</option><option>Otro</option>
                    </select></div>
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Estado</label><select value={currentProject.estado} onChange={e=>setCurrentProject({...currentProject, estado: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white">
                      <option>En Análisis</option><option>En Desarrollo</option><option>Testing</option><option>Completado</option>
                    </select></div>
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Progreso ({currentProject.progreso}%)</label><input type="range" min="0" max="100" value={currentProject.progreso} onChange={e=>setCurrentProject({...currentProject, progreso: e.target.value})} className="w-full accent-brand-violet" /></div>
                  </div>
                  <div className="space-y-4">
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Correo Cliente</label><input type="email" required list="userEmails" value={currentProject.clienteEmail} onChange={e=>setCurrentProject({...currentProject, clienteEmail: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nombre Cliente</label><input required value={currentProject.clienteNombre} onChange={e=>setCurrentProject({...currentProject, clienteNombre: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Celular</label><input value={currentProject.celular} onChange={e=>setCurrentProject({...currentProject, celular: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                      <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">País</label><input value={currentProject.pais} onChange={e=>setCurrentProject({...currentProject, pais: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Producto</label><input value={currentProject.producto} onChange={e=>setCurrentProject({...currentProject, producto: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                      <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Precio</label><input type="number" value={currentProject.precio} onChange={e=>setCurrentProject({...currentProject, precio: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                    </div>
                  </div>
                </div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Imagen (URL)</label><input type="url" value={currentProject.imagen} onChange={e=>setCurrentProject({...currentProject, imagen: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Detalles</label><textarea rows="2" value={currentProject.detalles} onChange={e=>setCurrentProject({...currentProject, detalles: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white resize-none" /></div>
                <div className="flex justify-end"><button type="submit" disabled={isSubmitting} className="px-6 py-3 rounded-xl bg-brand-violet font-bold text-white">Guardar</button></div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Producto Modal */}
        {isProductoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0f111a] border border-cyan-500/30 p-8 rounded-3xl w-full max-w-md relative">
              <button onClick={() => setIsProductoModalOpen(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
              <h2 className="font-display font-bold text-2xl text-white mb-6">Producto / Servicio</h2>
              <form onSubmit={(e) => handleSaveDoc(e, 'productos', currentProducto, setIsProductoModalOpen)} className="space-y-4">
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nombre</label><input required value={currentProducto.nombre} onChange={e=>setCurrentProducto({...currentProducto, nombre: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Precio (USD)</label><input type="number" required value={currentProducto.precio} onChange={e=>setCurrentProducto({...currentProducto, precio: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Tipo de Pago</label><select value={currentProducto.tipoPago} onChange={e=>setCurrentProducto({...currentProducto, tipoPago: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white"><option>Único</option><option>Mensual</option></select></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Detalles</label><textarea rows="3" value={currentProducto.detalles} onChange={e=>setCurrentProducto({...currentProducto, detalles: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 rounded-xl bg-cyan-500 font-bold text-white">Guardar</button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Finanza Modal */}
        {isFinanzaModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0f111a] border border-emerald-500/30 p-8 rounded-3xl w-full max-w-md relative">
              <button onClick={() => setIsFinanzaModalOpen(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
              <h2 className="font-display font-bold text-2xl text-white mb-6">Registro Financiero</h2>
              <form onSubmit={(e) => handleSaveDoc(e, 'finanzas', currentFinanza, setIsFinanzaModalOpen)} className="space-y-4">
                <div className="flex space-x-4 mb-4">
                  <label className="flex items-center space-x-2 text-white"><input type="radio" name="tipo" checked={currentFinanza.tipo==='ingreso'} onChange={()=>setCurrentFinanza({...currentFinanza, tipo: 'ingreso'})} className="accent-emerald-500" /><span>Ingreso</span></label>
                  <label className="flex items-center space-x-2 text-white"><input type="radio" name="tipo" checked={currentFinanza.tipo==='egreso'} onChange={()=>setCurrentFinanza({...currentFinanza, tipo: 'egreso'})} className="accent-red-500" /><span>Egreso</span></label>
                </div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Concepto</label><input required value={currentFinanza.concepto} onChange={e=>setCurrentFinanza({...currentFinanza, concepto: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" placeholder="Ej: Pago Hosting" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Monto (USD)</label><input type="number" required value={currentFinanza.monto} onChange={e=>setCurrentFinanza({...currentFinanza, monto: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Fecha</label><input type="date" required value={currentFinanza.fecha} onChange={e=>setCurrentFinanza({...currentFinanza, fecha: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white [color-scheme:dark]" /></div>
                {currentFinanza.tipo === 'ingreso' && (
                  <label className="flex items-center space-x-2 text-white mt-2 p-3 bg-white/5 rounded-xl border border-white/10">
                    <input type="checkbox" checked={currentFinanza.recurrente} onChange={e=>setCurrentFinanza({...currentFinanza, recurrente: e.target.checked})} className="accent-brand-violet w-4 h-4" />
                    <span className="text-sm font-semibold">Es un ingreso recurrente (MRR)</span>
                  </label>
                )}
                <button type="submit" disabled={isSubmitting} className={`w-full py-3 rounded-xl font-bold text-white mt-4 ${currentFinanza.tipo==='ingreso'?'bg-emerald-500':'bg-red-500'}`}>Guardar</button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Equipo Modal */}
        {isEquipoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0f111a] border border-rose-500/30 p-8 rounded-3xl w-full max-w-md relative">
              <button onClick={() => setIsEquipoModalOpen(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
              <h2 className="font-display font-bold text-2xl text-white mb-6">Miembro del Equipo</h2>
              <form onSubmit={(e) => handleSaveDoc(e, 'equipo', currentEquipo, setIsEquipoModalOpen)} className="space-y-4">
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nombre</label><input required value={currentEquipo.nombre} onChange={e=>setCurrentEquipo({...currentEquipo, nombre: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Cargo</label><input required value={currentEquipo.cargo} onChange={e=>setCurrentEquipo({...currentEquipo, cargo: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" placeholder="Ej: Desarrollador Frontend" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Email</label><input type="email" required value={currentEquipo.email} onChange={e=>setCurrentEquipo({...currentEquipo, email: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Habilidades</label><input value={currentEquipo.habilidades} onChange={e=>setCurrentEquipo({...currentEquipo, habilidades: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white" placeholder="Ej: React, Node, Diseño UI" /></div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 rounded-xl bg-rose-500 font-bold text-white">Guardar</button>
              </form>
            </motion.div>
          </div>
        )}

      </AnimatePresence>
    </div>
  );
}
