import React from 'react';
import { motion } from 'framer-motion';
import { Search, PenTool, Code2, Cpu, Rocket } from 'lucide-react';

export default function Process() {
  const steps = [
    {
      icon: Search,
      title: "Analizamos tu negocio",
      description: "Entendemos tus objetivos, público y necesidades para proponer la mejor estrategia."
    },
    {
      icon: PenTool,
      title: "Diseñamos la solución",
      description: "Creamos prototipos interactivos y definimos la identidad visual de tu proyecto."
    },
    {
      icon: Code2,
      title: "Desarrollamos el sistema",
      description: "Escribimos código limpio, seguro y escalable usando las mejores tecnologías."
    },
    {
      icon: Cpu,
      title: "Conectamos IA y automatizaciones",
      description: "Integramos asistentes inteligentes y optimizamos procesos operativos clave."
    },
    {
      icon: Rocket,
      title: "Te acompañamos en el crecimiento",
      description: "Lanzamos el proyecto y brindamos soporte continuo para que sigas escalando."
    }
  ];

  return (
    <section id="proceso" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-semibold text-brand-violet tracking-wider uppercase bg-brand-violet/10 border border-brand-violet/20 px-3 py-1 rounded-full">
            Nuestro Proceso
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight">
            Cómo trabajamos
          </h2>
          <p className="text-brand-text-muted text-base">
            Una metodología clara y estructurada para transformar tu idea en un producto digital de alto impacto.
          </p>
        </div>

        <div className="relative">
          {/* Vertical Line for Desktop */}
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-brand-electric via-brand-violet to-transparent -translate-x-1/2"></div>

          <div className="space-y-12 md:space-y-0">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isEven = index % 2 === 0;

              return (
                <div key={index} className="relative flex flex-col md:flex-row items-center md:mb-24 last:mb-0 group">
                  
                  {/* Content (Left or Right) */}
                  <motion.div 
                    initial={{ opacity: 0, x: isEven ? -50 : 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className={`w-full md:w-1/2 flex ${isEven ? 'md:justify-end md:pr-16' : 'md:justify-start md:pl-16 md:order-last'}`}
                  >
                    <div className="glass-card p-6 md:p-8 rounded-2xl max-w-md w-full hover:border-brand-violet/50 transition-all duration-300">
                      <h3 className="font-display font-bold text-xl text-white mb-3">
                        <span className="text-brand-violet mr-2">{index + 1}.</span>
                        {step.title}
                      </h3>
                      <p className="text-brand-text-muted leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>

                  {/* Center Node */}
                  <div className="absolute left-4 md:left-1/2 top-0 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 z-10 flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-brand-bg border-4 border-brand-violet flex items-center justify-center shadow-lg shadow-brand-violet/20 group-hover:scale-125 transition-transform duration-300">
                      <Icon size={20} className="text-white" />
                    </div>
                  </div>

                  {/* Spacer for layout balance */}
                  <div className={`hidden md:block w-1/2 ${isEven ? 'order-last' : 'order-first'}`}></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
