import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { auth, signOut, db } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useTheme } from '../context/ThemeContext';
import { 
  LayoutDashboard, Users, FolderKanban, DollarSign, 
  LogOut, Plus, Mail, X, Save, Edit, Package, Briefcase, 
  TrendingUp, TrendingDown, MapPin, Trash2, CheckCircle, Activity, Sun, Moon
} from 'lucide-react';

// --- Default States ---
const defaultProjectState = { nombre: '', clienteNombre: '', clienteEmail: '', tipoProyecto: 'Desarrollo Web', producto: '', precio: '', detalles: '', estado: 'En Análisis', progreso: 0, imagen: '', pais: '', celular: '' };
const defaultProductoState = { nombre: '', categoria: '', precioCosto: '', precio: '', ganancia: '', tipoPago: 'Único', detalles: '' };
const defaultFinanzaState = { tipo: 'ingreso', monto: '', concepto: '', recurrente: false, fecha: new Date().toISOString().split('T')[0] };
const defaultEquipoState = { nombre: '', cargo: '', email: '', habilidades: '' };
const defaultUsuarioState = { nombre: '', email: '', telefono: '', notas: '' };

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme, toggleTheme } = useTheme();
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

  const [isUsuarioModalOpen, setIsUsuarioModalOpen] = useState(false);
  const [currentUsuario, setCurrentUsuario] = useState(defaultUsuarioState);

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

  // Data Aggregations for Charts
  const last6Months = Array.from({length: 6}, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return { month: d.toLocaleString('es-ES', {month: 'short'}), year: d.getFullYear(), monthNum: d.getMonth() };
  }).reverse();

  const financeData = last6Months.map(m => {
    const monthFinances = finanzas.filter(f => {
      if (!f.fecha) return false;
      const fDate = new Date(f.fecha);
      return fDate.getMonth() === m.monthNum && fDate.getFullYear() === m.year;
    });
    return {
      name: m.month,
      Ingresos: monthFinances.filter(f => f.tipo === 'ingreso').reduce((acc, curr) => acc + Number(curr.monto), 0),
      Egresos: monthFinances.filter(f => f.tipo === 'egreso').reduce((acc, curr) => acc + Number(curr.monto), 0)
    };
  });

  const projectStats = { 'En Análisis': 0, 'En Desarrollo': 0, 'Testing': 0, 'Completado': 0 };
  proyectos.forEach(p => { if(projectStats[p.estado] !== undefined) projectStats[p.estado]++; });
  const projectStateData = Object.keys(projectStats).map(key => ({ name: key, value: projectStats[key] }));
  const COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981']; 

  const serviceStats = {};
  proyectos.forEach(p => { const t = p.tipoProyecto || 'Otro'; serviceStats[t] = (serviceStats[t] || 0) + 1; });
  const serviceData = Object.keys(serviceStats).map(key => ({ name: key, cantidad: serviceStats[key] })).sort((a,b)=>b.cantidad - a.cantidad);

  const recentActivity = [
    ...finanzas.map(f => ({ id: `fin-${f.id}`, type: f.tipo === 'ingreso' ? 'Ingreso' : 'Egreso', title: f.concepto, desc: `$${f.monto}`, date: new Date(f.fecha), icon: DollarSign, color: f.tipo === 'ingreso' ? 'text-emerald-400' : 'text-red-400', bg: f.tipo === 'ingreso' ? 'bg-emerald-500/20' : 'bg-red-500/20' })),
    ...proyectos.map(p => ({ id: `pro-${p.id}`, type: 'Proyecto', title: p.nombre, desc: p.clienteNombre, date: p.fechaCreacion ? p.fechaCreacion.toDate() : new Date(), icon: FolderKanban, color: 'text-brand-violet', bg: 'bg-brand-violet/20' })),
    ...consultas.map(c => ({ id: `con-${c.id}`, type: 'Consulta', title: c.nombre, desc: c.tipoProyecto, date: c.fecha ? c.fecha.toDate() : new Date(), icon: Mail, color: 'text-brand-electric', bg: 'bg-brand-electric/20' }))
  ].sort((a, b) => b.date - a.date).slice(0, 6);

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
        dataToSave.precioCosto = Number(dataToSave.precioCosto) || 0;
        dataToSave.precio = Number(dataToSave.precio) || 0;
        dataToSave.ganancia = parseFloat((dataToSave.precio - dataToSave.precioCosto).toFixed(2));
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
      case 'usuario': setCurrentUsuario(data ? {...defaultUsuarioState, ...data} : defaultUsuarioState); setIsUsuarioModalOpen(true); break;
      default: break;
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-brand-bg"><div className="w-12 h-12 rounded-full border-4 border-brand-violet/20 border-t-brand-violet animate-spin"></div></div>;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col md:flex-row cyber-grid">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 glass-card md:min-h-screen border-r border-brand-text/5 flex flex-col z-20">
        <div className="p-6 border-b border-brand-text/5 flex items-center space-x-3">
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
                      : 'text-brand-text-muted hover:text-brand-text hover:bg-brand-text/5'
                  }`}
                >
                  <item.icon size={18} />
                  <span>{item.label} {item.count !== undefined && `(${item.count})`}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-6 border-t border-brand-text/5 space-y-3">
          <button onClick={toggleTheme} className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 text-sm font-semibold text-brand-text border border-brand-text/10 rounded-xl hover:bg-brand-text/5 transition-colors">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            <span>Modo {theme === 'dark' ? 'Día' : 'Noche'}</span>
          </button>
          <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 text-sm font-semibold text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/10 transition-colors">
            <LogOut size={16} /><span>Salir del Panel</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 z-10 overflow-y-auto">
        
        {/* PANEL DE CONTROL */}
        {activeTab === 'resumen' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <h1 className="font-display font-bold text-3xl text-brand-text mb-2">Panel de Control Gerencial</h1>
            <p className="text-brand-text-muted mb-8">Vista general de la empresa y rendimiento en tiempo real.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="glass-card p-6 rounded-2xl border border-brand-text/5 border-t-emerald-500/30">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-brand-text-muted text-sm font-bold uppercase tracking-wider">Ingresos Totales</p>
                  <TrendingUp size={18} className="text-emerald-400"/>
                </div>
                <h3 className="text-3xl font-bold text-brand-text">${totalIngresos.toLocaleString()}</h3>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-brand-text/5 border-t-red-500/30">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-brand-text-muted text-sm font-bold uppercase tracking-wider">Egresos Totales</p>
                  <TrendingDown size={18} className="text-red-400"/>
                </div>
                <h3 className="text-3xl font-bold text-brand-text">${totalEgresos.toLocaleString()}</h3>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-brand-text/5 border-t-brand-violet/30 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><DollarSign size={64}/></div>
                <p className="text-brand-text-muted text-sm font-bold uppercase tracking-wider mb-2">MRR (Asegurado)</p>
                <h3 className="text-3xl font-bold text-brand-violet">${mrr.toLocaleString()}</h3>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-brand-text/5 border-t-blue-500/30">
                <p className="text-brand-text-muted text-sm font-bold uppercase tracking-wider mb-2">Balance Neto</p>
                <h3 className={`text-3xl font-bold ${balance >= 0 ? 'text-blue-400' : 'text-red-400'}`}>${balance.toLocaleString()}</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
               <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-brand-text/5">
                 <h3 className="font-display font-bold text-xl text-brand-text mb-6">Ingresos vs Egresos (Últimos 6 meses)</h3>
                 <div className="h-72">
                   <ResponsiveContainer width="100%" height="100%">
                     <AreaChart data={financeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                       <defs>
                         <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                           <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                         </linearGradient>
                         <linearGradient id="colorEgresos" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                           <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                         </linearGradient>
                       </defs>
                       <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                       <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                       <RechartsTooltip contentStyle={{ backgroundColor: '#0f111a', borderColor: '#374151', borderRadius: '0.5rem', color: '#fff' }} itemStyle={{ color: '#fff' }} />
                       <Area type="monotone" dataKey="Ingresos" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorIngresos)" />
                       <Area type="monotone" dataKey="Egresos" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorEgresos)" />
                     </AreaChart>
                   </ResponsiveContainer>
                 </div>
               </div>
               
               <div className="glass-card p-6 rounded-2xl border border-brand-text/5">
                 <h3 className="font-display font-bold text-xl text-brand-text mb-6">Estado de Proyectos</h3>
                 <div className="h-56 flex items-center justify-center relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={projectStateData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                          {projectStateData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <RechartsTooltip contentStyle={{ backgroundColor: '#0f111a', borderColor: '#374151', borderRadius: '0.5rem', color: '#fff' }} itemStyle={{ color: '#fff' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-3xl font-bold text-brand-text">{proyectos.length}</span>
                      <span className="text-xs text-brand-text-muted">Totales</span>
                    </div>
                 </div>
                 <div className="mt-4 grid grid-cols-2 gap-2">
                   {projectStateData.map((entry, index) => (
                     <div key={entry.name} className="flex items-center text-xs">
                       <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                       <span className="text-brand-text truncate">{entry.name}</span>
                     </div>
                   ))}
                 </div>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
               <div className="glass-card p-6 rounded-2xl border border-brand-text/5">
                 <h3 className="font-display font-bold text-xl text-brand-text mb-6">Demanda de Servicios</h3>
                 <div className="h-64">
                   <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={serviceData} layout="vertical" margin={{ top: 0, right: 0, left: 30, bottom: 0 }}>
                       <XAxis type="number" hide />
                       <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} width={90} />
                       <RechartsTooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#0f111a', borderColor: '#374151', borderRadius: '0.5rem', color: '#fff' }} />
                       <Bar dataKey="cantidad" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={24}>
                         {serviceData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                       </Bar>
                     </BarChart>
                   </ResponsiveContainer>
                 </div>
               </div>

               <div className="glass-card p-6 rounded-2xl border border-brand-text/5 lg:col-span-2">
                 <h3 className="font-display font-bold text-xl text-brand-text mb-6 flex items-center"><Activity size={20} className="mr-2 text-rose-400" /> Actividad Reciente</h3>
                 <div className="space-y-4">
                   {recentActivity.length === 0 ? <p className="text-brand-text-muted text-sm">No hay actividad reciente.</p> : recentActivity.map(act => (
                     <div key={act.id} className="flex items-center space-x-4 bg-brand-text/5 p-4 rounded-xl border border-brand-text/5">
                       <div className={`p-3 rounded-xl ${act.bg} ${act.color}`}><act.icon size={20} /></div>
                       <div className="flex-1">
                         <div className="flex justify-between items-start">
                           <p className="font-bold text-brand-text">{act.title}</p>
                           <p className="text-xs text-brand-text-muted bg-brand-text/5 px-2 py-1 rounded-md">{act.type}</p>
                         </div>
                         <p className="text-sm text-brand-text-muted mt-0.5">{act.desc}</p>
                       </div>
                       <div className="text-right whitespace-nowrap hidden sm:block">
                         <p className="text-xs text-brand-text-muted">{act.date.toLocaleDateString()}</p>
                         <p className="text-xs font-semibold text-brand-text">{act.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="glass-card p-6 rounded-2xl border border-brand-text/5 lg:col-span-2">
                <h3 className="font-display font-bold text-xl text-brand-text mb-6 flex items-center"><Users className="mr-2 text-orange-400" size={20}/> Resumen de Clientes</h3>
                <div className="flex space-x-8">
                  <div>
                    <p className="text-4xl font-bold text-brand-text">{activos.length}</p>
                    <p className="text-sm text-emerald-400 font-semibold">Activos Actualmente</p>
                  </div>
                  <div>
                    <p className="text-4xl font-bold text-brand-text">{inactivos.length}</p>
                    <p className="text-sm text-brand-text-muted">Históricos / Inactivos</p>
                  </div>
                  <div>
                    <p className="text-4xl font-bold text-brand-text">{registrados.length}</p>
                    <p className="text-sm text-brand-text-muted">Solo Registrados</p>
                  </div>
                </div>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-brand-text/5">
                <h3 className="font-display font-bold text-xl text-brand-text mb-4 flex items-center"><MapPin className="mr-2 text-rose-400" size={20}/> Alcance Global</h3>
                <div className="space-y-3">
                  {Object.keys(paisesCount).length === 0 ? <p className="text-brand-text-muted text-sm">No hay datos de países aún.</p> :
                    Object.entries(paisesCount).sort((a,b)=>b[1]-a[1]).map(([pais, count]) => (
                      <div key={pais} className="flex justify-between items-center bg-brand-text/5 px-3 py-2 rounded-lg">
                        <span className="text-sm font-semibold text-brand-text">{pais}</span>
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
              <h1 className="font-display font-bold text-3xl text-brand-text">Gestión de Proyectos</h1>
              <button onClick={() => openModal('proyecto')} className="flex items-center space-x-2 px-4 py-2.5 bg-brand-violet text-white font-bold rounded-xl hover:bg-brand-violet/80 transition-colors shadow-lg shadow-brand-violet/20">
                <Plus size={18} /><span>Nuevo Proyecto</span>
              </button>
            </div>
            
            <div className="glass-card rounded-2xl border border-brand-text/5 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-brand-text/5 text-xs uppercase tracking-wider text-brand-text-muted"><th className="p-4">Proyecto</th><th className="p-4">Cliente</th><th className="p-4">Estado</th><th className="p-4">Progreso</th><th className="p-4 text-right">Acciones</th></tr></thead>
                <tbody className="divide-y divide-brand-text/5">
                  {proyectos.map(project => (
                    <tr key={project.id} className="hover:bg-brand-text/5">
                      <td className="p-4"><p className="text-brand-text font-bold text-sm">{project.nombre}</p><p className="text-xs text-brand-electric">{project.tipoProyecto}</p></td>
                      <td className="p-4"><p className="text-gray-300 font-semibold text-sm">{project.clienteNombre}</p><p className="text-brand-text-muted text-xs">{project.clienteEmail}</p></td>
                      <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-bold ${project.estado === 'Completado' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-brand-violet/20 text-brand-violet'}`}>{project.estado}</span></td>
                      <td className="p-4"><div className="w-24 h-1.5 bg-black/50 rounded-full"><div className="h-full bg-brand-electric rounded-full" style={{ width: `${project.progreso}%` }}></div></div></td>
                      <td className="p-4 text-right flex justify-end space-x-2">
                        <button onClick={() => openModal('proyecto', project)} className="text-brand-text-muted hover:text-brand-text p-2 bg-brand-text/5 rounded-lg"><Edit size={16} /></button>
                        <button onClick={() => handleDeleteDoc('proyectos', project.id)} className="text-red-400 hover:text-brand-text p-2 bg-brand-text/5 hover:bg-red-500/20 rounded-lg"><Trash2 size={16} /></button>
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
            <div className="flex justify-between items-center mb-8">
              <h1 className="font-display font-bold text-3xl text-brand-text">Directorio de Clientes</h1>
              <button onClick={() => openModal('usuario')} className="flex items-center space-x-2 px-4 py-2.5 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20">
                <Plus size={18} /><span>Añadir Cliente</span>
              </button>
            </div>
            
            <div className="space-y-8">
              {/* Activos */}
              <div>
                <h2 className="text-xl font-bold text-emerald-400 mb-4 flex items-center"><CheckCircle className="mr-2" size={20}/> Clientes MK Activos</h2>
                <div className="glass-card rounded-2xl border border-brand-text/5 overflow-hidden">
                  <table className="w-full text-left">
                    <thead><tr className="bg-brand-text/5 text-xs uppercase text-brand-text-muted"><th className="p-4">Perfil</th><th className="p-4">Nombre</th><th className="p-4">Correo</th><th className="p-4">Proyectos Activos</th><th className="p-4 text-right">Acciones</th></tr></thead>
                    <tbody className="divide-y divide-brand-text/5">
                      {activos.map(u => (
                        <tr key={u.id} className="hover:bg-brand-text/5"><td className="p-4"><img src={u.foto || `https://ui-avatars.com/api/?name=${u.nombre}`} className="w-10 h-10 rounded-full"/></td><td className="p-4 font-bold text-brand-text">{u.nombre}</td><td className="p-4 text-brand-text-muted">{u.email}</td><td className="p-4 font-bold text-brand-violet">{u.proyectosCount}</td>
                        <td className="p-4 text-right flex justify-end space-x-2">
                          <button onClick={() => openModal('usuario', u)} className="text-gray-400 hover:text-brand-text"><Edit size={16}/></button>
                          <button onClick={() => handleDeleteDoc('usuarios', u.id)} className="text-red-400 hover:text-brand-text"><Trash2 size={16}/></button>
                        </td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Inactivos */}
              <div>
                <h2 className="text-xl font-bold text-gray-400 mb-4 flex items-center"><Users className="mr-2" size={20}/> Clientes Históricos (Inactivos)</h2>
                <div className="glass-card rounded-2xl border border-brand-text/5 overflow-hidden">
                  <table className="w-full text-left">
                    <tbody className="divide-y divide-brand-text/5">
                      {inactivos.map(u => (
                        <tr key={u.id} className="hover:bg-brand-text/5"><td className="p-4 w-16"><img src={u.foto || `https://ui-avatars.com/api/?name=${u.nombre}`} className="w-8 h-8 rounded-full opacity-70"/></td><td className="p-4 font-bold text-gray-300">{u.nombre}</td><td className="p-4 text-gray-500">{u.email}</td>
                        <td className="p-4 text-right flex justify-end space-x-2">
                          <button onClick={() => openModal('usuario', u)} className="text-gray-400 hover:text-brand-text"><Edit size={16}/></button>
                          <button onClick={() => handleDeleteDoc('usuarios', u.id)} className="text-red-400 hover:text-brand-text"><Trash2 size={16}/></button>
                        </td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Registrados */}
              <div>
                <h2 className="text-xl font-bold text-gray-600 mb-4 flex items-center"><Users className="mr-2" size={20}/> Usuarios Solo Registrados</h2>
                <div className="glass-card rounded-2xl border border-brand-text/5 overflow-hidden">
                  <table className="w-full text-left">
                    <tbody className="divide-y divide-brand-text/5">
                      {registrados.map(u => (
                        <tr key={u.id} className="hover:bg-brand-text/5"><td className="p-4 w-16"><img src={u.foto || `https://ui-avatars.com/api/?name=${u.nombre}`} className="w-8 h-8 rounded-full opacity-50"/></td><td className="p-4 font-bold text-gray-500">{u.nombre}</td><td className="p-4 text-gray-600">{u.email}</td>
                        <td className="p-4 text-right flex justify-end space-x-2">
                          <button onClick={() => openModal('usuario', u)} className="text-gray-400 hover:text-brand-text"><Edit size={16}/></button>
                          <button onClick={() => handleDeleteDoc('usuarios', u.id)} className="text-red-400 hover:text-brand-text"><Trash2 size={16}/></button>
                        </td></tr>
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
              <h1 className="font-display font-bold text-3xl text-brand-text">Productos y Servicios</h1>
              <button onClick={() => openModal('producto')} className="flex items-center space-x-2 px-4 py-2.5 bg-cyan-500 text-white font-bold rounded-xl hover:bg-cyan-600 transition-colors shadow-lg shadow-cyan-500/20">
                <Plus size={18} /><span>Nuevo Producto</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {productos.map(prod => (
                <div key={prod.id} className="glass-card p-6 rounded-2xl border border-cyan-500/20">
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-2 py-1 text-xs font-bold rounded-md ${prod.tipoPago === 'Mensual' ? 'bg-brand-violet/20 text-brand-violet' : (prod.tipoPago === 'Anual' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400')}`}>{prod.tipoPago}</span>
                    <div className="flex space-x-2">
                      <button onClick={()=>openModal('producto', prod)} className="text-gray-400 hover:text-brand-text"><Edit size={16}/></button>
                      <button onClick={()=>handleDeleteDoc('productos', prod.id)} className="text-red-400 hover:text-brand-text"><Trash2 size={16}/></button>
                    </div>
                  </div>
                  <div className="mb-2">
                    {prod.categoria && <p className="text-xs font-bold uppercase text-brand-electric mb-1 tracking-wider">{prod.categoria}</p>}
                    <h3 className="text-xl font-bold text-brand-text">{prod.nombre}</h3>
                  </div>
                  <div className="flex flex-col space-y-1 mb-4">
                    <p className="text-3xl font-bold text-cyan-400">${prod.precio} <span className="text-sm text-gray-500 font-normal">USD</span></p>
                    {prod.precioCosto !== undefined && (
                      <div className="flex items-center space-x-3 text-xs font-semibold">
                        <span className="text-gray-400">Costo: ${prod.precioCosto}</span>
                        <span className="text-emerald-400">Ganancia: ${prod.ganancia !== undefined ? prod.ganancia : (prod.precio - prod.precioCosto)}</span>
                      </div>
                    )}
                  </div>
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
              <h1 className="font-display font-bold text-3xl text-brand-text">Gestión de Finanzas</h1>
              <button onClick={() => openModal('finanza')} className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20">
                <Plus size={18} /><span>Nuevo Registro</span>
              </button>
            </div>
            <div className="glass-card rounded-2xl border border-brand-text/5 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-brand-text/5 text-xs uppercase tracking-wider text-brand-text-muted"><th className="p-4">Fecha</th><th className="p-4">Tipo</th><th className="p-4">Concepto</th><th className="p-4">Monto</th><th className="p-4 text-right">Acciones</th></tr></thead>
                <tbody className="divide-y divide-brand-text/5">
                  {finanzas.sort((a,b)=>new Date(b.fecha)-new Date(a.fecha)).map(fin => (
                    <tr key={fin.id} className="hover:bg-brand-text/5">
                      <td className="p-4 text-sm text-gray-400">{fin.fecha}</td>
                      <td className="p-4"><span className={`px-2 py-1 text-xs font-bold rounded-full ${fin.tipo==='ingreso'?'bg-emerald-500/20 text-emerald-400':'bg-red-500/20 text-red-400'}`}>{fin.tipo.toUpperCase()} {fin.recurrente && '(MRR)'}</span></td>
                      <td className="p-4 text-white font-semibold">{fin.concepto}</td>
                      <td className={`p-4 font-bold ${fin.tipo==='ingreso'?'text-emerald-400':'text-red-400'}`}>${fin.monto}</td>
                      <td className="p-4 text-right flex justify-end space-x-2">
                        <button onClick={() => openModal('finanza', fin)} className="text-gray-400 hover:text-brand-text"><Edit size={16}/></button>
                        <button onClick={() => handleDeleteDoc('finanzas', fin.id)} className="text-red-400 hover:text-brand-text"><Trash2 size={16}/></button>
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
              <h1 className="font-display font-bold text-3xl text-brand-text">Equipo de Trabajo</h1>
              <button onClick={() => openModal('equipo')} className="flex items-center space-x-2 px-4 py-2.5 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20">
                <Plus size={18} /><span>Añadir Miembro</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {equipo.map(miembro => (
                <div key={miembro.id} className="glass-card p-6 rounded-2xl border border-rose-500/20 text-center relative">
                  <div className="absolute top-4 right-4 flex space-x-2">
                    <button onClick={()=>openModal('equipo', miembro)} className="text-gray-400 hover:text-brand-text"><Edit size={14}/></button>
                    <button onClick={()=>handleDeleteDoc('equipo', miembro.id)} className="text-red-400 hover:text-brand-text"><Trash2 size={14}/></button>
                  </div>
                  <img src={`https://ui-avatars.com/api/?name=${miembro.nombre}&background=f43f5e&color=fff`} className="w-20 h-20 rounded-full mx-auto mb-4"/>
                  <h3 className="font-bold text-brand-text text-lg">{miembro.nombre}</h3>
                  <p className="text-rose-400 font-semibold text-sm mb-2">{miembro.cargo}</p>
                  <p className="text-xs text-gray-400 mb-4">{miembro.email}</p>
                  <div className="text-xs bg-brand-text/5 p-2 rounded-lg text-gray-300">{miembro.habilidades}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* CONSULTAS */}
        {activeTab === 'consultas' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display font-bold text-3xl text-brand-text mb-8">Consultas Recibidas</h1>
            <div className="glass-card rounded-2xl border border-brand-text/5 overflow-hidden">
              <table className="w-full text-left">
                <thead><tr className="bg-brand-text/5 text-xs uppercase text-brand-text-muted"><th className="p-4">Fecha</th><th className="p-4">Nombre</th><th className="p-4">Contacto</th><th className="p-4">Proyecto</th><th className="p-4">Mensaje</th></tr></thead>
                <tbody className="divide-y divide-brand-text/5">
                  {consultas.map(c => (
                    <tr key={c.id} className="hover:bg-brand-text/5 text-sm text-gray-300">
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
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0f111a] border border-brand-text/10 p-6 md:p-8 rounded-3xl w-full max-w-4xl shadow-2xl relative my-8">
              <button onClick={() => setIsProjectModalOpen(false)} className="absolute top-6 right-6 text-gray-400 hover:text-brand-text bg-brand-text/5 p-2 rounded-full"><X size={20} /></button>
              <h2 className="font-display font-bold text-2xl text-brand-text mb-6">{isEditing ? 'Editar Proyecto' : 'Crear Proyecto'}</h2>
              <form onSubmit={(e) => handleSaveDoc(e, 'proyectos', currentProject, setIsProjectModalOpen)} className="space-y-6">
                <datalist id="userEmails">{usuarios.map(u => <option key={u.id} value={u.email}>{u.nombre}</option>)}</datalist>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nombre</label><input required value={currentProject.nombre} onChange={e=>setCurrentProject({...currentProject, nombre: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white focus:border-brand-violet/50" /></div>
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Tipo</label><select value={currentProject.tipoProyecto} onChange={e=>setCurrentProject({...currentProject, tipoProyecto: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white">
                      <option>Desarrollo Web</option><option>Tienda Online</option><option>Marketing Digital</option><option>Otro</option>
                    </select></div>
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Estado</label><select value={currentProject.estado} onChange={e=>setCurrentProject({...currentProject, estado: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white">
                      <option>En Análisis</option><option>En Desarrollo</option><option>Testing</option><option>Completado</option>
                    </select></div>
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Progreso ({currentProject.progreso}%)</label><input type="range" min="0" max="100" value={currentProject.progreso} onChange={e=>setCurrentProject({...currentProject, progreso: e.target.value})} className="w-full accent-brand-violet" /></div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-emerald-400 mb-1">Vincular Cliente Existente</label>
                      <select 
                        onChange={e => {
                          const selectedUser = usuarios.find(u => u.email === e.target.value);
                          if (selectedUser) {
                            setCurrentProject({
                              ...currentProject,
                              clienteEmail: selectedUser.email,
                              clienteNombre: selectedUser.nombre
                            });
                          } else {
                            setCurrentProject({ ...currentProject, clienteEmail: '', clienteNombre: '' });
                          }
                        }}
                        className="w-full bg-brand-violet/10 border border-brand-violet/30 rounded-xl px-4 py-2.5 text-white"
                        value={usuarios.some(u => u.email === currentProject.clienteEmail) ? currentProject.clienteEmail : ""}
                      >
                        <option value="">-- Cliente Nuevo / Ingreso Manual --</option>
                        {usuarios.map(u => (
                          <option key={u.id} value={u.email}>{u.nombre} ({u.email})</option>
                        ))}
                      </select>
                    </div>
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Correo Cliente</label><input type="email" required list="userEmails" value={currentProject.clienteEmail} onChange={e=>setCurrentProject({...currentProject, clienteEmail: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                    <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nombre Cliente</label><input required value={currentProject.clienteNombre} onChange={e=>setCurrentProject({...currentProject, clienteNombre: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Celular</label><input value={currentProject.celular} onChange={e=>setCurrentProject({...currentProject, celular: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                      <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">País</label><input value={currentProject.pais} onChange={e=>setCurrentProject({...currentProject, pais: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Producto</label>
                        <select 
                          value={currentProject.producto} 
                          onChange={e => {
                            const selectedProd = productos.find(p => p.nombre === e.target.value);
                            setCurrentProject({
                              ...currentProject, 
                              producto: e.target.value,
                              precio: selectedProd ? selectedProd.precio : currentProject.precio
                            });
                          }} 
                          className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white"
                        >
                          <option value="">Personalizado / Otro</option>
                          {productos.map(p => (
                            <option key={p.id} value={p.nombre}>{p.nombre} ({p.tipoPago}) - ${p.precio}</option>
                          ))}
                        </select>
                      </div>
                      <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Precio</label><input type="number" value={currentProject.precio} onChange={e=>setCurrentProject({...currentProject, precio: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                    </div>
                  </div>
                </div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Imagen (URL)</label><input type="url" value={currentProject.imagen} onChange={e=>setCurrentProject({...currentProject, imagen: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Detalles</label><textarea rows="2" value={currentProject.detalles} onChange={e=>setCurrentProject({...currentProject, detalles: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white resize-none" /></div>
                <div className="flex justify-end"><button type="submit" disabled={isSubmitting} className="px-6 py-3 rounded-xl bg-brand-violet font-bold text-brand-text">Guardar</button></div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Producto Modal */}
        {isProductoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0f111a] border border-cyan-500/30 p-8 rounded-3xl w-full max-w-md relative">
              <button onClick={() => setIsProductoModalOpen(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
              <h2 className="font-display font-bold text-2xl text-brand-text mb-6">Producto / Servicio</h2>
              <form onSubmit={(e) => handleSaveDoc(e, 'productos', currentProducto, setIsProductoModalOpen)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nombre</label><input required value={currentProducto.nombre} onChange={e=>setCurrentProducto({...currentProducto, nombre: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                  <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Categoría</label><input value={currentProducto.categoria || ''} onChange={e=>setCurrentProducto({...currentProducto, categoria: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" placeholder="Ej: Desarrollo Web" /></div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Precio Costo (USD)</label><input type="number" step="0.01" value={currentProducto.precioCosto} onChange={e=>setCurrentProducto({...currentProducto, precioCosto: e.target.value, ganancia: parseFloat((Number(currentProducto.precio||0) - Number(e.target.value)).toFixed(2))})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                  <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Precio Venta (USD)</label><input type="number" step="0.01" required value={currentProducto.precio} onChange={e=>setCurrentProducto({...currentProducto, precio: e.target.value, ganancia: parseFloat((Number(e.target.value) - Number(currentProducto.precioCosto||0)).toFixed(2))})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Ganancia Estimada</label><input type="number" disabled value={currentProducto.ganancia !== undefined && currentProducto.ganancia !== '' ? currentProducto.ganancia : parseFloat((Number(currentProducto.precio||0) - Number(currentProducto.precioCosto||0)).toFixed(2))} className="w-full bg-black/20 border border-emerald-500/30 rounded-xl px-4 py-2.5 text-emerald-400 font-bold" /></div>
                  <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Tipo de Pago</label><select value={currentProducto.tipoPago} onChange={e=>setCurrentProducto({...currentProducto, tipoPago: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white"><option>Único</option><option>Mensual</option><option>Anual</option></select></div>
                </div>

                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Detalles</label><textarea rows="3" value={currentProducto.detalles} onChange={e=>setCurrentProducto({...currentProducto, detalles: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 rounded-xl bg-cyan-500 font-bold text-brand-text">Guardar</button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Finanza Modal */}
        {isFinanzaModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0f111a] border border-emerald-500/30 p-8 rounded-3xl w-full max-w-md relative">
              <button onClick={() => setIsFinanzaModalOpen(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
              <h2 className="font-display font-bold text-2xl text-brand-text mb-6">Registro Financiero</h2>
              <form onSubmit={(e) => handleSaveDoc(e, 'finanzas', currentFinanza, setIsFinanzaModalOpen)} className="space-y-4">
                <div className="flex space-x-4 mb-4">
                  <label className="flex items-center space-x-2 text-white"><input type="radio" name="tipo" checked={currentFinanza.tipo==='ingreso'} onChange={()=>setCurrentFinanza({...currentFinanza, tipo: 'ingreso'})} className="accent-emerald-500" /><span>Ingreso</span></label>
                  <label className="flex items-center space-x-2 text-white"><input type="radio" name="tipo" checked={currentFinanza.tipo==='egreso'} onChange={()=>setCurrentFinanza({...currentFinanza, tipo: 'egreso'})} className="accent-red-500" /><span>Egreso</span></label>
                </div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Concepto</label><input required value={currentFinanza.concepto} onChange={e=>setCurrentFinanza({...currentFinanza, concepto: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" placeholder="Ej: Pago Hosting" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Monto (USD)</label><input type="number" required value={currentFinanza.monto} onChange={e=>setCurrentFinanza({...currentFinanza, monto: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Fecha</label><input type="date" required value={currentFinanza.fecha} onChange={e=>setCurrentFinanza({...currentFinanza, fecha: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white [color-scheme:dark]" /></div>
                {currentFinanza.tipo === 'ingreso' && (
                  <label className="flex items-center space-x-2 text-white mt-2 p-3 bg-brand-text/5 rounded-xl border border-brand-text/10">
                    <input type="checkbox" checked={currentFinanza.recurrente} onChange={e=>setCurrentFinanza({...currentFinanza, recurrente: e.target.checked})} className="accent-brand-violet w-4 h-4" />
                    <span className="text-sm font-semibold">Es un ingreso recurrente (MRR)</span>
                  </label>
                )}
                <button type="submit" disabled={isSubmitting} className={`w-full py-3 rounded-xl font-bold text-brand-text mt-4 ${currentFinanza.tipo==='ingreso'?'bg-emerald-500':'bg-red-500'}`}>Guardar</button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Equipo Modal */}
        {isEquipoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0f111a] border border-rose-500/30 p-8 rounded-3xl w-full max-w-md relative">
              <button onClick={() => setIsEquipoModalOpen(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
              <h2 className="font-display font-bold text-2xl text-brand-text mb-6">Miembro del Equipo</h2>
              <form onSubmit={(e) => handleSaveDoc(e, 'equipo', currentEquipo, setIsEquipoModalOpen)} className="space-y-4">
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nombre</label><input required value={currentEquipo.nombre} onChange={e=>setCurrentEquipo({...currentEquipo, nombre: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Cargo</label><input required value={currentEquipo.cargo} onChange={e=>setCurrentEquipo({...currentEquipo, cargo: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" placeholder="Ej: Desarrollador Frontend" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Email</label><input type="email" required value={currentEquipo.email} onChange={e=>setCurrentEquipo({...currentEquipo, email: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Habilidades</label><input value={currentEquipo.habilidades} onChange={e=>setCurrentEquipo({...currentEquipo, habilidades: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" placeholder="Ej: React, Node, Diseño UI" /></div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 rounded-xl bg-rose-500 font-bold text-brand-text">Guardar</button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Usuario Modal */}
        {isUsuarioModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0f111a] border border-orange-500/30 p-8 rounded-3xl w-full max-w-md relative">
              <button onClick={() => setIsUsuarioModalOpen(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
              <h2 className="font-display font-bold text-2xl text-brand-text mb-6">Cliente</h2>
              <form onSubmit={(e) => handleSaveDoc(e, 'usuarios', currentUsuario, setIsUsuarioModalOpen)} className="space-y-4">
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nombre Completo</label><input required value={currentUsuario.nombre} onChange={e=>setCurrentUsuario({...currentUsuario, nombre: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Correo Electrónico</label><input type="email" required value={currentUsuario.email} onChange={e=>setCurrentUsuario({...currentUsuario, email: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Teléfono / WhatsApp</label><input value={currentUsuario.telefono || ''} onChange={e=>setCurrentUsuario({...currentUsuario, telefono: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <div><label className="block text-xs font-bold uppercase text-gray-400 mb-1">Notas Internas</label><textarea rows="3" value={currentUsuario.notas || ''} onChange={e=>setCurrentUsuario({...currentUsuario, notas: e.target.value})} className="w-full bg-black/40 border border-brand-text/10 rounded-xl px-4 py-2.5 text-white" /></div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 rounded-xl bg-orange-500 font-bold text-white">Guardar</button>
              </form>
            </motion.div>
          </div>
        )}


      </AnimatePresence>
    </div>
  );
}
