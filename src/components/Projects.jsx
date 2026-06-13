import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';

export default function Projects() {
  const projects = [
    {
      title: "Sistema de gestión para comercios",
      category: "Sistemas a medida",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      description: "Panel de administración centralizado para control de inventario y ventas con reportes en tiempo real."
    },
    {
      title: "Página web para agencias",
      category: "Desarrollo Web",
      image: "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      description: "Sitio corporativo premium con animaciones avanzadas y optimización SEO integral."
    },
    {
      title: "Bot de WhatsApp con IA",
      category: "Automatización",
      image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      description: "Asistente inteligente entrenado con GPT para atención al cliente y ventas automáticas 24/7."
    }
  ];

  return (
    <section id="proyectos" className="py-24 relative bg-black/40">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-semibold text-brand-electric tracking-wider uppercase bg-brand-electric/10 border border-brand-electric/20 px-3 py-1 rounded-full">
            Casos de Éxito
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight">
            Proyectos destacados
          </h2>
          <p className="text-brand-text-muted text-base">
            Explorá cómo hemos ayudado a otras empresas a transformar sus operaciones y potenciar sus ventas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="glass-card rounded-2xl overflow-hidden group"
            >
              <div className="relative h-48 overflow-hidden">
                <div className="absolute inset-0 bg-brand-violet/20 group-hover:bg-transparent transition-colors duration-500 z-10"></div>
                <img 
                  src={project.image} 
                  alt={project.title} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
              </div>
              <div className="p-6 space-y-4">
                <span className="text-xs font-semibold text-brand-electric">
                  {project.category}
                </span>
                <h3 className="font-display font-bold text-xl text-white group-hover:text-brand-violet transition-colors">
                  {project.title}
                </h3>
                <p className="text-brand-text-muted text-sm leading-relaxed">
                  {project.description}
                </p>
                <div className="pt-4 flex justify-between items-center border-t border-white/5">
                  <span className="text-sm font-medium text-white/50">Ver detalles</span>
                  <ExternalLink size={18} className="text-brand-violet group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
