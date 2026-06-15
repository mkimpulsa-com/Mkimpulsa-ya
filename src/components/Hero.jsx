import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, ArrowRight, Bot, Sparkles, Code, Cpu } from 'lucide-react';

export default function Hero({ onOpenChat }) {
  return (
    <section id="inicio" className="relative min-h-screen flex items-center justify-center pt-24 overflow-hidden cyber-grid">
      
      {/* Decorative Gradient Blobs */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-brand-electric/15 rounded-full filter blur-[80px] animate-pulse-glow"></div>
      <div className="absolute bottom-1/4 right-1/10 w-[400px] h-[400px] bg-brand-violet/15 rounded-full filter blur-[100px] animate-pulse-glow" style={{ animationDelay: '2s' }}></div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 py-12">
        {/* Left Column: Copy */}
        <div className="lg:col-span-7 text-left space-y-6">
          
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-brand-violet/10 border border-brand-violet/20"
          >
            <Sparkles size={14} className="text-brand-violet animate-pulse" />
            <span className="text-xs font-semibold text-brand-violet tracking-wide uppercase">Agencia Digital Inteligente</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.1]"
          >
            Impulsamos tu negocio con{" "}
            <span className="bg-gradient-to-r from-brand-electric via-brand-cyan to-brand-violet bg-clip-text text-transparent glow-violet">
              tecnología, diseño
            </span>{" "}
            e inteligencia artificial
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg text-brand-text-muted max-w-xl leading-relaxed font-sans"
          >
            Creamos páginas web, sistemas a medida, automatizaciones y asistentes inteligentes para empresas, comercios y emprendedores.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-wrap gap-4 pt-2"
          >
            <button
              onClick={onOpenChat}
              className="flex items-center space-x-2 px-6 py-4 rounded-xl bg-gradient-to-r from-brand-electric to-brand-violet font-bold text-base hover:shadow-xl hover:shadow-brand-violet/30 hover:scale-[1.03] active:scale-95 transition-all duration-300 group"
            >
              <MessageSquare size={18} />
              <span>Hablar con Masha</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="#servicios"
              className="flex items-center space-x-2 px-6 py-4 rounded-xl border border-brand-text/10 hover:border-brand-violet/30 hover:bg-brand-text/5 font-semibold text-base active:scale-95 transition-all duration-300"
            >
              <span>Ver servicios</span>
            </a>
          </motion.div>

          {/* Core tech tags */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: 0.6 }}
            className="flex items-center space-x-6 pt-8 text-brand-text-muted border-t border-brand-text/5"
          >
            <div className="flex items-center space-x-2 text-sm">
              <Code size={16} className="text-brand-cyan" />
              <span>Código Limpio & Escalable</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <Cpu size={16} className="text-brand-violet" />
              <span>Integración de IA</span>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Interactive Masha Avatar Card */}
        <div className="lg:col-span-5 flex justify-center items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative w-full max-w-[360px] aspect-square rounded-3xl glass-premium p-6 flex flex-col justify-between items-center group cursor-pointer animate-float"
            onClick={onOpenChat}
          >
            {/* Hologram rings background effect */}
            <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-t from-brand-violet/20 via-transparent to-transparent opacity-40"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-brand-violet/10 animate-ping" style={{ animationDuration: '3s' }}></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full border border-brand-electric/15 animate-pulse"></div>
            </div>

            {/* Avatar Header status */}
            <div className="w-full flex justify-between items-center z-10">
              <span className="flex items-center space-x-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full text-xs font-semibold">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                <span>Masha En Línea</span>
              </span>
              <Bot className="text-brand-violet" size={20} />
            </div>

            {/* Robot Image / Animation Container */}
            <div className="relative w-44 h-44 flex items-center justify-center z-10 group-hover:scale-105 transition-transform duration-300">
              {/* Glowing aura */}
              <div className="absolute w-32 h-32 rounded-full bg-brand-violet/20 filter blur-2xl group-hover:bg-brand-violet/35 transition-all duration-300"></div>
              
              {/* Virtual avatar graphic */}
              <div className="w-32 h-32 rounded-full border-2 border-brand-violet flex items-center justify-center bg-black/60 shadow-2xl relative">
                
                {/* Robot visual eyes */}
                <div className="flex flex-col items-center space-y-3">
                  <div className="flex space-x-4">
                    <span className="w-3.5 h-3.5 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/80 animate-pulse"></span>
                    <span className="w-3.5 h-3.5 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/80 animate-pulse"></span>
                  </div>
                  <div className="w-8 h-1 bg-cyan-400/80 rounded-full animate-pulse"></div>
                </div>

                {/* Orbiting particles */}
                <span className="absolute top-0 right-0 w-3 h-3 bg-brand-violet rounded-full border-2 border-black animate-bounce"></span>
                <span className="absolute bottom-2 left-1 w-2.5 h-2.5 bg-brand-cyan rounded-full border border-black animate-ping" style={{ animationDuration: '2s' }}></span>
              </div>
            </div>

            {/* Avatar footer dialog box */}
            <div className="w-full text-center z-10 space-y-2">
              <h3 className="font-display font-bold text-lg text-brand-text">Masha IA</h3>
              <p className="text-xs text-brand-text-muted px-4 line-clamp-2">
                "¡Hola! Hacé clic acá para que te ayude a armar el presupuesto de tu proyecto ideal."
              </p>
              <div className="text-brand-violet text-xs font-semibold flex items-center justify-center space-x-1.5 pt-1">
                <span>Comenzar conversación</span>
                <MessageSquare size={12} className="animate-bounce" />
              </div>
            </div>

          </motion.div>
        </div>
      </div>

      {/* Background decoration elements */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-brand-bg to-transparent pointer-events-none"></div>
    </section>
  );
}
