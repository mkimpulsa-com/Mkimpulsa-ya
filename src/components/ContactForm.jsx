import React, { useState } from 'react';
import { db, collection, addDoc, serverTimestamp } from '../firebase/firebaseConfig';
import { Send, MessageSquare } from 'lucide-react';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    nombre: '',
    whatsapp: '',
    email: '',
    tipoProyecto: 'Página Web',
    mensaje: ''
  });
  const [status, setStatus] = useState('idle');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    
    try {
      await addDoc(collection(db, 'consultas'), {
        ...formData,
        fecha: serverTimestamp()
      });
      setStatus('success');
      setFormData({ nombre: '', whatsapp: '', email: '', tipoProyecto: 'Página Web', mensaje: '' });
      setTimeout(() => setStatus('idle'), 3000);
    } catch (error) {
      console.error('Error al guardar consulta:', error);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 3000);
    }
  };

  return (
    <section id="contacto" className="py-24 relative bg-black/40">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12 space-y-4">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight">
            Empecemos tu proyecto
          </h2>
          <p className="text-brand-text-muted text-base">
            Completá el formulario o escribinos directo por WhatsApp.
          </p>
        </div>

        <div className="glass-card rounded-3xl p-8 md:p-12 relative overflow-hidden">
          <form onSubmit={handleSubmit} className="relative z-10 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-brand-text-muted">Nombre</label>
                <input 
                  type="text" 
                  name="nombre" 
                  value={formData.nombre} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 transition-colors"
                  placeholder="Tu nombre o empresa"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-brand-text-muted">WhatsApp</label>
                <input 
                  type="tel" 
                  name="whatsapp" 
                  value={formData.whatsapp} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 transition-colors"
                  placeholder="+54 9 11 1234-5678"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-brand-text-muted">Email</label>
                <input 
                  type="email" 
                  name="email" 
                  value={formData.email} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 transition-colors"
                  placeholder="hola@empresa.com"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-brand-text-muted">Tipo de proyecto</label>
                <select 
                  name="tipoProyecto" 
                  value={formData.tipoProyecto} 
                  onChange={handleChange}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 transition-colors appearance-none"
                >
                  <option className="bg-brand-card">Página Web</option>
                  <option className="bg-brand-card">Sistema a Medida / App</option>
                  <option className="bg-brand-card">Automatización IA / Bot</option>
                  <option className="bg-brand-card">Tienda Online</option>
                  <option className="bg-brand-card">Otro</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-brand-text-muted">Mensaje</label>
              <textarea 
                name="mensaje" 
                value={formData.mensaje} 
                onChange={handleChange} 
                required
                rows={4}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-violet/50 transition-colors resize-none"
                placeholder="Contanos brevemente sobre tu idea o necesidad..."
              ></textarea>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between pt-4">
              <button 
                type="submit" 
                disabled={status === 'submitting'}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-brand-electric to-brand-violet font-bold text-white hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-70 disabled:hover:scale-100"
              >
                {status === 'submitting' ? (
                  <span className="animate-pulse">Enviando...</span>
                ) : status === 'success' ? (
                  <span>¡Mensaje enviado!</span>
                ) : status === 'error' ? (
                  <span>Error. Intentá de nuevo</span>
                ) : (
                  <>
                    <span>Enviar consulta</span>
                    <Send size={18} />
                  </>
                )}
              </button>

              <a 
                href="https://wa.me/5491112345678" 
                target="_blank" 
                rel="noreferrer"
                className="w-full sm:w-auto px-8 py-4 rounded-xl border border-emerald-500/30 text-emerald-400 font-bold hover:bg-emerald-500/10 transition-all flex items-center justify-center space-x-2"
              >
                <MessageSquare size={18} />
                <span>WhatsApp Directo</span>
              </a>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
